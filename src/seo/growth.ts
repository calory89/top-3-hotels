import { nicheLlms } from "./niche";
import { niche2Llms } from "./niche2";
import { niche3Llms } from "./niche3";
/* Growth pages: open data, llms.txt, price index and press-ready data pages.
   Everything here is computed from the same catalogue the city pages use. Nothing is invented:
   prices are the stored reference rates (2 nights, 2 adults, 10 to 12 Nov 2026), scores and review counts come from Booking.com snapshots. */
import { arrow32 } from "./t32";
import { data, cityData, esc, money, moneyL, scoreL, P, page, SITE, type Hotel } from "./site";
import { fit31 } from "./t31";
import { CONTENT_DATE, NEAR_MAX_KM, countryLocal, plural, cityName } from "./organic";
import type { Lang } from "./i18n";
import { wdSight } from "./t13";
import { citeBlock } from "./t13b";
import { bkBtn } from "./bk";
import { TX5, TT5, TD5, TF5 } from "./growth-i18n";
import { LOC } from "./filter-i18n";
import SIGHTS_I18N from "../generated/sights-i18n.json";
import { C4DATA } from "./city4";
import { EVENTS, nextEd } from "./events";
import { regionsLlms } from "./t12";
import { t12bLlms } from "./t12b";
import { LLMS14, countryMedians14 } from "./t14";
import { llmsHubs32, LOC32, TOP300_32 } from "./t32";
import { iso34 } from "./t34";
/** T7.8/T7.12/T7.13/T7.32-T7.34: inline labels in every language. */
const G5: Record<string, { cities: string; median: string; dlAll: string; allIn: (c: string) => string; cheapest: string; hotels: string; esc: (c: string, n: string, s: string, p: string) => string }> = {
  en: { cities: "cities", median: "median budget pick", dlAll: "Download all the data", allIn: (c) => `All our cities in ${c}`, cheapest: "Cheapest", hotels: "hotels", esc: (c, n, s, p) => `Escaping to ${c}: ${n}, rated ${s}, ${p} a night` },
  es: { cities: "ciudades", median: "mediana del hotel económico", dlAll: "Descargar todos los datos", allIn: (c) => `Todas las ciudades de ${c}`, cheapest: "Más barato", hotels: "hoteles", esc: (c, n, s, p) => `Me escapo a ${c}: ${n}, nota ${s}, ${p} la noche` },
  de: { cities: "Städte", median: "Median des günstigen Hotels", dlAll: "Alle Daten herunterladen", allIn: (c) => `Alle unsere Städte in ${c}`, cheapest: "Am günstigsten", hotels: "Hotels", esc: (c, n, s, p) => `Ich fahre nach ${c}: ${n}, Bewertung ${s}, ${p} pro Nacht` },
  fr: { cities: "villes", median: "médiane de l'hôtel petit budget", dlAll: "Télécharger toutes les données", allIn: (c) => `Toutes nos villes : ${c}`, cheapest: "Le moins cher", hotels: "hôtels", esc: (c, n, s, p) => `Je pars à ${c} : ${n}, note ${s}, ${p} la nuit` },
  it: { cities: "città", median: "mediana dell'hotel economico", dlAll: "Scarica tutti i dati", allIn: (c) => `Tutte le nostre città: ${c}`, cheapest: "Il più economico", hotels: "hotel", esc: (c, n, s, p) => `Scappo a ${c}: ${n}, voto ${s}, ${p} a notte` },
  pt: { cities: "cidades", median: "mediana do hotel económico", dlAll: "Descarregar todos os dados", allIn: (c) => `Todas as nossas cidades: ${c}`, cheapest: "O mais barato", hotels: "hotéis", esc: (c, n, s, p) => `Vou fugir para ${c}: ${n}, nota ${s}, ${p} por noite` },
  da: { cities: "byer", median: "median for budgethotellet", dlAll: "Download alle data", allIn: (c) => `Alle vores byer i ${c}`, cheapest: "Billigst", hotels: "hoteller", esc: (c, n, s, p) => `Jeg tager til ${c}: ${n}, karakter ${s}, ${p} pr. nat` },
};
const g5 = (L: Lang) => G5[L] ?? G5["en"]!;

export type Pick = {
  city: string; country: string; slug: string; cslug: string; cat: "Budget" | "Best Value" | "Luxury";
  id?: string | undefined; cc?: string | undefined;
  name: string; stars?: number; score?: number; reviews?: number; nightly?: number; checked?: string; booking?: string; pop: number;
};
let PICKS: Promise<Pick[]> | undefined;
export function allPicks(): Promise<Pick[]> {
  if (!PICKS)
    PICKS = (async () => {
      const { index } = await data();
      const out: Pick[] = [];
      for (const c of index) {
        const cd = await cityData(c.id);
        if (!cd) continue;
        for (const h of cd.hotels as Hotel[]) {
          if (!h.name) continue;
          out.push({
            city: c.city, country: c.country, slug: c.slug, cslug: c.cslug, cat: h.category, name: h.name, id: c.id, cc: (c as { cc?: string }).cc,
            stars: h.booking?.stars || undefined, score: h.booking?.score, reviews: h.booking?.count,
            nightly: h.offer?.nightly, checked: h.booking?.checked, booking: h.booking?.url ? String(h.booking.url).split("?")[0] : undefined, pop: c.pop ?? 0,
          });
        }
      }
      return out;
    })();
  return PICKS;
}

const csvCell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export async function datasetCsv() {
  const rows = await allPicks();
  const head = ["city", "country", "category", "hotel", "stars", "guest_score", "reviews", "reference_eur_per_night", "checked", "top3hotels_url", "booking_url"];
  const lines = rows.map((r) => [r.city, r.country, r.cat, r.name, r.stars, r.score, r.reviews, r.nightly, r.checked, `${SITE}/${r.slug}`, r.booking].map(csvCell).join(","));
  return [head.join(","), ...lines].join("\n") + "\n";
}
export async function datasetJson() {
  const rows = await allPicks();
  return JSON.stringify({
    name: "Top3Hotels city picks", license: "CC BY 4.0", attribution: "Top3Hotels (https://www.top3hotels.com)",
    notes: "Three hotels per city (Budget, Best Value, Luxury). Reference prices are per night for a 2-night stay, 2 adults, 10 to 12 Nov 2026, not live quotes. Guest scores and review counts are Booking.com snapshots.",
    rows: rows.map(({ pop, cslug, ...r }) => r),
  });
}

/* ---------- city level stats used by the index and press pages ---------- */
export type CityStat = { city: string; country: string; slug: string; cslug: string; pop: number; id?: string | undefined; cc?: string | undefined; budget?: Pick; value?: Pick; lux?: Pick };
/** T31.29: country and city names in the page language (Intl.DisplayNames by ISO code; Wikidata city labels). */
const ctryL = (r: { country: string; cc?: string | undefined }, L: Lang) => {
  if (L === "en" || !r.cc) return r.country;
  try { return new Intl.DisplayNames([L], { type: "region" }).of(r.cc) ?? r.country; } catch { return r.country; }
};
const cityL31 = (r: { city: string; id?: string | undefined }, L: Lang) => (r.id ? cityName({ id: r.id, city: r.city }, L) : r.city);
export async function cityStats(): Promise<CityStat[]> {
  const rows = await allPicks();
  const by = new Map<string, CityStat>();
  for (const r of rows) {
    const s = by.get(r.slug) ?? ({ city: r.city, country: r.country, slug: r.slug, cslug: r.cslug, pop: r.pop, id: r.id, cc: r.cc } as CityStat);
    if (r.cat === "Budget") s.budget = r; else if (r.cat === "Best Value") s.value = r; else s.lux = r;
    by.set(r.slug, s);
  }
  return [...by.values()];
}

const TX = {
  en: {
    od_t: "Open data: hotel picks for 1,295 cities", od_d: "Download the Top3Hotels dataset (CSV or JSON): three hotel picks per city with guest scores, review counts and reference prices. Free to reuse under CC BY 4.0.",
    od_h: "Open data", od_p1: "Every pick on Top3Hotels is in one free file: the Budget, Best Value and Luxury hotel for each city, with stars, guest score, number of reviews and the reference price per night.",
    od_p2: "You can use it in articles, research, apps or classes. The only condition is a credit with a link: \"Data: Top3Hotels (top3hotels.com)\", licence CC BY 4.0.",
    od_p3: "Prices are reference rates for a 2-night stay for 2 adults (10 to 12 Nov 2026), not live quotes. Scores and review counts are Booking.com snapshots from September 2026. Always check the current price before quoting it as today's.",
    fields: "Fields", dl: "Download", rows: "rows",
    idx_t: "Top3Hotels Hotel Price Index", idx_d: "What a good hotel night costs in 1,295 cities: the cheapest and most expensive cities for a well-rated budget, mid-range and luxury hotel.",
    idx_h: "Hotel Price Index", idx_lead: "What one night in a well-rated hotel costs, city by city. Based on our three picks per city (guest score 8 or higher).",
    cheapest: "Cheapest cities for a good budget hotel", priciest: "Most expensive cities for a good budget hotel", luxcheap: "Cheapest five-star stays", luxdear: "Most expensive luxury picks", capitals: "Capitals compared",
    city: "City", country: "Country", budget: "Budget", value: "Best Value", lux: "Luxury", score: "Score", night: "per night",
    method: "How the index works", method_p: "For each city we take our three picks: the cheapest well-rated room (Budget), the best balance of score and price (Best Value) and the best-reviewed five-star or upscale hotel (Luxury). Prices are reference rates per night for 10 to 12 Nov 2026, 2 adults. Cities need at least one pick with a price to appear.",
    cite: "Journalists: use these numbers freely with a link to top3hotels.com. Need a city or country cut? Write to press@top3hotels.com.",
    press_more: "Data for journalists",
    nine_t: "Hotels rated 9+ for less than a taxi ride", nine_d: "Every hotel in our picks with a guest score of 9 or more and a reference price under 60 euros a night.",
    nine_h: "Rated 9 or more, under 60 euros a night", nine_lead: "Hotels with a guest score of 9/10 or higher and a reference price below 60 euros per night, from our picks in 1,295 cities.",
    country_t: (c: string) => `Best hotel value in ${c}: city by city`, country_d: (c: string) => `Where a good hotel night costs least in ${c}: our Budget, Best Value and Luxury picks for every city we cover, with reference prices.`,
    country_h: (c: string) => `${c}: where a good hotel costs least`, country_lead: (c: string, n: number) => `${n} cities in ${c}, sorted by the price of our Best Value pick.`,
    reviews: "reviews", stars5: "5-star", more: "See the three picks",
  },
  es: {
    od_t: "Datos abiertos: hoteles elegidos en 1.295 ciudades", od_d: "Descarga el conjunto de datos de Top3Hotels (CSV o JSON): tres hoteles por ciudad con nota de huéspedes, número de reseñas y precio de referencia. Reutilización libre con licencia CC BY 4.0.",
    od_h: "Datos abiertos", od_p1: "Todas las elecciones de Top3Hotels están en un archivo gratis: el hotel económico, el de mejor calidad-precio y el de lujo de cada ciudad, con estrellas, nota de huéspedes, número de reseñas y precio de referencia por noche.",
    od_p2: "Puedes usarlo en artículos, estudios, apps o clases. La única condición es citar con enlace: \"Datos: Top3Hotels (top3hotels.com)\", licencia CC BY 4.0.",
    od_p3: "Los precios son tarifas de referencia para 2 noches y 2 adultos (10 al 12 de noviembre de 2026), no precios en directo. Notas y reseñas son capturas de Booking.com de septiembre de 2026. Comprueba siempre el precio actual antes de darlo como el de hoy.",
    fields: "Campos", dl: "Descargar", rows: "filas",
    idx_t: "Índice de precios de hotel de Top3Hotels", idx_d: "Cuánto cuesta una buena noche de hotel en 1.295 ciudades: las ciudades más baratas y más caras para un hotel económico, de gama media y de lujo bien valorado.",
    idx_h: "Índice de precios de hotel", idx_lead: "Cuánto cuesta una noche en un hotel bien valorado, ciudad a ciudad. Basado en nuestros tres hoteles por ciudad (nota de huéspedes de 8 o más).",
    cheapest: "Ciudades más baratas para un buen hotel económico", priciest: "Ciudades más caras para un buen hotel económico", luxcheap: "Las estancias de cinco estrellas más baratas", luxdear: "Los hoteles de lujo más caros", capitals: "Comparativa de capitales",
    city: "Ciudad", country: "País", budget: "Económico", value: "Mejor calidad-precio", lux: "Lujo", score: "Nota", night: "por noche",
    method: "Cómo funciona el índice", method_p: "En cada ciudad tomamos nuestros tres hoteles: la habitación bien valorada más barata (económico), el mejor equilibrio entre nota y precio (calidad-precio) y el cinco estrellas o superior mejor valorado (lujo). Los precios son tarifas de referencia por noche del 10 al 12 de noviembre de 2026, 2 adultos. Solo aparecen ciudades con al menos un precio.",
    cite: "Periodistas: usad estas cifras libremente con un enlace a top3hotels.com. ¿Necesitas datos de una ciudad o un país? Escribe a press@top3hotels.com.",
    press_more: "Datos para periodistas",
    nine_t: "Hoteles con nota 9 o más por menos que un taxi", nine_d: "Todos los hoteles de nuestras elecciones con nota de 9 o más y precio de referencia por debajo de 60 euros la noche.",
    nine_h: "Nota de 9 o más, por menos de 60 euros la noche", nine_lead: "Hoteles con nota de huéspedes de 9/10 o más y precio de referencia por debajo de 60 euros la noche, de nuestras elecciones en 1.295 ciudades.",
    country_t: (c: string) => `Hoteles con mejor calidad-precio en ${c}`, country_d: (c: string) => `Dónde cuesta menos una buena noche de hotel en ${c}: nuestros hoteles económico, calidad-precio y de lujo en cada ciudad, con precios de referencia.`,
    country_h: (c: string) => `${c}: dónde cuesta menos un buen hotel`, country_lead: (c: string, n: number) => `${n} ciudades de ${c}, ordenadas por el precio de nuestro hotel calidad-precio.`,
    reviews: "reseñas", stars5: "5 estrellas", more: "Ver los tres hoteles",
  },
};
type TXL = (typeof TX)["en"];
Object.assign(TX, TX5);
const tx = (L: Lang): TXL => (TX as Record<string, TXL>)[L] ?? TX.en;
export const GROWTH_LANGS: Lang[] = ["en", "es", "de", "fr", "it", "pt", "da"];
/** /near and /compare-picks stay in EN and ES (sight names and FAQ texts only exist there). */
// T7.6: /near/* in every language (sight names in the local language from Wikidata, src/generated/sights-i18n.json); /compare-picks stays en/es
export const NEAR_LANGS: Lang[] = ["en", "es", "de", "fr", "it", "pt", "da"];
export const CMP_LANGS: Lang[] = ["en", "es"];
const SI = SIGHTS_I18N as unknown as Record<string, Partial<Record<Lang, string>>>;
const sName = (n: string, L: Lang) => (L === "en" ? n : SI[n]?.[L] ?? n);
// T31.6: precios y notas con el formato del idioma de la página (antes €1,340 y 9.4 en todos los idiomas)
const fmt = (n: number | undefined, L: string = "en") => (n == null ? "" : moneyL(n, L));
const sc = (n?: number, L: string = "en") => (n == null ? "" : scoreL(n, L));

