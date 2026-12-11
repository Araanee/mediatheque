import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter } from "react-router";
import { App } from "@/app/App.tsx";
import { createRoutes } from "@/app/router.tsx";
import { useAuthStore, type User } from "@/features/auth";

export function renderApp(url: string, { user }: { user?: User } = {}) {
  if (user) useAuthStore.setState({ user });

  // Un client neuf par test : aucun cache ne fuit d'un test à l'autre, et pas de retry
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(createRoutes(queryClient), { initialEntries: [url] });

  render(<App queryClient={queryClient} router={router} />);
  return { router, queryClient, user: userEvent.setup() };
}
