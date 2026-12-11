import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/shared/ui/button.tsx";
import { bookQueries } from "../api/queries.ts";
import type { Book } from "../api/schemas.ts";
import { Availability } from "./Availability.tsx";
import { GenreBadge } from "./GenreBadge.tsx";

export function BookCard({ book }: { book: Book }) {
  const [showDetails, setShowDetails] = useState(false);
  const queryClient = useQueryClient();
  // On précharge la fiche dès l'intention (survol ou focus clavier).
  const prefetch = () => void queryClient.prefetchQuery(bookQueries.detail(book.id));

  return (
    <article className="grid content-start gap-2 rounded-xl border p-4">
      <h2 className="font-semibold">{book.title}</h2>
      <GenreBadge genre={book.genre} />
      <p>{book.author}</p>
      <Availability book={book} />
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        aria-expanded={showDetails}
        onClick={() => setShowDetails(!showDetails)}
      >
        {showDetails ? "Moins d'infos" : "Plus d'infos"}
      </Button>
      {showDetails && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-2 text-sm">
          <dt className="text-muted-foreground">Année</dt>
          <dd>{book.year}</dd>
          <dt className="text-muted-foreground">ISBN</dt>
          <dd>{book.isbn}</dd>
        </dl>
      )}
      <Link
        to={`/catalogue/${book.id}`}
        className="text-primary underline underline-offset-4"
        onMouseEnter={prefetch}
        onFocus={prefetch}
      >
        Voir la fiche
      </Link>
    </article>
  );
}
