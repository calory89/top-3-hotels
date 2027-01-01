/**
 * "Best hotel pools" pages: /pools (index) and /pools/<city-slug>, in English and Spanish (/es/...).
 * Data: src/generated/pools.json, built from data/pools/<slug>.json by tools/pools/build.py.
 * One hotel per tier (luxury = 5 stars, standard = 4 stars, budget = 3 stars or less), judged on the pool only.
 */
import IDX from "../generated/pools-index.json";
/** Full data is a static file fetched on first use (keeps the worker bundle small); IDX has its path and id -> city name. */
const IX = IDX as unknown as { file: string; ids: Record<string, string> };
const I = IX.ids;
let G: Record<string, GymCity> = {};
let loaded: Promise<void> | null = null;
const load = () => (loaded ??= fetch(`${SITE}${IX.file}`).then((r) => { if (!r.ok) throw new Error(`data ${r.status}`); return r.json(); }).then((j) => { G = j as Record<string, GymCity>; }).catch((e) => { loaded = null; throw e; }));
import { CJ_BOOKING, bkNear, BK_NEAR_TX, cityData, data, esc, money, moneyL, P, page, SITE, bkPath, bsSet, fbAttr, noPhotoBox, photoCredit, hotelPhotos, isDeadImg } from "./site";
import { Y } from "./plus";
import { bkx } from "./bk";
import { CARD_CLICK } from "./gyms";
import type { Lang } from "./i18n";
import { priceRange32, amen32 } from "./t32";
import { cityName } from "./organic";
import { gymLink, gymWinners } from "./gyms";
import { fxBlocks, fxCrumbs, fxIsDuplicate, kmBetween, type FxPick } from "./filterx";
import { spaLink, icon, ICON_SPRITE, FL } from "./filters";
import { POOL5, SMALL5, LOC, L5S, isL5, filterLangs, trCity, trLoad, TR_POOLS as TR } from "./filter-i18n";

type Tier = "luxury" | "standard" | "budget";
type GymPick = {
  hotel: string;
  stars?: number | null;
  area?: string | null;
  bookingUrl?: string | null;
  geo?: [number, number];
  website?: string | null;
  pool: { kind?: string[]; lengthM?: number | null; heated?: boolean | null; hours?: string | null; seasonal?: string | null; extras?: string[]; access?: string | null };
  summary_en: string;
  summary_es: string;
  sources: string[];
  confidence: "high" | "medium" | "low";
  photo?: { url: string; gym?: boolean; alt?: string; th?: 1 } | null;
};
type GymCity = {
  city: string;
  country: string;
  checked?: string;
  best?: Tier | null;
  bestReason_en?: string | null;
  bestReason_es?: string | null;
  luxuryNote?: string | null;
  tiers: Record<Tier, GymPick | null>;
};

const TIERS: Tier[] = ["luxury", "standard", "budget"];
export const POOL_LANGS: Lang[] = ["en", "es"];
/** Gym data is keyed by catalogue id ("madrid-spain"); public URLs use the city slug ("madrid"). */
async function slugs() {
  const { byId, bySlug } = await data();
  const pub = (id: string) => byId.get(id)?.slug ?? id;
  const toId = (s: string) => (I[s] ? s : bySlug.get(s)?.id);
  return { pub, toId, byId };
}
export const poolPaths = async () => {
  const { pub } = await slugs();
  await load().catch(() => undefined);
  // T6.44: cities with a single pick are noindex and stay out of the sitemap
  // T6.11: a page whose picks are exactly the city's top 3 is noindex too
  const keep = async (id: string) => {
    const c = G[id];
    if (!c) return true;
    const ps = Object.values(c.tiers ?? {}).filter(Boolean) as GymPick[];
    if (ps.length < 2) return false;
    const cd = await cityData(id).catch(() => null);
    const top = new Set((cd?.hotels ?? []).map((h) => bkPath(h.booking?.url)).filter(Boolean));
    return !(top.size && ps.length >= top.size && ps.every((p) => top.has(bkPath(p.bookingUrl ?? ""))));
  };
  const ids = Object.keys(I);
  const ok = await Promise.all(ids.map(keep));
  return ["/pools", ...ids.filter((_, i) => ok[i]).map((id) => `/pools/${pub(id)}`)];
};

