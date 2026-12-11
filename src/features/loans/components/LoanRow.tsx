import { Link } from "react-router";
import { GenreBadge, type Book } from "@/features/books";
import { daysUntil, formatDate, formatDueIn } from "@/shared/lib/format.ts";
import { cn } from "@/shared/lib/utils.ts";
import { Button } from "@/shared/ui/button.tsx";

type Props = { book: Book; onReturn: () => void };

export function LoanRow({ book, onReturn }: Props) {
  const dueDate = book.dueDate;
  const late = dueDate !== null && daysUntil(dueDate) < 0;

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-xl border p-3">
      <Link to={`/catalogue/${book.id}`} className="font-semibold underline underline-offset-4">
        {book.title}
      </Link>
      <GenreBadge genre={book.genre} />
      {dueDate && (
        <span className={cn("text-sm", late ? "text-red-600" : "text-muted-foreground")}>
          {late ? "En retard : " : "À rendre "}
          {formatDueIn(dueDate)} ({formatDate(dueDate)})
        </span>
      )}
      <Button variant="outline" size="sm" className="ml-auto" onClick={onReturn}>
        Rendre
      </Button>
    </li>
  );
}
