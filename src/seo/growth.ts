/* Growth pages: open data, llms.txt, price index and press-ready data pages.
   Everything here is computed from the same catalogue the city pages use. Nothing is invented:
   prices are the stored reference rates (2 nights, 2 adults, 10 to 12 Nov 2026), scores and review counts come from Booking.com snapshots. */
import { data, cityData, esc, money, P, page, SITE, type Hotel } from "./site";
import type { Lang } from "./i18n";

export type Pick = {
  city: string; country: string; slug: string; cslug: string; cat: "Budget" | "Best Value" | "Luxury";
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
            city: c.city, country: c.country, slug: c.slug, cslug: c.cslug, cat: h.category, name: h.name,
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
export type CityStat = { city: string; country: string; slug: string; cslug: string; pop: number; budget?: Pick; value?: Pick; lux?: Pick };
export async function cityStats(): Promise<CityStat[]> {
  const rows = await allPicks();
  const by = new Map<string, CityStat>();
  for (const r of rows) {
    const s = by.get(r.slug) ?? { city: r.city, country: r.country, slug: r.slug, cslug: r.cslug, pop: r.pop };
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
    city: "Ciudad", country: "País", budget: "Económico", value: "Calidad-precio", lux: "Lujo", score: "Nota", night: "por noche",
    method: "Cómo funciona el índice", method_p: "En cada ciudad tomamos nuestros tres hoteles: la habitación bien valorada más barata (económico), el mejor equilibrio entre nota y precio (calidad-precio) y el cinco estrellas o superior mejor valorado (lujo). Los precios son tarifas de referencia por noche del 10 al 12 de noviembre de 2026, 2 adultos. Solo aparecen ciudades con al menos un precio.",
    cite: "Periodistas: usad estas cifras libremente con un enlace a top3hotels.com. ¿Necesitas datos de una ciudad o un país? Escribe a press@top3hotels.com.",
    press_more: "Datos para periodistas",
    nine_t: "Hoteles con nota 9 o más por menos que un taxi", nine_d: "Todos los hoteles de nuestras elecciones con nota de 9 o más y precio de referencia por debajo de 60 euros la noche.",
    nine_h: "Nota de 9 o más, por menos de 60 euros la noche", nine_lead: "Hoteles con nota de huéspedes de 9/10 o más y precio de referencia por debajo de 60 euros la noche, de nuestras elecciones en 1.295 ciudades.",
    country_t: (c: string) => `Hoteles con mejor relación calidad-precio en ${c}, ciudad a ciudad`, country_d: (c: string) => `Dónde cuesta menos una buena noche de hotel en ${c}: nuestros hoteles económico, calidad-precio y de lujo en cada ciudad, con precios de referencia.`,
    country_h: (c: string) => `${c}: dónde cuesta menos un buen hotel`, country_lead: (c: string, n: number) => `${n} ciudades de ${c}, ordenadas por el precio de nuestro hotel calidad-precio.`,
    reviews: "reseñas", stars5: "5 estrellas", more: "Ver los tres hoteles",
  },
};
type TXL = (typeof TX)["en"];
const tx = (L: Lang): TXL => (TX as Record<string, TXL>)[L] ?? TX.en;
export const GROWTH_LANGS: Lang[] = ["en", "es"];
const fmt = (n: number | undefined) => (n == null ? "" : money(n));
const sc = (n?: number) => (n == null ? "" : n.toFixed(1));

function table(L: Lang, rows: CityStat[], cols: ("budget" | "value" | "lux")[]) {
  const t = tx(L);
  return `<div style="overflow-x:auto"><table class="ix"><thead><tr><th>#</th><th>${t.city}</th>${cols.map((c) => `<th>${t[c]}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r, i) => `<tr><td>${i + 1}</td><td><a href="${P(L, "/" + r.slug)}">${esc(r.city)}</a> <small>${esc(r.country)}</small></td>${cols
      .map((c) => {
        const p = r[c];
        return `<td>${p?.nightly ? `<b>${fmt(p.nightly)}</b> <small>${esc(p.name)}${p.score ? ` · ${sc(p.score)}` : ""}</small>` : ""}</td>`;
      })
      .join("")}</tr>`)
    .join("")}</tbody></table></div>`;
}
const CSS = `<style>.ix{width:100%;border-collapse:collapse;font-size:15px;margin:10px 0 26px}.ix th,.ix td{padding:9px 8px;border-bottom:1px solid rgba(127,127,127,.22);text-align:left;vertical-align:top}.ix th{font-size:12px;text-transform:uppercase;letter-spacing:.05em;opacity:.7}.ix small{opacity:.7}.ix b{white-space:nowrap}.gw{max-width:980px;margin:0 auto;padding:28px 16px 40px}.gw h1{font-size:clamp(28px,5vw,44px);line-height:1.1;margin:0 0 12px}.gw .lead{font-size:19px;opacity:.85;max-width:720px}.gw h2{margin:34px 0 8px}.dl{display:inline-block;margin:6px 10px 6px 0;padding:12px 18px;border-radius:12px;background:#0b3b8c;color:#fff!important;text-decoration:none;font-weight:700}.note{font-size:14px;opacity:.75}</style>`;

export async function openDataPage(L: Lang) {
  const t = tx(L);
  const n = (await allPicks()).length;
  const body = `${CSS}<main class="gw"><h1>${t.od_h}</h1><p class="lead">${esc(t.od_p1)}</p>
<p><a class="dl" href="/data/top3hotels.csv" download>${t.dl} CSV</a><a class="dl" href="/data/top3hotels.json">${t.dl} JSON</a> <span class="note">${n.toLocaleString(L === "en" ? "en-GB" : "es-ES")} ${t.rows}</span></p>
<p>${esc(t.od_p2)}</p><p class="note">${esc(t.od_p3)}</p>
<h2>${t.fields}</h2><p class="note">city, country, category (Budget, Best Value, Luxury), hotel, stars, guest_score, reviews, reference_eur_per_night, checked, top3hotels_url, booking_url</p>
<h2>${t.press_more}</h2><ul><li><a href="${P(L, "/hotel-price-index")}">${t.idx_h}</a></li><li><a href="${P(L, "/rated-9-under-60")}">${t.nine_h}</a></li><li><a href="${P(L, "/how-we-choose")}">How we choose</a></li></ul></main>`;
  const ld = [{ "@context": "https://schema.org", "@type": "Dataset", name: "Top3Hotels city picks", description: t.od_d, url: SITE + P(L, "/open-data"), license: "https://creativecommons.org/licenses/by/4.0/", creator: { "@type": "Organization", name: "Top3Hotels", url: SITE }, temporalCoverage: "2026-09/2026-11", distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE}/data/top3hotels.csv` }, { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE}/data/top3hotels.json` }] }];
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
<p class="note">${st.length.toLocaleString(L === "es" ? "es-ES" : "en-GB")} ${L === "es" ? "ciudades" : "cities"} · ${L === "es" ? "mediana del hotel económico" : "median budget pick"}: <b>${fmt(med)}</b> ${t.night}</p>
<h2>${t.cheapest}</h2>${table(L, cheap, ["budget", "value"])}
<h2>${t.priciest}</h2>${table(L, dear, ["budget", "value"])}
<h2>${t.luxcheap}</h2>${table(L, five, ["lux"])}
<h2>${t.luxdear}</h2>${table(L, luxDear, ["lux"])}
<h2>${t.capitals}</h2>${table(L, caps, ["budget", "value", "lux"])}
<h2>${t.method}</h2><p>${esc(t.method_p)}</p><p class="note">${esc(t.cite)}</p>
<p><a class="dl" href="${P(L, "/open-data")}">${L === "es" ? "Descargar todos los datos" : "Download all the data"}</a></p></main>`;
  return page({ L, title: `${t.idx_t} | Top3Hotels`, description: t.idx_d, path: "/hotel-price-index", body, alts: GROWTH_LANGS });
}

export async function ninePage(L: Lang) {
  const t = tx(L);
  const rows = (await allPicks()).filter((r) => (r.score ?? 0) >= 9 && r.nightly && r.nightly < 60).sort((a, b) => a.nightly! - b.nightly!);
  const body = `${CSS}<main class="gw"><h1>${t.nine_h}</h1><p class="lead">${esc(t.nine_lead)}</p><p class="note">${rows.length} hotels</p>
