import { QueryClient } from "@tanstack/react-query";

// Créé hors de tout composant : une seule instance pour toute l'application.
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000 } },
});
