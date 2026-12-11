import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowBook, createBook, returnBook } from "./books.ts";
import { bookQueries } from "./queries.ts";
import type { BookInput } from "./schemas.ts";

export function useBorrowBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) => borrowBook(id, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}

/** Mutation optimiste : le livre quitte la liste tout de suite, et revient si le serveur refuse. */
export function useReturnBook(userId: string) {
  const queryClient = useQueryClient();
  const key = bookQueries.borrowedBy(userId).queryKey;
  return useMutation({
    mutationFn: (bookId: string) => returnBook(bookId),
    onMutate: async (bookId) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      // filter crée un nouveau tableau : on ne mute jamais le cache
      queryClient.setQueryData(key, (books) => books?.filter((book) => book.id !== bookId));
      return { previous };
    },
    onError: (_error, _bookId, context) => {
      queryClient.setQueryData(key, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BookInput) => createBook(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}
