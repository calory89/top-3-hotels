/* Tanda 12 (adelantada en la ejecución de T11, 26-nov-2026): regions (GeoNames admin1) and continents.
   Data: src/generated/regions.json from tools/t12/regions_build.py (GeoNames, CC BY 4.0).
   Pages: /regions (index), /regions/<slug> (regions with 3 or more cities we cover), /continent/<slug>, /api/region/<slug>.json.
   English and Spanish (/es/...); other languages link to the English page. */
import RG from "../generated/regions.json";
import DT from "../generated/daytrips.json";
const DAYTRIPS = new Set((DT as { s: string[] }).s);
import { SITE, P, esc, page, data, html, cityData, money, moneyL, hotelHref, rankLinks21 } from "./site";
import { cityName } from "./organic";
import type { Lang } from "./i18n";

const R = RG as unknown as { c: Record<string, string>; r: Record<string, { n: string; cc: string }>; k: Record<string, string>; _src: string };
const slugify = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const MIN = 3;

// region key -> city slugs; slug for each region with MIN+ cities (country code added when two regions share a name)
const members = new Map<string, string[]>();
for (const [city, key] of Object.entries(R.c)) members.set(key, [...(members.get(key) ?? []), city]);
const big = [...members.entries()].filter(([, v]) => v.length >= MIN).map(([k]) => k);
const nameCount = new Map<string, number>();
for (const k of big) nameCount.set(slugify(R.r[k]!.n), (nameCount.get(slugify(R.r[k]!.n)) ?? 0) + 1);
const REG = new Map<string, string>(); // slug -> key
const SLUG = new Map<string, string>(); // key -> slug
for (const k of big) { const b = slugify(R.r[k]!.n); const s = nameCount.get(b)! > 1 ? `${b}-${R.r[k]!.cc.toLowerCase()}` : b; REG.set(s, k); SLUG.set(k, s); }

const CONT: Record<string, { s: string } & Record<Lang, string>> = {
  EU: { s: "europe", en: "Europe", es: "Europa", de: "Europa", fr: "Europe", it: "Europa", pt: "Europa", da: "Europa" }, AS: { s: "asia", en: "Asia", es: "Asia", de: "Asien", fr: "Asie", it: "Asia", pt: "Ásia", da: "Asien" }, NA: { s: "north-america", en: "North and Central America", es: "Norteamérica y Centroamérica", de: "Nord- und Mittelamerika", fr: "Amérique du Nord et centrale", it: "America settentrionale e centrale", pt: "América do Norte e Central", da: "Nord- og Mellemamerika" },
  SA: { s: "south-america", en: "South America", es: "Sudamérica", de: "Südamerika", fr: "Amérique du Sud", it: "America meridionale", pt: "América do Sul", da: "Sydamerika" }, AF: { s: "africa", en: "Africa", es: "África", de: "Afrika", fr: "Afrique", it: "Africa", pt: "África", da: "Afrika" }, OC: { s: "oceania", en: "Oceania", es: "Oceanía", de: "Ozeanien", fr: "Océanie", it: "Oceania", pt: "Oceânia", da: "Oceanien" },
};
const CONT_BY_SLUG = new Map(Object.entries(CONT).map(([k, v]) => [v.s, k]));

