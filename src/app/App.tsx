import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { ComponentProps } from "react";
import { RouterProvider } from "react-router/dom";

type Props = {
  queryClient: QueryClient;
  router: ComponentProps<typeof RouterProvider>["router"];
  devtools?: boolean;
};

export function App({ queryClient, router, devtools = false }: Props) {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {devtools && <ReactQueryDevtools buttonPosition="bottom-left" />}
    </QueryClientProvider>
  );
}
