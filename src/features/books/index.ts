// API publique de la feature : le reste de l'application n'importe que d'ici.
export { bookQueries } from "./api/queries.ts";
export { useReturnBook } from "./api/mutations.ts";
export type { Book } from "./api/schemas.ts";
export { GenreBadge } from "./components/GenreBadge.tsx";
export { CatalogPage } from "./routes/CatalogPage.tsx";
export { BookPage } from "./routes/BookPage.tsx";
export { bookLoader } from "./routes/book-loader.ts";
// Chargée à la demande (React.lazy) : AdminPage n'est donc pas exportée statiquement.
export const loadAdminPage = () => import("./routes/AdminPage.tsx");
