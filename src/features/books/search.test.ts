import { describe, expect, test } from "vitest";
import { DEFAULT_PARAMS, parseCatalogSearch } from "./search.ts";

const parse = (query: string) => parseCatalogSearch(new URLSearchParams(query));

describe("parseCatalogSearch", () => {
  test("une URL vide donne les valeurs par défaut", () => {
    expect(parse("")).toEqual({ q: "", genre: "tous", sort: "title", page: 1 });
  });

  test("lit des valeurs valides", () => {
    expect(parse("q=dune&genre=sf&sort=-year&page=3")).toEqual({
      q: "dune",
      genre: "sf",
      sort: "-year",
      page: 3,
    });
  });

  test("remplace les valeurs invalides par les défauts", () => {
    expect(parse("genre=poesie&sort=prix&page=-3")).toEqual({
      q: "",
      genre: "tous",
      sort: "title",
      page: 1,
    });
    expect(parse("page=abc").page).toBe(1);
    expect(parse("page=2.5").page).toBe(1);
  });

  test("convertit la page en nombre et retire les espaces de la recherche", () => {
    expect(parse("page=2").page).toBe(2);
    expect(parse("q=%20%20fond%20").q).toBe("fond");
  });

  test("DEFAULT_PARAMS liste les valeurs par défaut en chaînes", () => {
    expect(DEFAULT_PARAMS).toEqual({ q: "", genre: "tous", sort: "title", page: "1" });
  });
});
