/**
 * T6 (26-nov): pages built on top of the gym and pool data, EN and ES only (like the city filter pages):
 *  - /gyms/in/<country> and /pools/in/<country> (T6.24, T6.25): countries with 3 or more indexable city pages.
 *  - /pools/rooftop and /pools/indoor (T6.19, T6.18): every pick whose stored pool type says so.
 *  - countryFilterBlock (T6.41) for the country page, filterCounts (T6.38) for /lists.
 * Data only: a hotel appears here because the stored pick says it has that pool or gym.
 */
import { data, esc, P, page, SITE } from "./site";
import { crumb31 } from "./t31";
import type { Lang } from "./i18n";
import { gymAll } from "./gyms";
import { poolAll } from "./pools";
import { cityName } from "./organic";
import { FL, hasSpaPage, icon, ICON_SPRITE, CHIP_CSS, SPA_SET, spaHref } from "./filters";

type K = "gym" | "pool";
type AnyPick = { hotel: string; stars?: number | null; pool?: { kind?: string[]; heated?: boolean | null; lengthM?: number | null }; gym?: { sizeM2?: number | null } } | null;
type AnyCity = { city: string; country: string; best?: string | null; tiers: Record<string, AnyPick> };
import { FILTER_MIN_CITIES as MIN_CITIES } from "./constants"; // T40.17