const TX = {
  en: {
    tier: { luxury: "Luxury", standard: "Mid-range", budget: "Budget" } as Record<Tier, string>,
    tierNote: { luxury: "5-star hotels", standard: "4-star hotels", budget: "3 stars or less" } as Record<Tier, string>,
    h1: (c: string) => `The best hotel pools in ${c}`,
    title: (c: string) => `Best hotel pools in ${c} (2026): luxury, mid-range and budget | Top3Hotels`,
    desc: (c: string, n: string[]) => `Best hotel pool in ${c} at every budget, judged on the pool only (type, size, heating, views): ${n.join(", ")}.`,
    lead: "One hotel per budget, picked for its pool. Rooftop, indoor or lap pool, heating, season and extras, with sources.",
    best: "Best pool in the city",
    type: "Pool", length: "Length", heatedT: "Heated", yes: "Yes", season: "Season", hours: "Hours", h24: "Open 24 hours", extras: "Extras", access: "Access",
    kinds: { outdoor: "Outdoor", indoor: "Indoor", rooftop: "Rooftop", infinity: "Infinity", lap: "Lap pool", beach: "By the beach", plunge: "Plunge pool" } as Record<string, string>,
    perNight: "/ night",
    book: "See price on Booking.com", site: "Hotel website", sources: "Sources",
    low: "Limited information: confirm the pool with the hotel before booking.",
    none: "We could not confirm a hotel pool in this category.",
    photoGym: "Pool photo: Booking.com", photoHotel: "Hotel photo: Booking.com", photoCity: "City photo",
    how: "How we choose",
    howBody: "We look only at the pool: rooftop, infinity, indoor or lap pool, size, heating and season, views, extras like a jacuzzi or pool bar, and what guests say about it. Categories follow the official star rating. Every fact comes from a public source listed under each hotel. Links to Booking.com are affiliate links: if you book, we may earn a commission at no cost to you.",
    checked: "Checked",
    crumbs: "Hotel pools",
    hotels: (c: string) => `The 3 best hotels in ${c}`,
    idxTitle: "Best hotel pools, city by city | Top3Hotels",
    idxH1: "The best hotel pools, city by city",
    idxDesc: "The hotel with the best pool in every city we cover, at three budgets: luxury, mid-range and budget.",
    cities: "cities",
  },
  es: {
    tier: { luxury: "Lujo", standard: "Estándar", budget: "Económico" } as Record<Tier, string>,
    tierNote: { luxury: "Hoteles de 5 estrellas", standard: "Hoteles de 4 estrellas", budget: "3 estrellas o menos" } as Record<Tier, string>,
    h1: (c: string) => `Las mejores piscinas de hotel en ${c}`,
    title: (c: string) => `Mejores piscinas de hotel en ${c} (2026): lujo, estándar y económico | Top3Hotels`,
    desc: (c: string, n: string[]) => `La mejor piscina de hotel en ${c} en cada presupuesto, valorando solo la piscina (tipo, tamaño, climatización, vistas): ${n.join(", ")}.`,
    lead: "Un hotel por presupuesto, elegido por su piscina. En azotea, cubierta o de nado, climatización, temporada y extras, con fuentes.",
    best: "La mejor piscina de la ciudad",
    type: "Piscina", length: "Largo", heatedT: "Climatizada", yes: "Sí", season: "Temporada", hours: "Horario", h24: "Abierta 24 horas", extras: "Extras", access: "Acceso",
    kinds: { outdoor: "Exterior", indoor: "Cubierta", rooftop: "En la azotea", infinity: "Infinita", lap: "De nado", beach: "Junto a la playa", plunge: "Pequeña" } as Record<string, string>,
    perNight: "/ noche",
    book: "Ver precio en Booking.com", site: "Web del hotel", sources: "Fuentes",
    low: "Información limitada: confirma la piscina con el hotel antes de reservar.",
    none: "No hemos podido confirmar una piscina de hotel en esta categoría.",
    photoGym: "Foto de la piscina: Booking.com", photoHotel: "Foto del hotel: Booking.com", photoCity: "Foto de la ciudad",
    how: "Cómo elegimos",
    howBody: "Miramos solo la piscina: en azotea, infinita, cubierta o de nado, tamaño, climatización y temporada, vistas, extras como jacuzzi o bar, y lo que dicen los huéspedes. Las categorías siguen la clasificación oficial de estrellas. Cada dato sale de una fuente pública que enlazamos bajo cada hotel. Los enlaces a Booking.com son de afiliado: si reservas, podemos ganar una comisión sin coste para ti.",
    checked: "Revisado",
    crumbs: "Piscinas de hotel",
    hotels: (c: string) => `Los 3 mejores hoteles de ${c}`,
    idxTitle: "Mejores piscinas de hotel, ciudad por ciudad | Top3Hotels",
    idxH1: "Las mejores piscinas de hotel, ciudad por ciudad",
    idxDesc: "El hotel con la mejor piscina de cada ciudad que cubrimos, en tres presupuestos: lujo, estándar y económico.",
    cities: "ciudades",
  },
};
/** T7.2-T7.5: same strings in de, fr, it, pt and da (src/seo/filter-i18n.ts). */
const TXA = { ...TX, ...POOL5 } as unknown as Record<Lang, (typeof TX)["en"]>;