type S = { home: string; regions: string; regionsLead: string; cont: string; cities: string; from: string; score: string; pickB: string; pickV: string; pickL: string; src: string; country: string; median: string; inRegion: (r: string) => string; byRegion: string; continents: string; title: (r: string, c: string, n: number) => string; lead: (r: string, n: number) => string; ctitle: (c: string) => string; clead: (n: number, k: number) => string; map: string };
const TX: Record<Lang, S> = {
  en: { home: "Home", regions: "Regions", regionsLead: "Regions with three or more cities we cover, from GeoNames (first-level administrative divisions).", cont: "Continents", cities: "Cities", from: "From", score: "Best guest score", pickB: "Budget", pickV: "Best Value", pickL: "Luxury", src: "Regions: GeoNames (CC BY 4.0), first-level administrative division of each city. Prices: lowest reference price per night among the three picks (10 to 12 November 2026, 2 adults).", country: "Country", median: "Median 'from' price", inRegion: (r) => `More cities in ${r}`, byRegion: "By region", continents: "By continent", title: (r, c, n) => `Best hotels in ${r}, ${c}: ${n} cities compared`, lead: (r, n) => `The three hotels we pick in each of the ${n} cities we cover in ${r}: Budget, Best Value and Luxury, with reference prices and guest scores.`, ctitle: (c) => `Best hotels in ${c}: countries and cities we cover`, clead: (n, k) => `${k} cities in ${n} countries, each with three picks: Budget, Best Value and Luxury.`, map: "Map of the cities (positions from their coordinates)" },
  es: { home: "Inicio", regions: "Regiones", regionsLead: "Regiones con tres o más ciudades cubiertas, según GeoNames (primer nivel administrativo).", cont: "Continentes", cities: "Ciudades", from: "Desde", score: "Mejor nota", pickB: "Económico", pickV: "Calidad-precio", pickL: "Lujo", src: "Regiones: GeoNames (CC BY 4.0), primer nivel administrativo de cada ciudad. Precios: precio de referencia más bajo por noche entre las tres elecciones (10 a 12 de noviembre de 2026, 2 adultos).", country: "País", median: "Mediana del precio 'desde'", inRegion: (r) => `Más ciudades en ${r}`, byRegion: "Por región", continents: "Por continente", title: (r, c, n) => `Mejores hoteles en ${r}, ${c}: ${n} ciudades comparadas`, lead: (r, n) => `Los tres hoteles que elegimos en cada una de las ${n} ciudades que cubrimos en ${r}: económico, calidad-precio y lujo, con precios de referencia y notas.`, ctitle: (c) => `Mejores hoteles en ${c}: países y ciudades`, clead: (n, k) => `${k} ciudades en ${n} países, cada una con tres elecciones: económico, calidad-precio y lujo.`, map: "Mapa de las ciudades (posición según sus coordenadas)" },
  de: { home: "Startseite", regions: "Regionen", regionsLead: "Regionen mit drei oder mehr Städten, die wir abdecken, nach GeoNames (erste Verwaltungsebene).", cont: "Kontinente", cities: "Städte", from: "Ab", score: "Beste Gästebewertung", pickB: "Budget", pickV: "Bestes Preis-Leistungs-Verhältnis", pickL: "Luxus", src: "Regionen: GeoNames (CC BY 4.0), erste Verwaltungsebene jeder Stadt. Preise: niedrigster Referenzpreis pro Nacht der drei Empfehlungen (10. bis 12. November 2026, 2 Erwachsene).", country: "Land", median: "Median des Ab-Preises", inRegion: (r) => `Weitere Städte in ${r}`, byRegion: "Nach Region", continents: "Nach Kontinent", title: (r, c, n) => `Die besten Hotels in ${r}, ${c}: ${n} Städte im Vergleich`, lead: (r, n) => `Unsere drei Hotels in jeder der ${n} Städte in ${r}: Budget, bestes Preis-Leistungs-Verhältnis und Luxus, mit Referenzpreisen und Gästebewertungen.`, ctitle: (c) => `Die besten Hotels in ${c}: Länder und Städte`, clead: (n, k) => `${k} Städte in ${n} Ländern, jede mit drei Empfehlungen: Budget, bestes Preis-Leistungs-Verhältnis und Luxus.`, map: "Karte der Städte (Lage nach Koordinaten)" },
  fr: { home: "Accueil", regions: "Régions", regionsLead: "Régions comptant trois villes couvertes ou plus, selon GeoNames (premier niveau administratif).", cont: "Continents", cities: "Villes", from: "À partir de", score: "Meilleure note", pickB: "Petit budget", pickV: "Meilleur rapport qualité-prix", pickL: "Luxe", src: "Régions : GeoNames (CC BY 4.0), premier niveau administratif de chaque ville. Prix : prix de référence le plus bas par nuit parmi les trois choix (10 au 12 novembre 2026, 2 adultes).", country: "Pays", median: "Prix « à partir de » médian", inRegion: (r) => `Autres villes : ${r}`, byRegion: "Par région", continents: "Par continent", title: (r, c, n) => `Meilleurs hôtels : ${r}, ${c} (${n} villes comparées)`, lead: (r, n) => `Les trois hôtels que nous choisissons dans chacune des ${n} villes couvertes (${r}) : petit budget, meilleur rapport qualité-prix et luxe, avec prix de référence et notes.`, ctitle: (c) => `Meilleurs hôtels : ${c}, pays et villes`, clead: (n, k) => `${k} villes dans ${n} pays, chacune avec trois choix : petit budget, meilleur rapport qualité-prix et luxe.`, map: "Carte des villes (position selon leurs coordonnées)" },
  it: { home: "Home", regions: "Regioni", regionsLead: "Regioni con tre o più città coperte, secondo GeoNames (primo livello amministrativo).", cont: "Continenti", cities: "Città", from: "Da", score: "Miglior voto", pickB: "Economico", pickV: "Miglior rapporto qualità-prezzo", pickL: "Lusso", src: "Regioni: GeoNames (CC BY 4.0), primo livello amministrativo di ogni città. Prezzi: prezzo di riferimento più basso a notte tra le tre scelte (10-12 novembre 2026, 2 adulti).", country: "Paese", median: "Prezzo 'da' mediano", inRegion: (r) => `Altre città: ${r}`, byRegion: "Per regione", continents: "Per continente", title: (r, c, n) => `I migliori hotel: ${r}, ${c} (${n} città a confronto)`, lead: (r, n) => `I tre hotel che scegliamo in ognuna delle ${n} città coperte (${r}): economico, miglior rapporto qualità-prezzo e lusso, con prezzi di riferimento e voti.`, ctitle: (c) => `I migliori hotel: ${c}, paesi e città`, clead: (n, k) => `${k} città in ${n} paesi, ognuna con tre scelte: economico, miglior rapporto qualità-prezzo e lusso.`, map: "Mappa delle città (posizione secondo le coordinate)" },
  pt: { home: "Início", regions: "Regiões", regionsLead: "Regiões com três ou mais cidades cobertas, segundo o GeoNames (primeiro nível administrativo).", cont: "Continentes", cities: "Cidades", from: "Desde", score: "Melhor nota", pickB: "Económico", pickV: "Melhor relação qualidade-preço", pickL: "Luxo", src: "Regiões: GeoNames (CC BY 4.0), primeiro nível administrativo de cada cidade. Preços: preço de referência mais baixo por noite entre as três escolhas (10 a 12 de novembro de 2026, 2 adultos).", country: "País", median: "Preço 'desde' mediano", inRegion: (r) => `Mais cidades: ${r}`, byRegion: "Por região", continents: "Por continente", title: (r, c, n) => `Melhores hotéis: ${r}, ${c} (${n} cidades comparadas)`, lead: (r, n) => `Os três hotéis que escolhemos em cada uma das ${n} cidades cobertas (${r}): económico, melhor relação qualidade-preço e luxo, com preços de referência e notas.`, ctitle: (c) => `Melhores hotéis: ${c}, países e cidades`, clead: (n, k) => `${k} cidades em ${n} países, cada uma com três escolhas: económico, melhor relação qualidade-preço e luxo.`, map: "Mapa das cidades (posição segundo as coordenadas)" },
  da: { home: "Forside", regions: "Regioner", regionsLead: "Regioner med tre eller flere byer, vi dækker, ifølge GeoNames (første administrative niveau).", cont: "Kontinenter", cities: "Byer", from: "Fra", score: "Bedste gæstekarakter", pickB: "Budget", pickV: "Bedste værdi", pickL: "Luksus", src: "Regioner: GeoNames (CC BY 4.0), første administrative niveau for hver by. Priser: laveste referencepris pr. nat blandt de tre valg (10. til 12. november 2026, 2 voksne).", country: "Land", median: "Median for fra-prisen", inRegion: (r) => `Flere byer i ${r}`, byRegion: "Efter region", continents: "Efter kontinent", title: (r, c, n) => `De bedste hoteller i ${r}, ${c}: ${n} byer sammenlignet`, lead: (r, n) => `De tre hoteller, vi vælger i hver af de ${n} byer i ${r}: budget, bedste værdi og luksus, med referencepriser og gæstekarakterer.`, ctitle: (c) => `De bedste hoteller i ${c}: lande og byer`, clead: (n, k) => `${k} byer i ${n} lande, hver med tre valg: budget, bedste værdi og luksus.`, map: "Kort over byerne (placering efter koordinater)" },
};
// T12.36: day trips (pages made by the Worker, English only)
const DTH: Record<string, string> = { en: "Day trips from these cities", es: "Excursiones de un día desde estas ciudades (en inglés)", de: "Tagesausflüge ab diesen Städten (auf Englisch)", fr: "Excursions d'une journée depuis ces villes (en anglais)", it: "Gite di un giorno da queste città (in inglese)", pt: "Passeios de um dia a partir destas cidades (em inglês)", da: "Dagsture fra disse byer (på engelsk)" };
const tl = (L: Lang): Lang => L; // T12.3/T12.21 (26-nov 19:15): regions and continents in all 7 languages
const PL = (L: Lang, p: string) => P(tl(L), p);
const ctryName = (cc: string, L: Lang, fb: string) => { try { return new Intl.DisplayNames([L], { type: "region" }).of(cc) ?? fb; } catch { return fb; } };
/** lowest reference price per night among the three picks */
const fromD = (hs: { offer?: { nightly?: number } }[] | undefined) => { const v = (hs ?? []).map((h) => h.offer?.nightly).filter((x): x is number => typeof x === "number" && x > 0); return v.length ? Math.min(...v) : null; };
const from = async (id: string) => fromD((await cityData(id).catch(() => null))?.hotels);
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2) : null; };