const TX = {
  en: {
    ctry: (k: K, c: string) => (k === "gym" ? `Hotels with the best gyms in ${c}` : `Hotels with the best pools in ${c}`),
    ctryTitle: (k: K, c: string) => (k === "gym" ? `Best hotel gyms in ${c} (2026), city by city | Top3Hotels` : `Best hotel pools in ${c} (2026), city by city | Top3Hotels`),
    ctryDesc: (k: K, c: string, n: number) => `The hotel with the best ${k === "gym" ? "gym" : "pool"} in ${n} cities of ${c}, at three budgets (luxury, mid-range, budget), with sources on each city page.`,
    ctryLead: (k: K, n: number) => `${n} cities. For each one, the hotel we rate best for its ${k === "gym" ? "gym" : "pool"} and the winner at every budget.`,
    city: "City", best: (k: K) => (k === "gym" ? "Best gym" : "Best pool"),
    byCountry: "By country", special: "By pool type",
    roof: "Hotels with a rooftop pool", roofT: "Hotels with a rooftop pool (2026), city by city | Top3Hotels",
    roofD: (n: number, c: number) => `${n} hotels in ${c} cities whose pool is on the roof, according to the sources we cite on each city page.`,
    indoor: "Hotels with an indoor pool", indoorT: "Hotels with an indoor pool (2026), city by city | Top3Hotels",
    indoorD: (n: number, c: number) => `${n} hotels in ${c} cities with an indoor pool, useful for winter trips; heated pools are marked.`,
    heated: "heated", kindLead: "Only hotels whose stored pool data says so; every fact has its source on the city page.",
    decided: "We publish a pool type only when the data names it: rooftop and indoor are in our pool data; heated is a separate mark.",
    all: (k: K) => (k === "gym" ? "All hotel gyms" : "All hotel pools"),
    svc: "By facility", spaIn: (c: string) => `Spa pages in ${c}`,
    counts: "Filter pages", cities: "cities",
  },
  es: {
    ctry: (k: K, c: string) => (k === "gym" ? `Hoteles con los mejores gimnasios de ${c}` : `Hoteles con las mejores piscinas de ${c}`),
    ctryTitle: (k: K, c: string) => (k === "gym" ? `Mejores gimnasios de hotel en ${c} (2026), ciudad por ciudad | Top3Hotels` : `Mejores piscinas de hotel en ${c} (2026), ciudad por ciudad | Top3Hotels`),
    ctryDesc: (k: K, c: string, n: number) => `El hotel con ${k === "gym" ? "el mejor gimnasio" : "la mejor piscina"} en ${n} ciudades de ${c}, en tres presupuestos (lujo, estándar, económico), con fuentes en cada ciudad.`,
    ctryLead: (k: K, n: number) => `${n} ciudades. En cada una, el hotel que mejor valoramos por su ${k === "gym" ? "gimnasio" : "piscina"} y el ganador de cada presupuesto.`,
    city: "Ciudad", best: (k: K) => (k === "gym" ? "Mejor gimnasio" : "Mejor piscina"),
    byCountry: "Por país", special: "Por tipo de piscina",
    roof: "Hoteles con piscina en la azotea", roofT: "Hoteles con piscina en la azotea (2026), ciudad por ciudad | Top3Hotels",
    roofD: (n: number, c: number) => `${n} hoteles en ${c} ciudades con la piscina en la azotea, según las fuentes que citamos en cada ciudad.`,
    indoor: "Hoteles con piscina cubierta", indoorT: "Hoteles con piscina cubierta (2026), ciudad por ciudad | Top3Hotels",
    indoorD: (n: number, c: number) => `${n} hoteles en ${c} ciudades con piscina cubierta, útil para viajes en invierno; marcamos las climatizadas.`,
    heated: "climatizada", kindLead: "Solo hoteles cuyos datos de piscina lo dicen; cada dato tiene su fuente en la página de la ciudad.",
    decided: "Publicamos un tipo de piscina solo cuando los datos lo nombran: azotea y cubierta están en nuestros datos de piscinas; climatizada es una marca aparte.",
    all: (k: K) => (k === "gym" ? "Todos los gimnasios de hotel" : "Todas las piscinas de hotel"),
    svc: "Por servicio", spaIn: (c: string) => `Páginas de spa en ${c}`,
    counts: "Páginas por servicio", cities: "ciudades",
  },
};
const CSS = `<style>.fp{max-width:1100px;margin:0 auto}.fp .crumbs{font-size:13px;color:var(--muted);margin:8px 0 14px}.fp .crumbs a{color:inherit}.fp h1{font-size:clamp(28px,5vw,44px);line-height:1.1;margin:0 0 10px}.fp .lead{font-size:18px;line-height:1.5;color:var(--muted);max-width:760px}.fp table{width:100%;border-collapse:collapse;font-size:14px}.fp th,.fp td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line,#ddd);vertical-align:top}.fp th{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}.fp .tw{overflow-x:auto}.fp h2{font-size:20px;margin:24px 0 6px}.fp ul.kl{list-style:none;padding:0;margin:0}.fp ul.kl li{margin:4px 0;line-height:1.5}.fp .method{border-left:3px solid #d83b51;background:rgba(216,59,81,.06);padding:12px 16px;border-radius:8px;font-size:14px;margin:20px 0}${CHIP_CSS}</style>`;

const Lx = (L: Lang): "en" | "es" => (L === "es" ? "es" : "en");
const countryLabel = (c: { country: string; cc?: string }, L: "en" | "es") => (L === "es" && c.cc ? new Intl.DisplayNames(["es"], { type: "region" }).of(c.cc.toUpperCase()) ?? c.country : c.country);
const nPicks = (c: AnyCity) => Object.values(c.tiers ?? {}).filter(Boolean).length;

/** cslug -> [id, city][] of indexable city pages (2+ picks). */
async function byCountry(k: K) {
  const { byId } = await data();
  const { G } = k === "gym" ? await gymAll() : await poolAll();
  const out = new Map<string, { id: string; slug: string; c: AnyCity }[]>();
  for (const [id, c] of Object.entries(G as Record<string, AnyCity>)) {
    const ic = byId.get(id);
    if (!ic || nPicks(c) < 2) continue;
    const l = out.get(ic.cslug) ?? [];
    l.push({ id, slug: ic.slug, c });
    out.set(ic.cslug, l);
  }
  for (const [s, l] of out) if (l.length < MIN_CITIES) out.delete(s);
  return out;
}