export const CSS_GYM = `.t3box{display:block;margin:10px 0 14px;padding:12px 14px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--pale,#f4f6fa);font-size:15px;line-height:1.5}.gym{max-width:1100px;margin:0 auto}.gym .crumbs{font-size:13px;color:var(--muted);margin:8px 0 14px}.gym .crumbs a{color:inherit}
.gym h1{font-size:clamp(30px,5vw,46px);line-height:1.08;margin:0 0 10px}.gym .lead{font-size:18px;line-height:1.5;color:var(--muted);margin:0 0 6px;max-width:760px}.gym .upd{font-size:13px;color:var(--muted);margin:0 0 22px}
.gcards{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));margin:10px 0 26px}
.gcard{position:relative;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--card);box-shadow:var(--shadow)}
.gcard:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--c);z-index:2}.gcard.luxury{--c:#b8860b}.gcard.standard{--c:#d83b51}.gcard.budget{--c:#1f7a5a}
.gcard .ph{position:relative;aspect-ratio:4/3;background:#dfe8f2;overflow:hidden}.gcard .ph img{width:100%;height:100%;object-fit:cover;display:block}
.gcard .ph .nophoto{position:absolute;inset:0;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}.gcard .ph .nophoto small{position:static;padding:0;background:none;color:inherit;font-size:14px}.gcard .ph>small{position:absolute;left:8px;bottom:8px;font-size:10px;background:#000a;color:#fff;border-radius:6px;padding:3px 6px}
.gcard .gchips{position:absolute;left:12px;top:14px;display:flex;gap:6px;flex-wrap:wrap;z-index:2}.gcard .gchips span{margin:0!important;display:inline-flex;align-items:center;white-space:nowrap;line-height:1.2;width:auto;height:auto;font-size:12px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;padding:5px 10px;border-radius:99px;background:#fff;color:#10213a}
.gcard .gchips .top{background:#10213a;color:#fff}.gcard .gchips{right:12px}.gcard .gchips .top3b{white-space:normal;text-transform:none;letter-spacing:0;border-radius:12px;max-width:100%}
.gcard .gprice{position:absolute;right:12px;bottom:12px;z-index:2;pointer-events:none}
.gcard .bd{padding:16px 18px 18px;display:flex;flex-direction:column;gap:10px;flex:1}.gcard h2{font-size:22px;line-height:1.2;margin:0}.gcard .meta{font-size:14px;color:var(--muted)}
.gcard p{margin:0;font-size:15px;line-height:1.55}.gcard dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:14px}.gcard dt{font-weight:600;color:var(--muted)}.gcard dd{margin:0}
.gcard .warn{font-size:13px;color:#8a5a00;background:rgba(184,134,11,.1);border-radius:8px;padding:8px 10px}
.gcard .ctas{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;padding-top:6px}.gcard .btn{min-height:44px}.gcard .lnk{align-self:center;font-size:14px}
.gcard .src{font-size:12px;opacity:.7;overflow-wrap:anywhere}.gcard .src a,.gcard .src .nolink{color:inherit;margin-right:8px}
.gcard.empty .bd{justify-content:center;text-align:center;color:var(--muted);min-height:180px}
.gym .best{border-left:3px solid #10213a;background:rgba(127,127,127,.07);padding:12px 16px;border-radius:8px;margin:0 0 16px;font-size:15px}
.gym .method{border-left:3px solid #d83b51;background:rgba(216,59,81,.06);padding:12px 16px;border-radius:8px;font-size:14px;line-height:1.55;margin:20px 0}
.gym .clist{columns:3 220px;padding:0;list-style:none}.gym .clist li{margin:3px 0;break-inside:avoid}.gym .clist h2{font-size:18px;margin:16px 0 4px}
@media(prefers-color-scheme:dark){.gcard .gchips span{background:#e8eef6}.gcard .warn{color:#f0c36b}}`;

const ESC_URL = (u: string) => esc(u);
const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};
/** Booking.com no longer resolves free-text searches (searchresults.html?ss=... bounces to the home page),
 *  so only a real hotel page gets a Booking button. Without one we fall back to the hotel's own website,
 *  to a search at the hotel's coordinates (bkNear), or show no button at all; never a free-text search. */
