import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { CatalogSearch } from "../search.ts";
import { fetchBook, fetchBooks, fetchBorrowedBy } from "./books.ts";

const ALL = ["books"] as const;

export const bookQueries = {
  all: () => ALL,
  list: (search: CatalogSearch) =>
    queryOptions({
      queryKey: [...ALL, "list", search],
      queryFn: () => fetchBooks(search),
      placeholderData: keepPreviousData,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...ALL, "detail", id],
      queryFn: () => fetchBook(id),
    }),
  borrowedBy: (userId: string) =>
    queryOptions({
      queryKey: [...ALL, "borrowedBy", userId],
      queryFn: () => fetchBorrowedBy(userId),
    }),
};
