# TP « Médiathèque » : réponses

Dépôt : https://github.com/Araanee/mediatheque

> Les réponses aux **questions** (Q) sont rédigées. Les **expérimentations** (E) demandent d'observer
> le navigateur : la section « Expérimentations » liste seulement celles que j'ai moi-même vérifiées ;
> les autres sont à faire et à rédiger avec vos propres observations. Les réponses Q sont à reformuler avec vos mots.

## Étape 0

- **Q0.1** Le proxy rend l'API *same-origin* pour le navigateur (`localhost:5173/api/...`) : pas de CORS à configurer, pas d'URL de backend codée en dur dans le bundle. En production, le proxy de Vite n'existe pas (Vite ne sert plus que des fichiers statiques) : il faut un reverse proxy (nginx, Caddy, CDN/plateforme) qui relaie `/api` vers le backend, ou bien un backend qui envoie les en-têtes CORS et une `VITE_API_URL` absolue au build.
- **Q0.2** Ils servent deux outils différents : Vite (bundler) résout `@/...` au build et au dev ; `tsc` le résout pour le typage. Sans l'alias Vite : le typage passe mais le build/dev échoue (« Failed to resolve import »). Sans les `paths` : l'application tourne mais TypeScript signale « Cannot find module » (et shadcn n'y trouve pas ses alias).
- **Q0.3** Critère : le code est-il embarqué dans ce qui s'exécute chez l'utilisateur ? `react`, `zod` : *dependencies* (ils font partie du bundle runtime). `tailwindcss` et `json-server` : *devDependencies* (outils de build / serveur de développement, absents du bundle). Avec un bundler, la distinction est surtout sémantique, mais elle compte pour un déploiement (`npm ci --omit=dev`) et pour les bibliothèques publiées.
- **Q0.4** `tsc -b` vérifie les types ; `vite build` ne fait que transpiler (il enlève les types sans les contrôler). Avec E0.1 (`const n: number = "abc"`), `vite build` seul produit un bundle, `tsc -b && vite build` s'arrête sur l'erreur : on ne livre pas du code qui ne type pas.
- **Q0.5** Non : tout ce qui est préfixé `VITE_` est **inlined dans le JavaScript public**, lisible par n'importe qui (onglet Réseau, sources). Une clé payante doit rester côté serveur : le front appelle notre backend, qui ajoute la clé et appelle le service. Il faut aussi révoquer toute clé déjà exposée.

## Étape 1

- **Q1.1** `Book` est dérivé du schéma avec `z.infer`. Au module 2, il fallait écrire le type *et* le prédicat `isCard` (deux descriptions à garder synchrones). Ici, **une seule** description (le schéma) donne le type, la validation à l'exécution et les messages.
- **Q1.2** `BookInputSchema` = ce que l'utilisateur saisit ; `BookSchema` ajoute ce que décide le serveur. Le formulaire ne doit jamais envoyer `id`, `borrowedBy`, `dueDate` (le serveur les fixe : `POST /books` écrase `borrowedBy`/`dueDate` à `null`).
- **Q1.3** JSON n'a pas de type date : un `Date` serait sérialisé en chaîne de toute façon, et reviendrait en `string`. Une chaîne ISO est explicite, triable, indépendante du fuseau, et on la valide avec `z.iso.date()`.
- **Q1.4** Construire un `Intl.DateTimeFormat` est coûteux (chargement des données de locale) : on le fait une fois, pas à chaque rendu. `timeZone: "UTC"` car `"2026-12-09"` est lu comme minuit UTC : en local (Paris, UTC-x ailleurs) l'affichage pourrait reculer d'un jour.
- **Q1.5** Avec `Record<string, string>` l'oubli d'un genre n'est plus détecté (toute clé string est permise) et on perd l'autocomplétion et le type précis des clés ; `satisfies` vérifie la conformité en gardant le type littéral exact.

## Étape 2

- **Q2.1** 5 composants définis (GenreBadge, Availability, BookCard, BookGrid, Panel) ; 6 instances de `BookCard` à l'écran ; les éléments sont les nœuds produits (un `<article>`, etc. par instance, soit plusieurs dizaines).
- **Q2.2** `Availability` n'a besoin que de 2 champs : `Pick` documente et limite sa dépendance. Il peut être appelé avec un objet partiel (ex. `{ borrowedBy: null, dueDate: null }` dans un test ou une prévisualisation) sans fabriquer un `Book` complet.
- **Q2.3** La `key` identifie *une donnée* à travers les rendus. Avec l'index, quand la liste est triée/filtrée, l'instance d'une position est réutilisée pour un autre livre : son state local (« Plus d'infos » ouvert) reste sur la mauvaise carte (voir E3.3).
- **Q2.4** Préfixes responsifs Tailwind : 2 colonnes à partir de 640 px (`sm`), 4 colonnes à partir de 1024 px (`lg`), 1 colonne en dessous (mobile first).

## Étape 3