<div style="overflow-x:auto"><table class="ix"><thead><tr><th>#</th><th>Hotel</th><th>${t.city}</th><th>${t.score}</th><th>${t.night}</th></tr></thead><tbody>${rows
    .map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.name)} <small>${esc(r.cat)}</small></td><td><a href="${P(L, "/" + r.slug)}">${esc(r.city)}</a> <small>${esc(r.country)}</small></td><td>${sc(r.score)} <small>${(r.reviews ?? 0).toLocaleString("en-GB")} ${t.reviews}</small></td><td><b>${fmt(r.nightly)}</b></td></tr>`)
    .join("")}</tbody></table></div><p class="note">${esc(t.od_p3)}</p></main>`;
  return page({ L, title: `${t.nine_t} | Top3Hotels`, description: t.nine_d, path: "/rated-9-under-60", body, alts: GROWTH_LANGS });
}

export async function countryValuePage(L: Lang, cslug: string) {
  const t = tx(L);
  const st = (await cityStats()).filter((s) => s.cslug === cslug && s.value?.nightly);
  if (st.length < 3) return null;
  st.sort((a, b) => a.value!.nightly! - b.value!.nightly!);
  const c = st[0]!.country;
  const body = `${CSS}<main class="gw"><h1>${esc(t.country_h(c))}</h1><p class="lead">${esc(t.country_lead(c, st.length))}</p>${table(L, st, ["budget", "value", "lux"])}<p class="note">${esc(t.od_p3)}</p></main>`;
  return page({ L, title: `${t.country_t(c)} | Top3Hotels`, description: t.country_d(c), path: `/best-value/${cslug}`, body, alts: GROWTH_LANGS });
}
export async function countryValueSlugs() {
  const st = await cityStats();
  const n = new Map<string, number>();
  for (const s of st) if (s.value?.nightly) n.set(s.cslug, (n.get(s.cslug) ?? 0) + 1);
  return [...n].filter(([, k]) => k >= 3).map(([c]) => c);
}