const BK_HOTEL = /^https:\/\/www\.booking\.com\/hotel\/[a-z]{2}\/[^/?#]+\.html/;
const bookingFor = (p: GymPick) => (p.bookingUrl && BK_HOTEL.test(p.bookingUrl) ? CJ_BOOKING(p.bookingUrl.split("?")[0], "t3pool") : null);
function ctasFor(p: GymPick, x: (typeof TX)["en"], slug: string, t: Tier, L: Lang) {
  const bk = bookingFor(p);
  if (bk)
    return `<div class="ctas"><a class="btn" href="${esc(bk)}" rel="sponsored nofollow noopener" target="_blank" data-t="pool_booking" data-city="${esc(slug)}" data-cat="${t}" data-p="booking" aria-label="${esc(`${x.book}: ${p.hotel}`)}">${esc(x.book)}</a>${p.website ? `<a class="lnk" href="${esc(p.website)}" rel="nofollow noopener" target="_blank">${esc(x.site)} →</a>` : ""}</div>`;
  if (p.geo) {
    const [lb, nt] = BK_NEAR_TX[L] ?? BK_NEAR_TX.en!;
    return `<div class="ctas"><a class="btn" href="${esc(bkNear(p.geo, "t3pool"))}" rel="sponsored nofollow noopener" target="_blank" data-t="pool_near" data-city="${esc(slug)}" data-cat="${t}" data-p="booking" aria-label="${esc(`${lb}: ${p.hotel}`)}">${esc(lb)}</a>${p.website ? `<a class="lnk" href="${esc(p.website)}" rel="nofollow noopener" target="_blank">${esc(x.site)} →</a>` : ""}</div><p class="note" style="margin:6px 0 0">${esc(nt)}</p>`;
  }
  if (p.website)
    return `<div class="ctas"><a class="btn" href="${esc(p.website)}" rel="nofollow noopener" target="_blank" data-t="pool_site" data-city="${esc(slug)}" data-cat="${t}" data-p="website" aria-label="${esc(`${x.site}: ${p.hotel}`)}">${esc(x.site)} →</a></div>`;
  return "";
}

/** Reference price per night (Booking.com, 2 adults, 10-12 Nov 2026), the same figure the city page shows.
 *  Only hotels that are also in the city's catalogue have one; the rest get no price (never invented). */
type Price = { nightly: number; checked?: string };
const bkKey = (u?: string | null) => (u ?? "").match(/\/hotel\/[a-z]{2}\/[^.?#/]+/)?.[0] ?? "";
const nameKey = (n?: string | null) => (n ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
async function cityPrices(id: string) {
  const out = new Map<string, Price>();
  const c = await cityData(id).catch(() => null);
  for (const h of c?.hotels ?? []) {
    const n = h.offer?.nightly;
    if (!n || n <= 0) continue;
    const v = { nightly: n, checked: h.booking?.checked };
    const k = bkKey(h.booking?.url);
    if (k) out.set(k, v);
    if (h.name) out.set(nameKey(h.name), v);
  }
  return out;
}
const priceFor = (prices: Map<string, Price>, p: GymPick) => prices.get(bkKey(p.bookingUrl)) ?? prices.get(nameKey(p.hotel));
const isoOf = (s?: string) => {
  const d = new Date(s ?? "");
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
};

/* Sources: Booking.com goes through our CJ affiliate link; booking sites we have no affiliate deal with are cited as text, not linked. */
const OTA_NOAFF = /(^|\.)(expedia|hotels|hoteles|hoteis|priceline|orbitz|travelocity|trip|wotif|agoda|kayak|trivago|tripadvisor|ebookers|lastminute)\.[a-z.]+$/;
const srcLink = (s: string) => {
  let h = "";
  try {
    h = new URL(s).hostname;
  } catch {
    return "";
  }
  if (/(^|\.)booking\.com$/.test(h)) return `<a href="${esc(CJ_BOOKING(s, "t3poolsrc"))}" rel="sponsored nofollow noopener" target="_blank">Booking.com</a>`;
  if (OTA_NOAFF.test(h)) return `<span class="nolink">${esc(host(s))}</span>`;
  return `<a href="${esc(s)}" rel="nofollow noopener" target="_blank">${esc(host(s))}</a>`;
};
function card(t: Tier, p: GymPick | null, city: GymCity, L: Lang, slug: string, price?: Price) {
  const x = TXA[L];
  const top3 = (p as (GymPick & { _top?: string }) | null)?._top;
  const chips = `<div class="gchips"><span>${esc(x.tier[t])}</span>${city.best === t ? `<span class="top">${esc(x.best)}</span>` : ""}${top3 ? `<span class="top3b">${esc(bkx(L).alsoTop(top3))}</span>` : ""}</div>`;
  if (!p) return `<article class="gcard ${t} empty"><div class="bd">${chips.replace('class="gchips"', 'class="gchips" style="position:static"')}<p>${esc(x.none)}</p><small>${esc(x.tierNote[t])}</small></div></article>`;
  const g = p.pool ?? {};
  const px = p as GymPick & { _gk?: string; _cat?: string[] };
  const own = p.photo?.url && !isDeadImg(p.photo.url) ? p.photo.url : null;
  const gx: [string, string][] = [];
  const phs = hotelPhotos(p.bookingUrl, [own, p.photo?.alt, ...(px._cat ?? [])]);
  for (const [u] of gx) if (!phs.includes(u)) phs.push(u);
  const img = phs[0]; // 1-Jan-2027: never the city photo here; the 3 cards looked like the same hotel
  const src0 = gx.find(([u]) => u === phs[0]);
  const credit = photoCredit(phs[0] === own ? (p.photo?.gym ? x.photoGym : x.photoHotel) : src0 ? (src0[1] === "hotelgyms.com" ? x.photoGym : x.photoHotel).replace("Booking.com", src0[1]) : x.photoHotel, phs[0]);
  const rows: string[] = []; // T37.9: values that come in English from the source data (hours, extras, access) carry lang="en" on translated pages
  const kinds = (g.kind ?? []).map((k) => x.kinds[k] ?? k);
  if (kinds.length) rows.push(`<dt>${esc(x.type)}</dt><dd>${esc(kinds.join(" · "))}</dd>`);
  if (g.lengthM) rows.push(`<dt>${esc(x.length)}</dt><dd>${g.lengthM} m</dd>`);
  if (g.heated) rows.push(`<dt>${esc(x.heatedT)}</dt><dd>${esc(x.yes)}</dd>`);
  if (g.hours) rows.push(`<dt>${esc(x.hours)}</dt><dd${/^24/.test(g.hours) || L === "en" ? "" : ' lang="en"'}>${esc(/^24/.test(g.hours) ? x.h24 : g.hours)}</dd>`);
  if (g.seasonal) rows.push(`<dt>${esc(x.season)}</dt><dd${L === "en" ? "" : ' lang="en"'}>${esc(g.seasonal)}</dd>`);
  if (g.extras?.length) rows.push(`<dt>${esc(x.extras)}</dt><dd${L === "en" ? "" : ' lang="en"'}>${esc(g.extras.join(" · "))}</dd>`);
  if (g.access) rows.push(`<dt>${esc(x.access)}</dt><dd${L === "en" ? "" : ' lang="en"'}>${esc(g.access)}</dd>`);
  const stars = p.stars ? `${"★".repeat(p.stars)} · ` : "";
  const tag = price
    ? `<span class="pricetag gprice" data-eur="${price.nightly}" title="${esc(Y[L].priceRef(isoOf(price.checked) || "2026"))}"><span class="v">${moneyL(price.nightly, L)}</span><small> ${esc(x.perNight)}</small></span>`
    : "";
  return `<article class="gcard ${t}" id="${t}"><div class="ph">${chips}${tag}${img ? `<img src="${ESC_URL(img)}"${img === own && p.photo?.th ? ` srcset="${esc(img.replace("/hotels/", "/hotels/thumbnail/"))} 400w, ${esc(img)} 1000w" sizes="(max-width: 700px) 92vw, 400px"` : bsSet(img)} alt="${esc(`${p.hotel}, ${(city as GymCity & { _cn?: string })._cn ?? city.city}`)}" width="640" height="480" loading="lazy" referrerpolicy="no-referrer"${fbAttr(phs.slice(1))}><small>${esc(credit)}</small>` : noPhotoBox(p.hotel, L)}</div>
<div class="bd"><h2>${esc(p.hotel)}</h2><div class="meta">${stars}${esc(p.area ?? city.city)}</div>${((q) => `${q._also ? `<p class="also"><a href="${esc(q._alsoHref ?? "")}">${esc(q._also)}</a></p>` : ""}${q._spaToo ? `<p class="also">${esc(SPATOO[L])}</p>` : ""}`)(p as GymPick & { _also?: string; _alsoHref?: string; _spaToo?: boolean })}${price ? `<div class="meta pdate">${esc(Y[L].priceRef(isoOf(price.checked) || "2026"))}</div>` : ""}<p>${esc(L === "es" ? p.summary_es : p.summary_en)}</p>${rows.length ? `<dl>${rows.join("")}</dl>` : ""}${p.confidence === "low" ? `<p class="warn">${esc(x.low)}</p>` : ""}
${ctasFor(p, x, slug, t, L)}
<div class="src">${esc(x.sources)}: ${[...new Map(p.sources.map((s) => [host(s), s] as [string, string])).values()].map((s) => srcLink(s)).join("")}</div></div></article>`;
}


export async function poolCityPage(urlSlug: string, Lx: Lang) {
  await load();
  const { pub, toId, byId } = await slugs();
  const id = toId(urlSlug);
  const city0 = id ? G[id] : undefined;
  // 1-Jan-2027: a known city whose last pool pick was removed goes to its city page
  if (id && !city0 && byId.get(id)) return Response.redirect(`${SITE}${P(Lx, `/${pub(id)}`)}`, 301);
  if (!id || !city0) return null;
  const slug = pub(id);
  // T7.2/T7.3: de, fr, it, pt and da only for the translated cities; the rest keep the 301 to English
  if (isL5(Lx) && !TR.has(id)) return Response.redirect(`${SITE}/pools/${slug}`, 301);
  if (slug !== urlSlug) return Response.redirect(`${SITE}${P(Lx, `/pools/${slug}`)}`, 301);
  const L: Lang = Lx;
  const city = isL5(L) ? trCity(city0, id, "pool", await trLoad(L, SITE), byId.get(id) ? cityName(byId.get(id)!, L) : city0.city) : city0;
  const x = TXA[L];
  const ic = byId.get(id);
  const cn = ic ? cityName(ic, L) : city.city;
  const cityImg = ic ? `/api/img/${encodeURIComponent(ic.id)}/mid` : undefined;
  const path = `/pools/${slug}`;
  const picks = TIERS.map((t) => [t, city.tiers[t]] as const);
  const prices = await cityPrices(id);
  let top3Box = "";
  const cd = await cityData(id).catch(() => null);
  {
    const gal = new Map((cd?.hotels ?? []).map((h) => [bkPath(h.booking?.url), (h.gallery ?? []).map((g) => g.src).filter(Boolean) as string[]]));
    const catOf = new Map((cd?.hotels ?? []).map((h) => [bkPath(h.booking?.url), h.category as string]));
    top3Box = cd?.hotels?.length ? `<aside class="t3box"><b>${esc(TOP3H[L](cn))}</b> ${cd.hotels.map((h) => `${esc(h.name)} <small>(${esc(CATN[L][h.category] ?? h.category)})</small>`).join(" · ")} <a href="${P(L, `/${slug}`)}">${esc(TOP3L[L])} →</a></aside>` : "";
    for (const [t, pk] of picks)
      // T2.33: flag picks that are also in the city's main top 3
      if (pk) Object.assign(pk, { _gk: `${id}:${t}`, _cat: gal.get(bkPath(pk.bookingUrl)) ?? [], _top: bkPath(pk.bookingUrl) && gal.has(bkPath(pk.bookingUrl)) ? `${cn} · ${CATN[L][catOf.get(bkPath(pk.bookingUrl)) ?? ""] ?? ""}`.replace(/ · $/, "") : undefined });
  }
  // T6.11 / T6.15 / T6.20 / T6.22 / T6.27: data blocks shared with the gym pages (src/seo/filterx.ts)
  const otherW = await gymWinners(id, slug, L, cn).catch(() => []);
  const hByBk = new Map((cd?.hotels ?? []).map((h) => [bkPath(h.booking?.url), h] as const));
  const fxp: FxPick[] = picks.flatMap(([t, p]) => {
    if (!p) return [];
    const k = bkPath(p.bookingUrl ?? "");
    const h = k ? hByBk.get(k) : undefined;
    const co = (h as { coordinates?: { latitude?: number; longitude?: number } } | undefined)?.coordinates;
    const pr = priceFor(prices, p);
    const ow = otherW.find((w) => (k && w.bk === k) || nameKey(w.hotel) === nameKey(p.hotel));
    if (ow) Object.assign(p, { _also: `${ALSOW[L]}: ${ow.name} · ${ow.tier}`, _alsoHref: ow.href });
    if ((p.pool?.extras ?? []).some((e) => /\bspa\b/i.test(e))) Object.assign(p, { _spaToo: true });
    return [{ tier: x.tier[t], hotel: p.hotel, stars: p.stars, nightly: pr?.nightly, checked: isoOf(pr?.checked) || undefined, top: (p as GymPick & { _top?: string })._top, detail: [(p.pool?.kind ?? []).map((k) => x.kinds[k] ?? k).join(", "), p.pool?.heated ? x.heatedT : "", p.pool?.lengthM ? `${p.pool.lengthM} m` : ""].filter(Boolean).join(" · "), km: co?.latitude != null && co?.longitude != null && ic ? Math.round(kmBetween({ lat: co.latitude, lng: co.longitude }, { lat: ic.lat, lng: ic.lng }) * 10) / 10 : undefined }];
  });
  const cname = ic ? (L !== "en" && ic.cc ? new Intl.DisplayNames([L], { type: "region" }).of(ic.cc.toUpperCase()) ?? ic.country : ic.country) : undefined;
  // T21.19 (ronda 2): homonyms (London UK/Canada, Córdoba…) get the country in the title and the H1
  const cnU = (Object.values(I).filter((o) => o === city.city).length > 1 || Object.entries(I).some(([k, o]) => k !== id && byId.get(k) && cityName(byId.get(k)!, L) === cn)) ? `${cn}, ${L !== "en" && ic?.cc ? new Intl.DisplayNames([L], { type: "region" }).of(ic.cc.toUpperCase()) ?? city.country : city.country}` : cn;
  const cr = fxCrumbs({ L, country: ic && cname ? { name: cname, slug: ic.cslug } : undefined, city: { name: cn, slug, inCatalogue: Boolean(ic) }, filter: { name: x.crumbs, path: "/pools" }, path });
  const fx = fxBlocks({ kind: "pool", L, city: cn, picks: fxp, best: city.best && city.tiers[city.best] ? { hotel: city.tiers[city.best]!.hotel, reason: L === "es" ? city.bestReason_es : city.bestReason_en } : null });
  const dup = fxIsDuplicate(fxp, cd?.hotels?.length ?? 0);
  const names = picks.filter(([, p]) => p).map(([t, p]) => `${p!.hotel} (${x.tier[t].toLowerCase()})`);
  const bestReason = L === "es" ? city.bestReason_es : city.bestReason_en;
  const bestPick = city.best ? city.tiers[city.best] : null;
  const body = `<style>${CSS_GYM}</style><div class="gym">${ICON_SPRITE}${cr.html}
<h1>${esc(x.h1(cnU))}<em>.</em></h1><p class="lead">${esc(x.lead)}</p>${city.checked ? `<p class="upd">${esc(x.checked)}: ${esc(((d) => (Number.isNaN(d.getTime()) ? city.checked! : new Intl.DateTimeFormat(LOC[L], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d)))(new Date(`${city.checked}T12:00:00Z`)))}</p>` : ""}
${top3Box}
${bestPick && bestReason ? `<p class="best"><b>${esc(x.best)}:</b> ${esc(bestPick.hotel)}. ${esc(bestReason)}</p>` : ""}
<div class="gcards">${picks.map(([t, p]) => card(t, p, city, L, slug, p ? priceFor(prices, p) : undefined)).join("")}</div>
${fx.html}
<div class="method"><b>${esc(x.how)}.</b> ${esc(x.howBody)} <a href="/how-we-choose#filters">${esc(HOWF[L])} →</a></div>
${gymLink(id, slug, L, cn)}${spaLink(slug, L, cn)}
${ic ? `<p><a href="${P(L, `/${slug}`)}">${esc(x.hotels(cn))} →</a></p>` : ""}</div>`;
  const items = picks.filter(([, p]) => p).map(([t, p], i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Hotel",
      name: p!.hotel,
      ...(p!.stars ? { starRating: { "@type": "Rating", ratingValue: p!.stars } } : {}),
      address: { "@type": "PostalAddress", addressLocality: city.city, addressCountry: ic?.cc || (city as { cc?: string }).cc || city.country },
      amenityFeature: [{ "@type": "LocationFeatureSpecification", name: amen32("pool", L), value: true }],
      description: L === "es" ? p!.summary_es : p!.summary_en,
      ...(p!.photo?.url ? { image: p!.photo.url } : {}),
      ...((q) => (q?.nightly ? { priceRange: priceRange32(L, moneyL(q.nightly, L), isoOf(q.checked) || undefined) } : {}))(priceFor(prices, p!)),
      additionalProperty: { "@type": "PropertyValue", name: "category", value: x.tier[t] },
    },
  }));
  return page({
    L,
    // homonyms (London UK/Canada, Córdoba…) get the country so titles stay unique
    title: x.title(cnU),
    description: x.desc(cn, names),
    path,
    body,
    scripts: CARD_CLICK,
    alts: filterLangs("pool", id),
    ...(picks.filter(([, p]) => p).length < 2 || dup ? { noindex: true } : {}),
    ...(() => {
      const bp = bestPick as (GymPick & { _gk?: string; _cat?: string[] }) | null;
      const bi = bp ? [...hotelPhotos(bp.bookingUrl, [bp.photo?.url, ...(bp._cat ?? [])]), ] : [];
      return bi[0] || cityImg ? { image: bi[0] || `${SITE}${cityImg}` } : {};
    })(),
    ld: [
      { "@context": "https://schema.org", "@type": "ItemList", name: x.h1(cn), url: `${SITE}${P(L, path)}`, itemListElement: items },
      cr.ld,
      ...(fx.faqLd ? [fx.faqLd] : []),
    ],
  });
}

export async function poolIndexPage(Lx: Lang) {
  await load();
  const { pub } = await slugs();
  const L: Lang = Lx;
  const x = TXA[L];
  const { byId: bid } = await data();
  const cnOf = (s: string, c: GymCity) => (isL5(L) && bid.get(s) ? cityName(bid.get(s)!, L) : c.city);
  const coOf = (s: string, c: GymCity) => { const cc = bid.get(s)?.cc; try { return isL5(L) && cc ? new Intl.DisplayNames([L], { type: "region" }).of(cc.toUpperCase()) ?? c.country : c.country; } catch { return c.country; } };
  const byCountry = new Map<string, [string, GymCity][]>();
  for (const [slug, c] of Object.entries(G).filter(([s]) => !isL5(L) || TR.has(s))) {
    const k = coOf(slug, c);
    const list = byCountry.get(k) ?? [];
    list.push([slug, c]);
    byCountry.set(k, list);
  }
  const countries = [...byCountry.keys()].sort((a, b) => a.localeCompare(b, L));
  const body = `<style>${CSS_GYM}</style><div class="gym"><nav class="crumbs"><a href="${P(L, "/")}">Top3Hotels</a> › ${esc(x.crumbs)}</nav>
<h1>${esc(x.idxH1)}<em>.</em></h1><p class="lead">${esc(x.idxDesc)}</p><p class="upd">${isL5(L) ? TR.size : Object.keys(G).length} ${esc(x.cities)}${isL5(L) ? ` · <a href="/pools" hreflang="en">${esc(SMALL5[L].allEn)}</a>` : ""}</p>
${isL5(L) ? "" : await import("./filterpages").then((m) => m.filterIndexExtras("pool", L)).catch(() => "")}
${countries.map((c) => `<h2 style="font-size:20px;margin:22px 0 6px">${esc(c)}</h2><ul class="clist">${byCountry.get(c)!.sort((a, b) => cnOf(a[0], a[1]).localeCompare(cnOf(b[0], b[1]), L)).map(([s, ci]) => `<li><a href="${P(L, `/pools/${pub(s)}`)}">${esc(cnOf(s, ci))}</a></li>`).join("")}</ul>`).join("")}
<div class="method"><b>${esc(x.how)}.</b> ${esc(x.howBody)}</div></div>`;
  return page({
    L,
    title: x.idxTitle,
    description: x.idxDesc,
    path: "/pools",
    body,
    alts: [...POOL_LANGS, ...L5S],
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: x.idxH1, url: `${SITE}${P(L, "/pools")}` }],
  });
}