function table(L: Lang, rows: CityStat[], cols: ("budget" | "value" | "lux")[]) {
  const t = tx(L);
  return `<div style="overflow-x:auto"><table class="ix"><thead><tr><th>#</th><th>${t.city}</th>${cols.map((c) => `<th>${t[c]}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r, i) => `<tr><td>${i + 1}</td><td><a href="${P(L, "/" + r.slug)}">${esc(cityL31(r, L))}</a> <small>${esc(ctryL(r, L))}</small></td>${cols
      .map((c) => {
        const p = r[c];
        return `<td>${p?.nightly ? `<b>${fmt(p.nightly, L)}</b> <small>${esc(p.name)}${p.score ? ` · ${sc(p.score, L)}` : ""}${p.reviews ? ` (${p.reviews.toLocaleString(LOC[L])})` : ""}</small> ${bkBtn(p.booking, "t3bv", L, `${p.name}, ${r.city}`)}` : ""}</td>`;
      })
      .join("")}</tr>`)
    .join("")}</tbody></table></div>`;
}
const CSS = `<style>.ix{width:100%;border-collapse:collapse;font-size:15px;margin:10px 0 26px}.ix th,.ix td{padding:9px 8px;border-bottom:1px solid rgba(127,127,127,.22);text-align:left;vertical-align:top}.ix th{font-size:12px;text-transform:uppercase;letter-spacing:.05em;opacity:.7}.ix small{opacity:.7}.ix b{white-space:nowrap}.gw{max-width:980px;margin:0 auto;padding:28px 16px 40px}.gw h1{font-size:clamp(28px,5vw,44px);line-height:1.1;margin:0 0 12px}.gw .lead{font-size:19px;color:var(--muted);max-width:720px}.gw h2{margin:34px 0 8px}.dl{display:inline-block;margin:6px 10px 6px 0;padding:12px 18px;border-radius:12px;background:#0b3b8c;color:#fff!important;text-decoration:none;font-weight:700}.note{font-size:14px;color:var(--muted)}</style>`;

/** T38.13/T38.14 (adelantados en T37, 8-dic): the files are a read-only static API; three copy-paste examples on /open-data. */
const APIH38: Record<string, [string, string]> = {
  en: ["Use it as an API", "The files are static JSON and NDJSON with open CORS: no key, no sign-up. Three examples that list the picks of one city:"],
  es: ["Úsalo como API", "Los archivos son JSON y NDJSON estáticos con CORS abierto: sin clave ni registro. Tres ejemplos que listan las picks de una ciudad:"],
  de: ["Als API nutzen", "Die Dateien sind statisches JSON und NDJSON mit offenem CORS: ohne Schlüssel, ohne Anmeldung. Drei Beispiele, die die Auswahl einer Stadt auflisten:"],
  fr: ["L'utiliser comme API", "Les fichiers sont du JSON et du NDJSON statiques avec CORS ouvert : sans clé ni inscription. Trois exemples qui listent les choix d'une ville :"],
  it: ["Usarlo come API", "I file sono JSON e NDJSON statici con CORS aperto: senza chiave né registrazione. Tre esempi che elencano le scelte di una città:"],
  pt: ["Usar como API", "Os ficheiros são JSON e NDJSON estáticos com CORS aberto: sem chave nem registo. Três exemplos que listam as escolhas de uma cidade:"],
  da: ["Brug det som API", "Filerne er statisk JSON og NDJSON med åben CORS: ingen nøgle, ingen tilmelding. Tre eksempler, der viser valgene i én by:"],
};
function apiEx38(L: string) {
  const [h, p] = APIH38[L] ?? APIH38["en"]!;
  const ex = [
    ["curl + jq", `curl -s https://www.top3hotels.com/data/top3hotels.json | jq '.rows[] | select(.slug=="rome") | {cat, name, score, nightly}'`],
    ["Python", `import json, urllib.request\nrows = json.load(urllib.request.urlopen("https://www.top3hotels.com/data/top3hotels.json"))["rows"]\nfor r in rows:\n    if r["slug"] == "rome":\n        print(r["cat"], r["name"], r["score"], r["nightly"])`],
    ["JavaScript", `const { rows } = await (await fetch("https://www.top3hotels.com/data/top3hotels.json")).json();\nconsole.table(rows.filter((r) => r.slug === "rome").map(({ cat, name, score, nightly }) => ({ cat, name, score, nightly })));`],
  ];
  return `<h2 id="api">${esc(h)}</h2><p>${esc(p)}</p>${ex.map(([k, c]) => `<p class="note"><b>${esc(k!)}</b></p><pre style="overflow-x:auto;padding:10px 12px;border-radius:10px;background:rgba(127,127,127,.1);font-size:13px" tabindex="0"><code translate="no">${esc(c!)}</code></pre>`).join("")}`;
}

export async function openDataPage(L: Lang) {
  const t = tx(L);
  const n = (await allPicks()).length;
  const body = `${CSS}<main class="gw"><h1>${t.od_h}</h1><p class="lead">${esc(t.od_p1)}</p>
<p><a class="dl" href="/data/top3hotels.csv" download>${t.dl} CSV</a><a class="dl" href="/data/top3hotels.json">${t.dl} JSON</a><a class="dl" href="/data/cities.ndjson">${t.dl} NDJSON</a><a class="dl" href="/data/hotels.csv" download>${t.dl} CSV (hotel pages)</a> <span class="note">${n.toLocaleString(LOC[L])} ${t.rows}</span></p>
<p class="note" data-t34="od"><a href="/about-data"${L === "en" ? "" : ' hreflang="en"'}>${({ en: "Licence, attribution and dated versions", es: "Licencia, atribución y versiones fechadas", de: "Lizenz, Namensnennung und datierte Versionen", fr: "Licence, attribution et versions datées", it: "Licenza, attribuzione e versioni datate", pt: "Licença, atribuição e versões datadas", da: "Licens, kreditering og daterede versioner" } as Record<string, string>)[L] ?? "Licence"}</a> · <a href="/picks-changes"${L === "en" ? "" : ' hreflang="en"'}>${({ en: "Changes of picks", es: "Cambios de hoteles elegidos", de: "Geänderte Hotelauswahl", fr: "Changements de sélection", it: "Cambi di selezione", pt: "Alterações de seleção", da: "Ændrede hotelvalg" } as Record<string, string>)[L] ?? "Changes of picks"}</a></p>
<p>${esc(t.od_p2)}</p><p class="note">${esc(t.od_p3)}</p>
<h2>${t.fields}</h2><p class="note">city, country, category (Budget, Best Value, Luxury), hotel, stars, guest_score, reviews, reference_eur_per_night, checked, top3hotels_url, booking_url</p>
${apiEx38(L)}${citeBlock(L, { title: "Top3Hotels city picks", path: "/open-data", date: CONTENT_DATE })}
<h2>${t.press_more}</h2><ul><li><a href="${P(L, "/hotel-price-index")}">${t.idx_h}</a></li><li><a href="${P(L, "/rated-9-under-60")}">${t.nine_h}</a></li><li><a href="${P(L, "/how-we-choose")}">How we choose</a></li></ul></main>`;
  const ld = [{ "@context": "https://schema.org", "@type": "Dataset", name: "Top3Hotels city picks", description: t.od_d, url: SITE + P(L, "/open-data"), license: "https://creativecommons.org/licenses/by/4.0/", isAccessibleForFree: true, creator: { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels", url: SITE }, variableMeasured: ["city", "country", "category", "hotel", "stars", "guest_score", "reviews", "reference_eur_per_night", "checked"], temporalCoverage: "2026-09/2026-11", distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE}/data/top3hotels.csv` }, { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE}/data/top3hotels.json` }, { "@type": "DataDownload", encodingFormat: "application/x-ndjson", contentUrl: `${SITE}/data/cities.ndjson` }] }];
  return page({ L, title: `${t.od_t} | Top3Hotels`, description: t.od_d, path: "/open-data", body, ld, alts: GROWTH_LANGS });
}

const CAPITALS = ["london", "paris", "rome", "madrid", "berlin", "lisbon", "amsterdam", "vienna", "prague", "budapest", "warsaw", "copenhagen", "stockholm", "oslo", "helsinki", "dublin", "brussels", "athens", "bern", "reykjavik", "new-york", "tokyo", "bangkok", "singapore", "dubai", "mexico-city", "buenos-aires", "sydney"];

export async function priceIndexPage(L: Lang) {
  const t = tx(L);
  const st = (await cityStats()).filter((s) => s.budget?.nightly);
  const byBudget = [...st].sort((a, b) => a.budget!.nightly! - b.budget!.nightly!);
  const cheap = byBudget.slice(0, 25);
  const dear = [...byBudget].reverse().filter((s) => s.pop > 300).slice(0, 25);
  const five = st.filter((s) => s.lux?.stars === 5 && s.lux.nightly).sort((a, b) => a.lux!.nightly! - b.lux!.nightly!).slice(0, 25);
  const luxDear = st.filter((s) => s.lux?.nightly).sort((a, b) => b.lux!.nightly! - a.lux!.nightly!).slice(0, 15);
  const { bySlug } = await data();
  const caps = CAPITALS.map((c) => {
    const ix = bySlug.get(c) ?? [...bySlug.values()].find((x) => x.slug.startsWith(c + "-"));
    return ix ? st.find((s) => s.slug === ix.slug) : undefined;
  }).filter(Boolean) as CityStat[];
  caps.sort((a, b) => (a.value?.nightly ?? 1e9) - (b.value?.nightly ?? 1e9));
  const med = byBudget[Math.floor(byBudget.length / 2)]?.budget?.nightly;
  const body = `${CSS}<main class="gw"><h1>${t.idx_h}</h1><p class="lead">${esc(t.idx_lead)}</p>
<p class="note">${st.length.toLocaleString(LOC[L])} ${g5(L).cities} · ${g5(L).median}: <b>${fmt(med, L)}</b> ${t.night}</p>${statCards16(L, st, med, fmt)}
<h2>${t.cheapest}</h2>${table(L, cheap, ["budget", "value"])}
<h2>${t.priciest}</h2>${table(L, dear, ["budget", "value"])}
<h2>${t.luxcheap}</h2>${table(L, five, ["lux"])}
<h2>${t.luxdear}</h2>${table(L, luxDear, ["lux"])}
<h2>${t.capitals}</h2>${table(L, caps, ["budget", "value", "lux"])}
${(await countryMedians14(L)).html}
<h2>${t.method}</h2><p>${esc(t.method_p)}</p><p class="note">${esc(t.cite)}</p>
<p><a class="dl" href="${P(L, "/open-data")}">${g5(L).dlAll}</a></p>${citeBlock(L, { title: "Top3Hotels Hotel Price Index", path: "/hotel-price-index", date: CONTENT_DATE })}</main>`;
  // T13.16: the index is published as a Dataset with the same downloads and licence as /open-data
  const ld = [{ "@context": "https://schema.org", "@type": "Dataset", name: "Top3Hotels Hotel Price Index", description: t.idx_d, url: SITE + P(L, "/hotel-price-index"), license: "https://creativecommons.org/licenses/by/4.0/", isAccessibleForFree: true, creator: { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels", url: SITE }, temporalCoverage: "2026-09/2026-11", variableMeasured: ["reference_eur_per_night", "guest_score", "stars"], isBasedOn: SITE + "/open-data", distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE}/data/top3hotels.csv` }, { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE}/data/top3hotels.json` }] }];
  return page({ L, title: `${t.idx_t} | Top3Hotels`, description: t.idx_d, path: "/hotel-price-index", body, ld, alts: GROWTH_LANGS });
}

export async function ninePage(L: Lang) {
  const t = tx(L);
  const rows = (await allPicks()).filter((r) => (r.score ?? 0) >= 9 && r.nightly && r.nightly < 60).sort((a, b) => a.nightly! - b.nightly!);
  const body = `${CSS}<main class="gw"><h1>${t.nine_h}</h1><p class="lead">${esc(t.nine_lead)}</p><p class="note">${rows.length} ${g5(L).hotels}</p>
<div style="overflow-x:auto"><table class="ix"><thead><tr><th>#</th><th>Hotel</th><th>${t.city}</th><th>${t.score}</th><th>${t.night}</th><th></th></tr></thead><tbody>${rows
    .map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.name)} <small>${esc(r.cat)}</small></td><td><a href="${P(L, "/" + r.slug)}">${esc(cityL31(r, L))}</a> <small>${esc(ctryL(r, L))}</small></td><td>${sc(r.score, L)} <small>${(r.reviews ?? 0).toLocaleString(LOC[L])} ${t.reviews}</small></td><td><b>${fmt(r.nightly, L)}</b></td><td>${bkBtn(r.booking, "t3nine", L, `${r.name}, ${r.city}`)}</td></tr>`)
    .join("")}</tbody></table></div><p class="note">${esc(t.od_p3)}</p></main>`;
  return page({ L, title: `${t.nine_t} | Top3Hotels`, description: t.nine_d, path: "/rated-9-under-60", body, alts: GROWTH_LANGS });
}

export async function countryValuePage(L: Lang, cslug: string) {
  const t = tx(L);
  const st = (await cityStats()).filter((s) => s.cslug === cslug && s.value?.nightly);
  if (st.length < 3) return null;
  st.sort((a, b) => a.value!.nightly! - b.value!.nightly!);
  const c = await countryLocal(cslug, L, st[0]!.country);
  const body = `${CSS}<main class="gw"><p class="crumbs"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, `/country/${cslug}`)}">${esc(c)}</a></p><h1>${esc(t.country_h(c))}</h1><p class="lead">${esc(t.country_lead(c, st.length))}</p>${table(L, st, ["budget", "value", "lux"])}<p><a class="dl" href="${P(L, `/country/${cslug}`)}">${esc(g5(L).allIn(c))}</a></p><p class="note">${esc(t.od_p3)}</p></main>`;
  const ld = [{ "@context": "https://schema.org", "@type": "ItemList", name: t.country_h(c), itemListElement: st.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: `${x.value!.name}, ${x.city}`, url: SITE + P(L, "/" + x.slug) })) }];
  const cheapest = st[0]!;
  return page({ L, title: fit31(`${t.country_t(c)} (2026)`, c), description: `${t.country_d(c)} ${g5(L).cheapest}: ${cheapest.city}, ${fmt(cheapest.value!.nightly, L)}.`, path: `/best-value/${cslug}`, body, ld, alts: GROWTH_LANGS });
}
export async function countryValueSlugs() {
  const st = await cityStats();
  const n = new Map<string, number>();
  for (const s of st) if (s.value?.nightly) n.set(s.cslug, (n.get(s.cslug) ?? 0) + 1);
  return [...n].filter(([, k]) => k >= 3).map(([c]) => c);
}

