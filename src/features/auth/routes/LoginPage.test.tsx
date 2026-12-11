import { screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { renderApp } from "@/test/render-app.tsx";

describe("LoginPage", () => {
  test("page privée -> connexion -> retour sur la page demandée", async () => {
    const { user, router } = renderApp("/emprunts");
    await screen.findByRole("heading", { name: "Connexion" });
    expect(router.state.location.search).toBe("?redirect=%2Femprunts");

    await user.type(screen.getByLabelText("E-mail"), "lea@mediatheque.fr");
    await user.type(screen.getByLabelText("Mot de passe"), "lea");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByRole("heading", { name: "Mes emprunts" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/emprunts");
    expect(screen.getByText("Léa Martin")).toBeInTheDocument();
  });

  test("mauvais mot de passe : erreur affichée et e-mail conservé", async () => {
    const { user } = renderApp("/login");
    await user.type(screen.getByLabelText("E-mail"), "lea@mediatheque.fr");
    await user.type(screen.getByLabelText("Mot de passe"), "faux");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByText("Email ou mot de passe incorrect.")).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveValue("lea@mediatheque.fr");
  });

  test("refuse une redirection vers un autre site", async () => {
    const { user, router } = renderApp("/login?redirect=https://example.com");
    await user.type(screen.getByLabelText("E-mail"), "lea@mediatheque.fr");
    await user.type(screen.getByLabelText("Mot de passe"), "lea");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    await screen.findByRole("heading", { name: "Catalogue" });
    expect(router.state.location.pathname).toBe("/catalogue");
  });
});
