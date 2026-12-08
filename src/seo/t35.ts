/**
 * T35 (ronda 2, "Autoridad y confianza"): páginas de confianza que faltaban.
 * /trust (centro de transparencia), /how-we-check-prices, /why-not-listed, /known-issues, /licenses,
 * /data-quality (+ /data/data-quality.json) y /reports/hotel-prices-by-country (estudio trimestral).
 * Todo sale del catálogo guardado (Booking.com con su fecha) o de hechos del propio sitio: nada inventado.
 */
import LIC from "../generated/licenses35.json";
import { SITE, P, esc, page, data, cityData, type Hotel } from "./site";
import REG from "../generated/regions.json";

import { T35_UPDATED } from "./constants";
export { T35_UPDATED }; // T40.17
const DAY = 86400000;
const ORG = { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels", url: SITE };
const crumbs = (x: string, mid?: [string, string]) => `<p class="crumbs"><a href="/">Top3Hotels</a> › ${mid ? `<a href="${mid[0]}">${esc(mid[1])}</a> › ` : ""}${esc(x)}</p>`;
const upd = (d = T35_UPDATED) => `<p class="note">Last reviewed <time datetime="${d}">${new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time></p>`;
const wp = (path: string, name: string, type = "WebPage", extra: Record<string, unknown> = {}) => ({ "@context": "https://schema.org", "@type": type, "@id": SITE + path + "#webpage", url: SITE + path, name, inLanguage: "en", isAccessibleForFree: true, dateModified: T35_UPDATED, publisher: ORG, ...extra });
const tbl = (head: string[], rows: string[][]) => `<div class="tw" style="overflow-x:auto"><table class="t14t"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const median = (xs: number[]) => { if (!xs.length) return NaN; const s = xs.slice().sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; };
const iso = (v?: string) => { if (!v) return ""; if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10); const t = Date.parse(v + " 12:00 UTC"); return Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10); };
const n0 = (x: number) => Math.round(x).toLocaleString("en-US");

/* ── one pass over the stored catalogue: candidates, check dates, prices ── */
type Pk35 = { name: string; score?: number | undefined; reviews?: number | undefined; stars?: number | undefined; price?: number | undefined; checked: string };
type Row35 = { id: string; slug: string; city: string; country: string; cslug: string; cc?: string | undefined; pop: number; cand?: number | undefined; picks: Partial<Record<Hotel["category"], Pk35>>; checked: string[]; prices: Partial<Record<Hotel["category"], number>>; stars: Partial<Record<Hotel["category"], number>> };
let ROWS: Promise<Row35[]> | undefined;
export function rows35(): Promise<Row35[]> {
  if (!ROWS)
    ROWS = (async () => {
      const { index } = await data();
      const out: Row35[] = [];
      for (const c of index) {
        const cd = await cityData(c.id);
        if (!cd) continue;
        const hs = (cd.hotels as Hotel[]).filter((h) => h.name);
        const cands = hs.map((h) => h.candidateCount ?? 0).filter((x) => x > 0);
        const r: Row35 = { id: c.id, slug: c.slug, city: c.city, country: c.country, cslug: c.cslug, cc: (c as { cc?: string }).cc, picks: {}, pop: c.pop ?? 0, checked: hs.map((h) => iso(h.booking?.checked)).filter(Boolean), prices: {}, stars: {} };
        if (cands.length) r.cand = Math.max(...cands);
        for (const h of hs) { r.picks[h.category] = { name: h.name, score: h.booking?.score, reviews: h.booking?.count, stars: h.booking?.stars, price: h.offer?.nightly, checked: iso(h.booking?.checked) }; if (h.offer?.nightly) r.prices[h.category] = h.offer.nightly; if (h.booking?.stars) r.stars[h.category] = h.booking.stars; }
        out.push(r);
      }
      return out;
    })();
  return ROWS;
}
const oldest = (r: Row35) => r.checked.slice().sort()[0] ?? "";
const ageDays = (d: string, now: number) => (d ? Math.floor((now - Date.parse(d + "T00:00:00Z")) / DAY) : NaN);

/* ── T35.33/T35.34/T35.31: data quality per city and country ── */
export async function dataQualityJson35() {
  const rows = await rows35();
  const now = Date.now();
  return JSON.stringify({
    name: "Top3Hotels: data quality per city", license: "CC BY 4.0", describedBy: SITE + "/data-quality",
    notes: "hotels_compared = hotels Booking.com returned for the reference stay of that city (the sample the three picks were chosen from). oldest_check = oldest Booking.com check date of the three picks in the stored catalogue. Pages served by our edge service may show a newer weekly price; each card shows its own date.",
    generated: new Date(now).toISOString().slice(0, 10),
    cities: rows.map((r) => ({ city: r.city, country: r.country, url: `${SITE}/${r.slug}`, hotels_compared: r.cand ?? null, oldest_check: oldest(r) || null, days_since_check: oldest(r) ? ageDays(oldest(r), now) : null })),
  });
}
export async function dataQualityPage35() {
  const rows = await rows35();
  const now = Date.now();
  const withC = rows.filter((r) => r.cand);
  const ages = rows.map((r) => ageDays(oldest(r), now)).filter((x) => !Number.isNaN(x));
  const stale = ages.filter((x) => x > 60).length;
  const bands: [string, (n: number) => boolean][] = [["1 to 4", (n) => n <= 4], ["5 to 9", (n) => n >= 5 && n <= 9], ["10 to 19", (n) => n >= 10 && n <= 19], ["20 to 39", (n) => n >= 20 && n <= 39], ["40 or more", (n) => n >= 40]];
  const byCountry = new Map<string, Row35[]>();
  for (const r of rows) byCountry.set(r.country, [...(byCountry.get(r.country) ?? []), r]);
  const ctry = [...byCountry.entries()].filter(([, xs]) => xs.length >= 10).sort((a, b) => b[1].length - a[1].length);
  const top = rows.slice().sort((a, b) => b.pop - a.pop).slice(0, 100);
  const months = new Map<string, number>();
  for (const r of rows) { const d = oldest(r); if (d) months.set(d.slice(0, 7), (months.get(d.slice(0, 7)) ?? 0) + 1); }
  const body = `${crumbs("Data quality", ["/trust", "Trust and transparency"])}<h1>Data quality by city<em>.</em></h1>
<p class="lead">How many hotels each city's picks were chosen from, and how old the stored checks are. Computed from the stored catalogue when this page is generated; nothing here is estimated.</p>
${upd()}
<div class="prose">
<h2 id="summary">In short</h2>
<ul><li>${n0(rows.length)} cities of the stored catalogue (destinations added later by our edge service are not included here yet); for ${n0(withC.length)} of them the catalogue records how many hotels were compared. Median: ${n0(median(withC.map((r) => r.cand!)))} hotels per city.</li>
<li>Oldest check of the three picks: median ${n0(median(ages))} days ago. ${n0(stale)} cities (${Math.round((stale / Math.max(1, ages.length)) * 100)} %) have a stored check older than 60 days.</li>
<li>Pages served by our edge service refresh prices weekly and show the date on each card. The stored check below is the fallback, not always the date you see.</li></ul>
<h2 id="sample">How many hotels were compared</h2>
${tbl(["Hotels compared", "Cities"], bands.map(([l, f]) => [l, n0(withC.filter((r) => f(r.cand!)).length)]))}
<p class="note">A small sample (for example a town with 4 hotels) still gets three picks when three hotels pass the minimum score and reviews, but the choice is narrower. Rules: <a href="/how-we-choose">How we choose</a>.</p>
<h2 id="age">When the stored checks were made</h2>
${tbl(["Month of the oldest check", "Cities"], [...months.entries()].sort().map(([m, n]) => [`<time datetime="${m}">${m}</time>`, n0(n)]))}
<h2 id="country">By country (10 cities or more)</h2>
${tbl(["Country", "Cities", "Median hotels compared", "Checks older than 60 days"], ctry.map(([c, xs]) => { const cs = xs.filter((r) => r.cand).map((r) => r.cand!); const st = xs.filter((r) => ageDays(oldest(r), now) > 60).length; return [esc(c), n0(xs.length), cs.length ? n0(median(cs)) : "n/a", `${n0(st)} (${Math.round((st / xs.length) * 100)} %)`]; }))}
<h2 id="cities">The 100 most searched cities</h2>
${tbl(["City", "Country", "Hotels compared", "Oldest stored check"], top.map((r) => { const d = oldest(r); const a = ageDays(d, now); return [`<a href="/${r.slug}">${esc(r.city)}</a>`, esc(r.country), r.cand ? n0(r.cand) : "n/a", d ? `<time datetime="${d}">${d}</time>${a > 60 ? ` <span class="note">(older than 60 days)</span>` : ""}` : "n/a"]; }))}
<p><a class="dl" href="/data/data-quality.json">All ${n0(rows.length)} cities as JSON</a> <span class="note">CC BY 4.0, see <a href="/about-data">About the data</a>.</span></p>
<h2 id="stale">What we do with old data</h2>
<p>When a stored check is older than 60 days, the price is still shown with its date, never as a current price. The booking link always opens Booking.com with the price for your own dates. How prices are checked: <a href="/how-we-check-prices">How we check prices</a>.</p>
</div>`;
  return page({ L: "en", title: "Data quality by city: hotels compared and check dates | Top3Hotels", description: `How many hotels each of the ${n0(rows.length)} cities' picks were chosen from and how old the stored Booking.com checks are, by country and city. Also as JSON.`, path: "/data-quality", body, ld: [wp("/data-quality", "Data quality by city")] });
}