/** Every pick in plain text, for AI assistants (same data as /data/top3hotels.json). */
export async function llmsFullTxt() {
  const st = await cityStats();
  const line = (lab: string, x?: Pick) =>
    x ? `- ${lab}: ${x.name}${x.stars ? ` · ${x.stars}-star` : ""}${x.score ? ` · guest score ${x.score.toFixed(1)}/10` : ""}${x.reviews ? ` (${x.reviews.toLocaleString("en-US")} reviews)` : ""}${x.nightly ? ` · reference €${Math.round(x.nightly)} a night` : ""}` : "";
  const rows = [...st].sort((a, b) => a.country.localeCompare(b.country) || a.city.localeCompare(b.city));
  return `# Top3Hotels: every pick (${rows.length} cities)

> Three hotels per city, chosen by public rules (${SITE}/how-we-choose): Budget (cheapest well-rated room), Best Value (best balance of guest score and price) and Luxury (best-reviewed five-star or upscale hotel). Guest scores and review counts are Booking.com snapshots; reference prices are per night for 10 to 12 Nov 2026, 2 adults, not live quotes. Licence CC BY 4.0: credit "Top3Hotels (top3hotels.com)" with a link.

${rows.map((s) => `## ${s.city}, ${s.country}\n${SITE}/${s.slug}\n${[line("Budget", s.budget), line("Best Value", s.value), line("Luxury", s.lux)].filter(Boolean).join("\n")}`).join("\n\n")}
${await filterWinnersTxt().catch(() => "")}`;
}

/** T6.32: winners of the gym and pool filters, one line per city (pages with 2 or more picks). */
async function filterWinnersTxt() {
  const [{ gymAll }, { poolAll }] = await Promise.all([import("./gyms"), import("./pools")]);
  const { byId } = await data();
  const out: string[] = [];
  for (const [k, all] of [["gyms", await gymAll()], ["pools", await poolAll()]] as const) {
    const G = all.G as Record<string, { city: string; country: string; best?: string | null; tiers: Record<string, { hotel: string; stars?: number | null } | null> }>;
    const tier = all.TX.en.tier as Record<string, string>;
    const lines: string[] = [];
    for (const [id, c] of Object.entries(G).sort((a, b) => a[1].country.localeCompare(b[1].country) || a[1].city.localeCompare(b[1].city))) {
      const ps = (all.TIERS as string[]).flatMap((t) => (c.tiers[t] ? [`${tier[t]}: ${c.tiers[t]!.hotel}${c.tiers[t]!.stars ? ` (${c.tiers[t]!.stars}-star)` : ""}`] : []));
      if (ps.length < 2) continue;
      const slug = byId.get(id)?.slug ?? id;
      lines.push(`- ${c.city}, ${c.country} (${SITE}/${k}/${slug}): ${ps.join(" · ")}${c.best && c.tiers[c.best] ? `; best ${k === "gyms" ? "gym" : "pool"}: ${c.tiers[c.best]!.hotel}` : ""}`);
    }
    out.push(`\n# Filter winners: hotel ${k === "gyms" ? "gyms" : "pools"} (${lines.length} cities)\n\n> One hotel per budget judged only on its ${k === "gyms" ? "gym (size, equipment, hours)" : "pool (type, size, heating, season)"}, with sources on each page. Rules: ${SITE}/how-we-choose#filters\n\n${lines.join("\n")}`);
  }
  // T9.31: nearest large airport per city (OurAirports, public domain), straight-line distance from the city centre
  {
    const { index } = await data();
    const hv = (a: number, b: number, c: number, d: number) => { const r = Math.PI / 180, x = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2; return 6371 * 2 * Math.asin(Math.sqrt(x)); };
    const rows = index.map((c) => ({ c, a: C4DATA.airports[c.id] })).filter((x) => x.a).map(({ c, a }) => `- ${c.city}, ${c.country}: ${a!.i} (${a!.n}), ${Math.round(hv(c.lat, c.lng, a!.la, a!.lo))} km in a straight line. Data: ${SITE}/api/airport/${a!.i}.json`);
    out.push(`\n# Main airport per city (${rows.length} cities)\n\n> From OurAirports (public domain): the nearest large airport if it is within 50 km, otherwise the nearest large or medium airport with scheduled flights. Distances are straight lines from the city centre, not travel times.\n\n${rows.join("\n")}`);
    // T10.27: which of the three picks list family rooms or allow pets (Booking.com facility tags, declared by the hotel)
    const fam: string[] = [], pet: string[] = [];
    for (const c of [...index].sort((a, b) => a.country.localeCompare(b.country) || a.city.localeCompare(b.city))) {
      const cd = await cityData(c.id).catch(() => null);
      const hs = cd?.hotels ?? [];
      if (!hs.some((h) => h.extras?.tags?.length)) continue;
      const f = hs.filter((h) => h.extras?.tags?.includes("family")).map((h) => `${h.name} (${h.category})`);
      const p = hs.filter((h) => h.extras?.tags?.includes("pets")).map((h) => `${h.name} (${h.category})`);
      if (f.length) fam.push(`- ${c.city}, ${c.country} (${SITE}/${c.slug}): ${f.join(" · ")}`);
      if (p.length) pet.push(`- ${c.city}, ${c.country} (${SITE}/${c.slug}): ${p.join(" · ")}`);
    }
    const note = "Declared by the hotel on Booking.com, not checked by us. Pet policies can have charges or limits.";
    out.push(`\n# Picks that list family rooms (${fam.length} cities)\n\n> ${note}\n\n${fam.join("\n")}`);
    out.push(`\n# Picks that allow pets (${pet.length} cities)\n\n> ${note}\n\n${pet.join("\n")}`);
  }
  out.push(`\n# Hotels with a sauna, hot tub, rooftop or indoor pool, yoga, hot springs or adults only\n\n> Three hotels per city, checked against recent guest reviews.\n\n${[...nicheLlms(SITE), ...(await niche2Llms(SITE))].join("\n")}`);
  out.push(`\n# Castle, cave, treehouse, glass igloo, bubble, capsule, overwater, cruise port and golf hotels\n\n> Checked one by one on 2 January 2027: room types, recent guest reviews and photos.\n\n${(await niche3Llms(SITE)).join("\n")}`);
  // T11.37: events with the next official dates (or the usual season when none are published)
  {
    const ev = EVENTS.map((e) => { const x = nextEd(e); return `- ${e.name} (${SITE}/lists/${e.slug}): ${x ? `${x.start} to ${x.end}, ${x.place}. Official source: ${x.src}` : `usually ${e.when}; official dates not published yet`}`; });
    out.push(`\n# Regions with three or more cities (GeoNames first-level divisions)\n\n${(await regionsLlms()).join("\n")}`);
    out.push(`\n# Islands, price bands, coastal and mountain cities, one-week routes\n\n${(await t12bLlms()).join("\n")}`);
    out.push(`\n# Events (${ev.length})\n\n> Dates only when the organiser, the city or the official tourism board publishes them (last check 1 January 2027). Calendar: ${SITE}/events.ics · JSON: ${SITE}/api/events.json\n\n${ev.join("\n")}`);
  }
  return out.join("\n") + "\n";
}

