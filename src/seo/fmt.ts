/**
 * T40.5 (8-dic-2026): formatting helpers shared by every page family.
 * Before this module the same code lived in site.ts (esc, money, moneyL, intL, scoreL, range)
 * and the locale table was copied in t11.ts, t14.ts and t36.ts. Behaviour is byte-identical:
 * tools/t40/html_snapshot.py compares 281 local URLs before and after.
 *
 * Rules: prices are whole euros (no cents), review scores one decimal, integers grouped
 * per language (EN keeps "1,234"). No imports here, so any module can use it without cycles.
 */

/** Intl locale for each site language. */
export const NLOC: { [k in "en" | "es" | "de" | "fr" | "it" | "pt" | "da"]: string } & Record<
  string,
  string
> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };

/** HTML-escape text and attribute values (& < > " '). */
export const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

/** Euros without cents in the English format ("€1,234"); empty for missing values. */
export const money = (n?: number) =>
  n == null
    ? ""
    : new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }).format(n);

/** Integer with English grouping ("1,234"). */
export const fmtInt = (n?: number) => (n == null ? "" : n.toLocaleString("en-US"));

/** Euros without cents in the page language ("1.234 €" in es/de, "€1,234" in en). */
export const moneyL = (n: number | undefined, L: string) =>
  n == null
    ? ""
    : L === "en"
      ? money(n)
      : new Intl.NumberFormat(NLOC[L] ?? "en-GB", {
          style: "currency",
          currency: "EUR",
          maximumFractionDigits: 0,
        }).format(n);

/** Integer grouped in the page language. */
export const intL = (n: number | undefined, L: string) =>
  n == null ? "" : n.toLocaleString(L === "en" ? "en-US" : (NLOC[L] ?? "en-US"));

/** Review score with one decimal in the page language ("8,7" in es); "–" when missing. */
export const scoreL = (n: number | undefined, L: string) =>
  n == null
    ? "–"
    : n.toLocaleString(NLOC[L] ?? "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Date range of two ISO days in the page language ("10–12 nov 2026"). */
export const range = (a?: string, b?: string, L = "en") => {
  if (!a || !b) return "";
  const da = new Date(a + "T12:00:00Z"),
    db = new Date(b + "T12:00:00Z");
  // T1.39: local month names and order in every language ("10.–12. Nov. 2026", "10-12 nov 2026")
  if (L !== "en") {
    try {
      return new Intl.DateTimeFormat(NLOC[L] ?? "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).formatRange(da, db);
    } catch {
      /* fall back to the English form below */
    }
  }
  const m = db.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
  return `${da.getUTCDate()}–${db.getUTCDate()} ${m}`;
};

/** JSON for inline <script> blocks (escapes "<"). */
export const json = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");