/** Small link for the city page. */
export const poolLink = (id: string, slug: string, L: Lang, esName?: string) =>
  I[id] ? `<p class="note" style="margin:10px 0"><a href="${P(L === "es" || (isL5(L) && TR.has(id)) ? L : "en", `/pools/${slug}`)}" data-t="pool_link" data-city="${esc(slug)}">${icon("pool")} ${esc(L === "en" || L === "es" || (isL5(L) && TR.has(id)) ? TXA[L].h1(L !== "en" && esName ? esName : I[id]!) : `${FL[L].pool}: ${esName ?? I[id]!}`)} →</a></p>` : "";

/** T5.5 / T5.21: winners of this filter in a city, for the hotel page ("Also a winner in" and alternatives). */
export async function poolWinners(id: string, slug: string, L: Lang, cn?: string): Promise<{ hotel: string; stars?: number | null; bk: string; tier: string; href: string; name: string }[]> {
  if (!I[id]) return [];
  try { await load(); } catch { return []; }
  const c = G[id];
  if (!c) return [];
  const Lx: Lang = L === "es" || (isL5(L) && TR.has(id)) ? L : "en";
  return TIERS.flatMap((t) => { const p = c.tiers?.[t]; return p ? [{ hotel: p.hotel, stars: p.stars, bk: bkPath(p.bookingUrl ?? "") ?? "", tier: TXA[Lx].tier[t], href: P(Lx, `/pools/${slug}`), name: TXA[Lx].h1(cn || c.city) }] : []; });
}

