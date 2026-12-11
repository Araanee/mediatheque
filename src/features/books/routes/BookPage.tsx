import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { useAuthStore } from "@/features/auth";
import { HttpError } from "@/shared/api/http.ts";
import { formatDueIn } from "@/shared/lib/format.ts";
import { Button } from "@/shared/ui/button.tsx";
import { useBorrowBook } from "../api/mutations.ts";
import { bookQueries } from "../api/queries.ts";
import { Availability } from "../components/Availability.tsx";
import { GenreBadge } from "../components/GenreBadge.tsx";

const BORROW_ERRORS: Record<string, string> = {
  already_borrowed: "Quelqu'un vient d'emprunter ce livre.",
  loan_limit: "Vous avez déjà 3 emprunts : rendez un livre d'abord.",
};

function borrowErrorMessage(error: Error): string {
  if (error instanceof HttpError && error.code && error.code in BORROW_ERRORS) {
    return BORROW_ERRORS[error.code] ?? "L'emprunt a échoué.";
  }
  return "L'emprunt a échoué, réessayez.";
}

export function BookPage() {
  const { bookId } = useParams();
  if (!bookId) throw new Error("Paramètre bookId manquant");
  const { data: book } = useSuspenseQuery(bookQueries.detail(bookId));
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const borrow = useBorrowBook();

  const borrowedByMe = user !== null && book.borrowedBy === user.id;
  const loginTarget = `/login?redirect=${encodeURIComponent(location.pathname)}`;

  return (
    <article className="grid gap-3">
      <Link to="/catalogue" className="w-fit underline underline-offset-4">
        &lt;- Retour au catalogue
      </Link>
      <h1 className="text-2xl font-bold">{book.title}</h1>
      <GenreBadge genre={book.genre} />
      <p>
        {book.author}, {book.year}
      </p>
      <Availability book={book} />

      {book.borrowedBy === null &&
        (user ? (
          <Button
            className="w-fit"
            disabled={borrow.isPending}
            onClick={() => borrow.mutate({ id: book.id, userId: user.id })}
          >
            {borrow.isPending ? "Emprunt…" : "Emprunter"}
          </Button>
        ) : (
          <Link to={loginTarget} className="w-fit underline underline-offset-4">
            Se connecter pour emprunter
          </Link>
        ))}
      {borrowedByMe && book.dueDate && (
        <p>Vous avez emprunté ce livre : à rendre {formatDueIn(book.dueDate)}.</p>
      )}
      {borrow.isError && (
        <p role="alert" className="text-destructive">
          {borrowErrorMessage(borrow.error)}
        </p>
      )}
    </article>
  );
}
