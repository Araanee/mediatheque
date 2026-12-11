import { z } from "zod";
import { http } from "@/shared/api/http.ts";
import { addDays, toIsoDate } from "@/shared/lib/format.ts";
import type { CatalogSearch } from "../search.ts";
import { BookPageSchema, BookSchema, type BookInput } from "./schemas.ts";

export function fetchBooks({ q, genre, sort, page }: CatalogSearch) {
  const params = new URLSearchParams({
    _page: String(page),
    _per_page: import.meta.env.VITE_PAGE_SIZE,
    _sort: sort,
  });
  if (q) params.set("title:contains", q);
  if (genre !== "tous") params.set("genre", genre);
  return http(`/books?${params}`, BookPageSchema);
}

export function fetchBook(id: string) {
  return http(`/books/${encodeURIComponent(id)}`, BookSchema);
}

export function fetchBorrowedBy(userId: string) {
  const params = new URLSearchParams({ borrowedBy: userId, _sort: "dueDate" });
  return http(`/books?${params}`, z.array(BookSchema));
}

const LOAN_DAYS = 21;

export function borrowBook(id: string, userId: string) {
  return http(`/books/${encodeURIComponent(id)}`, BookSchema, {
    method: "PATCH",
    body: JSON.stringify({
      borrowedBy: userId,
      dueDate: toIsoDate(addDays(new Date(), LOAN_DAYS)),
    }),
  });
}

export function returnBook(id: string) {
  return http(`/books/${encodeURIComponent(id)}`, BookSchema, {
    method: "PATCH",
    body: JSON.stringify({ borrowedBy: null, dueDate: null }),
  });
}

export function createBook(input: BookInput) {
  return http("/books", BookSchema, { method: "POST", body: JSON.stringify(input) });
}