/* ── T35.12: quarterly study, median reference price per country ── */
export async function countryReport35() {
  const rows = await rows35();
  const by = new Map<string, Row35[]>();
  for (const r of rows) by.set(r.country, [...(by.get(r.country) ?? []), r]);
  const all = rows.flatMap((r) => r.checked).sort();
  const first = all[0] ?? "", last = all[all.length - 1] ?? "";
  const lines = [...by.entries()].filter(([, xs]) => xs.filter((r) => r.prices.Budget).length >= 5).map(([c, xs]) => {
    const b = xs.map((r) => r.prices.Budget).filter((x): x is number => !!x), v = xs.map((r) => r.prices["Best Value"]).filter((x): x is number => !!x), l = xs.map((r) => r.prices.Luxury).filter((x): x is number => !!x);
    return { c, cs: xs[0]!.cslug, n: xs.length, b: median(b), v: median(v), l: median(l) };
  }).sort((a, b) => a.b - b.b);
  const eur = (x: number) => (Number.isNaN(x) ? "n/a" : `€${n0(x)}`);
  const cheap = lines.slice(0, 5).map((x) => `${x.c} (${eur(x.b)})`).join(", ");
  const dear = lines.slice(-5).reverse().map((x) => `${x.c} (${eur(x.b)})`).join(", ");
  const body = `${crumbs("Hotel prices by country, Q4 2026", ["/reports/hotel-prices-europe", "Reports"])}<h1>Hotel prices by country: Q4 2026<em>.</em></h1>
<p class="lead">Median reference price per night of our three picks (Budget, Best Value, Luxury) in ${lines.length} countries with five or more cities, from the ${n0(rows.length)} cities of our stored catalogue. Our own data: one fixed stay per city (2 adults, 1 room, 2 nights), Booking.com prices checked between <time datetime="${first}">${first}</time> and <time datetime="${last}">${last}</time>.</p>
${upd()}
<div class="prose">
<h2 id="findings">Findings</h2>
<ul><li>Lowest median Budget price: ${esc(cheap)}.</li><li>Highest median Budget price: ${esc(dear)}.</li><li>These are prices of the picks, not of all hotels in a country, and one reference date per city. They show differences between countries, not what you will pay on your dates.</li></ul>
<h2 id="table">All countries</h2>
${tbl(["Country", "Cities", "Budget", "Best Value", "Luxury"], lines.map((x) => [`<a href="/country/${esc(x.cs)}">${esc(x.c)}</a>`, n0(x.n), eur(x.b), eur(x.v), eur(x.l)]))}
<h2 id="method">Method</h2>
<p>For each city we use the stored reference price of each pick (price for the fixed stay divided by two nights, in EUR). The figure per country is the median over its cities, so one very expensive city does not move it much. Countries with fewer than five priced cities are left out. Rules for the picks: <a href="/how-we-choose">How we choose</a>. How prices are checked: <a href="/how-we-check-prices">How we check prices</a>. The figures are open data (<a href="/about-data">CC BY 4.0</a>); please cite "Top3Hotels, Hotel prices by country Q4 2026".</p>
<p class="note">Next edition: Q1 2027, with the checks made in that quarter. Data by city: <a href="/data/top3hotels.csv">top3hotels.csv</a>.</p>
</div>`;
  return page({ L: "en", title: "Hotel prices by country, Q4 2026: median per night | Top3Hotels", description: `Median reference price per night of the Budget, Best Value and Luxury picks in ${lines.length} countries, from our own Booking.com checks (${first} to ${last}). Open data.`, path: "/reports/hotel-prices-by-country", body,
    ld: [{ "@context": "https://schema.org", "@type": "Dataset", name: "Hotel prices by country, Q4 2026", description: "Median reference price per night of the three Top3Hotels picks per country.", url: SITE + "/reports/hotel-prices-by-country", license: "https://creativecommons.org/licenses/by/4.0/", isAccessibleForFree: true, temporalCoverage: `${first}/${last}`, dateModified: T35_UPDATED, creator: ORG }] });
}