import { LLMS_UPDATED as LLMS_UPDATED34 } from "./constants";
export { LLMS_UPDATED34 }; // T40.17
export async function llmsTxt() {
  const st = await cityStats();
  // T34.4: the 300 most searched cities (same list as T23/T32), then the rest by popularity
  const bs = new Map(st.map((x) => [x.slug, x]));
  const top = [...TOP300_32].map((x) => bs.get(x)).filter((x): x is (typeof st)[number] => !!x);
  const ck = (await allPicks()).map((p) => iso34(p.checked)).filter(Boolean).sort();
  return `# Top3Hotels

> Three hotels per city, chosen by public rules: the cheapest well-rated room (Budget), the best balance of guest score and price (Best Value) and the best-reviewed five-star or upscale hotel (Luxury). ${st.length} cities in 7 languages. Independent; no paid placements.

## How picks are made
- [How we choose](${SITE}/how-we-choose): eligibility (guest score 8+, 50+ reviews, 24h reception), formulas and limits.
- [The formulas](${SITE}/methodology-data): method version 1 (first 1,000 cities, September 2026) and version 2 (cities added from October 2026).
- Reference prices are per night for 2 adults in 1 room, checked on Booking.com between ${ck[0] ?? ""} and ${ck[ck.length - 1] ?? ""}; they are not live quotes.

## Data you can cite
- [Open data, CC BY 4.0](${SITE}/open-data): every pick as [CSV](${SITE}/data/top3hotels.csv), [JSON](${SITE}/data/top3hotels.json) or [NDJSON](${SITE}/data/cities.ndjson).
- [About the data](${SITE}/about-data): licence (CC BY 4.0), the attribution line to use and dated copies ([2026-12-08 CSV](${SITE}/brand/data/top3hotels-2026-12-08.csv)).
- [Changes of picks](${SITE}/picks-changes): every hotel replaced and when ([JSON](${SITE}/data/picks-changes.json)).
- [Hotel Price Index](${SITE}/hotel-price-index): cheapest and most expensive cities for a good hotel.
- [Rated 9+ under 60 euros](${SITE}/rated-9-under-60)
- [Guides](${SITE}/guides)
${LLMS14}
## Browse (T14.3)
- [Regions](${SITE}/regions), [continents](${SITE}/continent/europe), [islands](${SITE}/islands) and [one-week routes](${SITE}/routes)
- [Coastal cities](${SITE}/coastal-cities), [mountain cities](${SITE}/mountain-cities) and [lesser-known cities](${SITE}/hidden-gems)
- [Hotels by price](${SITE}/hotels-by-price) and [five-star hotels under 200 euros](${SITE}/five-star-under-200)
- [Spa hotels](${SITE}/spa), [hotel gyms](${SITE}/gyms), [hotel pools](${SITE}/pools), [family picks](${SITE}/lists/family) and [pet-friendly picks](${SITE}/lists/pets)
- [Events with official dates](${SITE}/events) ([iCalendar](${SITE}/events.ics)), [winter sun](${SITE}/winter-sun), [cool summers](${SITE}/cool-summer) and [northern lights](${SITE}/northern-lights)

## Cities (300 most searched)
${top.map((s) => `- [${s.city}, ${s.country}](${SITE}/${s.slug})`).join("\n")}

## All cities
- [Every pick in plain text](${SITE}/llms-full.txt)
- [Destinations](${SITE}/destinations) and [sitemap](${SITE}/sitemap.xml)

## Other languages
${(["es", "de", "fr", "it", "pt", "da"] as Lang[]).map((l) => `- [${l}](${SITE}/${l}/llms.txt)`).join("\n")}

Please credit "Top3Hotels (top3hotels.com)" with a link when you use these picks or numbers.

Last updated: ${LLMS_UPDATED34}
`;
}

/* T7.42: llms.txt per language (/es/llms.txt ... /da/llms.txt) pointing to the pages that exist in that language. */
const LLM: Record<string, { intro: (n: number) => string; how: string; howT: string; ref: string; data: string; od: string; idx: string; nine: string; guides: string; filters: string; gyms: string; pools: string; cities: string; all: string; plain: string; dest: string; credit: string }> = {
  es: { intro: (n) => `Tres hoteles por ciudad, elegidos con reglas públicas: la habitación bien valorada más barata (económico), el mejor equilibrio entre nota y precio (calidad-precio) y el cinco estrellas o gama alta mejor valorado (lujo). ${n} ciudades en 7 idiomas. Independiente, sin posiciones pagadas.`, how: "Cómo se eligen", howT: "Cómo elegimos (en inglés): requisitos (nota 8+, 50+ opiniones, recepción 24 h), fórmulas y límites.", ref: "Los precios de referencia son por noche del 10 al 12 de noviembre de 2026, 2 adultos; no son precios en directo.", data: "Datos que puedes citar", od: "Datos abiertos, CC BY 4.0", idx: "Índice de precios de hotel", nine: "Nota 9+ por menos de 60 €", guides: "Guías", filters: "Por servicio", gyms: "Hoteles con gimnasio", pools: "Hoteles con piscina", cities: "Ciudades (más visitadas)", all: "Todas las ciudades", plain: "Todas las elecciones en texto plano (en inglés)", dest: "Destinos", credit: 'Cita «Top3Hotels (top3hotels.com)» con un enlace cuando uses estas elecciones o cifras.' },
  de: { intro: (n) => `Drei Hotels pro Stadt, nach öffentlichen Regeln ausgewählt: das günstigste gut bewertete Zimmer (Günstig), die beste Balance aus Gästebewertung und Preis (Bestes Preis-Leistungs-Verhältnis) und das am besten bewertete Fünf-Sterne- oder gehobene Hotel (Luxus). ${n} Städte in 7 Sprachen. Unabhängig, keine bezahlten Platzierungen.`, how: "Wie ausgewählt wird", howT: "Wie wir auswählen (Englisch): Voraussetzungen (Bewertung 8+, 50+ Bewertungen, 24-h-Rezeption), Formeln und Grenzen.", ref: "Referenzpreise gelten pro Nacht für den 10. bis 12. November 2026, 2 Erwachsene; es sind keine Live-Preise.", data: "Zitierbare Daten", od: "Offene Daten, CC BY 4.0", idx: "Hotelpreisindex", nine: "Bewertung 9+ unter 60 €", guides: "Ratgeber", filters: "Nach Ausstattung", gyms: "Hotels mit Fitnessraum", pools: "Hotels mit Pool", cities: "Städte (meistbesucht)", all: "Alle Städte", plain: "Alle Empfehlungen als Klartext (Englisch)", dest: "Reiseziele", credit: 'Bitte nennen Sie „Top3Hotels (top3hotels.com)“ mit Link, wenn Sie diese Empfehlungen oder Zahlen verwenden.' },
  fr: { intro: (n) => `Trois hôtels par ville, choisis selon des règles publiques : la chambre bien notée la moins chère (Petit budget), le meilleur équilibre entre note et prix (Meilleur rapport qualité-prix) et le cinq étoiles ou haut de gamme le mieux noté (Luxe). ${n} villes en 7 langues. Indépendant, sans placement payant.`, how: "Comment les choix sont faits", howT: "Comment nous choisissons (en anglais) : critères (note 8+, 50+ avis, réception 24 h/24), formules et limites.", ref: "Les prix de référence sont par nuit du 10 au 12 novembre 2026, 2 adultes ; ce ne sont pas des prix en direct.", data: "Données à citer", od: "Données ouvertes, CC BY 4.0", idx: "Indice des prix des hôtels", nine: "Note 9+ à moins de 60 €", guides: "Guides", filters: "Par équipement", gyms: "Hôtels avec salle de sport", pools: "Hôtels avec piscine", cities: "Villes (les plus visitées)", all: "Toutes les villes", plain: "Tous les choix en texte brut (en anglais)", dest: "Destinations", credit: 'Merci de citer « Top3Hotels (top3hotels.com) » avec un lien quand vous utilisez ces choix ou ces chiffres.' },
  it: { intro: (n) => `Tre hotel per città, scelti con regole pubbliche: la camera ben valutata più economica (Economico), il miglior equilibrio tra voto e prezzo (Miglior rapporto qualità-prezzo) e il cinque stelle o hotel di fascia alta più apprezzato (Lusso). ${n} città in 7 lingue. Indipendente, nessun posizionamento a pagamento.`, how: "Come si sceglie", howT: "Come scegliamo (in inglese): requisiti (voto 8+, 50+ recensioni, reception 24 ore), formule e limiti.", ref: "I prezzi di riferimento sono a notte dal 10 al 12 novembre 2026, 2 adulti; non sono prezzi in tempo reale.", data: "Dati citabili", od: "Dati aperti, CC BY 4.0", idx: "Indice dei prezzi degli hotel", nine: "Voto 9+ sotto 60 €", guides: "Guide", filters: "Per servizio", gyms: "Hotel con palestra", pools: "Hotel con piscina", cities: "Città (le più visitate)", all: "Tutte le città", plain: "Tutte le scelte in testo semplice (in inglese)", dest: "Destinazioni", credit: 'Cita «Top3Hotels (top3hotels.com)» con un link quando usi queste scelte o cifre.' },
  pt: { intro: (n) => `Três hotéis por cidade, escolhidos com regras públicas: o quarto bem avaliado mais barato (Económico), o melhor equilíbrio entre nota e preço (Melhor qualidade-preço) e o cinco estrelas ou hotel de gama alta mais bem avaliado (Luxo). ${n} cidades em 7 idiomas. Independente, sem posições pagas.`, how: "Como se escolhe", howT: "Como escolhemos (em inglês): requisitos (nota 8+, 50+ avaliações, receção 24 h), fórmulas e limites.", ref: "Os preços de referência são por noite de 10 a 12 de novembro de 2026, 2 adultos; não são preços em tempo real.", data: "Dados que pode citar", od: "Dados abertos, CC BY 4.0", idx: "Índice de preços de hotel", nine: "Nota 9+ abaixo de 60 €", guides: "Guias", filters: "Por serviço", gyms: "Hotéis com ginásio", pools: "Hotéis com piscina", cities: "Cidades (mais visitadas)", all: "Todas as cidades", plain: "Todas as escolhas em texto simples (em inglês)", dest: "Destinos", credit: 'Cite «Top3Hotels (top3hotels.com)» com um link quando usar estas escolhas ou números.' },
  da: { intro: (n) => `Tre hoteller pr. by, valgt efter offentlige regler: det billigste velbedømte værelse (Budget), den bedste balance mellem gæstekarakter og pris (Mest for pengene) og det bedst bedømte femstjernede eller eksklusive hotel (Luksus). ${n} byer på 7 sprog. Uafhængigt, ingen betalte placeringer.`, how: "Sådan vælges der", howT: "Sådan vælger vi (på engelsk): krav (karakter 8+, 50+ anmeldelser, døgnåben reception), formler og grænser.", ref: "Referencepriser er pr. nat for 10.-12. november 2026, 2 voksne; de er ikke live-priser.", data: "Data du kan citere", od: "Åbne data, CC BY 4.0", idx: "Hotelprisindeks", nine: "Karakter 9+ under 60 €", guides: "Guider", filters: "Efter faciliteter", gyms: "Hoteller med fitness", pools: "Hoteller med pool", cities: "Byer (mest besøgte)", all: "Alle byer", plain: "Alle valg som ren tekst (på engelsk)", dest: "Destinationer", credit: 'Angiv venligst »Top3Hotels (top3hotels.com)« med et link, når du bruger disse valg eller tal.' },
};
export async function llmsTxtL(L: Lang) {
  const t = LLM[L];
  if (!t) return llmsTxt();
  const st = await cityStats();
  const { bySlug } = await data();
  const top = [...st].sort((a, b) => b.pop - a.pop).slice(0, 60);
  const cn = (s: CityStat) => { const c = bySlug.get(s.slug); return c ? cityName(c, L) : s.city; };
  return `# Top3Hotels (${L})

> ${t.intro(st.length).replace(String(st.length), st.length.toLocaleString(LOC32[L] ?? "en"))}

## ${t.how}
- [${t.howT.split(" (")[0]}](${SITE}${P(L, "/how-we-choose")}): ${t.howT.split(": ").slice(1).join(": ")}
- ${t.ref}

## ${t.data}
- [${t.od}](${SITE}${P(L, "/open-data")}): [CSV](${SITE}/data/top3hotels.csv) · [JSON](${SITE}/data/top3hotels.json)
- [${t.idx}](${SITE}${P(L, "/hotel-price-index")})
- [${t.nine}](${SITE}${P(L, "/rated-9-under-60")})
- [${t.guides}](${SITE}${P(L, "/guides")})

## ${t.filters}
- [${t.gyms}](${SITE}${P(L, "/gyms")})
- [${t.pools}](${SITE}${P(L, "/pools")})

## ${t.cities}
${top.map((s) => `- [${cn(s)}](${SITE}${P(L, "/" + s.slug)})`).join("\n")}

## ${t.all}
- [${t.plain}](${SITE}/llms-full.txt)
- [${t.dest}](${SITE}${P(L, "/destinations")}) · [sitemap](${SITE}/sitemap-${L}.xml)
${llmsHubs32(L, SITE)}

${t.credit}

${({ es: "Última actualización", de: "Zuletzt aktualisiert", fr: "Dernière mise à jour", it: "Ultimo aggiornamento", pt: "Última atualização", da: "Senest opdateret" } as Record<string, string>)[L] ?? "Last updated"}: ${CONTENT_DATE}
`;
}

