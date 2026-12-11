// Usage : node scripts/check-db.ts [fichier]   (db.json par défaut)
import { readFileSync } from "node:fs";
import { z } from "zod";
import { BookSchema } from "../src/features/books/api/schemas.ts";

const file = process.argv[2] ?? "db.json";
const db: unknown = JSON.parse(readFileSync(file, "utf8"));
const books: unknown[] =
  typeof db === "object" && db !== null && "books" in db && Array.isArray(db.books)
    ? db.books
    : [];

let invalid = 0;
for (const [index, book] of books.entries()) {
  const result = BookSchema.safeParse(book);
  if (!result.success) {
    invalid++;
    const id = typeof book === "object" && book !== null && "id" in book ? book.id : index;
    console.log(`Livre n°${String(id)} refusé :\n${z.prettifyError(result.error)}\n`);
  }
}
console.log(`${file} : ${books.length - invalid} livres valides, ${invalid} refusés.`);
process.exitCode = invalid > 0 ? 1 : 0;