/* ── T35.10: how we check prices ── */
export function pricesPage35() {
  const body = `${crumbs("How we check prices", ["/trust", "Trust and transparency"])}<h1>How we check prices<em>.</em></h1>
<p class="lead">Every price on Top3Hotels is a dated reference price, not a live quote. This page explains where it comes from, when it is checked and why it can differ from what you see on Booking.com.</p>
${upd()}
<div class="prose">
<h2 id="stay">1. One fixed stay per city</h2>
<p>For each city we ask Booking.com for the same reference stay: 2 adults, 1 room, 2 mid-week nights. The total for that stay is divided by two to give a price per night, in euros. Using the same stay everywhere is what makes the three picks and the cities comparable.</p>
<h2 id="when">2. When it was checked</h2>
<p>Each card shows the date its price and guest score were checked. The stored catalogue holds the check made when the city was added or last reviewed; pages served by our edge service re-check prices weekly and show the newer date. You can see how old the stored checks are on <a href="/data-quality">Data quality by city</a>.</p>
<h2 id="currency">3. Other currencies</h2>
<p>When you switch currency, the euro price is converted with the European Central Bank reference rates. The conversion is for comparison; Booking.com charges in the currency it shows you.</p>
<h2 id="differs">4. Why your price can be different</h2>
<ul><li>Your dates: weekends, holidays, events and the season change prices.</li><li>Room type and board: the room you choose may not be the one priced for our reference stay.</li><li>Availability: a cheap room may be sold out.</li><li>Taxes and fees paid at the hotel, such as city tax.</li></ul>
<p>The booking button opens the hotel on Booking.com without dates, so you see the real price for the dates you choose there.</p>
<h2 id="never">5. What we never do</h2>
<ul><li>We never show a stored price as "today's price", and we never add countdowns or "only 1 room left" messages.</li><li>We do not compute savings against a made-up original price.</li><li>Prices do not affect the order of the cards: it is always Budget, Best Value, Luxury.</li></ul>
<h2 id="wrong">6. If a price looks wrong</h2>
<p>Tell us with the "Report an error" link on the page or the <a href="/contact">contact page</a>. Corrections are listed on <a href="/corrections">Corrections</a>; known limits are on <a href="/known-issues">Known issues</a>.</p>
</div>`;
  return page({ L: "en", title: "How we check prices: dated reference prices | Top3Hotels", description: "Where Top3Hotels prices come from: one fixed Booking.com stay per city (2 adults, 2 nights), a visible check date, ECB currency rates, and why your price can differ.", path: "/how-we-check-prices", body, ld: [wp("/how-we-check-prices", "How we check prices", "WebPage")] });
}