/** Link to the region page of a city, if its region has a page. */
export function regionOf(citySlug: string) { const k = R.c[citySlug]; const s = k ? SLUG.get(k) : undefined; return s && k ? { slug: s, name: R.r[k]!.n, key: k } : null; }
/** helpers for t12b.ts */
export const T12 = { R, members, REG, SLUG, CONT, fromD, median, ctryName, svgMap: (pts: { n: string; lat: number; lng: number; href: string }[], label: string) => svgMap(pts, label), tx: (L: Lang) => TX[L] };
/** T12.13: "More cities in <region>" for the city page. */
export async function regionLine(citySlug: string, L: Lang) {
  const r = regionOf(citySlug);
  if (!r) return "";
  const { bySlug } = await data();
  const others = members.get(r.key)!.filter((s) => s !== citySlug).map((s) => bySlug.get(s)).filter(Boolean).sort((a, b) => (b!.pop ?? 0) - (a!.pop ?? 0)).slice(0, 8);
  return `<section><h2>${esc(TX[tl(L)].inRegion(r.name))}</h2><ul class="grid">${others.map((c) => `<li><a href="${P(L, "/" + c!.slug)}">${esc(cityName(c!, L))}</a></li>`).join("")}<li><a href="${PL(L, "/regions/" + r.slug)}"><b>${esc(r.name)}</b> →</a></li></ul></section>`;
}
/** T12.7: "By region" block on the country page. */
export function countryRegions(cc: string | undefined, L: Lang) {
  if (!cc) return "";
  const rs = [...REG.entries()].filter(([, k]) => R.r[k]!.cc === cc).map(([s, k]) => ({ s, n: R.r[k]!.n, m: members.get(k)!.length })).sort((a, b) => b.m - a.m);
  if (!rs.length) return "";
  return `<section><h2>${esc(TX[tl(L)].byRegion)}</h2><ul class="grid">${rs.map((r) => `<li><a href="${PL(L, "/regions/" + r.s)}">${esc(r.n)} <span>(${r.m})</span></a></li>`).join("")}</ul></section>`;
}
/** T12.17: continents and regions from /destinations. */
export function hubLinks(L: Lang) {
  const x = TX[tl(L)];
  return `<section><h2>${esc(x.continents)}</h2><ul class="grid">${Object.values(CONT).map((c) => `<li><a href="${PL(L, "/continent/" + c.s)}">${esc(c[tl(L)])}</a></li>`).join("")}<li><a href="${PL(L, "/regions")}">${esc(x.regions)} →</a></li></ul></section>`;
}