export async function filterCountryPage(k: K, cslug: string, Lang0: Lang) {
  const L = Lx(Lang0);
  const x = TX[L];
  const m = await byCountry(k);
  const list = m.get(cslug);
  if (!list) return null;
  const { byId } = await data();
  const { TX: FT, TIERS } = k === "gym" ? await gymAll() : await poolAll();
  const ft = (FT as Record<"en" | "es", { tier: Record<string, string>; crumbs: string }>)[L];
  const ic0 = byId.get(list[0]!.id)!;
  const cn = countryLabel(ic0, L);
  const path = `/${k}s/in/${cslug}`;
  const rows = list
    .map((r) => ({ ...r, name: cityName(byId.get(r.id)!, L) }))
    .sort((a, b) => a.name.localeCompare(b.name, L));
  const bestOf = (c: AnyCity) => (c.best && c.tiers[c.best] ? c.tiers[c.best]! : null);
  const body = `${CSS}${ICON_SPRITE}<div class="fp"><nav class="crumbs" aria-label="${crumb31(L)}"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, `/country/${cslug}`)}">${esc(cn)}</a> › <a href="${P(L, `/${k}s`)}">${esc(ft.crumbs)}</a> › <span aria-current="page">${esc(cn)}</span></nav>
<h1>${icon(k)} ${esc(x.ctry(k, cn))}<em>.</em></h1><p class="lead">${esc(x.ctryLead(k, rows.length))}</p>
<div class="tw"><table><thead><tr><th scope="col">${esc(x.city)}</th><th scope="col">${esc(x.best(k))}</th>${(TIERS as string[]).map((t) => `<th scope="col">${esc(ft.tier[t] ?? t)}</th>`).join("")}</tr></thead><tbody>
${rows.map((r) => `<tr><td><a href="${P(L, `/${k}s/${r.slug}`)}"><b>${esc(r.name)}</b></a></td><td>${esc(bestOf(r.c)?.hotel ?? "–")}</td>${(TIERS as string[]).map((t) => `<td>${esc(r.c.tiers[t]?.hotel ?? "–")}${r.c.tiers[t]?.stars ? ` <small>${r.c.tiers[t]!.stars} ★</small>` : ""}</td>`).join("")}</tr>`).join("")}
</tbody></table></div>
<p><a href="${P(L, `/${k}s`)}">${esc(x.all(k))} →</a> · <a href="${P(L, `/country/${cslug}`)}">${esc(cn)} →</a></p>
<div class="method"><a href="/how-we-choose#filters">${esc(L === "es" ? "Cómo elegimos las páginas de filtro" : "How we choose filter pages")} →</a></div></div>`;
  return page({
    L,
    title: x.ctryTitle(k, cn),
    description: x.ctryDesc(k, cn, rows.length),
    path,
    body,
    alts: ["en", "es"],
    ld: [
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") }, { "@type": "ListItem", position: 2, name: cn, item: SITE + P(L, `/country/${cslug}`) }, { "@type": "ListItem", position: 3, name: ft.crumbs, item: SITE + P(L, `/${k}s`) }, { "@type": "ListItem", position: 4, name: cn, item: SITE + P(L, path) }] },
      { "@context": "https://schema.org", "@type": "ItemList", name: x.ctry(k, cn), url: SITE + P(L, path), itemListElement: rows.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.name, url: SITE + P(L, `/${k}s/${r.slug}`) })) },
    ],
  });
}

type PK = "rooftop" | "indoor";
async function kindRows(kind: PK) {
  const { byId } = await data();
  const { G, TIERS } = await poolAll();
  const out: { id: string; slug: string; cc?: string; country: string; cslug: string; ic: NonNullable<ReturnType<typeof byId.get>>; picks: { t: string; p: NonNullable<AnyPick> }[] }[] = [];
  for (const [id, c] of Object.entries(G as Record<string, AnyCity>)) {
    const ic = byId.get(id);
    if (!ic || nPicks(c) < 2) continue;
    const picks = (TIERS as string[]).flatMap((t) => { const p = c.tiers[t]; return p && (p.pool?.kind ?? []).includes(kind) ? [{ t, p }] : []; });
    if (picks.length) out.push({ id, slug: ic.slug, cc: ic.cc, country: ic.country, cslug: ic.cslug, ic, picks });
  }
  return out;
}