/* ── T35.29/T35.30/T35.31: why a hotel is not listed, the Luxury rule, update frequency ── */
const WHY: [string, string][] = [
  ["Why is my favourite hotel not one of the three?", "We show three hotels per city, one per budget level, chosen by fixed rules from the hotels Booking.com returned for our reference stay. A very good hotel can be left out because another one is cheaper (Budget), has a stronger score for its number of reviews near the median price (Best Value) or is a better-rated five-star (Luxury)."],
  ["Which hotels can never be picked?", "Hotels with fewer than 15 guest reviews or a guest score under 7.6 out of 10, hotels far from the centre or at the airport, and, when the city has enough proper hotels, private apartments."],
  ["The hotel was not in your sample. Why?", "For big cities we compare up to 40 hotels closest to the centre that Booking.com returned for the reference stay. Only hotels returned with a price for those dates could be compared."],
  ["How is the Luxury hotel chosen?", "It is the best-reviewed five-star hotel in the sample that passes the minimum score and reviews. If no five-star hotel qualifies, we show a four-star hotel rated 8.5 or more, and the card says that it is an upscale alternative. Stars are the hotel's classification as listed on Booking.com; we never turn guest scores into stars."],
  ["Can a hotel pay to be included or ask to be removed?", "No hotel can pay to be included, moved up or kept. A hotel can ask us to correct wrong facts (name, address, photos), see For hotels."],
  ["How often are the picks updated?", "Prices on pages served by our edge service are re-checked weekly. The picks themselves change only through the same rules, for example when a hotel stops qualifying or a five-star hotel becomes eligible; every change is dated on Changes of picks. How old the stored data of each city is: Data quality by city."],
  ["Why did a pick change since my last visit?", "Usually because a hotel's score or reviews changed, a five-star hotel became eligible, or a hotel closed or stopped qualifying. Changes of method are in the changelog."],
  ["I think a pick is wrong. What can I do?", "Use the \"Report an error\" link on the page. If we change something it appears on the Corrections page with the date."],
];
const WHY_LINKS: Record<string, string> = { "For hotels": "/for-hotels", "Changes of picks": "/picks-changes", "Data quality by city": "/data-quality", "changelog": "/changelog", "Corrections page": "/corrections" };
const linkify = (s: string) => Object.entries(WHY_LINKS).reduce((t, [k, h]) => t.replace(k, `<a href="${h}">${k}</a>`), esc(s));
export function whyPage35() {
  const body = `${crumbs("Why a hotel is not listed", ["/trust", "Trust and transparency"])}<h1>Why a hotel is not listed<em>.</em></h1>
<p class="lead">Questions about which hotels can be one of the three picks, how the Luxury hotel is chosen and how often the picks change.</p>
${upd()}
<div class="prose">${WHY.map(([q, a], i) => `<h2 id="q${i + 1}">${esc(q)}</h2><p>${linkify(a)}</p>`).join("\n")}
<p class="note">Full rules: <a href="/how-we-choose">How we choose</a> · <a href="/methodology-data">Formulas</a> · <a href="/editorial-policy">Editorial policy</a></p></div>`;
  return page({ L: "en", title: "Why a hotel is not listed: rules for the three picks | Top3Hotels", description: "Why a good hotel may not be one of the three picks, how the five-star Luxury hotel is chosen, how often picks change and how to report a wrong pick.", path: "/why-not-listed", body,
    ld: [{ "@context": "https://schema.org", "@type": "FAQPage", url: SITE + "/why-not-listed", inLanguage: "en", mainEntity: WHY.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] });
}

/* ── T35.23: known issues (only real, current limits, with the date we noted them) ── */
const ISSUES: [string, string, string][] = [
  ["2026-12-08", "Some text on city pages in German, French, Italian, Portuguese and Danish is still in English.", "Pages generated by our edge service (city pages, the error page and llms.txt per language) still have a few English labels. The other pages were checked word by word in December 2026."],
  ["2026-12-08", "\"How we choose\" in languages other than English has no worked example.", "The English page shows the Rome example with the stored figures."],
  ["2026-12-08", "Some stored checks are older than 60 days.", "The date is always shown next to the price. How many cities are affected: Data quality by city."],
  ["2026-12-08", "The FAQ gives an older count of destinations and countries.", "The current figures are on About and Data status."],
  ["2026-12-08", "Some hotel photos from Booking.com may fail to load.", "Broken photos are replaced when we find them or when you report them."],
];
export function knownIssuesPage35() {
  const body = `${crumbs("Known issues", ["/trust", "Trust and transparency"])}<h1>Known issues<em>.</em></h1>
<p class="lead">Limits and errors we know about and have not fixed yet. When one is fixed it moves to <a href="/corrections">Corrections</a>.</p>
${upd()}
${tbl(["Noted", "Issue", "What to do meanwhile"], ISSUES.map(([d, i, w]) => [`<time datetime="${d}">${d}</time>`, esc(i), esc(w).replace("Data quality by city", '<a href="/data-quality">Data quality by city</a>').replace("About and Data status", '<a href="/about">About</a> and <a href="/status">Data status</a>')]))}
<p class="note">Found something else? Use "Report an error" on the page or the <a href="/contact">contact page</a>.</p>`;
  return page({ L: "en", title: "Known issues | Top3Hotels", description: "Limits and errors on Top3Hotels that we know about and have not fixed yet, with the date noted and what to do meanwhile.", path: "/known-issues", body, ld: [wp("/known-issues", "Known issues")] });
}

/* ── T35.42: third-party licences ── */
type Lic = { name: string; version?: string; license?: string; url?: string };
const OTHER: Lic[] = [
  { name: "MapLibre GL JS", version: "4.7.1", license: "BSD-3-Clause", url: "https://github.com/maplibre/maplibre-gl-js" },
  { name: "Inter (font)", license: "SIL Open Font License 1.1", url: "https://github.com/rsms/inter" },
  { name: "Fraunces (font)", license: "SIL Open Font License 1.1", url: "https://github.com/undercasetype/Fraunces" },
];
export function licensesPage35() {
  const xs = [...OTHER, ...(LIC as Lic[])];
  const body = `${crumbs("Third-party licences", ["/trust", "Trust and transparency"])}<h1>Third-party licences<em>.</em></h1>
<p class="lead">Open-source software and fonts used to build and run Top3Hotels, with their licences. Data sources and their licences are on <a href="/sources">Sources</a>; photo rules on <a href="/photo-policy">Photo policy</a>.</p>
${upd()}
${tbl(["Component", "Version", "Licence"], xs.map((x) => [x.url ? `<a href="${esc(x.url)}" rel="noopener">${esc(x.name)}</a>` : esc(x.name), esc(x.version ?? ""), esc(x.license ?? "")]))}
<p class="note">Our own data and texts: CC BY 4.0 (<a href="/about-data">About the data</a>). Brand names such as Booking.com belong to their owners; we use them only to say where data comes from.</p>`;
  return page({ L: "en", title: "Third-party licences | Top3Hotels", description: `The ${xs.length} open-source components and fonts behind Top3Hotels and their licences (MIT, BSD, Apache, ISC, SIL OFL).`, path: "/licenses", body, ld: [wp("/licenses", "Third-party licences")] });
}

/* ── T35.40/T35.18/T35.6: trust hub ── */
export function trustPage35() {
  const g = (h: string, items: [string, string, string][]) => `<h2>${h}</h2><ul>${items.map(([u, t, d]) => `<li><a href="${u}">${t}</a>: ${d}</li>`).join("")}</ul>`;
  const body = `${crumbs("Trust and transparency")}<h1>Trust and transparency<em>.</em></h1>
<p class="lead">Who runs Top3Hotels, how the three hotels are chosen, where the data comes from, how we earn money and how we fix mistakes. Everything in one place.</p>
${upd()}
<div class="prose">
${g("Who we are", [["/about", "About Top3Hotels", "a project of Equinox Investment Group LLC (Wyoming, United States), founded by Carlos de Ory"], ["/contact", "Contact", "the project's contact page"], ["/imprint", "Imprint", "legal details"]])}
${g("How the picks are made", [["/how-we-choose", "How we choose", "the public rules, with a worked example"], ["/methodology-data", "Formulas", "the exact formulas"], ["/why-not-listed", "Why a hotel is not listed", "eligibility, the five-star Luxury rule and how often picks change"], ["/how-we-check-prices", "How we check prices", "dated reference prices, not live quotes"]])}
${g("Data", [["/sources", "Sources", "Booking.com, NASA POWER, OpenStreetMap, Wikidata and more, with licences"], ["/data-quality", "Data quality by city", "hotels compared and how old the checks are"], ["/status", "Data status", "counts of the stored catalogue"], ["/about-data", "About the data", "licence and dated versions"], ["/reports/hotel-prices-by-country", "Hotel prices by country", "our quarterly study"], ["/data-guides", "Data guides", "hotel lists built only from our data"]])}
${g("Money and independence", [["/affiliate-disclosure", "Affiliate disclosure", "how booking links earn a commission"], ["/editorial-policy", "Editorial policy", "commissions never change the picks; no paid placements"]])}
${g("Mistakes", [["/corrections", "Corrections", "what we fixed and when"], ["/known-issues", "Known issues", "what we have not fixed yet"], ["/picks-changes", "Changes of picks", "every replaced hotel with its date"], ["/changelog", "Changelog", "changes of data and method"], ["/for-hotels", "For hotels", "how a hotel asks for a correction"]])}
${g("Your rights and access", [["/privacy", "Privacy", "no account, no tracking cookies of our own"], ["/cookies", "Cookies", "what third parties may set"], ["/terms", "Terms", "terms of use"], ["/accessibility", "Accessibility", "what we do and known limits"], ["/licenses", "Third-party licences", "open-source software and fonts"]])}
<h2 id="checked">What "checked" means on a card</h2>
<p>The date next to a price or guest score is the day we read it from Booking.com. It is not a promise that the price is still the same: use the booking button to see the price for your dates. We do not show testimonials, "as seen in" logos or awards we have not received; see the <a href="/editorial-policy">editorial policy</a>.</p>
</div>`;
  return page({ L: "en", title: "Trust and transparency: who we are, method, money, corrections | Top3Hotels", description: "Who runs Top3Hotels, how the three hotels per city are chosen, data sources, how prices are checked, how we earn money, corrections and known issues.", path: "/trust", body, ld: [wp("/trust", "Trust and transparency", "AboutPage")] });
}

/* ── T36 (adelantados en T35): guides built only from the stored picks, with date range and sources ── */
const CONT36: Record<string, string> = { EU: "Europe", AS: "Asia", AF: "Africa", NA: "North and Central America", SA: "South America", OC: "Oceania" };
const contOf = (r: Row35) => (r.cc ? (REG as unknown as { k: Record<string, string> }).k[r.cc] : undefined);
const range36 = (rows: Row35[]) => { const all = rows.flatMap((r) => r.checked).sort(); return [all[0] ?? "", all[all.length - 1] ?? ""] as const; };
const src36 = (f: string, l: string) => `<h2 id="sources">Sources and method</h2><p>Our stored picks: Booking.com guest scores, review counts, star ratings and reference prices per night (2 adults, 1 room, 2 nights), checked between <time datetime="${f}">${f}</time> and <time datetime="${l}">${l}</time>. Picks follow <a href="/how-we-choose">How we choose</a>; prices are references, not quotes (<a href="/how-we-check-prices">How we check prices</a>). Open data: <a href="/about-data">CC BY 4.0</a>.</p>`;
const toc36 = (xs: [string, string][]) => `<nav aria-label="Contents" class="note"><b>Contents:</b> ${xs.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join(" · ")}</nav>`;
const itemList36 = (path: string, name: string, xs: Row35[]) => ({ "@context": "https://schema.org", "@type": "ItemList", name, url: SITE + path, numberOfItems: xs.length, itemListElement: xs.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.city, url: `${SITE}/${r.slug}` })) });
const art36 = (path: string, h: string, d: string) => ({ "@context": "https://schema.org", "@type": "Article", headline: h, description: d, url: SITE + path, inLanguage: "en", dateModified: T35_UPDATED, datePublished: T35_UPDATED, author: ORG, publisher: ORG });
const sc = (x?: number) => (x ? x.toFixed(1) : "n/a");
const eu36 = (x?: number) => (x ? `€${n0(x)}` : "n/a");
const cityA = (r: Row35) => `<a href="/${r.slug}">${esc(r.city)}</a>`;