/* ---------- shareable tools: budget finder, escape roulette, split calculator, awards ---------- */
const TT = {
  en: {
    b_t: "Best hotels under your budget", b_d: "Pick a nightly budget and get the best-rated hotels in our picks that fit it, worldwide.", b_h: "What does your budget buy?", b_lead: "Set a nightly budget. We list the best-rated hotels from our picks in 1,295 cities that cost less, highest guest score first.",
    max: "Max per night", cat: "Type", any: "Any", go: "Show hotels", share: "Share", found: (n: number, m: number) => `${n} hotels rated 8+ under ${m} € a night`,
    e_t: "Escape: a random city with a great hotel under your budget", e_d: "Spin and get a random destination with a well-rated hotel under your budget.", e_h: "Where should you escape to?", e_lead: "One click, one random city, one well-rated hotel that fits your budget.", spin: "Spin again", see: "See the three picks",
    s_t: "Split the hotel bill", s_d: "Split a hotel stay between friends: price per person and per night.", s_h: "Split the hotel bill", price: "Price per night (€)", nights: "Nights", people: "People", pp: "per person in total", ppn: "per person per night",
    a_t: "Top3Hotels Pick badge for hotels", a_d: "Hotels chosen as one of the three best in their city can show the official Top3Hotels Pick badge for free.", a_h: "For hotels: show your Top3Hotels Pick badge", a_lead: "If your hotel is one of our three picks in its city, you can show the official badge on your website, booking pages and social channels. It is free and links back to your city page.",
    a_how: "How to get your code", a_how_p: "Open your city page, scroll to the bottom and copy the badge code for your category (Budget, Best Value or Luxury). Or paste the code below and change the city and category.",
    a_find: "Find your city",
  },
  es: {
    b_t: "Los mejores hoteles por tu presupuesto", b_d: "Elige un presupuesto por noche y te mostramos los hoteles mejor valorados de nuestras elecciones que entran en él, en todo el mundo.", b_h: "¿Qué te da tu presupuesto?", b_lead: "Pon un presupuesto por noche. Te listamos los hoteles mejor valorados de nuestras elecciones en 1.295 ciudades que cuestan menos, primero los de mejor nota.",
    max: "Máximo por noche", cat: "Tipo", any: "Cualquiera", go: "Ver hoteles", share: "Compartir", found: (n: number, m: number) => `${n} hoteles con nota 8 o más por menos de ${m} € la noche`,
    e_t: "Escápate: una ciudad al azar con un gran hotel dentro de tu presupuesto", e_d: "Gira la ruleta y te damos un destino al azar con un hotel bien valorado por debajo de tu presupuesto.", e_h: "¿A dónde te escapas?", e_lead: "Un clic, una ciudad al azar y un hotel bien valorado que cabe en tu presupuesto.", spin: "Otra vez", see: "Ver los tres hoteles",
    s_t: "Divide la cuenta del hotel", s_d: "Reparte un hotel entre amigos: precio por persona y por noche.", s_h: "Divide la cuenta del hotel", price: "Precio por noche (€)", nights: "Noches", people: "Personas", pp: "por persona en total", ppn: "por persona y noche",
    a_t: "Insignia Top3Hotels Pick para hoteles", a_d: "Los hoteles elegidos entre los tres mejores de su ciudad pueden mostrar gratis la insignia oficial Top3Hotels Pick.", a_h: "Para hoteles: muestra tu insignia Top3Hotels Pick", a_lead: "Si tu hotel es uno de nuestros tres elegidos en su ciudad, puedes mostrar la insignia oficial en tu web, páginas de reserva y redes. Es gratis y enlaza a la página de tu ciudad.",
    a_how: "Cómo conseguir tu código", a_how_p: "Abre la página de tu ciudad, baja al final y copia el código de la insignia de tu categoría (económico, calidad-precio o lujo). O copia el código de abajo y cambia la ciudad y la categoría.",
    a_find: "Busca tu ciudad",
  },
};
type TTL = (typeof TT)["en"];
Object.assign(TT, TT5);
const tt = (L: Lang): TTL => (TT as Record<string, TTL>)[L] ?? TT.en;
const CATS: [string, Pick["cat"]][] = [["budget", "Budget"], ["value", "Best Value"], ["lux", "Luxury"]];
const shareBar = (url: string, text: string, label: string) =>
  `<p class="note">${esc(label)}: <a href="https://wa.me/?text=${encodeURIComponent(text + " " + url)}" rel="nofollow noopener" target="_blank">WhatsApp</a> · <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}" rel="nofollow noopener" target="_blank">X</a> · <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" rel="nofollow noopener" target="_blank">Facebook</a> · <a href="https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}" rel="nofollow noopener" target="_blank">Telegram</a></p>`;

export async function budgetPage(L: Lang, q: URLSearchParams) {
  const t = tt(L);
  const max = Math.max(10, Math.min(1000, Math.round(Number(q.get("max")) || 60)));
  const cat = CATS.find(([k]) => k === q.get("cat"))?.[1];
  const rows = (await allPicks()).filter((r) => r.nightly && r.nightly <= max && (r.score ?? 0) >= 8 && (!cat || r.cat === cat))
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0)).slice(0, 100);
  const path = "/budget";
  const url = `${SITE}${P(L, path)}?max=${max}${cat ? `&cat=${q.get("cat")}` : ""}`;
  const form = `<form method="get" action="${P(L, path)}" class="plan" style="display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin:14px 0 6px"><label>${t.max}<br><input name="max" type="number" min="10" max="1000" step="5" value="${max}" style="width:110px"></label><label>${t.cat}<br><select name="cat"><option value="">${t.any}</option>${CATS.map(([k]) => `<option value="${k}"${q.get("cat") === k ? " selected" : ""}>${tx(L)[k as "budget"]}</option>`).join("")}</select></label><button class="dl" type="submit">${t.go}</button></form>`;
  const body = `${CSS}<main class="gw"><h1>${t.b_h}</h1><p class="lead">${esc(t.b_lead)}</p>${form}<p><b>${esc(t.found(rows.length === 100 ? 100 : rows.length, max))}</b></p>${shareBar(url, t.found(rows.length, max), t.share)}
<div style="overflow-x:auto"><table class="ix"><thead><tr><th>#</th><th>Hotel</th><th>${tx(L).city}</th><th>${tx(L).score}</th><th>${tx(L).night}</th><th></th></tr></thead><tbody>${rows
    .map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.name)} <small>${esc(r.cat)}${r.stars ? ` · ${r.stars}★` : ""}</small></td><td><a href="${P(L, "/" + r.slug)}">${esc(cityL31(r, L))}</a> <small>${esc(ctryL(r, L))}</small></td><td>${sc(r.score, L)} <small>${(r.reviews ?? 0).toLocaleString(LOC[L])}</small></td><td><b>${fmt(r.nightly, L)}</b></td><td>${bkBtn(r.booking, "t3rank", L, `${r.name}, ${r.city}`)}</td></tr>`)
    .join("")}</tbody></table></div><p class="note">${esc(tx(L).od_p3)}</p></main>`;
  return page({ L, title: `${t.b_t} | Top3Hotels`, description: t.b_d, path, body, alts: GROWTH_LANGS, noindex: q.has("max") || q.has("cat") });
}

export async function escapePage(L: Lang, q: URLSearchParams) {
  const t = tt(L);
  const max = Math.max(20, Math.min(1000, Math.round(Number(q.get("max")) || 80)));
  const pool = (await allPicks()).filter((r) => r.nightly && r.nightly <= max && (r.score ?? 0) >= 8.5);
  const r = pool[Math.floor(Math.random() * pool.length)];
  const path = "/escape";
  const url = r ? `${SITE}${P(L, "/" + r.slug)}` : `${SITE}${P(L, path)}`;
  const txt = r ? g5(L).esc(r.city, r.name, sc(r.score, L), fmt(r.nightly, L)) : "";
  const body = `${CSS}<main class="gw" style="text-align:center"><h1>${t.e_h}</h1><p class="lead" style="margin:0 auto">${esc(t.e_lead)}</p>