function svgMap(pts: { n: string; lat: number; lng: number; href: string }[], label: string) {
  if (pts.length < 2) return "";
  const la = pts.map((p) => p.lat), lo = pts.map((p) => p.lng);
  const [a, b, c, d] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
  const k = Math.cos(((a + b) / 2) * Math.PI / 180);
  const w = Math.max((d - c) * k, 0.01), h = Math.max(b - a, 0.01);
  const W = 600, H = Math.round(Math.min(Math.max((W * h) / w, 220), 520)), pad = 30;
  const sx = (x: number) => pad + ((x - c) * k / w) * (W - 2 * pad), sy = (y: number) => pad + ((b - y) / h) * (H - 2 * pad);
  return `<figure style="margin:18px 0"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}" style="width:100%;max-width:${W}px;height:auto;background:var(--soft,#f4f6f9);border-radius:12px">${pts.map((p) => `<a href="${esc(p.href)}"><circle cx="${sx(p.lng).toFixed(1)}" cy="${sy(p.lat).toFixed(1)}" r="5" fill="#ff6b7f"><title>${esc(p.n)}</title></circle><text x="${(sx(p.lng) + (sx(p.lng) > W * 0.6 ? -7 : 7)).toFixed(1)}" y="${(sy(p.lat) + 4).toFixed(1)}"${sx(p.lng) > W * 0.6 ? ' text-anchor="end"' : ""} font-size="12" fill="currentColor">${esc(p.n)}</text></a>`).join("")}</svg><figcaption class="note">${esc(label)}</figcaption></figure>`;
}

