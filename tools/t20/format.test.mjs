// T20.48 and T20.25 (27-nov-2026): unit tests for the shared format helpers and the Intl formats of the 7 languages.
// Run: npm run test:format   (bundles the TypeScript sources with rolldown, like tools/t13/ld13.test.mjs)
import { rolldown } from "rolldown";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";
// files imported with ?raw (client scripts) become plain strings, as in the Vite build
const raw = { name: "raw", resolveId(id, imp) { if (id.endsWith("?raw")) return "\0raw:" + resolve(dirname(imp), id.slice(0, -4)); },
  load(id) { if (id.startsWith("\0raw:")) return "export default " + JSON.stringify(readFileSync(id.slice(5), "utf8")); } };

const dir = mkdtempSync(join(tmpdir(), "fmt20-"));
async function load(rel) {
  const b = await rolldown({ input: new URL(rel, import.meta.url).pathname, platform: "node", logLevel: "silent", plugins: [raw] });
  const out = join(dir, rel.replace(/\W+/g, "_"));
  await b.write({ dir: out, format: "esm", entryFileNames: "index.mjs" });
  return import(join(out, "index.mjs"));
}
const { plural } = await load("../../src/seo/organic.ts");
const { addDays } = await load("../../src/seo/events.ts");
const { hhmm, norm } = await load("../../src/seo/t13.ts");
const { T, LANGS, isLang } = await load("../../src/seo/i18n.ts");
rmSync(dir, { recursive: true, force: true });

let n = 0;
const t = (name, f) => { f(); n++; console.log("ok", name); };
// same table as NLOC in src/seo/site.ts
const NLOC = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
const sp = (s) => s.replace(/[  ]/g, " ");
const moneyL = (v, L) => sp(new Intl.NumberFormat(NLOC[L], { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v));
const scoreL = (v, L) => v.toLocaleString(NLOC[L], { minimumFractionDigits: 1, maximumFractionDigits: 1 });

t("plural: singular and plural in 7 languages", () => {
  const want = { en: ["City", "Cities"], es: ["ciudad", "ciudades"], de: ["Stadt", "Städte"], fr: ["ville", "villes"], it: ["città", "città"], pt: ["cidade", "cidades"], da: ["by", "byer"] };
  for (const L of LANGS) { assert.equal(plural(L, 1), want[L][0], L); assert.equal(plural(L, 2), want[L][1], L); assert.equal(plural(L, 0), want[L][1], L + " zero"); }
});
t("plural rules match Intl.PluralRules for 1, 2, 5, 21, 100", () => {
  // 0 is left out on purpose: French and Portuguese CLDR use the singular for 0 ("0 ville"); the site never shows 0 cities
  for (const L of LANGS) for (const k of [1, 2, 5, 21, 100]) {
    if (L === "it") continue; // città does not change
    const one = new Intl.PluralRules(NLOC[L]).select(k) === "one";
    assert.equal(plural(L, k) === plural(L, 1), one, `${L} ${k}`);
  }
});
t("addDays crosses months and years", () => {
  assert.equal(addDays("2026-11-27", 1), "2026-11-28");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
});
t("hhmm reads check-in times", () => { assert.equal(hhmm("From 15:00"), "15:00"); assert.equal(hhmm("11:30 AM"), "11:30"); assert.equal(hhmm("12:00 PM"), "12:00"); assert.equal(hhmm("n/a"), undefined); });
t("norm collapses spaces and case", () => { assert.equal(norm("  Hotel   ELIDE "), "hotel elide"); });
t("money: euro without decimals in each language", () => {
  const want = { en: "€1,234", es: "1234 €", de: "1.234 €", fr: "1 234 €", it: "1234 €", pt: "1234 €", da: "1.234 €" };
  for (const L of LANGS) assert.equal(moneyL(1234, L), want[L], L);
  for (const L of LANGS) assert.ok(!/NaN|undefined/.test(moneyL(71, L)), L);
});
t("score: one decimal with the local separator", () => {
  for (const L of LANGS) assert.equal(scoreL(8.1, L), L === "en" ? "8.1" : "8,1", L);
  for (const L of LANGS) assert.equal(scoreL(9, L), L === "en" ? "9.0" : "9,0", L);
});
t("dates: month names in the page language", () => {
  const d = new Date("2026-12-18T12:00:00Z");
  const want = { en: "Dec", es: "dic", de: "Dez", fr: "déc", it: "dic", pt: "dez", da: "dec" };
  for (const L of LANGS) assert.ok(new Intl.DateTimeFormat(NLOC[L], { month: "short", timeZone: "UTC" }).format(d).toLowerCase().startsWith(want[L].toLowerCase()), L);
});
t("glossary: each language has its own pick labels (T20.22)", () => {
  const want = { en: "Luxury", es: "Lujo", de: "Luxus", fr: "Luxe", it: "Lusso", pt: "Luxo", da: "Luksus" };
  for (const L of LANGS) {
    assert.equal(T[L].cat.Luxury, want[L], L);
    assert.ok(T[L].cat.Budget && T[L].cat["Best Value"] && T[L].cat.Upscale, L);
    if (L !== "en") assert.notEqual(T[L].cat["Best Value"], "Best Value", L);
  }
  assert.ok(isLang("da") && !isLang("nl"));
});
t("no em dash in any interface string", () => {
  const walk = (o, p) => { for (const [k, v] of Object.entries(o)) { if (typeof v === "string") assert.ok(!v.includes("—"), p + "." + k); else if (v && typeof v === "object") walk(v, p + "." + k); } };
  for (const L of LANGS) walk(T[L], L);
});
console.log(`${n} tests passed`);
