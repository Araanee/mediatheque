import { describe, expect, test } from "vitest";
import { z } from "zod";
import { BookInputSchema, isValidIsbn13 } from "./schemas.ts";

describe("isValidIsbn13", () => {
  test("accepte une clé de contrôle correcte", () => {
    expect(isValidIsbn13("9782253063339")).toBe(true);
  });

  test("refuse une clé fausse, une mauvaise longueur et du texte", () => {
    expect(isValidIsbn13("9782253063338")).toBe(false);
    expect(isValidIsbn13("978225306333")).toBe(false);
    expect(isValidIsbn13("97822530633ab")).toBe(false);
  });
});

describe("BookInputSchema", () => {
  const valid = {
    isbn: "9782253063339",
    title: " Les Fourmis ",
    author: "Bernard Werber",
    genre: "roman",
    year: 1991,
  };

  test("accepte une saisie valide et retire les espaces", () => {
    expect(BookInputSchema.parse(valid).title).toBe("Les Fourmis");
  });

  test("renvoie les messages en français", () => {
    const result = BookInputSchema.safeParse({
      isbn: "123",
      title: "  ",
      author: "",
      genre: "roman",
      year: Number.NaN,
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    const { fieldErrors } = z.flattenError(result.error);
    expect(fieldErrors.title).toEqual(["Titre obligatoire"]);
    expect(fieldErrors.author).toEqual(["Auteur obligatoire"]);
    expect(fieldErrors.isbn).toContain("L'ISBN compte 13 chiffres");
    expect(fieldErrors.year).toEqual(["Année obligatoire"]);
  });

  test("refuse une clé de contrôle invalide", () => {
    const result = BookInputSchema.safeParse({ ...valid, isbn: "9782253063338" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(z.flattenError(result.error).fieldErrors.isbn).toEqual(["Clé de contrôle invalide"]);
  });

  test("refuse une année future ou antérieure à 1450", () => {
    expect(BookInputSchema.safeParse({ ...valid, year: 1449 }).success).toBe(false);
    expect(BookInputSchema.safeParse({ ...valid, year: new Date().getFullYear() + 1 }).success).toBe(false);
  });
});
