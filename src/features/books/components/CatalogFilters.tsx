import { GENRES, GENRE_LABELS } from "../api/schemas.ts";
import { SORTS, type CatalogSearch } from "../search.ts";

const SORT_LABELS = {
  title: "Titre (A → Z)",
  "-year": "Plus récents",
} satisfies Record<(typeof SORTS)[number], string>;

type Changes = Partial<Record<keyof CatalogSearch, string>>;

type Props = {
  search: CatalogSearch;
  onChange: (changes: Changes, options?: { replace?: boolean }) => void;
};

const fieldClass = "rounded-md border bg-background px-2 py-1";

// Les filtres écrivent des chaînes ; la page les valide en relisant l'URL.
export function CatalogFilters({ search, onChange }: Props) {
  return (
    <form
      className="flex flex-wrap gap-4"
      role="search"
      onSubmit={(event) => event.preventDefault()}
    >
      <label className="grid gap-1 text-sm">
        <span>Titre</span>
        <input
          type="search"
          name="q"
          className={fieldClass}
          value={search.q}
          onChange={(event) => onChange({ q: event.target.value, page: "1" }, { replace: true })}
        />
      </label>
      <label className="grid gap-1 text-sm">
        <span>Genre</span>
        <select
          name="genre"
          className={fieldClass}
          value={search.genre}
          onChange={(event) => onChange({ genre: event.target.value, page: "1" })}
        >
          <option value="tous">Tous les genres</option>
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        <span>Tri</span>
        <select
          name="sort"
          className={fieldClass}
          value={search.sort}
          onChange={(event) => onChange({ sort: event.target.value, page: "1" })}
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}
