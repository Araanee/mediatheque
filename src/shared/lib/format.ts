// Les formateurs Intl sont coûteux à créer : on les crée une seule fois.
const DAY_MS = 24 * 60 * 60 * 1000;

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeZone: "UTC", // "2026-12-09" est lu comme minuit UTC : on l'affiche en UTC
});

const relativeFormatter = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

/** "2026-12-09" -> "9 décembre 2026" */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

/** Nombre de jours entre aujourd'hui (jour local) et la date ISO : négatif si passée. */
export function daysUntil(isoDate: string, today: Date = new Date()): number {
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((new Date(isoDate).getTime() - todayUtc) / DAY_MS);
}

/** "demain", "dans 14 jours", "il y a 3 jours" */
export function formatDueIn(isoDate: string, today: Date = new Date()): string {
  return relativeFormatter.format(daysUntil(isoDate, today), "day");
}

/** Renvoie une NOUVELLE date : l'argument n'est pas modifié. */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** "2026-12-16" à partir des composantes LOCALES (toISOString passerait par UTC). */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
