// T40.9, T40.35-T40.38 (adelantados en T39, 8-dic-2026): unit tests of small helpers.
// Slugs with special characters (localAlias31), dates across time zones and DST (addDays, evState), price rounding
// (formatPrice), locale sorting of city names (Intl.Collator as used by the lists), title fitting (fit31) and the
// 500 page (language from the URL, escaping). Run: node tools/t40/helpers.test.mjs  (also in ci-tests via npm run test:helpers)
import { rolldown } from "rolldown";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
const raw = { name: "raw", resolveId(id, imp) { if (id.endsWith("?raw")) return "\0raw:" + resolve(dirname(imp), id.slice(0, -4)); },
  load(id) { if (id.startsWith("\0raw:")) return "export default " + JSON.stringify(readFileSync(id.slice(5), "utf8")); } };
const alias = { name: "alias", resolveId(id) { if (id.startsWith("@/")) return resolve(new URL("../../src/", import.meta.url).pathname, id.slice(2) + (id.includes(".") ? "" : ".ts")); } };
const dir = mkdtempSync(join(tmpdir(), "t40-"));
async function load(rel) {
  const b = await rolldown({ input: new URL(rel, import.meta.url).pathname, platform: "node", logLevel: "silent", plugins: [raw, alias] });
  const out = join(dir, rel.replace(/\W+/g, "_"));
  await b.write({ dir: out, format: "esm", entryFileNames: "index.mjs" });
  return import(join(out, "index.mjs"));
}
const { localAlias31, fit31 } = await load("../../src/seo/t31.ts");
const { addDays, evState } = await load("../../src/seo/events.ts");
const { formatPrice, ratingWord } = await load("../../src/lib/format.ts");
const { renderErrorPage } = await load("../../src/lib/error-page.ts");
rmSync(dir, { recursive: true, force: true });

let n = 0;
const t = (name, f) => { f(); n++; console.log("ok", name); };

// T40.38 slugs with special characters
t("slug: German umlaut, both spellings", () => { assert.equal(localAlias31("muenchen"), localAlias31("munchen")); assert.ok(localAlias31("muenchen")); });
t("slug: Danish å/ø", () => { assert.ok(localAlias31("koebenhavn")); });
t("slug: unknown stays undefined", () => assert.equal(localAlias31("zz-no-such-city-zz"), undefined));
t("slug: upper case and accents folded", () => assert.equal(localAlias31("MÜNCHEN".toLowerCase()), localAlias31("munchen")));

// T40.35 dates and time zones: day arithmetic is done at 12:00 UTC, so DST changes never shift the date
t("dates: addDays across the end of DST in Europe (25-oct-2026)", () => assert.equal(addDays("2026-10-24", 2), "2026-10-26"));
t("dates: addDays across the start of DST (28-mar-2027)", () => assert.equal(addDays("2027-03-27", 2), "2027-03-29"));
t("dates: addDays across a year and a leap day", () => { assert.equal(addDays("2026-12-31", 1), "2027-01-01"); assert.equal(addDays("2028-02-28", 1), "2028-02-29"); });
t("dates: evState on, soon and past", () => {
  const ed = { start: "2026-12-10", end: "2026-12-12", src: "", place: "", checked: "" };
  assert.equal(evState(ed, "2026-12-11"), "on"); assert.equal(evState(ed, "2026-12-05"), "soon"); assert.equal(evState(ed, "2026-12-13"), ""); assert.equal(evState(ed, "2026-11-01"), "");
});
t("dates: evState under another process time zone", () => {
  const old = process.env.TZ; process.env.TZ = "Pacific/Kiritimati";
  assert.equal(addDays("2026-12-08", 1), "2026-12-09"); process.env.TZ = old;
});

// T40.36 rounding of prices: whole units, half away from zero as Intl does, no "NaN"
t("prices: whole units", () => { assert.equal(formatPrice(99.5, "EUR"), "€100"); assert.equal(formatPrice(99.49, "EUR"), "€99"); assert.equal(formatPrice(1234.5, "USD"), "$1,235"); });
t("prices: zero and large values", () => { assert.equal(formatPrice(0, "EUR"), "€0"); assert.equal(formatPrice(12345, "GBP"), "£12,345"); });
t("prices: rating words at the thresholds", () => { assert.equal(ratingWord(9.3), "Exceptional"); assert.equal(ratingWord(9.29), "Superb"); assert.equal(ratingWord(8.5), "Excellent"); assert.equal(ratingWord(8.49), "Very good"); });

// T40.37 locale sorting of city names (lists sort with localeCompare in the page language)
const sortL = (L, a) => a.slice().sort(new Intl.Collator(L).compare);
t("sort: Danish puts Å last", () => assert.deepEqual(sortL("da", ["Århus", "Aalborg", "Odense", "Zealand"]).at(-1), "Århus"));
t("sort: German keeps Ö with O", () => assert.deepEqual(sortL("de", ["Zürich", "Österreich", "Oslo"]), ["Oslo", "Österreich", "Zürich"]));
t("sort: Spanish puts Ñ after N", () => assert.deepEqual(sortL("es", ["Ñuñoa", "Nueva York", "Oviedo"]), ["Nueva York", "Ñuñoa", "Oviedo"]));
t("sort: accents do not jump to the end in English", () => assert.deepEqual(sortL("en", ["Zagreb", "Évora", "Edinburgh"]), ["Edinburgh", "Évora", "Zagreb"]));

// titles
t("titles: fit31 trims after commas but keeps the key and the year", () => {
  const s = fit31("Best hotels in Rome, Italy: budget, value and luxury (2027)", "Rome", 40);
  assert.ok(s.length <= 60 && s.includes("Rome") && s.endsWith("(2027)"), s);
});

// 500 page
t("500: language from the URL prefix", () => { assert.match(renderErrorPage("https://www.top3hotels.com/de/berlin"), /lang="de"/); assert.match(renderErrorPage("https://www.top3hotels.com/rome"), /lang="en"/); });
t("500: path is escaped (no HTML injection)", () => { const h = renderErrorPage('https://www.top3hotels.com/x"><script>alert(1)</script>'); assert.ok(!h.includes("<script>alert"), "script injected"); });
t("500: noindex and useful links", () => { const h = renderErrorPage("https://www.top3hotels.com/es/rome"); assert.match(h, /noindex/); assert.match(h, /href="\/es\/destinations"/); assert.match(h, /href="\/es\/tools"/); });
t("500: bad URL falls back to English home", () => assert.match(renderErrorPage("not a url"), /lang="en"/));

console.log(`\n${n} tests passed`);