async function regionPage(slug: string, L: Lang) {
  const key = REG.get(slug);
  if (!key) return null;
  const x = TX[tl(L)];
  const reg = R.r[key]!;
  const { bySlug } = await data();
  const cs = members.get(key)!.map((s) => bySlug.get(s)).filter((c): c is NonNullable<typeof c> => !!c).sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0));
  const cn = ctryName(reg.cc, L, cs[0]?.country ?? reg.cc);
  const rows = await Promise.all(cs.map(async (c) => ({ c, d: await cityData(c.id).catch(() => null) })));
  // T12.20: hotel names link to their hotel page when it exists
  const hrefs = new Map(await Promise.all(rows.flatMap(({ c, d }) => (d?.hotels ?? []).map(async (h) => [c.slug + "|" + h.name, await hotelHref(h.name, c.slug, L)] as const))));
  const cat = (hs: { category: string }[] | undefined, k: string) => hs?.find((h) => h.category === k) as { name: string; booking?: { score?: number } } | undefined;
  const table = `<div class="tablewrap" style="overflow-x:auto"><table><thead><tr><th scope="col">${esc(x.cities)}</th><th scope="col">${esc(x.from)}</th><th scope="col">${esc(x.pickB)}</th><th scope="col">${esc(x.pickV)}</th><th scope="col">${esc(x.pickL)}</th><th scope="col">${esc(x.score)}</th></tr></thead><tbody>${rows.map(({ c, d }) => { const hs = d?.hotels; const best = Math.max(...(hs ?? []).map((h) => h.booking?.score ?? 0)); return `<tr><th scope="row"><a href="${P(L, "/" + c.slug)}">${esc(cityName(c, L))}</a></th><td>${fromD(hs) != null ? moneyL(fromD(hs)!, L) : "–"}</td>${["Budget", "Best Value", "Luxury"].map((k) => { const n = cat(hs, k)?.name; const h = n ? hrefs.get(c.slug + "|" + n) : null; return `<td>${n ? (h ? `<a href="${h}">${esc(n)}</a>` : esc(n)) : "–"}</td>`; }).join("")}<td>${best ? best.toFixed(1) : "–"}</td></tr>`; }).join("")}</tbody></table></div>`;
  const ck = R.k[reg.cc];
  const others = [...REG.entries()].filter(([s, k]) => s !== slug && R.r[k]!.cc === reg.cc).slice(0, 12);
  const body = `<p class="crumbs"><a href="${PL(L, "/")}">${esc(x.home)}</a> › ${ck && CONT[ck] ? `<a href="${PL(L, "/continent/" + CONT[ck]!.s)}">${esc(CONT[ck]![tl(L)])}</a> › ` : ""}<a href="${P(L, "/country/" + cs[0]!.cslug)}">${esc(cn)}</a> › ${esc(reg.n)}</p>
<h1>${esc(x.title(reg.n, cn, cs.length))}<em>.</em></h1><p class="lead">${esc(x.lead(reg.n, cs.length))}</p>
${svgMap(cs.map((c) => ({ n: cityName(c, L), lat: c.lat, lng: c.lng, href: P(L, "/" + c.slug) })), x.map)}
${table}<p class="note">${esc(x.src)}</p>
${((dt) => (dt.length ? `<section><h2>${esc(DTH[L] ?? DTH["en"]!)}</h2><ul class="grid">${dt.map((c) => `<li><a href="/day-trips/${c.slug}">${esc(cityName(c, L))}</a></li>`).join("")}</ul></section>` : ""))(cs.filter((c) => DAYTRIPS.has(c.slug)))}
${others.length ? `<section><h2>${esc(x.byRegion)}: ${esc(cn)}</h2><ul class="grid">${others.map(([s, k]) => `<li><a href="${PL(L, "/regions/" + s)}">${esc(R.r[k]!.n)}</a></li>`).join("")}</ul></section>` : ""}`;
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + PL(L, "/") }, { "@type": "ListItem", position: 2, name: cn, item: SITE + P(L, "/country/" + cs[0]!.cslug) }, { "@type": "ListItem", position: 3, name: reg.n, item: SITE + PL(L, "/regions/" + slug) }] },
    // T13.27 (adelantado en T12): the region itself
    { "@context": "https://schema.org", "@type": "AdministrativeArea", "@id": `${SITE}/regions/${slug}#place`, name: reg.n, containedInPlace: { "@type": "Country", name: cn, identifier: reg.cc }, url: SITE + PL(L, "/regions/" + slug), containsPlace: cs.map((c) => ({ "@type": "City", name: cityName(c, L), url: SITE + P(L, "/" + c.slug), geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng } })) },
    { "@context": "https://schema.org", "@type": "ItemList", name: x.title(reg.n, cn, cs.length), itemListElement: cs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: cityName(c, L), url: SITE + P(L, "/" + c.slug) })) },
  ];
  return page({ L, title: `${x.title(reg.n, cn, cs.length)} | Top3Hotels`, description: `${x.lead(reg.n, cs.length)} ${cs.slice(0, 5).map((c) => cityName(c, L)).join(", ")}.`, path: "/regions/" + slug, body, ld, langs: true });
}