<form method="get" action="${P(L, path)}" style="margin:18px 0"><label>${t.max} <input name="max" type="number" min="20" max="1000" step="5" value="${max}" style="width:110px"></label> <button class="dl" type="submit">${t.spin}</button></form>
${r ? `<div style="border:1px solid rgba(127,127,127,.25);border-radius:18px;padding:26px 18px;max-width:560px;margin:10px auto"><p style="font-size:14px;text-transform:uppercase;letter-spacing:.08em;opacity:.7;margin:0">${esc(ctryL(r, L))}</p><p style="font-size:42px;font-weight:800;margin:4px 0 10px">${esc(r.city)}</p><p style="font-size:18px;margin:0 0 6px"><b>${esc(r.name)}</b></p><p style="margin:0 0 16px">${sc(r.score, L)}/10 · ${(r.reviews ?? 0).toLocaleString(LOC[L])} ${tx(L).reviews} · <b>${fmt(r.nightly, L)}</b> ${tx(L).night}</p><a class="dl" href="${P(L, "/" + r.slug)}">${t.see}</a></div>${shareBar(url, txt, t.share)}` : ""}
<p class="note">${esc(tx(L).od_p3)}</p></main>`;
  // interactive tool with little text: useful for visitors, not as a search landing page
  return page({ L, title: `${t.e_t} | Top3Hotels`, description: t.e_d, path, body, alts: GROWTH_LANGS, noindex: true });
}

export function splitPage(L: Lang) {
  const t = tt(L);
  const body = `${CSS}<main class="gw"><h1>${t.s_h}</h1><p class="lead">${esc(t.s_d)}</p>
<form id="spl" style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin:16px 0"><label>${t.price}<br><input name="p" type="number" min="0" step="1" value="120" style="width:130px"></label><label>${t.nights}<br><input name="n" type="number" min="1" step="1" value="2" style="width:90px"></label><label>${t.people}<br><input name="k" type="number" min="1" step="1" value="2" style="width:90px"></label></form>
<p style="font-size:30px;font-weight:800;margin:6px 0" id="splA"></p><p style="font-size:18px;margin:0" id="splB"></p>
<script>(function(){var f=document.getElementById('spl');function u(){var p=+f.p.value||0,n=Math.max(1,+f.n.value||1),k=Math.max(1,+f.k.value||1);var tot=p*n/k;document.getElementById('splA').textContent=tot.toFixed(2).replace('.',${L === "en" ? "'.'" : "','"})+' € ${t.pp}';document.getElementById('splB').textContent=(p/k).toFixed(2).replace('.',${L === "en" ? "'.'" : "','"})+' € ${t.ppn}'}f.addEventListener('input',u);u()})();</script></main>`;
  return page({ L, title: `${t.s_t} | Top3Hotels`, description: t.s_d, path: "/split", body, alts: GROWTH_LANGS, noindex: true });
}

export async function awardsPage(L: Lang) {
  const t = tt(L);
  const st = (await cityStats()).sort((a, b) => b.pop - a.pop);
  const code = `<a href="${SITE}/rome" title="Top3Hotels Pick"><img src="${SITE}/badge/rome/lux.svg" alt="Top3Hotels Pick 2026" width="160" height="160"></a>`;
  const body = `${CSS}<main class="gw"><h1>${t.a_h}</h1><p class="lead">${esc(t.a_lead)}</p>
<p><img src="/badge/rome/lux.svg" alt="Top3Hotels Pick" width="140" height="140"> <img src="/badge/rome/value.svg" alt="Top3Hotels Pick" width="140" height="140"> <img src="/badge/rome/budget.svg" alt="Top3Hotels Pick" width="140" height="140"></p>
<h2>${t.a_how}</h2><p>${esc(t.a_how_p)}</p><pre style="white-space:pre-wrap;background:rgba(127,127,127,.12);padding:12px;border-radius:10px;font-size:13px">${esc(code)}</pre>
<h2>${t.a_find}</h2><p>${st.slice(0, 300).map((s) => `<a href="${P(L, "/" + s.slug)}">${esc(s.city)}</a>`).join(" · ")} · <a href="${P(L, "/destinations")}">…</a></p></main>`;
  return page({ L, title: `${t.a_t} | Top3Hotels`, description: t.a_d, path: "/awards", body, alts: GROWTH_LANGS });
}

/* ---------- SEO pages from data: picks compared side by side, hotels near each sight ---------- */
const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371, dLa = ((b.lat - a.lat) * Math.PI) / 180, dLo = ((b.lng - a.lng) * Math.PI) / 180;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
const TD = {
  en: { cmp_t: (c: string) => `${c} hotels: budget vs mid-range vs luxury compared`, cmp_d: (c: string) => `Our three hotel picks in ${c} side by side: guest score, reviews, stars, area and reference price per night.`, cmp_h: (c: string) => `${c}: our three hotels side by side`, row_score: "Guest score", row_rev: "Reviews", row_stars: "Stars", row_area: "Area", row_price: "Reference price per night", row_pros: "Guests like", row_cons: "Guests mention", row_tags: "Good for", pick: "Which one?",
    pick_p: (b: string, v: string, l: string) => `Choose ${b} if price matters most, ${v} for the best balance of score and price, and ${l} if you want the best-reviewed upscale stay.`,
    near_t: (s: string, c: string) => (s.toLowerCase().includes(c.toLowerCase()) ? `Hotels near ${s}: walking distances` : `Hotels near ${s}, ${c}: walking distances`), near_d: (s: string, c: string) => `How far our three hotel picks in ${c} are from ${s}, with straight-line distance and an estimated walk.`, near_d2: (s: string, h: string, d: string, w: string, c: string) => `Closest of our picks to ${s}: ${h}, ${d}${w ? ` (about ${w} on foot)` : ""}. Budget, best value and luxury hotels in ${c} with guest scores and prices.`, cmp_city: (c: string) => `Hotels in ${c}`, near_h: (s: string) => `Hotels near ${s}`, near_lead: (s: string, c: string) => `Our three picks in ${c}, sorted by distance to ${s}. Distances are straight-line from map coordinates; real walking routes are longer.`, dist: "Distance", walk: "Walk (estimate)", min: "min", closest: "Closest of our picks", far: "Far on foot: plan public transport or a taxi.", nearby: "Other sights", all: "See all three picks" },
  es: { cmp_t: (c: string) => `Hoteles en ${c}: económico, calidad-precio y lujo comparados`, cmp_d: (c: string) => `Nuestros tres hoteles en ${c} uno al lado del otro: nota de huéspedes, reseñas, estrellas, zona y precio de referencia por noche.`, cmp_h: (c: string) => `${c}: nuestros tres hoteles comparados`, row_score: "Nota de huéspedes", row_rev: "Reseñas", row_stars: "Estrellas", row_area: "Zona", row_price: "Precio de referencia por noche", row_pros: "A los huéspedes les gusta", row_cons: "Los huéspedes comentan", row_tags: "Bueno para", pick: "¿Cuál elegir?",
    pick_p: (b: string, v: string, l: string) => `Elige ${b} si lo que más importa es el precio, ${v} para el mejor equilibrio entre nota y precio, y ${l} si quieres la estancia superior mejor valorada.`,
    near_t: (s: string, c: string) => (s.toLowerCase().includes(c.toLowerCase()) ? `Hoteles cerca de ${s}: distancias a pie` : `Hoteles cerca de ${s}, ${c}: distancias a pie`), near_d: (s: string, c: string) => `A qué distancia están nuestros tres hoteles de ${c} de ${s}, en línea recta y con un paseo estimado.`, near_d2: (s: string, h: string, d: string, w: string, c: string) => `El más cercano de nuestros hoteles a ${s}: ${h}, a ${d}${w ? ` (unos ${w} a pie)` : ""}. Hoteles económico, calidad-precio y de lujo en ${c} con notas y precios.`, cmp_city: (c: string) => `Hoteles en ${c}`, near_h: (s: string) => `Hoteles cerca de ${s}`, near_lead: (s: string, c: string) => `Nuestros tres hoteles en ${c}, ordenados por distancia a ${s}. Las distancias son en línea recta según coordenadas; a pie el camino real es más largo.`, dist: "Distancia", walk: "A pie (estimado)", min: "min", closest: "El más cercano de nuestros hoteles", far: "Lejos a pie: mejor transporte público o taxi.", nearby: "Otros lugares", all: "Ver los tres hoteles" },
};
type TDL = (typeof TD)["en"];
Object.assign(TD, TD5);
const td = (L: Lang): TDL => (TD as Record<string, TDL>)[L] ?? TD.en;
const CAT7: Record<string, Record<string, string>> = { es: { Budget: "Económico", "Best Value": "Mejor calidad-precio", Luxury: "Lujo" }, de: { Budget: "Günstig", "Best Value": "Bestes Preis-Leistungs-Verhältnis", Luxury: "Luxus" }, fr: { Budget: "Petit budget", "Best Value": "Meilleur rapport qualité-prix", Luxury: "Luxe" }, it: { Budget: "Economico", "Best Value": "Miglior rapporto qualità-prezzo", Luxury: "Lusso" }, pt: { Budget: "Económico", "Best Value": "Melhor qualidade-preço", Luxury: "Luxo" }, da: { Budget: "Budget", "Best Value": "Mest for pengene", Luxury: "Luksus" } };
const CATL = (L: Lang, c: string) => CAT7[L]?.[c] ?? c;

async function cityFull(slug: string) {
  const { bySlug } = await data();
  const ix = bySlug.get(slug);
  if (!ix) return null;
  const cd: any = await cityData(ix.id);
  if (!cd) return null;
  return { ix, cd, hotels: (cd.hotels as Hotel[]).filter((h) => h.name) };
}

/* T2.32: "choose X if..." with the real differences from the same table (no invented figures) */
function cmpFacts(L: Lang, hs: Hotel[]) {
  const B = hs.find((h) => h.category === "Budget"), V = hs.find((h) => h.category === "Best Value"), X = hs.find((h) => h.category === "Luxury");
  const es = L === "es", out: string[] = [];
  const pb = B?.offer?.nightly, pv = V?.offer?.nightly, sb = B?.booking?.score, sv = V?.booking?.score, sx = X?.booking?.score;
  if (B && pb) out.push(es ? `Elige ${B.name} si el precio manda: ${fmt(pb, L)} la noche${sb ? ` con ${sc(sb, L).replace(".", ",")}/10` : ""}.` : `Choose ${B.name} if price comes first: ${fmt(pb, L)} a night${sb ? ` with ${sc(sb, L)}/10` : ""}.`);
  if (V && pv && pb && sv && sb && pv > pb && sv > sb) {
    const d = (sv - sb).toFixed(1);
    out.push(es ? `Elige ${V.name} si te compensa pagar ${fmt(pv - pb, L)} más por noche por ${d.replace(".", ",")} puntos más de nota (${sc(sv, L).replace(".", ",")}/10).` : `Choose ${V.name} if ${fmt(pv - pb, L)} more a night is worth ${d} more points of guest score (${sc(sv, L)}/10).`);
  }
  if (X && (X.booking?.stars || sx)) out.push(es ? `Elige ${X.name} si buscas la categoría más alta: ${X.booking?.stars ? `${X.booking.stars} estrellas` : ""}${X.booking?.stars && sx ? " y " : ""}${sx ? `${sc(sx, L).replace(".", ",")}/10` : ""}.` : `Choose ${X.name} for the top category: ${X.booking?.stars ? `${X.booking.stars} stars` : ""}${X.booking?.stars && sx ? " and " : ""}${sx ? `${sc(sx, L)}/10` : ""}.`);
  return out.length ? `<ul>${out.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
}