export async function poolKindPage(kind: PK, Lang0: Lang) {
  const L = Lx(Lang0);
  const x = TX[L];
  const rows = await kindRows(kind);
  const { TX: FT } = await poolAll();
  const ft = (FT as Record<"en" | "es", { tier: Record<string, string>; crumbs: string }>)[L];
  const n = rows.reduce((a, r) => a + r.picks.length, 0);
  const groups = new Map<string, typeof rows>();
  for (const r of rows) groups.set(r.cslug, [...(groups.get(r.cslug) ?? []), r]);
  const gs = [...groups.entries()].map(([s, l]) => ({ s, name: countryLabel(l[0]!, L), l: l.map((r) => ({ ...r, name: cityName(r.ic, L) })).sort((a, b) => a.name.localeCompare(b.name, L)) })).sort((a, b) => a.name.localeCompare(b.name, L));
  const h1 = kind === "rooftop" ? x.roof : x.indoor;
  const path = `/pools/${kind}`;
  const body = `${CSS}${ICON_SPRITE}<div class="fp"><nav class="crumbs" aria-label="${crumb31(L)}"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, "/pools")}">${esc(ft.crumbs)}</a> › <span aria-current="page">${esc(h1)}</span></nav>
<h1>${icon("pool")} ${esc(h1)}<em>.</em></h1><p class="lead">${esc((kind === "rooftop" ? x.roofD : x.indoorD)(n, rows.length))} ${esc(x.kindLead)}</p>
${gs.map((g) => `<h2 id="${esc(g.s)}">${esc(g.name)} <small>${g.l.length}</small></h2><ul class="kl">${g.l.map((r) => `<li><a href="${P(L, `/pools/${r.slug}`)}"><b>${esc(r.name)}</b></a>: ${r.picks.map(({ t, p }) => `${esc(p.hotel)} <small>(${esc(ft.tier[t] ?? t)}${p.stars ? `, ${p.stars} ★` : ""}${p.pool?.heated ? `, ${esc(x.heated)}` : ""}${p.pool?.lengthM ? `, ${p.pool.lengthM} m` : ""})</small>`).join(" · ")}</li>`).join("")}</ul>`).join("")}
<div class="method">${esc(x.decided)} <a href="/how-we-choose#filters">${esc(L === "es" ? "Cómo elegimos las páginas de filtro" : "How we choose filter pages")} →</a></div>
<p><a href="${P(L, kind === "rooftop" ? "/pools/indoor" : "/pools/rooftop")}">${esc(kind === "rooftop" ? x.indoor : x.roof)} →</a> · <a href="${P(L, "/pools")}">${esc(x.all("pool"))} →</a></p></div>`;
  return page({
    L,
    title: kind === "rooftop" ? x.roofT : x.indoorT,
    description: (kind === "rooftop" ? x.roofD : x.indoorD)(n, rows.length),
    path,
    body,
    alts: ["en", "es"],
    ld: [
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") }, { "@type": "ListItem", position: 2, name: ft.crumbs, item: SITE + P(L, "/pools") }, { "@type": "ListItem", position: 3, name: h1, item: SITE + P(L, path) }] },
      { "@context": "https://schema.org", "@type": "CollectionPage", name: h1, url: SITE + P(L, path), inLanguage: L },
    ],
  });
}

/** Links for the /gyms and /pools index pages: country pages and pool types. */
export async function filterIndexExtras(k: K, Lang0: Lang) {
  const L = Lx(Lang0);
  const x = TX[L];
  const { byId } = await data();
  const m = await byCountry(k);
  const cs = [...m.entries()].map(([s, l]) => ({ s, n: l.length, name: countryLabel(byId.get(l[0]!.id)!, L) })).sort((a, b) => a.name.localeCompare(b.name, L));
  const special = k === "pool" ? `<p class="upd"><b>${esc(x.special)}:</b> <a href="${P(L, "/pools/rooftop")}">${esc(x.roof)}</a> · <a href="${P(L, "/pools/indoor")}">${esc(x.indoor)}</a></p>` : "";
  return `${special}<p class="upd"><b>${esc(x.byCountry)}:</b> ${cs.map((c) => `<a href="${P(L, `/${k}s/in/${c.s}`)}">${esc(c.name)}</a> <small>(${c.n})</small>`).join(" · ")}</p>`;
}