export async function cheapEurope36() {
  const rows = await rows35();
  const eu = rows.filter((r) => contOf(r) === "EU" && r.picks.Budget?.price && (r.picks.Budget.score ?? 0) >= 8);
  const top = eu.slice().sort((a, b) => a.picks.Budget!.price! - b.picks.Budget!.price!).slice(0, 30);
  const [f, l] = range36(top);
  const path = "/data-guides/cheapest-european-cities-to-sleep-well";
  const h = "The cheapest European cities to sleep well";
  const d = `The 30 European cities where our Budget pick, rated 8 or more by guests, has the lowest reference price per night. From our own stored Booking.com checks.`;
  const body = `${crumbs(h, ["/data-guides", "Data guides"])}<h1>${h}<em>.</em></h1><p class="lead">${esc(d)}</p>${upd()}
${toc36([["list", "The 30 cities"], ["sources", "Sources and method"]])}
<div class="prose"><h2 id="list">The 30 cities</h2><p>Out of ${n0(eu.length)} European cities whose Budget pick has a guest score of 8.0 or more.</p>
${tbl(["#", "City", "Country", "Budget pick", "Guest score", "Price per night", "Checked"], top.map((r, i) => { const b = r.picks.Budget!; return [String(i + 1), cityA(r), esc(r.country), esc(b.name), sc(b.score), eu36(b.price), b.checked ? `<time datetime="${b.checked}">${b.checked}</time>` : ""]; }))}
${src36(f, l)}</div>`;
  return page({ L: "en", title: `${h}: 30 cities, rated 8+ | Top3Hotels`, description: d, path, body, ld: [art36(path, h, d), itemList36(path, h, top)] });
}
export async function bestRated36() {
  const rows = await rows35();
  const ok = rows.filter((r) => ["Budget", "Best Value", "Luxury"].every((k) => r.picks[k as Hotel["category"]]?.score)).map((r) => ({ r, m: (r.picks.Budget!.score! + r.picks["Best Value"]!.score! + r.picks.Luxury!.score!) / 3 }));
  const top = ok.slice().sort((a, b) => b.m - a.m || b.r.pop - a.r.pop).slice(0, 50);
  const [f, l] = range36(top.map((x) => x.r));
  const path = "/data-guides/cities-with-the-best-rated-hotels";
  const h = "Cities with the best-rated hotels";
  const d = `The 50 cities where our three picks (Budget, Best Value, Luxury) have the highest average Booking.com guest score, out of ${n0(ok.length)} cities with three scored picks.`;
  const byC = Object.entries(CONT36).map(([k, name]) => [name, ok.filter((x) => contOf(x.r) === k).sort((a, b) => b.m - a.m).slice(0, 5)] as const).filter(([, xs]) => xs.length);
  const body = `${crumbs(h, ["/data-guides", "Data guides"])}<h1>${h}<em>.</em></h1><p class="lead">${esc(d)}</p>${upd()}
${toc36([["top", "Top 50"], ["continent", "Best five per continent"], ["sources", "Sources and method"]])}
<div class="prose"><h2 id="top">Top 50</h2>
${tbl(["#", "City", "Country", "Average of the 3 picks", "Budget", "Best Value", "Luxury"], top.map((x, i) => [String(i + 1), cityA(x.r), esc(x.r.country), x.m.toFixed(2), sc(x.r.picks.Budget!.score), sc(x.r.picks["Best Value"]!.score), sc(x.r.picks.Luxury!.score)]))}
<h2 id="continent">Best five per continent</h2>
${byC.map(([name, xs]) => `<h3>${esc(name)}</h3><ol>${xs.map((x) => `<li>${cityA(x.r)}, ${esc(x.r.country)}: ${x.m.toFixed(2)}</li>`).join("")}</ol>`).join("")}
<p class="note">A high average says the three hotels we picked are well rated, not that every hotel in the city is. Guest scores are out of 10.</p>
${src36(f, l)}</div>`;
  return page({ L: "en", title: `${h}: top 50 by average guest score | Top3Hotels`, description: d, path, body, ld: [art36(path, h, d), itemList36(path, h, top.map((x) => x.r))] });
}
export async function affordableFive36() {
  const rows = await rows35();
  const five = rows.filter((r) => r.picks.Luxury?.stars === 5 && r.picks.Luxury.price);
  const byC = Object.entries(CONT36).map(([k, name]) => [k, name, five.filter((r) => contOf(r) === k).sort((a, b) => a.picks.Luxury!.price! - b.picks.Luxury!.price!).slice(0, 10)] as const).filter(([, , xs]) => xs.length);
  const all = byC.flatMap(([, , xs]) => xs);
  const [f, l] = range36(all);
  const path = "/data-guides/affordable-five-star-hotels";
  const h = "Affordable five-star hotels by continent";
  const d = `The ten five-star Luxury picks with the lowest reference price per night on each continent, out of ${n0(five.length)} cities whose Luxury pick is a five-star hotel.`;
  const body = `${crumbs(h, ["/data-guides", "Data guides"])}<h1>${h}<em>.</em></h1><p class="lead">${esc(d)}</p>${upd()}
${toc36([...byC.map(([k, name]) => [k.toLowerCase(), name] as [string, string]), ["sources", "Sources and method"]])}
<div class="prose">${byC.map(([k, name, xs]) => `<h2 id="${k.toLowerCase()}">${esc(name)}</h2>${tbl(["City", "Country", "Five-star pick", "Guest score", "Price per night", "Checked"], xs.map((r) => { const x = r.picks.Luxury!; return [cityA(r), esc(r.country), esc(x.name), sc(x.score), eu36(x.price), x.checked ? `<time datetime="${x.checked}">${x.checked}</time>` : ""]; }))}`).join("\n")}
<p class="note">Only Luxury picks that are five-star hotels are listed; four-star upscale alternatives are left out. Every pick has at least 7.6 out of 10 on 15 or more reviews.</p>
${src36(f, l)}</div>`;
  return page({ L: "en", title: `${h}: lowest price per night | Top3Hotels`, description: d, path, body, ld: [art36(path, h, d), itemList36(path, h, all)] });
}
const G36: [string, string, string][] = [
  ["/data-guides/cheapest-european-cities-to-sleep-well", "The cheapest European cities to sleep well", "Budget picks rated 8+ with the lowest price per night."],
  ["/data-guides/cities-with-the-best-rated-hotels", "Cities with the best-rated hotels", "Highest average guest score of the three picks, with the best five per continent."],
  ["/data-guides/affordable-five-star-hotels", "Affordable five-star hotels by continent", "The cheapest five-star Luxury picks on each continent."],
  ["/reports/hotel-prices-by-country", "Hotel prices by country, Q4 2026", "Median price per night of the three picks in 40 countries."],
];
export function dataGuidesIndex36() {
  const body = `${crumbs("Data guides")}<h1>Data guides<em>.</em></h1><p class="lead">Guides built only from our stored picks, each with its date range and sources. For travel guides by city see <a href="/guides">Guides</a>.</p>${upd()}
<div class="prose"><h2 id="price">Price and value</h2><ul>${G36.filter((g) => !g[0].includes("best-rated")).map(([u, t, x]) => `<li><a href="${u}">${esc(t)}</a>: ${esc(x)}</li>`).join("")}</ul>
<h2 id="quality">Guest scores</h2><ul>${G36.filter((g) => g[0].includes("best-rated")).map(([u, t, x]) => `<li><a href="${u}">${esc(t)}</a>: ${esc(x)}</li>`).join("")}</ul></div>`;
  return page({ L: "en", title: "Data guides: hotel lists from our own data | Top3Hotels", description: "Hotel guides built only from the Top3Hotels picks: cheapest European cities to sleep well, best-rated cities, affordable five-star hotels and prices by country.", path: "/data-guides", body, ld: [wp("/data-guides", "Data guides", "CollectionPage")] });
}

