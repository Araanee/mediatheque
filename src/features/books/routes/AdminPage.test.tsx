import { screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { admin, lea } from "@/test/handlers.ts";
import { renderApp } from "@/test/render-app.tsx";

async function openForm(user: ReturnType<typeof renderApp>["user"]) {
  await user.click(await screen.findByRole("button", { name: "Nouveau livre" }));
  return screen.findByRole("dialog");
}

describe("AdminPage", () => {
  test("un lecteur est redirigé vers le catalogue", async () => {
    const { router } = renderApp("/admin", { user: lea });
    expect(await screen.findByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/catalogue");
  });

  test("affiche les champs invalides", async () => {
    const { user } = renderApp("/admin", { user: admin });
    await openForm(user);
    await user.click(screen.getByRole("button", { name: "Ajouter" }));

    expect(await screen.findByText("Titre obligatoire")).toBeInTheDocument();
    expect(screen.getByText("Auteur obligatoire")).toBeInTheDocument();
    expect(screen.getByText("L'ISBN compte 13 chiffres")).toBeInTheDocument();
    expect(screen.getByText("Année obligatoire")).toBeInTheDocument();
  });

  test("refuse un ISBN déjà au catalogue (erreur du serveur sur le champ)", async () => {
    const { user } = renderApp("/admin", { user: admin });
    await openForm(user);
    await user.type(screen.getByLabelText("Titre"), "Dune bis");
    await user.type(screen.getByLabelText("Auteur"), "Frank Herbert");
    await user.type(screen.getByLabelText("ISBN"), "9782625276015"); // celui de Dune
    await user.type(screen.getByLabelText("Année"), "1965");
    await user.click(screen.getByRole("button", { name: "Ajouter" }));

    expect(await screen.findByText("Cet ISBN est déjà au catalogue")).toBeInTheDocument();
    expect(screen.getByLabelText("ISBN")).toHaveAttribute("aria-invalid", "true");
  });

  test("crée un livre puis ouvre sa fiche", async () => {
    const { user, router } = renderApp("/admin", { user: admin });
    await openForm(user);
    await user.type(screen.getByLabelText("Titre"), "Les Fourmis");
    await user.type(screen.getByLabelText("Auteur"), "Bernard Werber");
    await user.type(screen.getByLabelText("ISBN"), "9782253063339");
    await user.type(screen.getByLabelText("Année"), "1991");
    await user.click(screen.getByRole("button", { name: "Ajouter" }));

    expect(await screen.findByRole("heading", { name: "Les Fourmis" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/catalogue/5");
  });
});