/** T6.41: "By facility" block for the country page. */
export async function countryFilterBlock(cslug: string, cities: { slug: string; name: string }[], L: Lang) {
  const f = FL[L];
  const gp = Lx(L);
  const [g, p] = await Promise.all([byCountry("gym"), byCountry("pool")]);
  const spa = cities.filter((c) => hasSpaPage(c.slug)).sort((a, b) => a.name.localeCompare(b.name, L));
  const chips = [
    g.has(cslug) ? `<li><a href="${P(gp, `/gyms/in/${cslug}`)}">${icon("gym")}${esc(f.gym)} <small>(${g.get(cslug)!.length})</small></a></li>` : "",
    p.has(cslug) ? `<li><a href="${P(gp, `/pools/in/${cslug}`)}">${icon("pool")}${esc(f.pool)} <small>(${p.get(cslug)!.length})</small></a></li>` : "",
  ].join("");
  if (!chips && !spa.length) return "";
  const x = TX[gp];
  return `<style>${CHIP_CSS}</style>${ICON_SPRITE}<section aria-labelledby="bysvc"><h2 id="bysvc">${esc(x.svc)}</h2>${chips ? `<ul class="t3fchips">${chips}</ul>` : ""}${spa.length ? `<p style="font-size:15px;line-height:1.7">${icon("spa")} <b>${esc(f.spa)}:</b> ${spa.map((c) => `<a href="${spaHref(c.slug, L)}">${esc(c.name)}</a>`).join(" · ")}</p>` : ""}</section>`;
}

/** T6.38: counters for /lists (real counts of existing pages). */
export async function filterCounts(L: Lang) {
  const gx = Lx(L);
  const f = FL[L];
  const x = TX[gx];
  const [{ I: GI }, { I: PI }] = await Promise.all([gymAll(), poolAll()]);
  const nf = (n: number) => n.toLocaleString(L === "en" ? "en-GB" : L);
  const [roof, indoor] = await Promise.all([kindRows("rooftop"), kindRows("indoor")]);
  return `<style>${CHIP_CSS}</style>${ICON_SPRITE}<section><h2>${esc(x.counts)}</h2><ul class="t3fchips">
<li><a href="${P(L, "/spa-hotels")}">${icon("spa")}${esc(f.spa)} <small>(${nf(SPA_SET.size)} ${esc(x.cities)})</small></a></li>
<li><a href="${P(gx, "/pools")}">${icon("pool")}${esc(f.pool)} <small>(${nf(Object.keys(PI).length)} ${esc(x.cities)})</small></a></li>
<li><a href="${P(gx, "/gyms")}">${icon("gym")}${esc(f.gym)} <small>(${nf(Object.keys(GI).length)} ${esc(x.cities)})</small></a></li>
<li><a href="${P(gx, "/pools/rooftop")}">${icon("pool")}${esc(x.roof)} <small>(${nf(roof.length)} ${esc(x.cities)})</small></a></li>
<li><a href="${P(gx, "/pools/indoor")}">${icon("pool")}${esc(x.indoor)} <small>(${nf(indoor.length)} ${esc(x.cities)})</small></a></li></ul></section>`;
}

/** Sitemap paths (EN and ES). */
export async function filterExtraPaths() {
  const [g, p] = await Promise.all([byCountry("gym"), byCountry("pool")]);
  return ["/pools/rooftop", "/pools/indoor", ...[...g.keys()].map((s) => `/gyms/in/${s}`), ...[...p.keys()].map((s) => `/pools/in/${s}`)];
}