async function regionsIndex(L: Lang) {
  const x = TX[tl(L)];
  const byCC = new Map<string, [string, string][]>();
  for (const [s, k] of REG) byCC.set(R.r[k]!.cc, [...(byCC.get(R.r[k]!.cc) ?? []), [s, k]]);
  const blocks = [...byCC.entries()].map(([cc, rs]) => ({ cc, n: ctryName(cc, L, cc), rs })).sort((a, b) => a.n.localeCompare(b.n, L));
  const body = `<p class="crumbs"><a href="${PL(L, "/")}">${esc(x.home)}</a> › ${esc(x.regions)}</p><h1>${esc(x.regions)}<em>.</em></h1><p class="lead">${esc(x.regionsLead)}</p>
${blocks.map((b) => `<section><h2>${esc(b.n)}</h2><ul class="grid">${b.rs.map(([s, k]) => `<li><a href="${PL(L, "/regions/" + s)}">${esc(R.r[k]!.n)} <span>(${members.get(k)!.length})</span></a></li>`).join("")}</ul></section>`).join("")}
${hubLinks(L)}${rankLinks21(L)}<p class="note">${esc(x.src)}</p>`;
  return page({ L, title: `${x.regions}: ${REG.size} | Top3Hotels`, description: x.regionsLead, path: "/regions", body, langs: true });
}

