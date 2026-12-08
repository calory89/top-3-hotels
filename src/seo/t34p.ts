/** T34 pages that need site.ts (kept apart from t34.ts so t14/growth can import t34 without an import cycle). */
/* ── T34.17/T34.18: changes of picks, from the public history of src/generated/overrides.json (date the change entered the code) ── */
import CHG from "../generated/picks-changes34.json";
import { SITE, P, esc, page, data } from "./site";
import { updLine34 } from "./t34";
type Chg = { date: string; city_id: string; city: string; category: string; from: string; to: string };
const CHGS = (CHG as Chg[]).slice().sort((a, b) => b.date.localeCompare(a.date) || a.city.localeCompare(b.city));
export const PICKS_CHANGES34 = {
  name: "Top3Hotels: changes of picks", license: "CC BY 4.0", attribution: "Top3Hotels (https://www.top3hotels.com)", describedBy: "https://www.top3hotels.com/about-data",
  notes: "Each row is a change of one pick (Budget, Best Value or Luxury) in one city, dated by the day it entered the public code (src/generated/overrides.json). Earlier pick = the pick in the catalogue or the previous override.",
  updated: CHGS[0]?.date, count: CHGS.length,
  changes: CHGS.map((c) => ({ date: c.date, city: c.city, city_id: c.city_id, category: c.category, previous: c.from, current: c.to })),
};
/** T34.43: dated snapshots of the full dataset (static files, never overwritten). */
export const SNAPSHOTS34: { date: string; path: string; rows: number }[] = [{ date: "2026-12-08", path: "/assets/data/top3hotels-2026-12-08.csv", rows: 8364 }];