export async function llmsTxt() {
  const st = await cityStats();
  const top = [...st].sort((a, b) => b.pop - a.pop).slice(0, 60);
  return `# Top3Hotels

> Three hotels per city, chosen by public rules: the cheapest well-rated room (Budget), the best balance of guest score and price (Best Value) and the best-reviewed five-star or upscale hotel (Luxury). ${st.length} cities in 7 languages. Independent; no paid placements.

## How picks are made
- [How we choose](${SITE}/how-we-choose): eligibility (guest score 8+, 50+ reviews, 24h reception), formulas and limits.
- Reference prices are per night for 10 to 12 Nov 2026, 2 adults; they are not live quotes.

## Data you can cite
- [Open data, CC BY 4.0](${SITE}/open-data): every pick as [CSV](${SITE}/data/top3hotels.csv) or [JSON](${SITE}/data/top3hotels.json).
- [Hotel Price Index](${SITE}/hotel-price-index): cheapest and most expensive cities for a good hotel.
- [Rated 9+ under 60 euros](${SITE}/rated-9-under-60)
- [Guides](${SITE}/guides)

## Cities (most visited)
${top.map((s) => `- [${s.city}, ${s.country}](${SITE}/${s.slug})`).join("\n")}

## All cities
- [Destinations](${SITE}/destinations) and [sitemap](${SITE}/sitemap.xml)

Please credit "Top3Hotels (top3hotels.com)" with a link when you use these picks or numbers.
`;
}