export const T35_PATHS = ["/data-guides", "/data-guides/cheapest-european-cities-to-sleep-well", "/data-guides/cities-with-the-best-rated-hotels", "/data-guides/affordable-five-star-hotels", "/trust", "/how-we-check-prices", "/why-not-listed", "/known-issues", "/licenses", "/data-quality", "/reports/hotel-prices-by-country"];
export async function handleT35(p: string): Promise<string | Response | null> {
  if (p === "/data-guides") return dataGuidesIndex36();
  if (p === "/data-guides/cheapest-european-cities-to-sleep-well") return cheapEurope36();
  if (p === "/data-guides/cities-with-the-best-rated-hotels") return bestRated36();
  if (p === "/data-guides/affordable-five-star-hotels") return affordableFive36();
  if (p === "/trust") return trustPage35();
  if (p === "/how-we-check-prices") return pricesPage35();
  if (p === "/why-not-listed") return whyPage35();
  if (p === "/known-issues") return knownIssuesPage35();
  if (p === "/licenses") return licensesPage35();
  if (p === "/data-quality") return dataQualityPage35();
  if (p === "/reports/hotel-prices-by-country") return countryReport35();
  if (p === "/data/data-quality.json") return new Response(await dataQualityJson35(), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*", link: `<${SITE}/data-quality>; rel="describedby", <https://creativecommons.org/licenses/by/4.0/>; rel="license"` } });
  return null;
}
void P;