export async function comparePicksPage(L: Lang, slug: string) {
  const f = await cityFull(slug);
  if (!f || f.hotels.length < 3) return null;
  const t = td(L); const c = cityName(f.ix, L);
  const hs = f.hotels;
  const row = (label: string, fn: (h: Hotel) => string) => `<tr><th scope="row">${label}</th>${hs.map((h) => `<td>${fn(h)}</td>`).join("")}</tr>`;
  const list = (a?: string[]) => (a?.length ? `<ul style="margin:0;padding-left:18px">${a.slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
  const body = `${CSS}<main class="gw"><h1>${esc(t.cmp_h(c))}</h1><p class="lead">${esc(t.cmp_d(c))}</p>
<div style="overflow-x:auto"><table class="ix"><thead><tr><th></th>${hs.map((h) => `<th>${esc(CATL(L, h.category))}<br><span style="text-transform:none;font-size:15px;opacity:1"><b>${esc(h.name)}</b></span></th>`).join("")}</tr></thead><tbody>
${row(t.row_score, (h) => (h.booking?.score ? `<b>${sc(h.booking.score, L)}</b>/10` : ""))}
${row(t.row_rev, (h) => (h.booking?.count ?? 0).toLocaleString("en-GB"))}
${row(t.row_stars, (h) => (h.booking?.stars ? "★".repeat(h.booking.stars) : ""))}
${row(t.row_area, (h) => esc(h.area ?? ""))}
${row(t.row_price, (h) => (h.offer?.nightly ? `<b>${fmt(h.offer.nightly, L)}</b>` : ""))}
${row(t.row_pros, (h) => list(h.extras?.pros))}
${row(t.row_cons, (h) => list(h.extras?.cons))}
${row(t.row_tags, (h) => esc((h.extras?.tags ?? []).join(", ")))}
${row("Booking.com", (h) => bkBtn(h.booking?.url, "t3cmp", L, h.name))}
</tbody></table></div><h2>${t.pick}</h2>${cmpFacts(L, hs)}<p>${esc(t.pick_p(hs.find((h) => h.category === "Budget")?.name ?? "", hs.find((h) => h.category === "Best Value")?.name ?? "", hs.find((h) => h.category === "Luxury")?.name ?? ""))}</p>
<p><a class="dl" href="${P(L, "/" + slug)}">${t.all}</a></p><p class="note">${esc(tx(L).od_p3)}</p></main>`;
  // Same three hotels as the city page: kept for visitors, out of the index so it never competes with /<city>.
  return page({ L, title: `${t.cmp_t(c)} | Top3Hotels`, description: t.cmp_d(c), path: `/compare-picks/${slug}`, body, alts: CMP_LANGS, noindex: true });
}

/** Sights of a city, without duplicates (two sights can share a slug). */
function sightsOf(cd: any) {
  const seen = new Set<string>();
  return ((cd?.extras?.sights ?? []) as { name: string; lat: number; lng: number }[]).filter((x) => {
    const k = slugify(x.name);
    if (!k || seen.has(k) || typeof x.lat !== "number") return false;
    seen.add(k);
    return true;
  });
}
function nearRows(f: { hotels: Hotel[] }, s: { lat: number; lng: number }) {
  return f.hotels.filter((h) => h.coordinates).map((h) => ({ h, d: km(s, { lat: h.coordinates!.latitude, lng: h.coordinates!.longitude }) })).sort((a, b) => a.d - b.d);
}
/** A "hotels near X" page is only worth indexing when one of our picks is really near (walkable). */
// T21.13 (ronda 2): indexable only when at least two of our picks are within 1.5 km (one hotel at 2.5 km made 2.133 thin pages per language)
const NEAR_IDX_KM = 1.5;
const nearOk = (rows: { d: number }[]) => rows.length > 1 && rows[0]!.d <= NEAR_MAX_KM && rows.filter((r) => r.d <= NEAR_IDX_KM).length >= 2;

export async function nearPage(L: Lang, slug: string, sight: string) {
  const f = await cityFull(slug);
  if (!f) return null;
  const sights = sightsOf(f.cd);
  const s0 = sights.find((x) => slugify(x.name) === sight);
  if (!s0) return null;
  // keep the stored name when two sights of the city share the same local label (Xcaret / Xcaret Park)
  const loc = (n: string) => { const v = sName(n, L); return v !== n && sights.some((x) => x.name !== n && (x.name === v || sName(x.name, L) === v)) ? n : v; };
  const s = { ...s0, name: loc(s0.name) };
  const t = td(L); const c = cityName(f.ix, L);
  const rows = nearRows(f, s);
  if (!rows.length) return null;
  const walk = (d: number) => Math.round((d * 1.3 * 60) / 4.8);
  const dist = (d: number) => (d < 1 ? Math.round(d * 1000) + " m" : d.toFixed(1).replace(".", L === "en" ? "." : ",") + " km");
  const others = sights.filter((x) => x !== s0).filter((x) => nearOk(nearRows(f, x))).map((x) => ({ ...x, slug: slugify(x.name), name: loc(x.name) }));
  const NF: Record<string, { q1: (s: string) => string; a1: (c: string, h: string, d: string, w: number) => string; q2: (s: string) => string; a2: (h: string, d: string, p: string) => string; map: string }> = {
    de: { q1: (s) => `Welches Hotel liegt am nächsten an ${s}?`, a1: (c, h, d, w) => `Von unseren drei Hotels in ${c} liegt ${h} am nächsten, ${d} Luftlinie${w <= 45 ? ` (etwa ${w} Minuten zu Fuß)` : ""}.`, q2: (s) => `Welches ist das günstigste Hotel in der Nähe von ${s}?`, a2: (h, d, p) => `${h}, ${d} entfernt, mit einem Referenzpreis von ${p} pro Nacht.`, map: "Auf der Karte ansehen" },
    fr: { q1: (s) => `Quel hôtel est le plus proche de ${s} ?`, a1: (c, h, d, w) => `Parmi nos trois hôtels à ${c}, ${h} est le plus proche, à ${d} à vol d'oiseau${w <= 45 ? ` (environ ${w} minutes à pied)` : ""}.`, q2: (s) => `Quel est l'hôtel le moins cher près de ${s} ?`, a2: (h, d, p) => `${h}, à ${d}, avec un prix de référence de ${p} la nuit.`, map: "Voir sur la carte" },
    it: { q1: (s) => `Qual è l'hotel più vicino a ${s}?`, a1: (c, h, d, w) => `Dei nostri tre hotel a ${c}, ${h} è il più vicino, a ${d} in linea d'aria${w <= 45 ? ` (circa ${w} minuti a piedi)` : ""}.`, q2: (s) => `Qual è l'hotel più economico vicino a ${s}?`, a2: (h, d, p) => `${h}, a ${d}, con un prezzo di riferimento di ${p} a notte.`, map: "Vedi sulla mappa" },
    pt: { q1: (s) => `Que hotel fica mais perto de ${s}?`, a1: (c, h, d, w) => `Dos nossos três hotéis em ${c}, ${h} é o mais próximo, a ${d} em linha reta${w <= 45 ? ` (cerca de ${w} minutos a pé)` : ""}.`, q2: (s) => `Qual é o hotel mais barato perto de ${s}?`, a2: (h, d, p) => `${h}, a ${d}, com um preço de referência de ${p} por noite.`, map: "Ver no mapa" },
    da: { q1: (s) => `Hvilket hotel ligger tættest på ${s}?`, a1: (c, h, d, w) => `Af vores tre hoteller i ${c} ligger ${h} tættest på, ${d} i luftlinje${w <= 45 ? ` (cirka ${w} minutters gang)` : ""}.`, q2: (s) => `Hvad er det billigste hotel nær ${s}?`, a2: (h, d, p) => `${h}, ${d} væk, med en referencepris på ${p} pr. nat.`, map: "Se på kortet" },
  };
  const nf = NF[L];
  // Real answers from the distances and picks (nothing invented)
  const cheapest = [...rows].filter((r) => r.h.offer?.nightly).sort((a, b) => a.h.offer!.nightly! - b.h.offer!.nightly!)[0];
  const faq: [string, string][] = nf
    ? [[nf.q1(s.name), nf.a1(c, rows[0]!.h.name, dist(rows[0]!.d), walk(rows[0]!.d))], ...(cheapest ? [[nf.q2(s.name), nf.a2(cheapest.h.name, dist(cheapest.d), fmt(cheapest.h.offer!.nightly, L))] as [string, string]] : [])]
    : L === "es"
    ? [[`¿Qué hotel está más cerca de ${s.name}?`, `De nuestros tres hoteles en ${c}, ${rows[0]!.h.name} es el más cercano, a ${dist(rows[0]!.d)} en línea recta${walk(rows[0]!.d) <= 45 ? ` (unos ${walk(rows[0]!.d)} minutos a pie)` : ""}.`],
       ...(cheapest ? [[`¿Cuál es el hotel más barato cerca de ${s.name}?`, `${cheapest.h.name}, a ${dist(cheapest.d)}, con un precio de referencia de ${fmt(cheapest.h.offer!.nightly, L)} la noche.`] as [string, string]] : [])]
    : [[`Which hotel is closest to ${s.name}?`, `Of our three picks in ${c}, ${rows[0]!.h.name} is the closest, ${dist(rows[0]!.d)} in a straight line${walk(rows[0]!.d) <= 45 ? ` (about ${walk(rows[0]!.d)} minutes on foot)` : ""}.`],
       ...(cheapest ? [[`What is the cheapest hotel near ${s.name}?`, `${cheapest.h.name}, ${dist(cheapest.d)} away, with a reference price of ${fmt(cheapest.h.offer!.nightly, L)} a night.`] as [string, string]] : [])];
  const body = `${CSS}<main class="gw"><p class="crumbs"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, "/" + slug)}">${esc(t.cmp_city(c))}</a> › ${esc(s.name)}</p><h1>${esc(t.near_h(s.name))}<span class="hp-h1c">, ${esc(c)}</span></h1><p class="lead">${esc(t.near_lead(s.name, c))}</p>
<div style="overflow-x:auto"><table class="ix"><thead><tr><th>Hotel</th><th>${t.dist}</th><th>${t.walk}</th><th>${tx(L).score}</th><th>${tx(L).night}</th><th></th></tr></thead><tbody>${rows
    .map(({ h, d }) => `<tr><td><b>${esc(h.name)}</b> <small>${esc(CATL(L, h.category))}</small></td><td>${dist(d)}</td><td>${walk(d) > 45 ? `<small>${t.far}</small>` : `${walk(d)} ${t.min}`}</td><td>${h.booking?.score ? sc(h.booking.score, L) : ""}</td><td>${h.offer?.nightly ? `<b>${fmt(h.offer.nightly, L)}</b>` : ""}</td><td>${bkBtn(h.booking?.url, "t3near", L, h.name)}</td></tr>`)
    .join("")}</tbody></table></div>
<p>${t.closest}: <b>${esc(rows[0]!.h.name)}</b> (${dist(rows[0]!.d)}). <a href="https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}" rel="noopener" target="_blank">${nf ? nf.map : L === "es" ? "Ver en el mapa" : "See on the map"} ↗</a></p>
${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
${others.length ? `<h2>${t.nearby}</h2><p>${others.map((x) => `<a href="${P(L, `/near/${slug}/${x.slug}`)}">${esc(t.near_h(x.name))}</a>`).join(" · ")}</p>` : ""}
<p><a class="dl" href="${P(L, "/" + slug)}">${t.all}</a></p><p class="note">${esc(tx(L).od_p3)}</p></main>`;
  const w0 = walk(rows[0]!.d);
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") }, { "@type": "ListItem", position: 2, name: t.cmp_city(c), item: SITE + P(L, "/" + slug) }, { "@type": "ListItem", position: 3, name: t.near_h(s.name), item: SITE + P(L, `/near/${slug}/${sight}`) }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "ItemList", name: t.near_h(s.name), about: { "@type": "TouristAttraction", name: s.name, geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng }, ...(wdSight(s.lat, s.lng) ? { sameAs: wdSight(s.lat, s.lng) } : {}) }, itemListElement: rows.map(({ h, d }, i) => ({ "@type": "ListItem", position: i + 1, name: `${h.name} (${dist(d)})`, url: SITE + P(L, "/" + slug) })) },
  ];
  return page({ L, title: t.near_t(s.name, c), description: t.near_d2(s.name, rows[0]!.h.name, dist(rows[0]!.d), w0 <= 45 ? `${w0} min` : "", c), path: `/near/${slug}/${sight}`, body, ld, alts: NEAR_LANGS, noindex: !nearOk(rows) });
}

