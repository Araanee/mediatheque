import { screen, waitFor, within } from "@testing-library/react";
import { HttpResponse, delay, http } from "msw";
import { describe, expect, test } from "vitest";
import { lea } from "@/test/handlers.ts";
import { renderApp } from "@/test/render-app.tsx";
import { server } from "@/test/server.ts";

function rowOf(title: string) {
  const row = screen.getByRole("link", { name: title }).closest("li");
  if (!row) throw new Error(`Ligne introuvable : ${title}`);
  return row;
}

describe("LoansPage", () => {
  test("liste les emprunts, dont celui en retard", async () => {
    renderApp("/emprunts", { user: lea });
    await screen.findByRole("heading", { name: "Mes emprunts" });
    expect(rowOf("Fondation")).toBeInTheDocument();
    expect(within(rowOf("Les Misérables")).getByText(/En retard/)).toBeInTheDocument();
  });

  test("le retour est optimiste : le livre disparaît avant la réponse du serveur", async () => {
    server.use(
      http.patch("*/api/books/:id", async () => {
        await delay("infinite"); // le serveur ne répond jamais
        return HttpResponse.json({});
      }),
    );
    const { user } = renderApp("/emprunts", { user: lea });
    await screen.findByRole("heading", { name: "Mes emprunts" });

    await user.click(within(rowOf("Fondation")).getByRole("button", { name: "Rendre" }));

    await waitFor(() => expect(screen.queryByRole("link", { name: "Fondation" })).not.toBeInTheDocument());
    expect(screen.getByRole("link", { name: "Les Misérables" })).toBeInTheDocument();
  });

  test("si le retour échoue, le livre revient dans la liste", async () => {
    server.use(http.patch("*/api/books/:id", () => HttpResponse.json({ error: "boom" }, { status: 500 })));
    const { user } = renderApp("/emprunts", { user: lea });
    await screen.findByRole("heading", { name: "Mes emprunts" });

    await user.click(within(rowOf("Fondation")).getByRole("button", { name: "Rendre" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Le retour a échoué : le livre est revenu dans la liste.");
    expect(await screen.findByRole("link", { name: "Fondation" })).toBeInTheDocument();
  });
});