- **Q3.1** Les filtres sont lus par `CatalogFilters` (pour s'afficher) et par la liste (pour filtrer) : l'état doit vivre chez leur plus proche parent commun. Dans `CatalogFilters`, la liste ne pourrait pas le lire.
- **Q3.2** `showDetails` ne concerne qu'une carte : le placer dans `App` forcerait une structure (par id) et re-rendrait tout pour un détail local. L'état vit le plus près possible de son usage.
- **Q3.3** La forme fonctionnelle reçoit la **dernière** valeur à la mise en file. `{...filters, ...changes}` utilise la valeur capturée au rendu : si deux `setFilters` partent dans le même événement, ou si le handler est appelé après un autre changement, le second écrase le premier (valeur périmée).
- **Q3.4** Avec `as Genre`, la valeur inconnue passerait silencieusement pour un `Genre` : TypeScript est content, l'exécution est fausse (`GENRE_LABELS[x]` = `undefined`). `parseGenre` vérifie vraiment.

## Étape 4

- **Q4.1** L'union rend impossibles les états absurdes comme `isLoading: true` *et* `books` rempli *et* `error` défini en même temps.
- **Q4.2** Appeler `setState` de façon synchrone dans un effet déclenche un second rendu immédiat : c'est souvent le signe qu'on dérive un état ou qu'on aurait pu le calculer au rendu/événement (cascade de rendus).
- **Q4.3** Oui, la requête repart et « Chargement… » réapparaît : pas de cache. Il manque : cache, déduplication des requêtes, retry/backoff, invalidation, rechargement au focus, annulation (`AbortController`), gestion de l'obsolescence, `staleTime`/`gcTime`, devtools.
- **Q4.4** Les écrans réagissent différemment selon le statut/code : 404 (fiche inexistante), 401 (login), 409 `isbn_taken` (formulaire), `already_borrowed`/`loan_limit` (emprunt).

## Étape 5

- **Q5.1** Remplacés par TanStack Query : annulation/obsolescence (la clé de requête identifie la réponse), états `pending/error/success`, et `refetch` (≈ `attempt`).
- **Q5.2** `isPending` : aucune donnée en cache pour cette clé. `isFetching` : une requête est en cours (même si des données sont affichées). Au retour sur « sf » (données en cache, donc périmées) : `isPending` faux, `isFetching` vrai (rechargement en arrière-plan).
- **Q5.3** `staleTime` : durée pendant laquelle une donnée est « fraîche » (pas de rechargement). `gcTime` : durée de conservation en mémoire après le dernier abonné. Un long `staleTime` est dangereux pour une donnée qui change vite (disponibilité d'un livre, solde bancaire, stock).
- **Q5.4** Une fabrique garantit **une seule définition** de clé + fonction + options (types inférés), évite les clés divergentes, et sert partout (composant, loader, prefetch, invalidation).

## Étape 6

- **Q6.1** `/` (RootLayout : en-tête + `<Outlet/>`) → `catalogue/:bookId` (BookPage) ; avec le découpage final, la route sans chemin (errorElement) s'intercale. Le layout affiche l'en-tête, la fiche remplit l'`Outlet`.
- **Q6.2** Le routeur contient l'état de navigation : le recréer à chaque rendu le réinitialiserait (perte de l'historique/état en cours).
- **Q6.3** `NavLink` connaît l'état « actif » (classe/`aria-current`) ; `Link` non. `Link` rend un `<a href>` (accessible, ouvrable dans un nouvel onglet) ; `useNavigate` est impératif (après une action : connexion, création).
- **Q6.4** `replace` remplace l'entrée d'historique. Sans lui, « précédent » depuis `/catalogue` retournerait à `/` qui redirigerait aussitôt : piège sans issue.

## Étape 7

- **Q7.1** L'URL est modifiable à la main, par un lien ancien, un favori : donnée externe. `.catch()` garantit qu'une URL absurde ne casse rien.
- **Q7.2** Sinon on pourrait demander la page 5 d'un résultat qui n'a plus que 2 pages → liste vide.
- **Q7.3** Client : instantané, pas de requête par frappe. Serveur : ne transfère que la page utile, passe à l'échelle. Le client ne suffit plus dès que le catalogue dépasse quelques milliers de livres (poids du transfert, mémoire, temps de tri).
- **Q7.4** `useSuspenseQuery` suspendrait à chaque nouvelle clé : à chaque frappe, la page entière retomberait sur le fallback (perte de focus de la saisie possible, scintillement) au lieu de garder l'ancienne page (`keepPreviousData`).

## Étape 8

- **Q8.1** Tout ce qui concerne une fonctionnalité est au même endroit : supprimer une fonctionnalité = supprimer un dossier, sans chasser ses fichiers dans `components/`, `hooks/`, `api/`.
- **Q8.2** `shared` est la base commune : si elle dépendait d'une feature, on aurait des cycles et plus de moyen de réutiliser/supprimer une feature.
- **Q8.3** La règle de lint `no-restricted-imports` : les autres features n'importent que `index.ts`, donc l'intérieur peut évoluer librement.

## Étape 9

- **Q9.1** `useEffect` : après le premier rendu et le montage ; `useQuery` : au rendu du composant (à son montage) ; `loader` : **avant** le rendu, dès le début de la navigation.
- **Q9.2** Le cache est partagé : l'emprunt invalide `["books"]` et la fiche, la liste, le compteur se mettent à jour partout. Un `useLoaderData` figerait la donnée de la navigation.
- **Q9.3** `data` est de type `Book`, jamais `undefined` : le composant ne rend pas tant que la donnée n'existe pas (Suspense) ; une erreur est levée vers l'`errorElement`.
- **Q9.4** Catalogue : `useQuery` pour garder l'ancienne page (`keepPreviousData`, `isPlaceholderData`) pendant les filtres. Fiche : donnée unique chargée par le loader, `useSuspenseQuery` simplifie le composant.

## Étape 10

- **Q10.1** Session et thème : état **global côté client persistant**. Zustand : sélecteurs (re-rendus ciblés), utilisable hors composants, persistance simple. Un Context re-rend tous ses consommateurs à chaque changement.
- **Q10.2** Le localStorage est modifiable par l'utilisateur ou par un script : il faut valider (Zod).
- **Q10.3** Cookie `httpOnly` (+ `Secure`, `SameSite`) : inaccessible au JavaScript, donc non volable par une faille XSS ; le localStorage l'est.
- **Q10.4** Le formulaire de connexion est simple (2 champs, pas de validation riche) : les Actions React 19 suffisent. React Hook Form sert pour la validation par champ, les erreurs serveur sur champs, etc. (formulaire d'ajout).
- **Q10.5** Oui : on synchronise React avec un système externe (le DOM `<html>`). En E3.4 l'effet servait à *dériver un état* : à proscrire.

## Étape 11

- **Q11.1** Le compteur est une donnée serveur : sa source de vérité est le serveur ; la copier dans Zustand créerait une seconde copie à synchroniser.
- **Q11.2** `["books"]` invalide toutes les entrées qui commencent par cette clé (listes, détails, emprunts). Seules celles **actives** (montées) sont rechargées tout de suite ; les autres sont marquées périmées.
- **Q11.3** Rendre est quasi certain de réussir (aucune règle ne le refuse) ; emprunter peut être refusé (409), donc on attend le serveur.
- **Q11.4** Annule les requêtes en cours sur cette clé : sinon une réponse en retard (avant la mutation) pourrait écraser le cache optimiste.
- **Q11.5** Le serveur reste indépendant de la langue/présentation ; le client peut traduire, changer les messages, internationaliser.

## Étape 12

- **Q12.1** Un seul : `schemas.ts` (type, formulaire, validation de la réponse).
- **Q12.2** Le client est contournable (requête directe) : le serveur est l'autorité. L'unicité dépend de la base entière, que le client ne voit pas.
- **Q12.3** Connexion : 2 champs, un statut d'envoi → Actions React 19. Ajout de livre : validation Zod par champ, erreurs serveur injectées sur un champ (`setError`), `isSubmitting` → React Hook Form.

## Étape 13

- **Q13.1** Avantage : on possède et peut modifier le code. Inconvénient : il faut maintenir/mettre à jour soi-même.
- **Q13.2** Headless = comportement et accessibilité sans style ; kit complet = composants stylés imposés.
- **Q13.3** Le CSS-in-JS runtime génère du CSS à l'exécution (coût CPU, hydratation). Tailwind génère le CSS au build : zéro coût runtime.

## Étape 14

- **Q14.1** MSW intercepte au niveau réseau : on teste `http.ts`, la validation Zod, le proxy d'erreurs, les codes HTTP. `vi.mock` remplacerait tout ça par du faux.
- **Q14.2** Rôle/label = ce que voit l'utilisateur ; ils testent aussi l'accessibilité, et ne cassent pas au moindre changement de CSS.
- **Q14.3** Isolation : le cache d'un test ne doit pas contaminer le suivant.
- **Q14.4** Unitaires : `format`, `schemas`, `search`. Intégration : pages avec routeur + Query + MSW. Reste en E2E (Playwright) : vrai navigateur, vrai serveur, parcours complet (connexion → emprunt → retour), lazy loading réel.

## Expérimentations

Vérifiées par moi (exécutées dans le projet) :

- **E1.4** `db-corrompu.json` : livre n°2 → « Année obligatoire » parce que `year` est une chaîne/absent dans le fichier (`z.number("…")` : le message personnalisé s'applique au type invalide). `check-db` : 30 livres valides sur la base saine, 3 refusés (n°2 année, n°5 genre, n°10 auteur) sur la corrompue.
- **E0.4** `/api/users` (via le proxy, port 5173) → 403 (je n'ai pas testé `localhost:3001/users` directement) ; le login renvoie l'utilisateur sans mot de passe (vérifié avec curl).
- **E8.1, E8.2** le lint refuse `@/features/books` depuis `shared/` et `@/features/books/api/queries` depuis une autre feature. Écart avec la config du sujet : le motif `@/features/*/*` ne couvre pas les imports plus profonds, j'ai ajouté `@/features/*/**`.

À observer vous-même dans le navigateur : E0.1–E0.3, E0.5, E2.x, E3.x, E4.x, E5.x, E6.x, E7.x, E9.x–E13.x. Pour chacune, notez ce que vous voyez avant de remettre le code en l'état.