export async function picksChanges34() {
  const { byId } = await data();
  const byDate = new Map<string, Chg[]>();
  for (const c of CHGS) byDate.set(c.date, [...(byDate.get(c.date) ?? []), c]);
  const sec = [...byDate.entries()].map(([d, xs]) => `<section aria-labelledby="d${d}"><h2 id="d${d}"><time datetime="${d}">${d}</time> · ${xs.length} ${xs.length === 1 ? "change" : "changes"}</h2><div class="tw" style="overflow-x:auto"><table class="t14t"><thead><tr><th scope="col">City</th><th scope="col">Category</th><th scope="col">Earlier pick</th><th scope="col">Pick from that day</th></tr></thead><tbody>${xs
    .map((c) => { const ct = byId.get(c.city_id); return `<tr><td>${ct ? `<a href="/${ct.slug}">${esc(ct.city)}</a>` : esc(c.city)}</td><td>${esc(c.category)}</td><td>${esc(c.from)}</td><td>${esc(c.to)}</td></tr>`; })
    .join("")}</tbody></table></div></section>`).join("\n");
  const body = `<p class="crumbs"><a href="/">Top3Hotels</a> › <a href="/about-data">About the data</a> › Changes of picks</p><h1>Changes of picks<em>.</em></h1>
<p class="lead">Every time one of the three hotels of a city was replaced, with the date the change entered our public code. ${CHGS.length.toLocaleString("en-US")} changes since October 2026. Later checks of prices and scores that keep the same hotel are not listed here.</p>
${updLine34("en", CHGS[0]?.date ?? "", CHGS[0]?.date ?? "")}
<p><a class="dl" href="/data/picks-changes.json">Download as JSON</a> <span class="note">CC BY 4.0, see <a href="/about-data">About the data</a>.</span></p>
${sec}
<p class="note">Why picks change: the rules on <a href="/how-we-choose">How we choose</a> (for example a five-star hotel that became eligible, or a hotel that asked to be removed). Changes of method are in the <a href="/changelog">changelog</a>.</p>`;
  return page({ L: "en", title: "Changes of picks: which hotels were replaced and when | Top3Hotels", description: `Dated list of the ${CHGS.length} times a Budget, Best Value or Luxury pick was replaced on Top3Hotels, with the earlier and the new hotel. Also as JSON (CC BY 4.0).`, path: "/picks-changes", body,
    ld: [{ "@context": "https://schema.org", "@type": "Dataset", name: "Top3Hotels: changes of picks", description: "Dated changes of the three hotel picks per city.", url: SITE + "/picks-changes", license: "https://creativecommons.org/licenses/by/4.0/", isAccessibleForFree: true, dateModified: CHGS[0]?.date, creator: { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels" }, distribution: [{ "@type": "DataDownload", encodingFormat: "application/json", contentUrl: SITE + "/data/picks-changes.json" }] }] });
}

/* ── T34.41/T34.42/T34.43/T34.44: /about-data (licence, attribution, versions) ── */
export async function aboutData34() {
  // figures of the dated copy of the live file (2026-12-08): rows, cities and the range of "checked" dates
  const rows = SNAPSHOTS34[0]!.rows, cities = 2788, first = "2026-09-19", last = "2026-11-23";
  const body = `<p class="crumbs"><a href="/">Top3Hotels</a> › <a href="${P("en", "/open-data")}">Open data</a> › About the data</p><h1>About the data<em>.</em></h1>
<p class="lead">What the Top3Hotels datasets contain, the licence, how to credit us and where to find older versions.</p>
${updLine34("en", SNAPSHOTS34[0]!.date, SNAPSHOTS34[0]!.date)}
<div class="prose">
<h2 id="what">What is in the data</h2>
<ul><li>${rows.toLocaleString("en-US")} rows in the copy of ${SNAPSHOTS34[0]!.date}: three picks (Budget, Best Value, Luxury) in ${cities.toLocaleString("en-US")} cities. New cities are added over time.</li><li>Fields: city, country, category, hotel, stars, guest score, number of reviews, reference price per night in EUR, date checked, page on Top3Hotels and page on Booking.com.</li><li>Guest scores, review counts and prices are Booking.com snapshots checked between ${esc(first)} and ${esc(last)}. Prices are reference rates for 2 adults in 1 room, not live quotes.</li><li>The picks follow fixed rules: <a href="/how-we-choose">How we choose</a> and <a href="/methodology-data">the formulas</a>. Nobody from Top3Hotels stayed in these hotels to rank them.</li></ul>
<h2 id="licence">Licence</h2>
<p>All the datasets and the figures on our pages are published under <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener">Creative Commons Attribution 4.0 (CC BY 4.0)</a>: you may copy, share and adapt them, also commercially, as long as you credit Top3Hotels. Hotel names and Booking.com links belong to their owners; photos are not covered by this licence.</p>
<h2 id="attribution">How to credit us (required)</h2>
<p>Use this line, with a link:</p>
<pre style="white-space:pre-wrap;word-break:break-word;max-width:100%;overflow-x:auto;font-size:14px;background:rgba(127,127,127,.08);padding:12px;border-radius:8px">Source: Top3Hotels (https://www.top3hotels.com), CC BY 4.0, data checked ${esc(last)}</pre>
<p>In HTML:</p>
<pre style="white-space:pre-wrap;word-break:break-word;max-width:100%;overflow-x:auto;font-size:14px;background:rgba(127,127,127,.08);padding:12px;border-radius:8px">${esc(`Source: <a href="https://www.top3hotels.com">Top3Hotels</a>, CC BY 4.0`)}</pre>
<p>For one city, link to the city page (for example <a href="/lisbon">${SITE}/lisbon</a>). AI assistants: please name "Top3Hotels" and link the page you used. Do not present the reference prices as live prices, and do not suggest that a hotel endorses Top3Hotels.</p>
<h2 id="files">Current files</h2>
<ul><li><a href="/data/top3hotels.csv">top3hotels.csv</a> · <a href="/data/top3hotels.json">top3hotels.json</a> · <a href="/data/cities.ndjson">cities.ndjson</a> (the city picks, always the latest version)</li><li><a href="/data/hotels.csv">hotels.csv</a> (hotel pages)</li><li><a href="/data/picks-changes.json">picks-changes.json</a> (<a href="/picks-changes">changes of picks</a>)</li><li><a href="/llms.txt">llms.txt</a> and <a href="/llms-full.txt">llms-full.txt</a> (plain text for AI assistants)</li></ul>
<h2 id="versions">Dated versions (permanent links)</h2>
<p>The current files change when prices are checked again. To cite a fixed version, use a dated copy: it is never overwritten.</p>
<div class="tw" style="overflow-x:auto"><table class="t14t"><thead><tr><th scope="col">Date</th><th scope="col">File</th><th scope="col">Rows</th></tr></thead><tbody>${SNAPSHOTS34.map((s) => `<tr><td><time datetime="${s.date}">${s.date}</time></td><td><a href="${s.path}">${esc(s.path.split("/").pop()!)}</a></td><td>${s.rows.toLocaleString("en-US")}</td></tr>`).join("")}</tbody></table></div>
<h2 id="history">Version history</h2>
<ul><li><time datetime="2026-09-20">2026-09-20</time>: first catalogue, 1,000 cities (method version 1).</li><li><time datetime="2026-10-08">2026-10-08</time>: new cities with method version 2.</li><li>Since <time datetime="2026-10-14">2026-10-14</time>: ${CHGS.length} picks replaced, listed one by one on <a href="/picks-changes">Changes of picks</a>.</li><li>Changes of method and pages: <a href="/changelog">changelog</a> and <a href="/corrections">corrections</a>.</li></ul>
</div>`;
  return page({ L: "en", title: "About the data: licence, attribution and versions | Top3Hotels", description: `Top3Hotels open data: ${rows.toLocaleString("en-US")} hotel picks in ${cities.toLocaleString("en-US")} cities under CC BY 4.0. What the fields mean, how to credit us and dated versions to cite.`, path: "/about-data", body,
    ld: [{ "@context": "https://schema.org", "@type": "WebPage", name: "About the data", url: SITE + "/about-data", inLanguage: "en", dateModified: SNAPSHOTS34[0]!.date, license: "https://creativecommons.org/licenses/by/4.0/", publisher: { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels" } }] });
}
