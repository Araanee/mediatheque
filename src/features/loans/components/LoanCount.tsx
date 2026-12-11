import { useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/features/auth";
import { bookQueries } from "@/features/books";

/** Le nombre d'emprunts est une donnée serveur : il vit dans le cache de Query, pas dans Zustand. */
export function LoanCount() {
  const user = useCurrentUser();
  const { data } = useQuery(bookQueries.borrowedBy(user.id));
  return data ? (
    <span className="ml-1 rounded-full bg-primary px-2 text-xs text-primary-foreground">
      {data.length}
    </span>
  ) : null;
}
