import { formatDate } from "@/shared/lib/format.ts";
import type { Book } from "../api/schemas.ts";

export function Availability({ book }: { book: Pick<Book, "borrowedBy" | "dueDate"> }) {
  if (book.borrowedBy === null) {
    return <p className="text-emerald-700">Disponible</p>;
  }
  return (
    <p className="text-muted-foreground">
      Emprunté{book.dueDate ? `, retour prévu le ${formatDate(book.dueDate)}` : ""}
    </p>
  );
}
