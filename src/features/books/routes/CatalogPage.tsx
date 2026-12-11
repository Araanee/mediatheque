import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { ErrorView } from "@/shared/ui/ErrorView.tsx";
import { Panel } from "@/shared/ui/Panel.tsx";
import { Spinner } from "@/shared/ui/Spinner.tsx";
import { bookQueries } from "../api/queries.ts";
import { BookGrid } from "../components/BookGrid.tsx";
import { CatalogFilters } from "../components/CatalogFilters.tsx";
import { Pagination } from "../components/Pagination.tsx";
import { DEFAULT_PARAMS, parseCatalogSearch, type CatalogSearch } from "../search.ts";

const pluralRules = new Intl.PluralRules("fr");

function formatCount(count: number): string {
  return `${count} ${pluralRules.select(count) === "one" ? "livre" : "livres"}`;
}

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);
  const { data, isPending, isError, refetch, isPlaceholderData } = useQuery(
    bookQueries.list(search),
  );

  function changeSearch(
    changes: Partial<Record<keyof CatalogSearch, string>>,
    { replace = false }: { replace?: boolean } = {},
  ) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(changes)) {
          if (value === "" || value === DEFAULT_PARAMS[key]) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace },
    );
  }

  return (
    <Panel title="Catalogue">
      <CatalogFilters search={search} onChange={changeSearch} />
      {isPending ? (
        <Spinner />
      ) : isError ? (
        <ErrorView message="Impossible de charger le catalogue." onRetry={() => void refetch()} />
      ) : (
        <>
          <p aria-live="polite">{formatCount(data.items)}</p>
          <div className={isPlaceholderData ? "opacity-50 transition-opacity" : undefined}>
            <BookGrid books={data.data} />
          </div>
          <Pagination
            page={search.page}
            pages={data.pages}
            onPageChange={(page) => changeSearch({ page: String(page) })}
          />
        </>
      )}
    </Panel>
  );
}