async function continentPage(cs: string, L: Lang) {
  const ck = CONT_BY_SLUG.get(cs);
  if (!ck) return null;
  const x = TX[tl(L)];
  const { index } = await data();
  const list = index.filter((c) => c.cc && R.k[c.cc] === ck);
  const byC = new Map<string, typeof list>();
  for (const c of list) byC.set(c.cc!, [...(byC.get(c.cc!) ?? []), c]);
  const rows = (await Promise.all([...byC.entries()].map(async ([cc, cs2]) => ({ cc, n: ctryName(cc, L, cs2[0]!.country), cs: cs2, med: median((await Promise.all(cs2.map((c) => from(c.id)))).filter((v): v is number => v != null)) })))).sort((a, b) => b.cs.length - a.cs.length);
  const cname = CONT[ck]![tl(L)];
  const body = `<p class="crumbs"><a href="${PL(L, "/")}">${esc(x.home)}</a> › <a href="${PL(L, "/regions")}">${esc(x.regions)}</a> › ${esc(cname)}</p><h1>${esc(x.ctitle(cname))}<em>.</em></h1><p class="lead">${esc(x.clead(rows.length, list.length))}</p>
<div class="tablewrap" style="overflow-x:auto"><table><thead><tr><th scope="col">${esc(x.country)}</th><th scope="col">${esc(x.cities)}</th><th scope="col">${esc(x.median)}</th><th scope="col">${esc(x.regions)}</th></tr></thead><tbody>${rows.map((r) => { const rg = [...REG.entries()].filter(([, k]) => R.r[k]!.cc === r.cc); return `<tr><th scope="row"><a href="${P(L, "/country/" + r.cs[0]!.cslug)}">${esc(r.n)}</a></th><td>${r.cs.length}</td><td>${r.med != null ? moneyL(r.med, L) : "–"}</td><td>${rg.slice(0, 4).map(([s, k]) => `<a href="${PL(L, "/regions/" + s)}">${esc(R.r[k]!.n)}</a>`).join(", ")}${rg.length > 4 ? "…" : ""}</td></tr>`; }).join("")}</tbody></table></div>
${hubLinks(L)}${rankLinks21(L)}<p class="note">${esc(x.src)}</p>`;
  const ld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + PL(L, "/") }, { "@type": "ListItem", position: 2, name: x.regions, item: SITE + PL(L, "/regions") }, { "@type": "ListItem", position: 3, name: cname, item: SITE + PL(L, "/continent/" + cs) }] }];
  return page({ L, title: `${x.ctitle(cname)} | Top3Hotels`, description: `${x.clead(rows.length, list.length)} ${rows.slice(0, 6).map((r) => r.n).join(", ")}.`, path: "/continent/" + cs, body, ld, langs: true });
}

async function regionJson(slug: string) {
  const key = REG.get(slug);
  if (!key) return new Response('{"error":"not_found"}', { status: 404, headers: { "content-type": "application/json" } });
  const { bySlug } = await data();
  const cities = await Promise.all(members.get(key)!.map((s) => bySlug.get(s)).filter((c): c is NonNullable<typeof c> => !!c).map(async (c) => { const d = await cityData(c.id).catch(() => null); return { city: c.city, url: `${SITE}/${c.slug}`, lat: c.lat, lng: c.lng, from_eur: fromD(d?.hotels), picks: (d?.hotels ?? []).map((h) => ({ name: h.name, category: h.category, guest_score: h.booking?.score ?? null })) }; }));
  return new Response(JSON.stringify({ region: R.r[key]!.n, country: R.r[key]!.cc, geonames_admin1: key, url: `${SITE}/regions/${slug}`, cities, license: "CC BY 4.0 (Top3Hotels picks); regions: GeoNames, CC BY 4.0" }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*" } });
}

export function t12Paths(L: Lang) {
  return ["/regions", ...[...REG.keys()].map((s) => "/regions/" + s), ...Object.values(CONT).map((c) => "/continent/" + c.s)];
}
/** T12.38: regions for llms-full.txt */
export async function regionsLlms() {
  const { bySlug } = await data();
  return [...REG.entries()].map(([s, k]) => `- ${R.r[k]!.n} (${R.r[k]!.cc}, ${SITE}/regions/${s}): ${members.get(k)!.map((x) => bySlug.get(x)?.city ?? x).join(", ")}`);
}

export async function handleT12(p: string): Promise<Response | null> {
  const j = p.match(/^\/api\/region\/([a-z0-9-]+)\.json$/);
  if (j) return regionJson(j[1]!);
  const m = p.match(/^(?:\/(es|de|fr|it|pt|da))?\/(regions|continent)(?:\/([a-z0-9-]+))?$/);
  if (!m) return null;
  const L = (m[1] ?? "en") as Lang;
  if (m[2] === "regions" && !m[3]) return html(await regionsIndex(L));
  if (m[2] === "continent" && !m[3]) return Response.redirect(`${SITE}${P(L, "/regions")}`, 301);
  const out = m[2] === "regions" ? await regionPage(m[3]!, L) : await continentPage(m[3]!, L);
  return out ? html(out) : null;
}
