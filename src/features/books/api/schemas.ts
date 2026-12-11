import { z } from "zod";

export const GENRES = [
  "roman",
  "policier",
  "sf",
  "fantasy",
  "bd",
  "jeunesse",
  "essai",
] as const;

export type Genre = (typeof GENRES)[number];

export const GENRE_LABELS = {
  roman: "Roman",
  policier: "Policier",
  sf: "Science-fiction",
  fantasy: "Fantasy",
  bd: "Bande dessinée",
  jeunesse: "Jeunesse",
  essai: "Essai",
} satisfies Record<Genre, string>;

/** ISBN-13 : somme pondérée 1,3,1,3… des 12 premiers chiffres, le 13e est la clé. */
export function isValidIsbn13(isbn: string): boolean {
  if (!/^\d{13}$/.test(isbn)) return false;
  const digits = [...isbn].map(Number);
  const sum = digits
    .slice(0, 12)
    .reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 1 : 3), 0);
  return digits[12] === (10 - (sum % 10)) % 10;
}

/** Ce que saisit le formulaire d'ajout. */
export const BookInputSchema = z.object({
  isbn: z
    .string()
    .trim()
    .regex(/^\d{13}$/, "L'ISBN compte 13 chiffres")
    .refine(isValidIsbn13, "Clé de contrôle invalide"),
  title: z.string().trim().min(1, "Titre obligatoire"),
  author: z.string().trim().min(1, "Auteur obligatoire"),
  genre: z.enum(GENRES, "Genre inconnu"),
  year: z
    .number("Année obligatoire")
    .int()
    .min(1450)
    .max(new Date().getFullYear()),
});

/** Ce que renvoie l'API : la saisie, plus ce que décide le serveur. */
export const BookSchema = BookInputSchema.extend({
  id: z.string(),
  borrowedBy: z.string().nullable(),
  dueDate: z.iso.date().nullable(),
});

export type BookInput = z.infer<typeof BookInputSchema>;
export type Book = z.infer<typeof BookSchema>;

export const BookPageSchema = z.object({
  data: z.array(BookSchema),
  items: z.number(),
  pages: z.number(),
});
