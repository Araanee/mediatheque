import { describe, expect, test } from "vitest";
import { addDays, daysUntil, formatDate, formatDueIn, toIsoDate } from "./format.ts";

const today = new Date(2026, 10, 25); // 25 novembre 2026, heure locale

describe("format", () => {
  test("formatDate écrit la date en français", () => {
    expect(formatDate("2026-12-09")).toBe("9 décembre 2026");
  });

  test("daysUntil : futur, passé, aujourd'hui", () => {
    expect(daysUntil("2026-12-09", today)).toBe(14);
    expect(daysUntil("2026-11-20", today)).toBe(-5);
    expect(daysUntil("2026-11-25", today)).toBe(0);
  });

  test("daysUntil ne dépend pas de l'heure de la journée", () => {
    expect(daysUntil("2026-11-26", new Date(2026, 10, 25, 23, 59))).toBe(1);
  });

  test("formatDueIn", () => {
    expect(formatDueIn("2026-11-26", today)).toBe("demain");
    expect(formatDueIn("2026-12-09", today)).toBe("dans 14 jours");
    expect(formatDueIn("2026-11-22", today)).toBe("il y a 3 jours");
  });

  test("addDays renvoie une nouvelle date sans modifier l'originale", () => {
    const start = new Date(2026, 10, 25);
    const result = addDays(start, 21);
    expect(result).not.toBe(start);
    expect(toIsoDate(start)).toBe("2026-11-25");
    expect(toIsoDate(result)).toBe("2026-12-16");
  });

  test("toIsoDate utilise les composantes locales (1er janvier, 0 h 30)", () => {
    expect(toIsoDate(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
  });
});