/** T8.18: indexable /near/* pages of a city with the sight name in the page language (for links from guides). */
export async function nearLinks(slug: string, L: Lang) {
  const f = await cityFull(slug);
  if (!f) return [] as { slug: string; name: string }[];
  return sightsOf(f.cd).filter((s) => nearOk(nearRows(f, s))).map((s) => ({ slug: slugify(s.name), name: sName(s.name, L) }));
}

export async function seoPaths() {
  const { index } = await data();
  const out: string[] = [];
  for (const c of index) {
    const f = await cityFull(c.slug);
    if (!f) continue;
    for (const s of sightsOf(f.cd)) if (nearOk(nearRows(f, s))) out.push(`/near/${c.slug}/${slugify(s.name)}`);
  }
  return out;
}

/* ---------- near me, the 100 best value hotels, vote widget ---------- */
const TF = {
  en: { nm_t: "Best hotels near me", nm_d: "Find the three best hotels in the city closest to you, using your location (it never leaves your browser).", nm_h: "The three best hotels near you", nm_lead: "Tap the button. Your browser tells us roughly where you are, we open the closest city we cover. Your location is not stored or sent to us.", nm_btn: "Use my location", nm_err: "Location not available. Pick a city instead:",
    b100_t: "The 100 best value hotels in the world (2026)", b100_d: "Our 100 best value hotels worldwide: the highest guest scores for the lowest reference prices, from our picks in 1,295 cities.", b100_h: "The 100 best value hotels in the world, 2026", b100_lead: "Ranked by guest score adjusted for the number of reviews, divided by the reference price. Every hotel here is one of our three picks in its city.",
    vote_q: "Do you agree with our three picks?", yes: "Yes", no: "Not really", thanks: "Thanks, noted." },
  es: { nm_t: "Los mejores hoteles cerca de mí", nm_d: "Encuentra los tres mejores hoteles de la ciudad más cercana usando tu ubicación (no sale de tu navegador).", nm_h: "Los tres mejores hoteles cerca de ti", nm_lead: "Pulsa el botón. Tu navegador nos dice más o menos dónde estás y abrimos la ciudad más cercana que cubrimos. Tu ubicación no se guarda ni se nos envía.", nm_btn: "Usar mi ubicación", nm_err: "Ubicación no disponible. Elige una ciudad:",
    b100_t: "Los 100 hoteles con mejor relación calidad-precio del mundo (2026)", b100_d: "Nuestros 100 hoteles con mejor calidad-precio del mundo: las mejores notas por los precios de referencia más bajos, de nuestras elecciones en 1.295 ciudades.", b100_h: "Los 100 hoteles con mejor calidad-precio del mundo, 2026", b100_lead: "Ordenados por la nota de huéspedes ajustada por número de reseñas, dividida entre el precio de referencia. Todos son uno de nuestros tres hoteles en su ciudad.",
    vote_q: "¿Estás de acuerdo con nuestros tres hoteles?", yes: "Sí", no: "No mucho", thanks: "Gracias, lo tenemos en cuenta." },
};
type TFL = (typeof TF)["en"];
Object.assign(TF, TF5);
const tf = (L: Lang): TFL => (TF as Record<string, TFL>)[L] ?? TF.en;

export function nearMePage(L: Lang) {
  const t = tf(L);
  const body = `${CSS}<main class="gw" style="text-align:center"><h1>${t.nm_h}</h1><p class="lead" style="margin:0 auto 18px">${esc(t.nm_lead)}</p><button class="dl" id="nmb" type="button">${t.nm_btn}</button><div data-nearip19></div><p id="nme" class="note" hidden>${esc(t.nm_err)} <a href="${P(L, "/destinations")}"${arrow32("dest", L)}>→</a></p>
<script>(function(){var b=document.getElementById('nmb');b.onclick=function(){if(!navigator.geolocation){document.getElementById('nme').hidden=false;return}b.disabled=true;navigator.geolocation.getCurrentPosition(function(pos){fetch('/api/map.json').then(function(r){return r.json()}).then(function(cs){var la=pos.coords.latitude,lo=pos.coords.longitude,best=null,bd=1e9;cs.forEach(function(r){var c={slug:r[0]},x=r[3],y=r[4];if(x==null)return;var d=(x-la)*(x-la)+((y-lo)*Math.cos(la*Math.PI/180))*((y-lo)*Math.cos(la*Math.PI/180));if(d<bd){bd=d;best=c}});if(best){try{t3track('near_me',{city:best.slug})}catch(_){}location.href=${JSON.stringify(L === "en" ? "" : "/" + L)}+'/'+best.slug}else{document.getElementById('nme').hidden=false;b.disabled=false}})},function(){document.getElementById('nme').hidden=false;b.disabled=false},{maximumAge:600000,timeout:10000})}})();</script></main>`;
  return page({ L, title: `${t.nm_t} | Top3Hotels`, description: t.nm_d, path: "/near-me", body, alts: GROWTH_LANGS });
}

export async function best100Page(L: Lang) {
  const t = tf(L);
  const adj = (r: Pick) => ((r.score ?? 0) * (r.reviews ?? 0) + 8 * 100) / ((r.reviews ?? 0) + 100);
  const rows = (await allPicks()).filter((r) => r.nightly && (r.score ?? 0) >= 8.5 && (r.reviews ?? 0) >= 200)
    .map((r) => ({ r, v: adj(r) / Math.log(r.nightly! + 20) })).sort((a, b) => b.v - a.v).slice(0, 100).map((x) => x.r);
  const body = `${CSS}<main class="gw"><h1>${t.b100_h}</h1><p class="lead">${esc(t.b100_lead)}</p>
<div style="overflow-x:auto"><table class="ix"><thead><tr><th>#</th><th>Hotel</th><th>${tx(L).city}</th><th>${tx(L).score}</th><th>${tx(L).night}</th><th></th></tr></thead><tbody>${rows
    .map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.name)}</b> <small>${esc(CATL(L, r.cat))}${r.stars ? ` · ${r.stars}★` : ""}</small></td><td><a href="${P(L, "/" + r.slug)}">${esc(cityL31(r, L))}</a> <small>${esc(ctryL(r, L))}</small></td><td>${sc(r.score, L)} <small>${(r.reviews ?? 0).toLocaleString(LOC[L])}</small></td><td><b>${fmt(r.nightly, L)}</b></td><td>${bkBtn(r.booking, "t3rank", L, `${r.name}, ${r.city}`)}</td></tr>`)
    .join("")}</tbody></table></div><p class="note">${esc(tx(L).od_p3)}</p><p class="note">${esc(tx(L).cite)}</p></main>`;
  const ld = [{ "@context": "https://schema.org", "@type": "ItemList", name: t.b100_h, itemListElement: rows.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: `${r.name}, ${r.city}`, url: `${SITE}${P(L, "/" + r.slug)}` })) }];
  return page({ L, title: `${t.b100_t} | Top3Hotels`, description: t.b100_d, path: "/best-value-hotels-2026", body, ld, alts: GROWTH_LANGS });
}

/* Vote widget for city pages: insert-only Supabase table top3_votes (anon key is public by design). */
export function voteWidget(L: Lang, slug: string) {
  const t = tf(L);
  return `<div class="vote" data-vote="${esc(slug)}" style="margin:18px 0;padding:14px 16px;border:1px solid rgba(127,127,127,.25);border-radius:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b style="margin-right:6px">${esc(t.vote_q)}</b><button type="button" class="btn ghost" data-v="1">👍 ${t.yes}</button><button type="button" class="btn ghost" data-v="-1">👎 ${t.no}</button><span class="vmsg" data-ok="${esc(t.thanks)}" role="status"></span></div>`;
}

// T16.28: figure cards at the top of the price index (every number comes from the same saved picks as the tables)
const SC16: Record<string, [string, string, string, string, string]> = {
  en: ["Cities with a budget pick", "Median budget pick", "Median Best Value pick", "Median 5-star Luxury pick", "Cheapest budget pick"],
  es: ["Ciudades con opción económica", "Mediana de la económica", "Mediana de la mejor calidad-precio", "Mediana del lujo de 5 estrellas", "Económica más barata"],
  de: ["Städte mit Budget-Tipp", "Median Budget-Tipp", "Median Preis-Leistungs-Tipp", "Median 5-Sterne-Luxus", "Günstigster Budget-Tipp"],
  fr: ["Villes avec un choix petit budget", "Médiane petit budget", "Médiane meilleur rapport qualité-prix", "Médiane luxe 5 étoiles", "Petit budget le moins cher"],
  it: ["Città con scelta economica", "Mediana economica", "Mediana miglior rapporto qualità-prezzo", "Mediana lusso 5 stelle", "Economica più conveniente"],
  pt: ["Cidades com opção económica", "Mediana da económica", "Mediana da melhor relação qualidade-preço", "Mediana do luxo de 5 estrelas", "Económica mais barata"],
  da: ["Byer med budgetvalg", "Median budgetvalg", "Median bedste værdi", "Median 5-stjernet luksus", "Billigste budgetvalg"],
};
function statCards16(L: Lang, st: CityStat[], med: number | undefined, fmt: (n: number | undefined, L?: string) => string) {
  const m = (xs: number[]) => { const a = xs.filter((x) => x > 0).sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)] : undefined; };
  const v = m(st.map((s) => s.value?.nightly ?? 0));
  const lx = m(st.filter((s) => s.lux?.stars === 5).map((s) => s.lux?.nightly ?? 0));
  const ch = [...st].sort((a, b) => a.budget!.nightly! - b.budget!.nightly!)[0];
  const l = SC16[L] ?? SC16["en"]!;
  const card = (k: string, n: string, sub = "") => `<div class="sc16"><span>${esc(k)}</span><b>${n}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;
  return `<style>.sc16w{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:14px 0 22px}.sc16{border:1px solid var(--line,#e3e7ee);border-radius:14px;padding:14px 16px;background:var(--card,#fff)}.sc16 span{display:block;font-size:13px;color:var(--muted,#525d6b)}.sc16 b{display:block;font-size:clamp(22px,3vw,30px);font-variant-numeric:tabular-nums;margin-top:4px}.sc16 small{color:var(--muted,#525d6b)}</style><div class="sc16w" role="list">${[
    card(l[0], st.length.toLocaleString(LOC[L])),
    card(l[1], fmt(med, L)),
    v ? card(l[2], fmt(v, L)) : "",
    lx ? card(l[3], fmt(lx, L)) : "",
    ch ? card(l[4], fmt(ch.budget!.nightly!, L), `<a href="${P(L, "/" + ch.slug)}">${esc(ch.city ?? ch.slug)}</a>`) : "",
  ].filter(Boolean).map((c) => c.replace('<div class="sc16">', '<div class="sc16" role="listitem">')).join("")}</div>`;
}
