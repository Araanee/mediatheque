import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { server } from "@/test/server.ts";
import { renderApp } from "@/test/render-app.tsx";

describe("CatalogPage", () => {
  test("affiche le catalogue", async () => {
    renderApp("/catalogue");
    expect(await screen.findByRole("heading", { name: "Dune" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Le Petit Prince" })).toBeInTheDocument();
    expect(screen.getByText("4 livres")).toBeInTheDocument();
  });

  test("filtre par genre et écrit le filtre dans l'URL", async () => {
    const { user, router } = renderApp("/catalogue");
    await screen.findByRole("heading", { name: "Dune" });
    await user.selectOptions(screen.getByLabelText("Genre"), "sf");
    expect(await screen.findByText("2 livres")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Le Petit Prince" })).not.toBeInTheDocument();
    expect(router.state.location.search).toBe("?genre=sf");
  });

  test("relit le filtre depuis l'URL", async () => {
    renderApp("/catalogue?genre=sf&sort=-year");
    expect(await screen.findByText("2 livres")).toBeInTheDocument();
    expect(screen.getByLabelText("Genre")).toHaveValue("sf");
    expect(screen.getByLabelText("Tri")).toHaveValue("-year");
    const titles = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual(["Dune", "Fondation"]); // du plus récent au plus ancien
  });

  test("ignore une URL invalide au lieu de planter", async () => {
    renderApp("/catalogue?genre=poesie&page=-3&sort=prix");
    expect(await screen.findByText("4 livres")).toBeInTheDocument();
  });

  test("affiche une erreur quand le serveur répond 500", async () => {
    server.use(http.get("*/api/books", () => HttpResponse.json({ error: "boom" }, { status: 500 })));
    renderApp("/catalogue");
    expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger le catalogue.");
    expect(screen.getByRole("button", { name: "Réessayer" })).toBeInTheDocument();
  });

  test("une fiche inexistante affiche « Page introuvable »", async () => {
    renderApp("/catalogue/999");
    expect(await screen.findByRole("heading", { name: "Page introuvable" })).toBeInTheDocument();
    expect(screen.getByText("Ce livre n'existe pas.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Médiathèque" })).toBeInTheDocument(); // sous l'en-tête
  });

  test("une adresse inconnue affiche « Page introuvable »", async () => {
    renderApp("/nimportequoi");
    expect(await screen.findByText("Cette adresse ne mène nulle part.")).toBeInTheDocument();
  });
});