const CATN: Record<string, Record<string, string>> = { en: { Budget: "Budget", "Best Value": "Best Value", Luxury: "Luxury" }, es: { Budget: "Económico", "Best Value": "Mejor calidad-precio", Luxury: "Lujo" }, ...Object.fromEntries(L5S.map((l) => [l, SMALL5[l].cat])) };
const TOP3H: Record<string, (c: string) => string> = { en: (c) => `Our top 3 in ${c}:`, es: (c) => `Nuestro top 3 de ${c}:`, ...Object.fromEntries(L5S.map((l) => [l, SMALL5[l].top3h])) };
const TOP3L: Record<string, string> = { en: "The main answer for the city", es: "La respuesta principal para la ciudad", ...Object.fromEntries(L5S.map((l) => [l, SMALL5[l].top3l])) };
const HOWF: Record<string, string> = { en: "How we choose filter pages", es: "Cómo elegimos las páginas de filtro", ...Object.fromEntries(L5S.map((l) => [l, SMALL5[l].howf])) };

const ALSOW: Record<string, string> = { en: "Also a winner in", es: "También gana en", ...Object.fromEntries(L5S.map((l) => [l, SMALL5[l].alsow])) };
const SPATOO: Record<string, string> = { en: "Spa and pool in the same hotel", es: "Spa y piscina en el mismo hotel", ...Object.fromEntries(L5S.map((l) => [l, SMALL5[l].spatoo])) };

/** T6.18/19/24: all pool data for the country and pool-type pages (src/seo/filterpages.ts). */
export async function poolAll() {
  await load();
  return { G, I, TX, TIERS };
}

/** T7.17: sitemap paths for de, fr, it, pt and da (translated cities that are indexable). */
export async function poolPathsTr() {
  const { pub } = await slugs();
  const ok = new Set(await poolPaths());
  return ["/pools", ...[...TR].map((id) => `/pools/${pub(id)}`).filter((p) => ok.has(p))];
}
