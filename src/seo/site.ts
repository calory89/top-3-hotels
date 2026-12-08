/**
 * Server-rendered SEO layer for Top3Hotels (v2).
 *
 * Real catalogue (src/generated/catalogue-packed.json) + enrichment:
 *  - hotel-extras.json: guest pros/cons, facility tags, location score (Booking.com, keyed by hotel path)
 *  - city-extras.json:  city hero photo (Wikimedia Commons) and best-known sights (Wikipedia)
 * Six languages with hreflang, themed lists, event lists, real map (MapLibre + OpenFreeMap), dark mode.
 * No framework: plain HTML + inline CSS, a few lines of JS for the map.
 */
import { LANGS, T, isLang, type Lang } from "./i18n";
import { X } from "./i18n-extra";
import { BRAND_LINK, ICON_LINKS, V6_CSS, V6_JS, ogImage } from "./v6";
import { ROOT16, tok16, icons16, CSS16, FT16, chart16, countryMap16, CLR16 } from "./t16";
import { CONTENT_DATE, HOME_SEO, HOME_EXTRA, cityName, cityDescPrice } from "./organic";
import { Y, CSS_PLUS, JS_PLUS, Z, CSS_TRUST, consentScript, ALIASES } from "./plus";
import GUIDES from "../generated/guides.json";
import GSC_CITIES from "../generated/gsc-cities.json";
import LIVE from "../generated/live-prices.json";
import MINP from "../generated/minprice.json";
import OVR from "../generated/overrides.json";
import BKD from "../generated/booking-dest.json";
import HOTEL_PHOTOS from "../generated/hotel-photos.json";
import PHOTO_BROKEN from "../generated/photo-broken.json";
const BROKEN_PH = new Set<string>((PHOTO_BROKEN as { urls: string[] }).urls);
import { datasetCsv, datasetJson, openDataPage, priceIndexPage, ninePage, countryValuePage, countryValueSlugs, llmsTxt, llmsTxtL, llmsFullTxt, LLMS_UPDATED34, GROWTH_LANGS, NEAR_LANGS, CMP_LANGS, budgetPage, escapePage, splitPage, awardsPage, comparePicksPage, nearPage, nearLinks, seoPaths, nearMePage, best100Page, voteWidget } from "./growth";
import BLOG from "../generated/blog.json";
import BLOG_I18N from "../generated/guides-i18n.json";
import { INFO, INFO_LANGS } from "./info-i18n";
import { M, CSS_MORE, JS_MORE, SW_JS, MANIFEST } from "./more";
import { CSS_DP, JS_DP } from "./ux";
import { gymCityPage, gymIndexPage, gymPaths, gymPathsTr, gymLink, CARD_CLICK } from "./gyms";
import { poolCityPage, poolIndexPage, poolPaths, poolPathsTr, poolLink } from "./pools";
import { filterChips, hasSpaPage, spaHref, frTypo, FL, uiL10n } from "./filters";
import { datasetNdjson } from "./t13b";
import { cite14, answer14, qa14, countryShort14, hotelShort14, answersPage14, methodologyData14, changelog14, hotelsCsv14, AI_ABOUT, europeReport14, listShort14, CHANGES14, type P14 } from "./t14";
import { noStay15, sourcesPage15, correctionsPage15, editorialPage15 } from "./t15";
import { a11y18, JS18, CSS18 } from "./t18";
import { handleT19, JS19, rates10 } from "./t19b";
import { cityTools38 } from "./t38";
import { rowAttrs27, labels27, empty27 } from "./t27"; // T27 (8-dic)
import { mob28, LANGL28 } from "./t28"; // T28 (8-dic)
import { perf29 } from "./t29"; // T29 (8-dic)
import { conv30 } from "./t30"; // T30 (8-dic)
import { toolsPage19, toolsName19 } from "./t19";
import { hash17, dedupeCss17, minCss17, minHtml17, lcpPreload17, SPEC17, CSS17, CSS16B, JS16B, comp16, heroTint16, oneMain17, tables18 } from "./t17";
import { example15, methodPageL15, METHOD_ALTS15, PRINT15, photoPolicy15, accessibility15, imprintL15, faqPage15, statusPage15, forHotels15, budgetLose15, whyNot15, footLine15, footMore15, CSS15, PATHS15, NF_SVG15, styleguide15 } from "./t15b";
import { ld13, idCity, idCountry, idHotel, wdCity, wdCountry, TAG_AMENITY } from "./t13";
import { reasonL, GENERIC_AREA31 } from "./reasons-i18n";
import { BADGE31, home31, nav31, share31, localAlias31, stickyLabel31 } from "./t31";
import { wpType33 } from "./t33";
import { aboutData34, picksChanges34, PICKS_CHANGES34 } from "./t34p";
import { handleT35, T35_PATHS } from "./t35";
import { handleT36, sitemap36, FEED36, guides36City } from "./t36";
import { nfDym32, nfLinks32, RANK32, priceRange32, amenTag32, TOP300_32, TOP_RANK32, popLine32, siteMap32, methodEx32, METHOD_CITIES32, unlinkDead32 } from "./t32";
/** T32.25: example cities on the method page (local names, same language). */
export async function mex32(L: Lang) {
  const { bySlug } = await data();
  return methodEx32(L, METHOD_CITIES32.map((s) => bySlug.get(s)).filter((c): c is IndexCity => !!c).map((c) => ({ href: P(L, "/" + c.slug), name: esc(cityName(c, L)) })));
}
import { filterCountryPage, poolKindPage, filterExtraPaths, countryFilterBlock, filterCounts } from "./filterpages";
import { bkx, bkBtn, BK_LANG, BK_CSS, bkCityUrl } from "./bk";
import { C4, C4_CSS, C4_JS, C4DATA, H4, localCurrency, flag } from "./city4";
import { tx5, facilitiesBlock, kpaBlock, kpaH, mapBlock, thumbsBlock, nearestStation, walkMin, bestFor as bestFor5, CSS5, JS5, km2 } from "./hotel5";
import { gymWinners } from "./gyms";
import { poolWinners } from "./pools";
import { EVENTS, nextEd, evState, evYear, kmLine, addDays } from "./events";
import { handleT11, t11Paths, evRange, EVS } from "./t11";
import { handleT12, t12Paths, regionLine, countryRegions, hubLinks, regionOf } from "./t12";
import { handleT12b, t12bPaths, T12B_RE, hubBlock, countryBlocks, nearIntro, acrossBorder, megaMenu, MEGA_CSS, crumbsLd, localLangLink } from "./t12b";
import AIRWEB from "../generated/airport-web.json"; // T9.28: official airport websites (OurAirports home_link)
import { isHero22, heroQuery22, heroTitle22, heroAnswer22, heroDesc22, heroFaq22, heroMap22, heroNeighbour22, countryHeroes22, quickH22, CSS22, heroOg22, type P22 } from "./t22"; // T22 (ronda 2): cities with GSC impressions
import { context23 } from "./t23"; // T23.10/T23.23/T23.24 (adelantado en T22)
import { summary23, more23, faqLoc23, sources23, CSS23, type H23 } from "./t23b"; // T23 (7-dic 12:15)
import { CSS25, JS25, TAG_ICON25, tip25, noPhoto25, nearAria25, tableAria25, faq25, hpActs25, CSS_HP25 } from "./t25"; // T25 (7-dic 22:15)
import { in3Block, appearsBlock, climate26, sources26, noPhoto26, CAT_ICON26, title26, meta26, noHonest26, ownWords26, tx26, CSS26, anchor26, JS27S } from "./t26"; // T26 (7-dic 23:15)

/** T9.41/T9.36: main airport of each city in a country, grouped by airport (OurAirports, straight-line km). */
function countryAirports(list: IndexCity[], L: Lang) {
  const g = new Map<string, { n: string; cs: IndexCity[] }>();
  for (const c of list) { const a = C4DATA.airports[c.id]; if (!a) continue; if (!g.has(a.i)) g.set(a.i, { n: a.n, cs: [] }); g.get(a.i)!.cs.push(c); }
  if (!g.size) return "";
  const T: Record<string, [string, string]> = { en: ["Main airports", "Main airport of each city, from OurAirports (public domain). Distances in a straight line from the city centre."], es: ["Aeropuertos principales", "Aeropuerto principal de cada ciudad, según OurAirports (dominio público). Distancias en línea recta desde el centro."], de: ["Wichtigste Flughäfen", "Hauptflughafen jeder Stadt laut OurAirports (gemeinfrei). Entfernungen in Luftlinie vom Zentrum."], fr: ["Principaux aéroports", "Aéroport principal de chaque ville, d'après OurAirports (domaine public). Distances à vol d'oiseau depuis le centre."], it: ["Aeroporti principali", "Aeroporto principale di ogni città, da OurAirports (pubblico dominio). Distanze in linea d'aria dal centro."], pt: ["Principais aeroportos", "Aeroporto principal de cada cidade, segundo o OurAirports (domínio público). Distâncias em linha reta a partir do centro."], da: ["Vigtigste lufthavne", "Hovedlufthavn for hver by ifølge OurAirports (public domain). Afstande i luftlinje fra centrum."] };
  const [h, note] = T[L] ?? T.en!;
  const hv = (a: number, b: number, c: number, d: number) => { const r = Math.PI / 180, x = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2; return 6371 * 2 * Math.asin(Math.sqrt(x)); };
  const rows = [...g.entries()].sort((a, b) => b[1].cs.length - a[1].cs.length || a[0].localeCompare(b[0])).slice(0, 30);
  return `<section aria-labelledby="ctyap"><h2 id="ctyap"><span aria-hidden="true">✈</span> ${esc(h)}</h2><ul>${rows.map(([i, a]) => `<li><b>${esc(i)}</b> ${esc(a.n)}: ${a.cs.map((c) => { const ap = C4DATA.airports[c.id]!; return `<a href="${P(L, "/" + c.slug)}">${esc(cityName(c, L))}</a> (${Math.round(hv(c.lat, c.lng, ap.la, ap.lo))} km)`; }).join(", ")}</li>`).join("")}</ul><p class="note">${esc(note)}</p></section>`;
}

type Packed = { dictionary: [string[], string[][]]; cities: Record<string, unknown> };
type IndexCity = {
  id: string;
  slug: string;
  city: string;
  country: string;
  cslug: string;
  cc?: string;
  lat: number;
  lng: number;
  near: string[];
  alias?: string; // previous slug, 301-redirected
  pop?: number; // sum of review counts: popularity proxy
};
type Sight = { name: string; lat: number; lng: number };
type CityExtra = {
  hero?: { img: string; thumb?: string; orig?: string; page?: string };
  sights?: Sight[];
};
type HotelExtra = {
  pros?: string[];
  cons?: string[];
  tags?: string[];
  loc?: number | null;
  bf?: string | null;
};

export interface Hotel {
  live?: boolean;
  deal?: boolean;
  id: number;
  name: string;
  category: "Budget" | "Best Value" | "Luxury";
  area?: string;
  address?: string;
  url?: string | null;
  coordinates?: { latitude: number; longitude: number };
  gallery?: { src?: string; credit?: string }[];
  booking?: { score?: number; count?: number; stars?: number; url?: string; checked?: string };
  offer?: {
    nightly?: number;
    total?: number;
    currency?: string;
    checkin?: string;
    checkout?: string;
    adults?: number;
  };
  candidateCount?: number;
  reason?: string;
  attributes?: string[];
  evidence?: { shortReason?: string; reasons?: string[]; highlights?: string[] };
  extras?: HotelExtra;
}

export const SITE = "https://www.top3hotels.com";
const SNAPSHOT_DATE = "2026-10-08";
export const BRAND = {
  entity: "Equinox Investment Group LLC",
  place: "Wyoming, United States",
  email: "carlos@equinoxinvestmentgroup.com",
  founder: "Carlos de Ory",
};
const fmtDate = (iso: string, L: Lang) => {
  try {
    return new Intl.DateTimeFormat(L, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
      new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T12:00:00Z` : iso),
    );
  } catch {
    return iso;
  }
};

/* ───────────────────────── data ───────────────────────── */

let loaded:
  | Promise<{
      packed: Packed;
      index: IndexCity[];
      hx: Record<string, HotelExtra>;
      cx: Record<string, CityExtra>;
    }>
  | undefined;
function load() {
  if (!loaded) {
    loaded = Promise.all([
      import("../generated/catalogue-packed.json").then(
        (m) => (m.default ?? m) as unknown as Packed,
      ),
      import("../generated/seo-data.json").then(
        (m) => ((m.default ?? m) as unknown as { cities: IndexCity[] }).cities,
      ),
      import("../generated/hotel-extras.json").then(
        (m) => (m.default ?? m) as unknown as Record<string, HotelExtra>,
      ),
      import("../generated/city-extras.json").then(
        (m) => (m.default ?? m) as unknown as Record<string, CityExtra>,
      ),
    ]).then(([packed, index, hx, cx]) => ({ packed, index, hx, cx }));
  }
  return loaded;
}

let maps:
  | {
      bySlug: Map<string, IndexCity>;
      byId: Map<string, IndexCity>;
      byCountry: Map<string, IndexCity[]>;
    }
  | undefined;
/** City slugs that clash with site tools (e.g. /split = "Split the hotel bill"): the city keeps its id as URL (/split-croatia). */
const RESERVED_CITY_SLUGS = new Set(["split", "budget", "escape", "awards", "near-me", "open-data", "gyms", "pools", "find", "hotel", "brand"]);
export async function data() {
  const d = await load();
  if (!maps) {
    const alias: [string, IndexCity][] = [];
    for (const c of d.index)
      if (RESERVED_CITY_SLUGS.has(c.slug)) {
        alias.push([c.slug, c]);
        c.slug = c.id;
      }
    const bySlug = new Map([...alias, ...d.index.map((c) => [c.slug, c] as [string, IndexCity])]);
    const byId = new Map(d.index.map((c) => [c.id, c]));
    const byCountry = new Map<string, IndexCity[]>();
    for (const c of d.index) {
      const list = byCountry.get(c.cslug) ?? [];
      list.push(c);
      byCountry.set(c.cslug, list);
    }
    for (const list of byCountry.values()) list.sort((a, b) => a.city.localeCompare(b.city));
    maps = { bySlug, byId, byCountry };
  }
  return { ...d, ...maps };
}

function unpack(packed: Packed, value: unknown): unknown {
  const [strings, schemas] = packed.dictionary;
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) {
      if (v[0] === -1) return v.slice(1).map(walk);
      if (v[0] === -2) {
        const keys = schemas[v[1] as number] ?? [];
        const out: Record<string, unknown> = {};
        keys.forEach((k, i) => (out[k] = walk(v[i + 2])));
        return out;
      }
      return v.map(walk);
    }
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if ("s" in o && Object.keys(o).length === 1) return strings[o["s"] as number];
      const out: Record<string, unknown> = {};
      for (const k of Object.keys(o)) out[k] = walk(o[k]);
      return out;
    }
    return v;
  };
  return walk(value);
}

const BLOCKED_IMG = /onthebeach\.co\.uk/;
/* Hotel photos: every hotel must show a real photo (2 Nov 2026).
 * hotel-photos.json: hotels = extra verified photos per Booking hotel ("cc/slug" -> "id:k id:k https://..."),
 * resolved on booking.com / LiteAPI / official sites; gyms = photos for gym picks without a Booking page;
 * dead = gallery images that return 404 (skipped). On a runtime error an <img> swaps to the next stored photo. */
const T3PH = HOTEL_PHOTOS as { hotels: Record<string, string>; gyms: Record<string, [string, string][]>; dead: string[] };
const DEAD_IMG = new Set(T3PH.dead);
const phx = (s: string) => (/^\d+:[0-9a-f]+$/.test(s) ? `https://cf.bstatic.com/xdata/images/hotel/max1024x768/${s.split(":")[0]}.jpg?k=${s.split(":")[1]}&o=` : s);
export const imgKey = (u?: string | null) => {
  const m = String(u ?? "").match(/bstatic\.com\/xdata\/images\/hotel\/[^/]+\/(\d+)\./);
  return m ? "b:" + m[1] : String(u ?? "");
};
export const isDeadImg = (u?: string | null) => !u || DEAD_IMG.has(imgKey(u));
export const bkPath = (u?: string | null) => (String(u ?? "").match(/\/hotel\/([a-z]{2}\/[^.?#/]+)/) || [])[1] ?? "";
export const gymPhotos = (k: string) => (T3PH.gyms[k] ?? []).filter(([u]) => u && !isDeadImg(u));
export function hotelPhotos(bookingUrl?: string | null, have: (string | null | undefined)[] = []) {
  const out: string[] = [];
  const extra = (T3PH.hotels[bkPath(bookingUrl)] ?? "").split(" ").filter(Boolean).map(phx);
  for (const u of [...have, ...extra]) if (u && !isDeadImg(u) && !out.some((x) => imgKey(x) === imgKey(u))) out.push(u);
  return out;
}
const FB_ON = "var f=(this.dataset.fb||'').split('|').filter(Boolean);this.removeAttribute('srcset');if(f.length){this.dataset.fb=f.slice(1).join('|');this.src=f[0]}else{this.onerror=null}";
/* Responsive Booking.com photos: bstatic serves the same signed photo at max500/max750/max1024x768. */
export const bsSet = (u?: string | null, sizes = "(max-width: 700px) 92vw, 400px") =>
  /^https:\/\/cf\.bstatic\.com\/xdata\/images\/hotel\/max1024x768\//.test(String(u ?? ""))
    ? ` srcset="${esc(String(u).replace("/max1024x768/", "/max500/"))} 500w, ${esc(String(u).replace("/max1024x768/", "/max750/"))} 750w, ${esc(String(u))} 1024w, ${esc(String(u).replace("/max1024x768/", "/max1280x900/"))} 1280w" sizes="${sizes}"`
    : "";

export const fbAttr = (list: (string | null | undefined)[]) => ` data-fb="${esc(list.filter(Boolean).join("|"))}" onerror="${FB_ON}"`;
const hotelKey = (h: Hotel) => {
  try {
    return new URL(h.booking?.url ?? "").pathname;
  } catch {
    return "";
  }
};

/** One destination, unpacked and enriched (used by the pages and by /api/catalogue/<id>). */
export async function cityData(id: string) {
  const { packed, hx, cx, byId } = await data();
  const raw = packed.cities[id];
  if (!raw) return null;
  const city = unpack(packed, raw) as {
    id: string;
    city: string;
    country: string;
    hotels: Hotel[];
    extras?: CityExtra;
    slug?: string;
  };
  const ov = (OVR as Record<string, Record<string, { id: number; name: string; area: string; address: string; lat: number; lng: number; url: string; score: number; count: number; stars: number; total: number; reason: string; checked?: string }>>)[id];
  if (ov)
    city.hotels = city.hotels.map((h) => {
      const o = ov[h.category];
      if (!o) return h;
      return {
        id: o.id, name: o.name, category: h.category, area: o.area, address: o.address, url: null,
        coordinates: { latitude: o.lat, longitude: o.lng }, gallery: [],
        booking: { score: o.score, count: o.count, stars: o.stars, url: o.url, checked: o.checked ?? "14 Oct 2026" },
        offer: { total: o.total, nightly: Math.round((o.total / 2) * 100) / 100, currency: "EUR", checkin: "2026-11-10", checkout: "2026-11-12", adults: 2 },
        reason: o.reason, live: true, attributes: [], candidateCount: h.candidateCount,
        evidence: {
          shortReason: o.reason,
          reasons: [o.reason, `Guest score ${o.score.toFixed(1)}/10 from ${o.count.toLocaleString("en-US")} Booking.com reviews.`],
          highlights: [],
          tradeoffs: ["Rates change by date: confirm the final price for your dates on Booking.com."],
        },
        tag: (h as unknown as { tag?: string }).tag,
      } as unknown as Hotel;
    });
  for (const h of city.hotels ?? []) {
    if (h.gallery) h.gallery = h.gallery.filter((g) => !BLOCKED_IMG.test(g.src ?? ""));
    {
      const have = (h.gallery ?? []).filter((g) => g.src && !isDeadImg(g.src));
      const extra = hotelPhotos(h.booking?.url).filter((u) => !have.some((g) => imgKey(g.src) === imgKey(u)));
      h.gallery = [...have, ...extra.map((src) => ({ src, source: h.booking?.url ?? "", credit: "Booking.com" }) as unknown as (typeof have)[number])];
    }
    const e = hx[hotelKey(h)];
    if (e) h.extras = e;
    const lv = (LIVE as Record<string, { checked: string; hotels: Record<string, { total?: number; score?: number | null; count?: number | null; stars?: number | null }> }>)[id];
    const p = lv?.hotels[hotelKey(h).replace(/\.html$/, "")];
    if (lv && p?.total) {
      h.offer = { ...(h.offer ?? {}), total: p.total, nightly: Math.round((p.total / 2) * 100) / 100, currency: "EUR", checkin: "2026-11-10", checkout: "2026-11-12", adults: 2 };
      h.booking = { ...(h.booking ?? {}), checked: fmtLive(lv.checked) };
      h.live = true;
      if (p.score) h.booking.score = p.score;
      if (p.count) h.booking.count = p.count;
      if (p.stars) h.booking.stars = p.stars;
    }
    tidyReasons(h);
  }
  for (const h of city.hotels ?? []) if (typeof h.name === "string") h.name = h.name.replace(/\s+FREE PARKING[\s\S]*$/i, "").trim();
  for (const h of city.hotels ?? []) {
    // a few snapshot rows came back without a name or address; fill them from the property's own listing
    const fix = NAME_FIX[(h.gallery?.[0]?.source ?? "").replace(/^https?:\/\/[^/]+/, "")];
    if (fix && !h.name) Object.assign(h, { name: fix.name, address: h.address || fix.address, area: h.area || fix.area });
    // T31.2: "The Top-rated Area in X" is a Booking.com label, not a neighbourhood: drop it so no page (in any language) prints it as a place
    if (h.area && GENERIC_AREA31.test(h.area)) h.area = undefined as unknown as string;
  }
  const extra = cx[id];
  city.extras = extra ?? {};
  city.slug = byId.get(id)?.slug ?? id;
  return city;
}

const NAME_FIX: Record<string, { name: string; address: string; area: string }> = {
  // Cape Coral luxury pick: the Booking.com snapshot had an empty name and address (checked on marriott.com, 24 Oct 2026)
  "/hotel/us/resort-at-marina-village.html": { name: "The Westin Cape Coral Resort at Marina Village", address: "5951 Silver King Boulevard", area: "Cape Harbour" },
};

/** Reasons were written at the first snapshot; rewrite numbers so they match what the card shows. */
function tidyReasons(h: Hotel) {
  const ev = h.evidence;
  if (!ev?.reasons) return;
  const cnt = h.booking?.count;
  ev.reasons = ev.reasons
    // T1.17: one price per card. The snapshot price and the sample median in these lines go stale, so they are dropped.
    .filter((r) => !/^Price context:/.test(r))
    .map((r) => {
      let x = r;
      if (cnt) x = x.replace(/from [\d,.]+ guest reviews/g, `from ${cnt.toLocaleString("en-US")} guest reviews`);
      // T1.46: same sample size as the card's "Chosen from N hotels"
      const cc = h.candidateCount;
      x = x.replace(/position (\d+) of (\d+) eligible properties in the provider sample/, (_m, a, e) =>
        cc && Number(e) !== cc ? `position ${a} of ${e} eligible hotels (out of ${cc} in the sample)` : `position ${a} of ${e} hotels in the sample`);
      if (/^Budget choice:/.test(x)) x = x.replace(/€[\d,]+(?:\.\d{2})? per night was the lowest/, "it had the lowest");
      x = x.replace(/(\d+)% above the median/g, (_m, p) => {
        const k = 1 + Number(p) / 100;
        return k >= 2 ? `${k.toFixed(1)}× the median` : `${p}% above the median`;
      });
      x = x.replace("Walking times and distances to attractions have not been verified.", "Walking times are estimates from map distance.");
      x = x.replace("Walking times are straight-line estimates.", "Walking times are estimates from map distance.");
      return x;
    });
}
/** Parse "14 Oct 2026" or "2026-10-14" as that calendar day, independent of the server time zone. */
const dayMs = (s?: string) => {
  if (!s) return NaN;
  return Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T12:00:00Z` : `${s} 12:00:00 UTC`);
};
const isoDay = (s?: string) => new Date(Number.isNaN(dayMs(s)) ? dayMs(SNAPSHOT_DATE) : dayMs(s)).toISOString().slice(0, 10);
/** One date for the whole page: the most recent check across the three picks. */
export function cityChecked(hs: Hotel[]) {
  const ts = hs.map((h) => dayMs(h.booking?.checked)).filter((t) => !Number.isNaN(t));
  return ts.length ? new Date(Math.max(...ts)).toISOString().slice(0, 10) : SNAPSHOT_DATE;
}
const fmtLive = (d: string) => {
  const x = new Date(d + "T12:00:00Z");
  return `${x.getUTCDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][x.getUTCMonth()]} ${x.getUTCFullYear()}`;
};
/* T1.39 / T2.4: "price checked" date in the page language (19 sept 2026, 19. Sept. 2026...) */
const LLOC: Record<string, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
const fmtLiveL = (d: string, L: string) => {
  if (L === "en") return fmtLive(d);
  try {
    return new Intl.DateTimeFormat(LLOC[L] ?? "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));
  } catch {
    return fmtLive(d);
  }
};
/** Booking.com links go through our CJ affiliate deep link (Booking.com North America program). */
export const CJ_BOOKING = (u: string, sid = "t3") => {
  try {
    const x = new URL(u);
    x.searchParams.delete("aid");
    x.searchParams.delete("label");
    return `https://www.anrdoezrs.net/click-101900239-17293132?sid=${encodeURIComponent(sid)}&url=${encodeURIComponent(x.toString())}`;
  } catch {
    return u;
  }
};


/* ───────────────────────── map, press, PWA ───────────────────────── */
async function mapJson() {
  const { index } = await data();
  const mp = MINP as unknown as Record<string, [number | null, number | null, number]>;
  const rows = index.map((c) => [c.slug, c.city, c.country, c.lat, c.lng, mp[c.slug]?.[1] ?? null, mp[c.slug]?.[2] ?? 0]);
  return new Response(JSON.stringify(rows), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=86400" } });
}
function mapPage(L: Lang) {
  const m = M[L];
  const body = `<h1>${esc(m.mapTitle)}<em>.</em></h1><p class="lead">${esc(m.mapLead)}</p><div id="wmap" role="region" aria-label="${esc(m.mapTitle)}"></div>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css"><script src="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<script>(function(){var pre=${json(L === "en" ? "" : "/" + L)},FROM=${json(m.from)},OPEN=${json(m.open)};var map=new maplibregl.Map({container:'wmap',style:'https://tiles.openfreemap.org/styles/positron',center:[12,35],zoom:1.6,attributionControl:true});map.addControl(new maplibregl.NavigationControl({showCompass:false}));
fetch('/api/map.json').then(function(r){return r.json()}).then(function(rows){var fc={type:'FeatureCollection',features:rows.map(function(c){return{type:'Feature',geometry:{type:'Point',coordinates:[c[4],c[3]]},properties:{s:c[0],c:c[1],k:c[2],p:c[5]||0,l:c[6]}}})};
window.t3map19={map:map,fc:fc};map.on('load',function(){map.addSource('c',{type:'geojson',data:fc,cluster:true,clusterRadius:38,clusterMaxZoom:6});map.addLayer({id:'k',type:'circle',source:'c',filter:['has','point_count'],paint:{'circle-color':'#10213a','circle-opacity':.85,'circle-radius':['step',['get','point_count'],13,25,17,100,22],'circle-stroke-width':2,'circle-stroke-color':'#fff'}});map.addLayer({id:'kn',type:'symbol',source:'c',filter:['has','point_count'],layout:{'text-field':['get','point_count_abbreviated'],'text-size':12,'text-font':['Noto Sans Bold']},paint:{'text-color':'#fff'}});map.on('click','k',function(e){var f=e.features[0];map.getSource('c').getClusterExpansionZoom(f.properties.cluster_id).then(function(z){map.easeTo({center:f.geometry.coordinates,zoom:z})})});map.on('mouseenter','k',function(){map.getCanvas().style.cursor='pointer'});map.on('mouseleave','k',function(){map.getCanvas().style.cursor=''});map.addLayer({id:'c',type:'circle',source:'c',filter:['!',['has','point_count']],paint:{'circle-radius':['interpolate',['linear'],['zoom'],1,3.5,6,7],'circle-color':['step',['get','p'],'#1f7a5a',90,'#d83b51',180,'#b8860b'],'circle-stroke-width':1,'circle-stroke-color':'#fff'}});
map.on('mouseenter','c',function(){map.getCanvas().style.cursor='pointer'});map.on('mouseleave','c',function(){map.getCanvas().style.cursor=''});
map.on('click','c',function(e){var p=e.features[0].properties,price=p.p?' · '+FROM+' '+new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(p.p):'';var d=document.createElement('div');d.innerHTML='<strong></strong><br><small></small><br><a></a>';d.querySelector('strong').textContent=p.c;d.querySelector('small').textContent=p.k+price;var a=d.querySelector('a');a.href=pre+'/'+p.s;a.textContent=OPEN+' →';new maplibregl.Popup({offset:8}).setLngLat(e.features[0].geometry.coordinates).setDOMContent(d).addTo(map)})})})})();</script>`;
  // interactive map (almost no text): kept for visitors, out of the index and the sitemaps
  return page({ L, title: `${m.mapTitle} | Top3Hotels`, description: m.mapLead, path: "/map", body, langs: true, noindex: true });
}
// T7.26: press page in every language
async function pressPage(L: Lang = "en") {
  const t = INFO[L].press;
  const { index } = await data();
  const nf = (n: number) => n.toLocaleString(L === "en" ? "en-US" : L);
  const eur = (n: number) => (L === "en" ? money(n) : new Intl.NumberFormat(L, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n));
  const cLoc = (c: IndexCity) => { const cc = (c as { cc?: string }).cc; try { return L !== "en" && cc ? new Intl.DisplayNames([L], { type: "region" }).of(cc.toUpperCase()) ?? c.country : c.country; } catch { return c.country; } };
  const mp = MINP as unknown as Record<string, [number | null, number | null, number]>;
  const priced = index.filter((c) => mp[c.slug]?.[0]).map((c) => ({ c, v: mp[c.slug]![0]! }));
  const cheap = [...priced].sort((a, b) => a.v - b.v).slice(0, 10);
  const dear = [...priced].sort((a, b) => b.v - a.v).slice(0, 10);
  const countries = new Set(index.map((c) => c.country)).size;
  const row = (x: { c: IndexCity; v: number }, i: number) => `<tr><td>${i + 1}</td><td><a href="${P(L, "/" + x.c.slug)}">${esc(cityName(x.c, L))}</a></td><td>${esc(cLoc(x.c))}</td><td>${eur(x.v)}</td></tr>`;
  const th = `<thead><tr>${t.th.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`;
  const body = `<h1>${esc(t.h1)}<em>.</em></h1><p class="lead">${esc(t.lead)}</p>
<div class="stats"><div><b>${nf(index.length)}</b>${esc(t.dest)}</div><div><b>${nf(index.length * 3)}</b>${esc(t.picks)}</div><div><b>${countries}</b>${esc(t.countries)}</div><div><b>7</b>${esc(t.langs)}</div></div>
<section><h2>${esc(t.cheapH)}</h2><p class="note">${esc(t.note)}</p><table>${th}<tbody>${cheap.map(row).join("")}</tbody></table></section>
<section><h2>${esc(t.dearH)}</h2><table>${th}<tbody>${dear.map(row).join("")}</tbody></table></section>
<section><h2>${esc(t.kitH)}</h2><p><a class="btn" href="/top3hotels-media-kit.pdf">${esc(t.kit)}</a> <a class="btn ghost" href="mailto:${BRAND.email}?subject=Press%20enquiry">${esc(t.enq)}</a></p><p class="note">${esc(t.method)}: <a href="/how-we-choose">${esc(t.methodL)}</a> · ${esc(t.rel)}: <a href="${P(L, "/affiliate-disclosure")}">${esc(t.relL)}</a>.</p></section>`;
  return page({ L, title: `${t.title} | Top3Hotels`, description: t.desc, path: "/press", body, alts: INFO_LANGS });
}


/* ───────────────────────── guides (long-form) ───────────────────────── */
type Post = { lang?: Lang; alt?: string; slug: string; city: string | null; title: string; description: string; h1: string; dek: string; tags: string[]; body: string; date: string; updated: string; author: string; words: number; mins: number };
// T7.9: guides in every language (de/fr/it/pt/da: faithful translations of the English guides, tools/guides_i18n/build.py)
const ALLPOSTS = [...(BLOG as unknown as Post[]), ...(BLOG_I18N as unknown as Post[])];
const POSTS = ALLPOSTS.filter((p) => (p.lang ?? "en") === "en");
const postsOf = (L: Lang) => ALLPOSTS.filter((p) => (p.lang ?? "en") === L);
const postKey = (p: Post) => ((p.lang ?? "en") === "en" ? p.slug : p.alt ?? p.slug);
export const GUIDE_LANGS: Lang[] = ["en", "es", "de", "fr", "it", "pt", "da"];
const GT: Record<Lang, { h1: string; dek: string; title: string; read: string; by: string; upd: string; more: string; guides: string; aff: string; how: string }> = {
  en: { h1: "Hotel guides", dek: "Where to stay, which area to pick and where luxury is cheap. Built on our own price and review data, checked on the same dates.", title: "Hotel guides: where to stay and how to choose", read: "min read", by: "By", upd: "Updated", more: "More guides", guides: "Guides", aff: "Booking links are affiliate links: if you book, we may earn a commission at no extra cost to you. It never decides which hotels we pick.", how: "How we make money" },
  es: { h1: "Guías de hoteles", dek: "Dónde dormir, qué zona elegir y dónde el lujo sale barato. Hechas con nuestros propios datos de precios y reseñas, comprobados en las mismas fechas.", title: "Guías de hoteles: dónde dormir y cómo elegir", read: "min de lectura", by: "Por", upd: "Actualizado", more: "Más guías", guides: "Guías", aff: "Los enlaces a Booking son de afiliado: si reservas, podemos ganar una comisión sin coste extra para ti. Nunca decide qué hoteles elegimos.", how: "Cómo ganamos dinero" },
  de: { h1: "Hotel-Ratgeber", dek: "Wo übernachten, welches Viertel wählen und wo Luxus günstig ist. Auf Basis unserer eigenen Preis- und Bewertungsdaten, für dieselben Daten geprüft.", title: "Hotel-Ratgeber: wo übernachten und wie wählen", read: "Min. Lesezeit", by: "Von", upd: "Aktualisiert", more: "Weitere Ratgeber", guides: "Ratgeber", aff: "Buchungslinks sind Partnerlinks: Wenn Sie buchen, erhalten wir eventuell eine Provision, ohne Mehrkosten für Sie. Sie entscheidet nie, welche Hotels wir auswählen.", how: "Wie wir Geld verdienen" },
  fr: { h1: "Guides d'hôtels", dek: "Où dormir, quel quartier choisir et où le luxe est bon marché. Construits sur nos propres données de prix et d'avis, vérifiées aux mêmes dates.", title: "Guides d'hôtels : où dormir et comment choisir", read: "min de lecture", by: "Par", upd: "Mis à jour le", more: "Autres guides", guides: "Guides", aff: "Les liens de réservation sont des liens d'affiliation : si vous réservez, nous pouvons toucher une commission sans surcoût pour vous. Elle ne décide jamais des hôtels choisis.", how: "Comment nous gagnons de l'argent" },
  it: { h1: "Guide agli hotel", dek: "Dove dormire, quale zona scegliere e dove il lusso costa poco. Basate sui nostri dati di prezzi e recensioni, verificati sulle stesse date.", title: "Guide agli hotel: dove dormire e come scegliere", read: "min di lettura", by: "Di", upd: "Aggiornato il", more: "Altre guide", guides: "Guide", aff: "I link di prenotazione sono link di affiliazione: se prenoti, potremmo ricevere una commissione senza costi extra per te. Non decide mai quali hotel scegliamo.", how: "Come guadagniamo" },
  pt: { h1: "Guias de hotéis", dek: "Onde ficar, que zona escolher e onde o luxo sai barato. Feitos com os nossos próprios dados de preços e avaliações, verificados nas mesmas datas.", title: "Guias de hotéis: onde ficar e como escolher", read: "min de leitura", by: "Por", upd: "Atualizado a", more: "Mais guias", guides: "Guias", aff: "Os links de reserva são links de afiliado: se reservar, podemos receber uma comissão sem custo extra para si. Nunca decide que hotéis escolhemos.", how: "Como ganhamos dinheiro" },
  da: { h1: "Hotelguider", dek: "Hvor skal man bo, hvilket kvarter skal man vælge, og hvor er luksus billig. Bygget på vores egne pris- og anmeldelsesdata, tjekket på de samme datoer.", title: "Hotelguider: hvor skal man bo, og hvordan vælger man", read: "min. læsning", by: "Af", upd: "Opdateret", more: "Flere guider", guides: "Guider", aff: "Bookinglinks er affiliate-links: Hvis du booker, kan vi få en provision uden ekstra omkostninger for dig. Den afgør aldrig, hvilke hoteller vi vælger.", how: "Sådan tjener vi penge" },
};
export const GSC_TOKEN = "";
const CSS_BLOG = `.post{max-width:760px;margin:0 auto}.post .crumbs{font-size:13px;color:var(--muted);margin:8px 0 18px}.post .crumbs a{color:inherit}
.post h1{font-size:clamp(30px,5vw,46px);line-height:1.08;margin:0 0 12px}.post .dek{font-size:19px;line-height:1.5;opacity:.85;margin:0 0 14px}
.post .by{font-size:14px;color:var(--muted);margin:0 0 26px}.post h2{font-size:26px;margin:38px 0 12px}.post h3{font-size:19px;margin:24px 0 6px}
.post p,.post li{font-size:17px;line-height:1.65}.post ul,.post ol{padding-left:22px}.post li{margin:4px 0}
.post .method{border-left:3px solid #d83b51;background:rgba(216,59,81,.06);padding:12px 16px;border-radius:8px;font-size:15px;line-height:1.55;margin:22px 0}
.pick{border:1px solid rgba(127,127,127,.25);border-radius:14px;padding:18px 20px;margin:18px 0}.pick-h{display:flex;flex-direction:column;gap:6px}
.pick h3{margin:0;font-size:22px}.pick .chip{align-self:flex-start;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:4px 10px;border-radius:99px;background:rgba(127,127,127,.12)}
.pick-budget .chip{color:#15603f}.pick-value .chip{color:#a8213a}.pick-lux .chip{color:#7a5200}
.pick .facts{list-style:none;padding:0;margin:10px 0;display:flex;flex-wrap:wrap;gap:6px 16px}.pick .facts li{font-size:14px;margin:0;opacity:.9}
.pick .catch{font-size:15px;opacity:.9}.pick .ctas{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 0}
.tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch}.post table{width:100%;border-collapse:collapse;font-size:15px}.post th,.post td{text-align:left;padding:8px 10px;border-bottom:1px solid rgba(127,127,127,.2);vertical-align:top}
.post td small{opacity:.65}@media(max-width:560px){.post td:nth-child(4),.post th:nth-child(4){display:none}.post th,.post td{padding:8px 6px}}.post .notes li{margin:8px 0}.post .more{margin:40px 0 0;padding:18px 0 0;border-top:1px solid rgba(127,127,127,.25)}
.glist{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));margin:24px 0}.glist a{display:block;border:1px solid rgba(127,127,127,.25);border-radius:14px;padding:18px;color:inherit;text-decoration:none}
.glist a:hover{border-color:#d83b51}.glist h2{font-size:20px;margin:6px 0 8px;line-height:1.25}.glist p{margin:0;font-size:15px;color:var(--muted);line-height:1.5}.glist small{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}`;
const fmtPostDate = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const postBody = (b: string) => b.replace(/\{\{bk:([^}]+)\}\}/g, (_m, u: string) => esc(CJ_BOOKING(u, "t3guide"))).replace(/rel="sponsored nofollow" target="_blank"/g, 'rel="sponsored nofollow noopener" target="_blank"');
export const guideFor = (slug: string, L: Lang = "en") => postsOf(L).find((p) => p.city === slug);
// T8.9/T8.13/T8.18/T8.30/T8.43/T8.44: extra labels for the guide pages
const GX: Record<Lang, { cityLink: string; toc: string; copy: string; copied: string; more: (c: string) => string; city: (c: string) => string; country: (c: string) => string; near: string; general: string }> = {
  en: { cityLink: "areas, tips and our three picks", toc: "On this page", copy: "Copy link to this section", copied: "Link copied", more: (c) => `More on ${c}`, city: (c) => `The three hotels in ${c}`, country: (c) => `All our cities in ${c}`, near: "Hotels near", general: "General guides" },
  es: { cityLink: "zonas, consejos y nuestros tres hoteles", toc: "En esta página", copy: "Copiar enlace a esta sección", copied: "Enlace copiado", more: (c) => `Más sobre ${c}`, city: (c) => `Los tres hoteles de ${c}`, country: (c) => `Todas nuestras ciudades en ${c}`, near: "Hoteles cerca de", general: "Guías generales" },
  de: { cityLink: "Viertel, Tipps und unsere drei Empfehlungen", toc: "Auf dieser Seite", copy: "Link zu diesem Abschnitt kopieren", copied: "Link kopiert", more: (c) => `Mehr zu ${c}`, city: (c) => `Die drei Hotels in ${c}`, country: (c) => `Alle unsere Städte in ${c}`, near: "Hotels in der Nähe von", general: "Allgemeine Ratgeber" },
  fr: { cityLink: "quartiers, conseils et nos trois choix", toc: "Sur cette page", copy: "Copier le lien vers cette section", copied: "Lien copié", more: (c) => `En savoir plus sur ${c}`, city: (c) => `Les trois hôtels à ${c}`, country: (c) => `Toutes nos villes : ${c}`, near: "Hôtels près de", general: "Guides généraux" },
  it: { cityLink: "zone, consigli e le nostre tre scelte", toc: "In questa pagina", copy: "Copia il link a questa sezione", copied: "Link copiato", more: (c) => `Altro su ${c}`, city: (c) => `I tre hotel di ${c}`, country: (c) => `Tutte le nostre città: ${c}`, near: "Hotel vicino a", general: "Guide generali" },
  pt: { cityLink: "zonas, dicas e as nossas três escolhas", toc: "Nesta página", copy: "Copiar link para esta secção", copied: "Link copiado", more: (c) => `Mais sobre ${c}`, city: (c) => `Os três hotéis em ${c}`, country: (c) => `Todas as nossas cidades: ${c}`, near: "Hotéis perto de", general: "Guias gerais" },
  da: { cityLink: "kvarterer, tips og vores tre valg", toc: "På denne side", copy: "Kopiér link til dette afsnit", copied: "Link kopieret", more: (c) => `Mere om ${c}`, city: (c) => `De tre hoteller i ${c}`, country: (c) => `Alle vores byer i ${c}`, near: "Hoteller nær", general: "Generelle guider" },
};
const gSlug = (s: string) => s.replace(/<[^>]+>/g, "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "s";
const regionName = (cc: string | undefined, L: Lang, fb: string) => { try { return cc && L !== "en" ? new Intl.DisplayNames([L], { type: "region" }).of(cc.toUpperCase()) ?? fb : fb; } catch { return fb; } };
async function guidesIndex(L: Lang = "en") {
  const g = GT[L] ?? GT.en, list = postsOf(L), gx = GX[L];
  const { bySlug } = await data();
  // T8.13: city guides grouped by country, then the general guides
  const card = (p: Post) => `<a href="${P(L, `/guides/${p.slug}`)}"><small>${esc(p.tags.join(" · "))} · ${p.mins} ${esc(g.read)}</small><h2>${esc(p.h1)}</h2><p>${esc(p.dek)}</p></a>`;
  const groups = new Map<string, Post[]>();
  for (const p of list) { const c = p.city ? bySlug.get(p.city) : undefined; const k = c ? regionName(c.cc, L, c.country) : ""; if (!groups.has(k)) groups.set(k, []); groups.get(k)!.push(p); }
  const keys = [...groups.keys()].filter((k) => k).sort((a, b) => a.localeCompare(b, L));
  const body = `<style>${CSS_BLOG}</style><div class="post" style="max-width:1000px"><h1>${esc(g.h1)}<em>.</em></h1><p class="dek">${esc(g.dek)}</p>${L === "en" ? `<p class="note">Lists built only from our data (cheapest cities, best-rated cities, affordable five-star hotels): <a href="/data-guides">Data guides</a>.</p>` : ""}
${keys.map((k) => `<h2 style="margin-bottom:0">${esc(k)}</h2><div class="glist">${groups.get(k)!.map(card).join("")}</div>`).join("")}${groups.get("")?.length ? `<h2 style="margin-bottom:0">${esc(gx.general)}</h2><div class="glist">${groups.get("")!.map(card).join("")}</div>` : ""}</div>`;
  return page({ L, title: `${g.title} | Top3Hotels`, description: g.dek, path: "/guides", body, alts: GUIDE_LANGS,
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: g.h1, url: `${SITE}${P(L, "/guides")}`, hasPart: list.map((p) => ({ "@type": "Article", headline: p.title, url: `${SITE}${P(L, `/guides/${p.slug}`)}` })) }] });
}
async function guidePage(slug: string, L: Lang = "en") {
  const g = GT[L] ?? GT.en, list = postsOf(L), gx = GX[L];
  const p = list.find((x) => x.slug === slug);
  if (!p) return null;
  // T8.43/T8.44: section ids, table of contents (more than 4 sections) and a copy-link button per section
  const used = new Set<string>();
  const toc: [string, string][] = [];
  const bodyHtml = postBody(p.body).replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
    let id = gSlug(inner); while (used.has(id)) id += "-2"; used.add(id);
    toc.push([id, inner.replace(/<[^>]+>/g, "")]);
    return `<h2 id="${id}">${inner} <button type="button" class="gcopy" data-h="${id}" aria-label="${esc(gx.copy)}" title="${esc(gx.copy)}">#</button></h2>`;
  });
  const tocHtml = toc.length > 4 ? `<nav class="gtoc" aria-label="${esc(gx.toc)}"><b>${esc(gx.toc)}</b><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join("")}</ol></nav>` : "";
  // T8.9/T8.18/T8.30: city guides link to the city page, its country page and the indexable /near/* pages
  const city = p.city ? (await data()).bySlug.get(p.city) : undefined;
  const cName = city ? cityName(city, L) : "";
  const nl = city ? (await nearLinks(city.slug, L)).slice(0, 8) : [];
  // T32.13: city guides also link the hotel pages of the city's three current picks (when the page exists)
  const gcd = city ? await cityData(city.id).catch(() => null) : null;
  const gHp = gcd?.hotels?.length === 3 ? (await Promise.all((gcd.hotels as Hotel[]).map(async (h) => [h.name, await hotelHref(h.name, city!.slug, L)] as const))).filter((x): x is readonly [string, string] => !!x[1]) : [];
  const moreCity = city ? `<section class="gmore"><h2 style="margin-top:0">${esc(gx.more(cName))}</h2><ul><li><a href="${P(L, "/" + city.slug)}">${esc(gx.city(cName))}</a></li>${gHp.map(([n, h]) => `<li><a href="${h}">${esc(n)}</a></li>`).join("")}<li><a href="${P(L, "/country/" + city.cslug)}">${esc(gx.country(regionName(city.cc, L, city.country)))}</a></li>${nl.map((n) => `<li><a href="${P(L, `/near/${city.slug}/${n.slug}`)}">${esc(gx.near)} ${esc(n.name)}</a></li>`).join("")}</ul></section>` : "";
  const gjs = `<script>document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gcopy');if(!b)return;var u=location.href.split('#')[0]+'#'+b.dataset.h;try{navigator.clipboard.writeText(u);b.textContent='✓';b.setAttribute('aria-label',${json(gx.copied)});setTimeout(function(){b.textContent='#'},1500)}catch(_){location.hash=b.dataset.h}})</script>`;
  const others = list.filter((x) => x.slug !== slug).slice(0, 4);
  const path = `/guides/${p.slug}`;
  // T7.9: hreflang to every language version of the same guide (grouped by the English slug)
  const key = postKey(p);
  const altLinks: [Lang, string][] = GUIDE_LANGS.map((l) => [l, ALLPOSTS.find((x) => (x.lang ?? "en") === l && postKey(x) === key)] as const).filter((x): x is readonly [Lang, Post] => !!x[1]).map(([l, x]) => [l, P(l, `/guides/${x.slug}`)] as [Lang, string]);
  // T8.40: breadcrumb Home › Guides › City (city guides) › guide
  const crumbsLd = [{ name: "Top3Hotels", item: `${SITE}${P(L, "/")}` }, { name: g.guides, item: `${SITE}${P(L, "/guides")}` }, ...(city ? [{ name: cName, item: `${SITE}${P(L, "/" + city.slug)}` }] : []), { name: p.h1, item: `${SITE}${P(L, path)}` }];
  const body = `<style>${CSS_BLOG}.gtoc{border:1px solid rgba(127,127,127,.25);border-radius:12px;padding:12px 16px;margin:0 0 24px;font-size:15px}.gtoc ol{margin:6px 0 0;padding-left:20px}.gtoc li{margin:2px 0;font-size:15px}.gcopy{font:inherit;font-size:15px;border:0;background:none;color:var(--muted);cursor:pointer;opacity:.5;padding:0 4px}.gcopy:hover,.gcopy:focus{opacity:1}.gmore{margin:32px 0 0}.gmore li{font-size:16px}@media print{header.top,footer,.gcopy,.gtoc,.more,.ctas,.gmore,.skip,.lang{display:none!important}.post{max-width:none}.post a{color:inherit;text-decoration:none}.pick{break-inside:avoid}}</style><article class="post"><nav class="crumbs"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, "/guides")}">${esc(g.guides)}</a>${city ? ` › <a href="${P(L, "/" + city.slug)}">${esc(cName)}</a>` : ""}</nav>
<h1>${esc(p.h1)}</h1><p class="dek">${esc(p.dek)}</p><p class="by">${esc(g.by)} ${esc(p.author)} · ${esc(g.upd)} ${fmtDate(p.updated, L)} · ${p.mins} ${esc(g.read)}</p>
${tocHtml}${bodyHtml}
${moreCity}
<p class="note" style="font-size:13px;color:var(--ink);margin-top:28px">${esc(g.aff)} <a href="${P(L, "/affiliate-disclosure")}">${esc(g.how)}</a>.</p>
<div class="more"><h2 style="margin-top:0">${esc(g.more)}</h2><ul>${others.map((o) => `<li><a href="${P(L, `/guides/${o.slug}`)}">${esc(o.h1)}</a></li>`).join("")}</ul></div></article>${gjs}`;
  return page({ L, title: `${p.title} | Top3Hotels`, description: p.description, path, body, altLinks,
    ld: [
      { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.description, inLanguage: L, datePublished: p.date, dateModified: p.updated, author: { "@type": "Person", name: p.author, url: `${SITE}/about` }, publisher: { "@type": "Organization", name: "Top3Hotels", url: SITE, logo: { "@type": "ImageObject", url: `${SITE}/icon-512.png` } }, mainEntityOfPage: `${SITE}${P(L, path)}`, ...(city ? { about: { "@type": "City", name: cName, geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lng } } } : {}) },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbsLd.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: x.item })) },
    ] });
}


/* ───────────────────────── social proof (Happy Low Cost) ───────────────────────── */
const SOCIAL_TXT: Record<string, [string, string]> = {
  en: ["From the team behind", "followers on"], es: ["Del equipo de", "seguidores en"], de: ["Vom Team hinter", "Follower auf"],
  fr: ["Par l'équipe de", "abonnés sur"], it: ["Dal team di", "follower su"], pt: ["Da equipa do", "seguidores no"], da: ["Fra holdet bag", "følgere på"],
};
const CSS_SOCIAL = `.t3-sp{display:flex;justify-content:center;margin:10px 0 0}.t3-social{display:inline-flex;align-items:center;gap:10px;padding:4px 14px 4px 5px;border-radius:999px;border:1px solid rgba(127,127,127,.22);background:rgba(127,127,127,.06);color:inherit!important;font-size:13px;line-height:1.25;text-decoration:none!important;max-width:100%}
.t3-social:hover{border-color:#1877f2}.t3-social .av{display:inline-flex;flex:none}.t3-social .av img{width:24px;height:24px;border-radius:50%;border:2px solid var(--bg,#fff);object-fit:cover;margin-left:-8px;background:#ddd}.t3-social .av img:first-child{margin-left:0}
.t3-social b{font-weight:700}.t3-social .fb{color:#1259c3;font-weight:600}@media(max-width:520px){.t3-social{font-size:12px;white-space:nowrap}.t3-social .pre,.t3-social .av img:nth-child(4){display:none}}header.top nav a{white-space:nowrap}@media(max-width:1380px){.hide-md{display:none!important}}`;
const socialPill = (L: Lang) => {
  if (L !== "es") return "";
  const [a, b] = SOCIAL_TXT[L] ?? SOCIAL_TXT["en"]!;
  return `<aside class="t3-sp" aria-label="Facebook"><a class="t3-social" href="https://www.facebook.com/happylowcostofficialpage" target="_blank" rel="noopener" data-t="social_fb"><span class="av" aria-hidden="true"><img src="/social/hlc-logo.webp" alt="" width="24" height="24"><img src="/social/hlc-1.webp" alt="" width="24" height="24" loading="lazy"><img src="/social/hlc-2.webp" alt="" width="24" height="24" loading="lazy"><img src="/social/hlc-3.webp" alt="" width="24" height="24" loading="lazy"></span><span><span class="pre">${esc(a)} </span><b>Happy Low Cost</b> · <b>420K+</b> ${esc(b)} <span class="fb">Facebook</span></span></a></aside>`;
};

/* ───────────────────────── helpers ───────────────────────── */

export const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
export const money = (n?: number) =>
  n == null
    ? ""
    : new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }).format(n);
const fmtInt = (n?: number) => (n == null ? "" : n.toLocaleString("en-US"));
const NLOC: Record<string, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
export const moneyL = (n: number | undefined, L: string) =>
  n == null ? "" : L === "en" ? money(n) : new Intl.NumberFormat(NLOC[L] ?? "en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
const intL = (n: number | undefined, L: string) => (n == null ? "" : n.toLocaleString(L === "en" ? "en-US" : NLOC[L] ?? "en-US"));
export const scoreL = (n: number | undefined, L: string) => (n == null ? "–" : n.toLocaleString(NLOC[L] ?? "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
const range = (a?: string, b?: string, L = "en") => {
  if (!a || !b) return "";
  const da = new Date(a + "T12:00:00Z"),
    db = new Date(b + "T12:00:00Z");
  // T1.39: local month names and order in every language ("10.–12. Nov. 2026", "10-12 nov 2026")
  if (L !== "en") {
    try {
      return new Intl.DateTimeFormat(NLOC[L] ?? "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).formatRange(da, db);
    } catch {
      /* fall back to the English form below */
    }
  }
  const m = db.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
  return `${da.getUTCDate()}–${db.getUTCDate()} ${m}`;
};
const json = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");
const catKey = (h: Hotel) =>
  h.category === "Budget" ? "budget" : h.category === "Best Value" ? "value" : "lux";
const label = (h: Hotel, L: Lang) =>
  h.category === "Luxury" && (h.booking?.stars ?? 5) < 5 ? T[L].cat.Upscale : T[L].cat[h.category];
const daysSince = (s?: string) => {
  const t = Date.parse(s ?? "");
  return Number.isFinite(t) ? Math.max(0, Math.floor((Date.now() - t) / 86400000)) : 0;
};
const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = (x: number) => (x * Math.PI) / 180;
  const x =
    Math.sin(r(b.lat - a.lat) / 2) ** 2 +
    Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(x));
};
function walkText(h: Hotel, sights: Sight[] | undefined, L: Lang) {
  if (!h.coordinates || !sights?.length) return "";
  const pos = { lat: h.coordinates.latitude, lng: h.coordinates.longitude };
  const best = sights.map((s) => ({ s, d: km(pos, s) })).sort((a, b) => a.d - b.d)[0]!;
  const walkKm = best.d * 1.25; // straight line → typical walking route
  if (walkKm <= 3) return T[L].walk(Math.max(1, Math.round((walkKm / 4.8) * 60)), best.s.name);
  return T[L].km(best.d.toFixed(1), best.s.name);
}
function walkMinutes(h: Hotel, sights: Sight[] | undefined) {
  if (!h.coordinates || !sights?.length) return null;
  const pos = { lat: h.coordinates.latitude, lng: h.coordinates.longitude };
  const best = sights.map((s) => ({ s, d: km(pos, s) })).sort((a, b) => a.d - b.d)[0]!;
  return { name: best.s.name, min: Math.max(1, Math.round(((best.d * 1.25) / 4.8) * 60)) };
}
function bestFor(h: Hotel, i: number, L: Lang, sights: Sight[] | undefined) {
  const f = X[L].forTypes;
  const tags = h.extras?.tags ?? [];
  const out = [f[["budget", "value", "lux"][i]!]!];
  // "Family rooms" is listed by most properties; only call it family-friendly when guests say so.
  const guestText = [...(h.extras?.pros ?? []), ...(h.extras?.cons ?? [])].join(" ");
  const famOk = /famil|kid|child|niñ|enfant|kinder|bambin|crian|børn/i.test(guestText);
  for (const k of ["family", "spa", "beach", "pool"]) if (tags.includes(k) && (k !== "family" || famOk)) out.push(f[k]!);
  const w = walkMinutes(h, sights);
  if (w && w.min <= 15) out.push(f["central"]!);
  return [...new Set(out)].slice(0, 3);
}
const countryName = (c: IndexCity, L: Lang) => {
  if (L === "en" || !c.cc) return c.country;
  try {
    return new Intl.DisplayNames([L], { type: "region" }).of(c.cc) ?? c.country;
  } catch {
    return c.country;
  }
};
export const P = (L: Lang, path: string) => (L === "en" ? path : `/${L}${path === "/" ? "" : path}`);

function withDates(u: URL, ci?: string, co?: string) {
  if (ci && co) {
    u.searchParams.set("checkin", ci);
    u.searchParams.set("checkout", co);
  }
  return u;
}
/* T2.2: sid per template and position (t3city-b/v/l, t3city-t, t3city-q...); T2.14: Booking opens in the page language */
function bookingLink(h: Hotel, ci?: string, co?: string, sid = "t3seo", L?: string) {
  if (!h.booking?.url) return null;
  try {
    const u = new URL(h.booking.url);
    u.searchParams.delete("checkin");
    u.searchParams.delete("checkout");
    u.searchParams.set("group_adults", "2");
    u.searchParams.set("no_rooms", "1");
    if (L) u.searchParams.set("lang", BK_LANG[L] ?? "en-gb");
    return CJ_BOOKING(withDates(u, ci, co).toString(), sid);
  } catch {
    return null;
  }
}
function compareLinks(h: Hotel, city: IndexCity, ci?: string, co?: string) {
  const q = `${h.name}, ${city.city}`;
  const links: [string, string][] = [];
  const b = bookingLink(h, ci, co);
  if (b) links.push(["Booking.com", b]);
  const ex = new URL("https://www.expedia.com/Hotel-Search");
  ex.searchParams.set("destination", q);
  ex.searchParams.set("adults", "2");
  if (ci && co) {
    ex.searchParams.set("startDate", ci);
    ex.searchParams.set("endDate", co);
  }
  links.push(["Expedia", ex.toString()]);
  const ag = new URL("https://www.agoda.com/search");
  ag.searchParams.set("textToSearch", q);
  ag.searchParams.set("adults", "2");
  ag.searchParams.set("rooms", "1");
  if (ci && co) {
    ag.searchParams.set("checkIn", ci);
    ag.searchParams.set(
      "los",
      String(Math.max(1, Math.round((Date.parse(co) - Date.parse(ci)) / 86400000))),
    );
  }
  links.push(["Agoda", ag.toString()]);
  links.push(["Google Hotels", `https://www.google.com/travel/search?q=${encodeURIComponent(q)}`]);
  if (h.url && /^https?:\/\//.test(h.url)) links.push(["Hotel website", h.url]);
  return links;
}
const mapLink = (h: Hotel, city: IndexCity) =>
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(`${h.name}, ${h.address ?? ""}, ${city.city}, ${city.country}`);

/* ───────────────────────── layout ───────────────────────── */


const CSS = `@font-face{font-family:Fraunces;font-style:normal;font-weight:300 700;font-display:optional;src:url(/fonts/fraunces-latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:Fraunces;font-style:normal;font-weight:300 700;font-display:optional;src:url(/fonts/fraunces-latin-ext.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:Inter;font-style:normal;font-weight:400 700;font-display:swap;src:url(/fonts/inter-latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:Inter;font-style:normal;font-weight:400 700;font-display:swap;src:url(/fonts/inter-latin-ext.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:"Inter Fallback";src:local("Arial"),local("Liberation Sans"),local("Arimo"),local("Helvetica");ascent-override:90.8%;descent-override:22.61%;line-gap-override:0%;size-adjust:106.69%}@font-face{font-family:"Fraunces Fallback";src:local("Times New Roman"),local("Liberation Serif"),local("Tinos"),local("Times");ascent-override:83.81%;descent-override:21.85%;line-gap-override:0%;size-adjust:116.69%}
:root{--paper:#faf8f4;--ink:#10213a;--muted:#525d6b;--blue:#13417a;--coral:#d83b51;--line:#e6e1d8;--card:#fff;--soft:#f2eee7;--budget:#1f7a5a;--value:#d83b51;--lux:#9a6b00;--shadow:0 1px 2px #10213a0d,0 14px 40px #10213a12;--serif:Fraunces,"Fraunces Fallback",Georgia,serif;--sans:Inter,"Inter Fallback",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
@media (prefers-color-scheme:dark){.card.lux .btn,.card.lux .badge span:first-child,.tile.lux:before{color:#10213a}}
@media (prefers-color-scheme:dark){:root{--paper:#0c121b;--ink:#ecf1f7;--muted:#a8b3c1;--blue:#8db8ff;--line:#233041;--card:#131b27;--soft:#1a2432;--shadow:0 14px 40px #0008;--lux:#e0b441}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--paper);color:var(--ink);font:15.5px/1.62 var(--sans);-webkit-font-smoothing:antialiased}
a{color:var(--blue)}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid var(--coral);outline-offset:3px}
.wrap{width:min(1180px,calc(100% - 32px));margin:0 auto}
.top{position:sticky;top:0;z-index:40;display:flex;align-items:center;justify-content:space-between;gap:12px;height:66px;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--paper) 88%,transparent);backdrop-filter:saturate(1.4) blur(12px);-webkit-backdrop-filter:saturate(1.4) blur(12px);margin:0 -16px;padding:0 16px}
.logo{display:inline-flex;align-items:center;gap:9px;font:600 23px/1 var(--serif);letter-spacing:-.6px;color:var(--ink);text-decoration:none}.logo em{color:var(--coral);font-style:normal}
.top nav{display:flex;gap:18px;font-size:13.5px;align-items:center;min-width:0}
.top nav a{color:var(--ink);text-decoration:none;min-height:44px;display:inline-flex;align-items:center}.top nav a:hover{color:var(--coral)}
.top nav a.cta{border:1px solid var(--line);border-radius:999px;padding:0 14px;min-height:38px;background:var(--card);font-weight:600}
.lang select{font:inherit;font-size:13px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:6px 10px;min-height:38px}
@media (max-width:480px){.top{gap:8px}.top .logo{font-size:20px}.top nav{gap:10px}.top nav>a:first-child{max-width:96px;line-height:1.15}.lang select{max-width:92px;padding:6px 4px}.top nav a.cta{display:none}}
.find{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin:18px 0 8px;box-shadow:var(--shadow)}.find label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600;color:var(--muted);flex:1 1 260px}.find input{font:inherit;font-size:16px;min-height:50px;border:1px solid var(--line);border-radius:12px;padding:0 14px;background:var(--paper);color:var(--ink)}.find .btn{min-height:50px}
.crumbs{font-size:12px;color:var(--muted);margin:18px 0 0}.crumbs a{color:var(--muted)}
h1,h2,h3.serif{font-family:var(--serif);font-weight:500;letter-spacing:-.025em;line-height:1.06;font-optical-sizing:auto}
h1{font-size:clamp(36px,5.4vw,62px);margin:8px 0 12px}h1 em{color:var(--coral);font-style:normal}
h2{font-size:clamp(26px,3.2vw,38px);margin:0 0 14px}
.lead{max-width:720px;color:var(--muted);font-size:17px;margin:0}
.eyebrow{font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:var(--muted);display:flex;align-items:center;gap:8px;margin:0}.eyebrow:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--coral)}
.hero{position:relative;margin:16px 0 0;border-radius:26px;overflow:hidden;min-height:clamp(300px,42vw,440px);display:flex;align-items:flex-end;background:#10213a;box-shadow:var(--shadow)}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:kb 18s ease-out both}
@keyframes kb{from{transform:scale(1.06)}to{transform:scale(1)}}
.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#08111e99 0%,#08111ea6 45%,#08111ee0 100%)}
.hero .in{position:relative;z-index:1;padding:30px 32px;color:#fff;width:100%}.hero .in .eyebrow{color:#e8eef6}.hero .in .lead{color:#e8eef6}
.hero h1{color:#fff;text-shadow:0 2px 24px #0006}.hero small{position:absolute;right:14px;bottom:10px;z-index:1;font-size:10px;color:#dfe7f1}.hero small a{color:#dfe7f1}
.noimg{background:linear-gradient(120deg,#13417a,#10213a)}
.byline{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:14px 2px 0;font-size:12.5px;color:var(--muted)}
.byline .ok{display:inline-flex;align-items:center;gap:6px}.byline .ok:before{content:"✓";display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;background:#1f7a5a;color:#fff;font-size:10px;font-weight:700}
.plan{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:18px 0 0;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px;box-shadow:var(--shadow)}
.plan label{display:flex;flex-direction:column;font-size:11px;font-weight:600;color:var(--muted);gap:4px}
.plan input{font:inherit;border:1px solid var(--line);border-radius:12px;padding:9px 10px;min-height:46px;color:var(--ink);background:var(--paper)}
.quick{display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%;font-size:12px;color:var(--muted)}
.quick button{font:inherit;font-size:12.5px;border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:999px;padding:6px 12px;min-height:34px;cursor:pointer}.quick button:hover{border-color:var(--ink)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 20px;border-radius:12px;background:var(--ink);color:var(--paper);text-decoration:none;border:0;font:inherit;font-weight:600;cursor:pointer;transition:transform .15s ease,filter .15s ease}.btn:hover{filter:brightness(1.12);transform:translateY(-1px)}
.btn.coral{background:var(--coral);color:#fff}.btn.ghost{background:var(--card);color:var(--ink);border:1px solid var(--line)}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin:26px 0 8px}
.card{background:var(--card);border:1px solid var(--line);border-radius:22px;overflow:hidden;display:flex;flex-direction:column;box-shadow:var(--shadow);transition:transform .25s ease,box-shadow .25s ease;position:relative}
.card:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--c);z-index:2}
.card:hover{transform:translateY(-3px);box-shadow:0 2px 4px #10213a12,0 24px 50px #10213a1f}
.card.budget{--c:var(--budget)}.card.value{--c:var(--value)}.card.lux{--c:var(--lux)}
.media{position:relative;aspect-ratio:3/2;background:var(--soft);cursor:zoom-in;overflow:hidden}
.media img{width:100%;height:100%;object-fit:cover;display:block;animation:fade .6s ease both;transition:transform .6s ease}.card:hover .media img{transform:scale(1.03)}
@keyframes fade{from{opacity:0}to{opacity:1}}
.badge{position:absolute;left:12px;top:14px;display:flex;gap:6px;flex-wrap:wrap;z-index:2}
.badge span{font-size:10.5px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;padding:6px 10px;border-radius:999px;background:var(--c);color:#fff;box-shadow:0 2px 10px #0003}
.badge .pick{background:#fff;color:var(--value)}
.over{position:absolute;left:12px;right:12px;bottom:12px;display:flex;justify-content:space-between;align-items:flex-end;z-index:2;pointer-events:none}
.score{background:#13417a;color:#fff;font-weight:700;font-size:16px;border-radius:10px 10px 10px 3px;padding:7px 10px;box-shadow:0 4px 14px #0004}
.pricetag{background:#fffffff2;color:#10213a;border-radius:12px;padding:7px 12px;font:600 22px/1 var(--serif);letter-spacing:-.3px;box-shadow:0 4px 14px #0003}.pricetag small{font:500 12px var(--sans);color:#525d6b}
.cityphoto{position:absolute;right:10px;top:14px;z-index:2;font-size:10px;background:#000a;color:#fff;border-radius:6px;padding:3px 6px}
.nophoto{display:flex;align-items:center;justify-content:center;height:100%;font:400 34px var(--serif);color:var(--muted)}
.body{padding:18px 20px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
.hname{font:600 21px/1.2 var(--serif);letter-spacing:-.3px;margin:0}
.meta{font-size:13px;color:var(--muted);display:flex;flex-wrap:wrap;gap:4px 10px}.stars{color:#b87737;letter-spacing:1px}
.trust{font-size:12px;color:var(--muted);display:flex;flex-wrap:wrap;gap:4px 12px}.trust b{color:var(--ink)}
.bestfor{font-size:13px;margin:0;color:var(--ink)}.bestfor b{font-size:10.5px;letter-spacing:.8px;text-transform:uppercase;color:var(--muted);margin-right:6px}
.pc{list-style:none;padding:0;margin:0;display:grid;gap:6px;font-size:13.5px}
.pc li{padding-left:22px;position:relative}.pc li:before{position:absolute;left:0;top:0;font-weight:800}
.pc .pro:before{content:"+";color:var(--budget)}.pc .con:before{content:"–";color:var(--coral)}
.pc small{display:block;color:var(--muted);font-size:10.5px;letter-spacing:.8px;text-transform:uppercase;margin-bottom:2px}
.chips{display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0;list-style:none}.chips li{font-size:12px;background:var(--soft);border-radius:999px;padding:4px 10px;color:var(--ink)}
.price{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:12px;margin-top:auto;font-size:12px;color:var(--muted)}
.card .btn{width:100%;background:var(--c);color:#fff}
.cmp{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:12.5px}.cmp span{color:var(--muted)}
details{border-top:1px solid var(--line);padding-top:8px;font-size:13px}summary{cursor:pointer;font-weight:600;min-height:32px}
details ul{padding-left:18px;color:var(--muted);margin:6px 0 0}
.note{font-size:12px;color:var(--muted);margin:6px 0 0}
section{margin:52px 0}
.sharebar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:18px 0 0;font-size:13px;color:var(--muted)}
.sharebar a,.sharebar button{font:inherit;font-size:13px;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 14px;min-height:38px;text-decoration:none;cursor:pointer}
.areas{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.area{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;border-left:4px solid var(--c)}.area h3{font:600 19px/1.2 var(--serif);margin:4px 0 6px}.area p{margin:0;font-size:13.5px;color:var(--muted)}
.area.budget{--c:var(--budget)}.area.value{--c:var(--value)}.area.lux{--c:var(--lux)}
.sources{font-size:12.5px;color:var(--muted);border:1px dashed var(--line);border-radius:14px;padding:14px 16px}
.forhotels{background:var(--soft);border-radius:18px;padding:18px 20px}.forhotels code{display:block;white-space:pre-wrap;word-break:break-all;font-size:11.5px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;margin:8px 0 14px;color:var(--ink)}
#map{height:400px;border-radius:20px;border:1px solid var(--line);background:var(--soft)}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:8px}.legend i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;font-size:14px}
th,td{padding:12px 14px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{background:var(--soft);font-size:11.5px;letter-spacing:.6px;text-transform:uppercase}
.tablewrap{overflow-x:auto;border-radius:16px}
.faq dt{font-weight:600;margin:18px 0 4px;font-family:var(--serif);font-size:18px;scroll-margin-top:80px}.faq dt:target{outline:2px solid var(--accent,#d83b51);outline-offset:4px;border-radius:4px}.faq dd{margin:0;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px 18px;padding:0;margin:0;list-style:none}
.grid a{display:flex;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);text-decoration:none;color:var(--ink)}.grid a:hover{color:var(--coral)}.grid a span{color:var(--muted);font-size:13px}
.countries h2{font:600 15px/1.3 var(--sans);margin:22px 0 6px;letter-spacing:0}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px;margin-top:20px}
.tile{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;text-decoration:none;color:var(--ink);position:relative;box-shadow:var(--shadow);transition:transform .25s ease}.tile:hover{transform:translateY(-3px)}
.tile:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--c)}
.tile.budget{--c:var(--budget)}.tile.value{--c:var(--value)}.tile.lux{--c:var(--lux)}
.tile img{width:100%;aspect-ratio:16/10;object-fit:cover;background:var(--soft)}.tile div{padding:13px 15px;font-size:13px;color:var(--muted)}.tile strong{display:block;color:var(--ink);font:600 17px/1.25 var(--serif);margin-bottom:3px}
.prose{max-width:760px}.prose h2{font-size:28px;margin:34px 0 10px}.prose p,.prose li{color:var(--ink);font-size:16px}.prose .muted{color:var(--muted)}
.pillars{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:24px 0}.pillar{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;box-shadow:var(--shadow)}.pillar b{display:block;font:600 30px/1 var(--serif);color:var(--coral);margin-bottom:6px}.pillar span{font-size:14px;color:var(--muted)}
footer{border-top:1px solid var(--line);margin-top:64px;padding:34px 0 44px;font-size:13px;color:var(--muted)}
footer .cols{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:24px}footer h3{font:600 12px/1 var(--sans);letter-spacing:1.2px;text-transform:uppercase;color:var(--ink);margin:4px 0 12px}footer ul{list-style:none;padding:0;margin:0;display:grid;gap:7px}
footer a{color:var(--muted);text-decoration:none}footer a:hover{color:var(--coral)}footer .fine{margin-top:26px;padding-top:16px;border-top:1px solid var(--line);font-size:12px;display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:space-between}
@media (max-width:760px){footer .cols{grid-template-columns:1fr 1fr}footer .cols>div:first-child{grid-column:1/-1}.areas{grid-template-columns:1fr}}
.reveal{opacity:0;transform:translateY(14px);transition:opacity .7s ease,transform .7s ease}.reveal.in{opacity:1;transform:none}
.lb{position:fixed;inset:0;z-index:100;background:#05090fe6;display:flex;align-items:center;justify-content:center;padding:20px;cursor:zoom-out}.lb img{max-width:100%;max-height:100%;border-radius:12px;box-shadow:0 20px 60px #000}
.sticky{display:none}
@media (max-width:900px){.cards{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:14px;padding-bottom:6px;margin-right:-16px;scrollbar-width:none}.cards::-webkit-scrollbar{display:none}.card{flex:0 0 86%;scroll-snap-align:start}.top nav a.hide-sm{display:none}
.sticky{display:flex;position:fixed;left:12px;right:12px;bottom:12px;z-index:50;gap:8px}.sticky a{flex:1;min-height:50px;font-size:14px;border-radius:14px;box-shadow:0 8px 24px #0004}.hero .in{padding:22px 20px}}
@media print{.top,.sticky,.sharebar,footer,.plan{display:none!important}body{background:#fff;color:#000}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;scroll-behavior:auto!important;transition:none!important}.reveal{opacity:1;transform:none}}`;

const GLOBAL_JS = `(function(){var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'}):null;document.querySelectorAll('main>section,.tiles,.areas').forEach(function(el){if(io){el.classList.add('reveal');io.observe(el)}});
document.addEventListener('click',function(ev){
var c=ev.target.closest&&ev.target.closest('[data-copy]');if(c){ev.preventDefault();var u=c.getAttribute('data-copy');(navigator.share&&matchMedia('(pointer:coarse)').matches?navigator.share({url:u,title:document.title}).catch(function(){}):navigator.clipboard.writeText(u).then(function(){c.textContent=c.getAttribute('data-done')}))}
var q=ev.target.closest&&ev.target.closest('[data-quick]');if(q){ev.preventDefault();var f=q.closest('form'),n=+q.getAttribute('data-quick'),d0=new Date(),a,b;if(n<0){var add=(5-d0.getDay()+7)%7+(n===-2?7:0);a=new Date(d0.getTime()+add*864e5);b=new Date(a.getTime()+2*864e5)}else{a=new Date(d0.getTime()+n*864e5);b=new Date(a.getTime()+2*864e5)}var iso=function(x){return x.toISOString().slice(0,10)};f.querySelector('[name=checkin]').value=iso(a);f.querySelector('[name=checkout]').value=iso(b)}})})();`;

/* SEO guard for every page: titles up to 60 characters (the " | Top3Hotels" suffix is dropped when long),
 * descriptions up to 160, a BreadcrumbList on every indexable page and WebSite + SearchAction on every home page. */
function seoNorm(o: { L: Lang; title: string; description: string; path: string; ld?: unknown[]; noindex?: boolean; image?: string }) {
  let title = o.title;
  if (title.length > 60 && title.endsWith(" | Top3Hotels")) title = title.slice(0, -13);
  // T3.22: hotel page titles stay within 65 characters, cut at the ":" or "(" before the hotel's own suffix
  if (/^\/hotel\//.test(o.path) && title.length > 65) {
    const k = title.indexOf(": ");
    const nm = k > 0 ? title.slice(0, k) : title;
    let rest = k > 0 ? title.slice(k) : "";
    while ((nm + rest).length > 65 && /,\s|\sy\s|\sand\s|\sog\s|\set\s|\se\s|\sund\s/.test(rest)) rest = rest.slice(0, Math.max(rest.lastIndexOf(", "), rest.search(/\s(?:y|and|og|et|e|und)\s(?!.*\s(?:y|and|og|et|e|und)\s)/))).replace(/[\s,]+$/, "");
    title =(nm + rest).length <= 65 ? nm + rest : nm.length <= 65 ? nm : nm.slice(0, 64).replace(/\s+\S*$/, "");
  }
  // T3.23: a description that the sentence cut would leave under 110 characters drops its parentheses first
  if (o.description.length > 160 && o.description.includes(" (")) {
    const stop = o.description.slice(0, 159).lastIndexOf(". ");
    if (stop < 109) {
      const np = o.description.replace(/\s\([^()]{1,60}\)/g, "");
      if (np.length <= 160 || np.slice(0, 159).lastIndexOf(". ") >= 109) o = { ...o, description: np };
    }
  }
  let description = o.description;
  if (description.length > 160) {
    // T1.25: end on a full sentence when one fits, never on a half hotel name ("Harry's Bar Trevi Hotel &…")
    const cut = description.slice(0, 159);
    const stop = cut.lastIndexOf(". ");
    const c158 = cut.slice(0, 158);
    // otherwise end right after the last complete "Name (category)" item, or before the last list separator
    const par = Math.max(...[...c158.matchAll(/\)(?=[\s,;]|$)/g)].map((m) => m.index ?? -1), -1);
    const sep = Math.max(...[...c158.matchAll(/,\s|\s(?:and|y|und|e|et|og|en)\s/g)].map((m) => m.index ?? -1), -1);
    description = stop >= 90
      ? cut.slice(0, stop + 1)
      : par >= 90
      ? c158.slice(0, par + 1) + "…"
      : sep >= 90
      ? c158.slice(0, sep).replace(/[\s,;:(&]+$/, "") + "…"
      : cut.slice(0, 157).replace(/[\s,;:·–-]+[^\s]*$/, "").replace(/(?:[\s,;:(]+(?:&|and|y|e|et|und|og|del?|the|a|à|di|da|em|en|in|i|\())+$/i, "").replace(/[\s,;:(]+$/, "") + "…";
  }
  const ld = [...(o.ld ?? [])].map((x: any) =>
    x && x["@type"] === "Article"
      ? { ...x, image: x.image ?? [o.image ?? `${SITE}/og.png`], author: x.author && typeof x.author === "object" && !x.author.url ? { ...x.author, url: `${SITE}/about` } : x.author }
      : x,
  ).map((x: any) =>
    // T7.24: page-level nodes say which language they are in
    x && !x.inLanguage && [/* T13.44: inLanguage is not a property of ItemList */ "CollectionPage", "Dataset", "WebPage", "Article", "FAQPage", "Collection"].includes(x["@type"]) ? { ...x, inLanguage: o.L } : x,
  );
  const has = JSON.stringify(ld);
  if (o.path === "/") {
    if (!has.includes('"WebSite"'))
      ld.push({ "@context": "https://schema.org", "@type": "WebSite", name: "Top3Hotels", url: SITE + P(o.L, "/"), inLanguage: o.L, potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE}/find?q={search_term_string}` }, "query-input": "required name=search_term_string" } });
  } else if (!o.noindex && !has.includes('"BreadcrumbList"'))
    ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(o.L, "/") }, { "@type": "ListItem", position: 2, name: title.replace(/ \| Top3Hotels$/, ""), item: SITE + P(o.L, o.path) }] });
  return { title, description, ld };
}
/** T21.24 (ronda 2): ranking and data pages that no page linked to (only the sitemap): listed on /lists in every language. */
const RANK21: Record<string, Record<string, string>> = {
  "/best-value-hotels-2026": { en: "The 100 best value hotels", es: "Los 100 hoteles con mejor calidad-precio", de: "Die 100 Hotels mit dem besten Preis-Leistungs-Verhältnis", fr: "Les 100 hôtels au meilleur rapport qualité-prix", it: "I 100 hotel con il miglior rapporto qualità-prezzo", pt: "Os 100 hotéis com melhor relação qualidade-preço", da: "De 100 hoteller med mest for pengene" },
  "/rated-9-under-60": { en: "Rated 9+ for under €60", es: "Nota 9+ por menos de 60 €", de: "Bewertung 9+ unter 60 €", fr: "Notés 9+ pour moins de 60 €", it: "Voto 9+ sotto i 60 €", pt: "Nota 9+ por menos de 60 €", da: "Vurderet 9+ under 60 €" },
  "/budget": { en: "Hotels by budget", es: "Hoteles por presupuesto", de: "Hotels nach Budget", fr: "Hôtels par budget", it: "Hotel per budget", pt: "Hotéis por orçamento", da: "Hoteller efter budget" },
  "/awards": { en: "Top3Hotels awards", es: "Premios Top3Hotels", de: "Top3Hotels-Auszeichnungen", fr: "Prix Top3Hotels", it: "Premi Top3Hotels", pt: "Prémios Top3Hotels", da: "Top3Hotels-priser" },
  "/answers": { en: "Quick answers", es: "Respuestas rápidas", de: "Kurze Antworten", fr: "Réponses rapides", it: "Risposte rapide", pt: "Respostas rápidas", da: "Hurtige svar" },
  "/reports/hotel-prices-europe": { en: "Hotel prices in Europe: report", es: "Precios de hotel en Europa: informe", de: "Hotelpreise in Europa: Bericht", fr: "Prix des hôtels en Europe : rapport", it: "Prezzi degli hotel in Europa: rapporto", pt: "Preços dos hotéis na Europa: relatório", da: "Hotelpriser i Europa: rapport" },
};
const RANK21H: Record<string, string> = { en: "Rankings and data", es: "Rankings y datos", de: "Rankings und Daten", fr: "Classements et données", it: "Classifiche e dati", pt: "Rankings e dados", da: "Ranglister og data" };
export function rankLinks21(L: Lang) {
  const li = [...Object.entries(RANK21).filter(([p, n]) => n[L] && (p.startsWith("/answers") || p.startsWith("/reports") || GROWTH_LANGS.includes(L))), ...Object.entries(RANK32).filter(([, n]) => n[L])].map(([p, n]) => `<li><a href="${P(L, p)}">${esc(n[L]!)}</a></li>`);
  return li.length ? `<section><h2>${esc(RANK21H[L] ?? RANK21H.en!)}</h2><ul class="grid">${li.join("")}</ul></section>` : "";
}
/** Sitewide footer links to the biggest country hubs (crawl paths into ~600 city pages). */
const FOOT_COUNTRIES: [string, string][] = [["italy", "IT"], ["spain", "ES"], ["france", "FR"], ["germany", "DE"], ["united-kingdom", "GB"], ["united-states", "US"]];
export function page(o: {
  L: Lang;
  title: string;
  description: string;
  path: string; // language-neutral path, e.g. "/rome"
  body: string;
  ld?: unknown[];
  noindex?: boolean;
  image?: string;
  langs?: boolean; // page exists in every language
  alts?: Lang[]; // page exists only in these languages (hreflang subset)
  altLinks?: [Lang, string][]; // explicit hreflang targets when each language has its own path
  scripts?: string;
}) {
  o = { ...o, ...seoNorm(o) };
  // T32.42: external links found dead (404 or no DNS) in tools/t32b/extlinks.py are shown as plain text
  o = { ...o, body: unlinkDead32(o.body) + (["/regions", "/tools", "/lists", "/guides"].includes(o.path) ? siteMap32(o.L) : "") };
  // T12.32: every page with visible crumbs gets a BreadcrumbList if it has none
  if (!(o.ld ?? []).some((x) => (x as { "@type"?: string })?.["@type"] === "BreadcrumbList")) { const b = crumbsLd(o.body, o.L, o.path); if (b) o = { ...o, ld: [...(o.ld ?? []), b] }; }
  // T13.42/T13.43 (adelantados en T12): WebPage with language, free access and publisher on every indexable page that has none
  if (!o.noindex && !(o.ld ?? []).some((x) => ["WebPage", "CollectionPage", "AboutPage", "ContactPage", "Article", "BlogPosting"].includes(String((x as { "@type"?: string })?.["@type"])))) o = { ...o, ld: [...(o.ld ?? []), { "@context": "https://schema.org", "@type": wpType33(o.path), "@id": SITE + P(o.L, o.path) + "#webpage", url: SITE + P(o.L, o.path), name: o.title, inLanguage: o.L, isAccessibleForFree: true, publisher: { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels", url: SITE } }] };
  // T13.45: one shared last step for the JSON-LD of every template (src/seo/t13.ts)
  o = { ...o, ld: ld13(o.ld ?? [], { L: o.L, path: o.path, body: o.body, ...(o.noindex ? { noindex: true } : {}) }) };
  const t = T[o.L];
  const url = SITE + P(o.L, o.path);
  // T3.44: Booking.com photos as og:image in their 1280 px version (the 1024 px one is under the 1200 px social minimum)
  const image = (o.image ?? ogImage(o.L)).replace(/^(https:\/\/cf\.bstatic\.com\/xdata\/images\/hotel\/)max1024x768\//, "$1max1280x900/");
  const alt = o.altLinks
    ? o.altLinks.map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${h}">`).join("") + (o.altLinks.find(([l]) => l === "en") ? `<link rel="alternate" hreflang="x-default" href="${SITE}${o.altLinks.find(([l]) => l === "en")![1]}">` : "")
    : o.langs
    ? LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${P(l, o.path)}">`).join(
        "",
      ) + `<link rel="alternate" hreflang="x-default" href="${SITE}${o.path}">`
    : o.alts
      ? o.alts.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${P(l, o.path)}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}${o.path}">`
      : "";
  // T7.20: pages with their own language list (gyms, pools, growth pages) get the selector too, pointing to the same page
  const selL: readonly Lang[] | null = o.langs ? LANGS : o.alts && o.alts.length > 1 && o.alts.includes(o.L) ? o.alts : null;
  const langSel = selL
    ? `<label class="lang"><span class="sr" hidden>${LANGL28[o.L]}</span><select aria-label="${LANGL28[o.L]}" onchange="location.href=this.value">${selL.map(
        (l) =>
          `<option value="${P(l, o.path)}"${l === o.L ? " selected" : ""}>${T[l].name}</option>`,
      ).join("")}</select></label>`
    : "";
  return conv30(perf29(mob28(icons16(`<!doctype html><html lang="${t.htmlLang}" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.description)}">
${o.noindex ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${esc(url)}"><meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">`}<link rel="alternate" type="application/feed+json" title="Top3Hotels" href="/feed.json">${alt}
<meta property="og:site_name" content="Top3Hotels"><meta property="og:type" content="website"><meta property="og:url" content="${esc(url)}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}"><meta property="og:image" content="${esc(image)}">${image.includes("/og/") || image.endsWith("/og.png") ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/png">' : ""}<meta property="og:image:alt" content="${esc(o.title)}"><meta property="og:locale" content="${({ en: "en_GB", es: "es_ES", de: "de_DE", fr: "fr_FR", it: "it_IT", pt: "pt_PT", da: "da_DK" } as Record<string, string>)[o.L] ?? "en_GB"}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@mrstartups"><meta name="twitter:creator" content="@mrstartups"><meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.description)}"><meta name="twitter:image" content="${esc(image)}"><meta name="twitter:image:alt" content="${esc(o.title)}">
${GSC_TOKEN ? `<meta name="google-site-verification" content="${GSC_TOKEN}">` : ""}<meta name="theme-color" content="#f7f8fa" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0e1520" media="(prefers-color-scheme: dark)"><meta name="color-scheme" content="light dark"><meta name="application-name" content="Top3Hotels"><meta name="apple-mobile-web-app-title" content="Top3Hotels"><meta name="format-detection" content="telephone=no">${ICON_LINKS}<link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${HEAD_CSS16()}</style><link rel="preconnect" href="https://cf.bstatic.com">${lcpPreload17(o.body)}<script>${IMGFB17}</script><link rel="manifest" href="/manifest.webmanifest">
${(o.ld ?? []).map((x) => `<script type="application/ld+json">${json(x)}</script>`).join("")}
<script>window.t3track=function(e,p){try{(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:e},p||{}));if(window.gtag)gtag('event',e,p||{});if(window.plausible)plausible(e,{props:p||{}})}catch(_){}};document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('[data-t]');if(a)t3track(a.dataset.t,{city:a.dataset.city,category:a.dataset.cat,provider:a.dataset.p})});</script>
${consentScript(Z[o.L])}</head><body><style id="t3-v6">${tok16(V6_CSS)}</style><a class="skip" href="#main">${o.L === "es" ? "Ir al contenido" : o.L === "de" ? "Zum Inhalt" : o.L === "fr" ? "Aller au contenu" : o.L === "it" ? "Vai al contenuto" : o.L === "pt" ? "Ir para o conteúdo" : o.L === "da" ? "Gå til indhold" : "Skip to content"}</a><div class="wrap">
<header class="top">${BRAND_LINK(P(o.L, "/"), home31(o.L))}<nav aria-label="${nav31(o.L)}"><a href="${P(o.L, "/destinations")}">${t.allDest}</a><a class="hide-sm" href="${P(o.L, "/lists")}">${t.lists}</a>${megaMenu(o.L)}<a class="hide-sm" href="${P(o.L, "/guides")}">${esc((GT[o.L] ?? GT.en).guides)}</a><a class="hide-sm" href="${P(o.L, "/how-we-choose")}">${t.how}</a><a class="hide-sm hide-md" href="${P(o.L, "/affiliate-disclosure")}">${esc(M[o.L].money)}</a><a class="cta" href="/partners">${X[o.L].forHotels}</a><button type="button" class="tbtn" data-pal aria-label="${esc(Y[o.L].js["search"]!)}"><span aria-hidden="true">🔍</span> <span class="lbl">${esc(Y[o.L].js["search"]!)}</span> <kbd>/</kbd></button><a class="tbtn" href="${P(o.L, "/saved")}" aria-label="${esc(Y[o.L].js["saved"]!)}">♡<span class="n" data-savedn hidden></span></a>${langSel}</nav></header>
${socialPill(o.L)}<main id="main" tabindex="-1">${a11y18(body17(o.body, o.path), o.L).replace(/<img(?![^>]*\bdecoding=)/g, '<img decoding="async"').replace(/<style>([\s\S]*?)<\/style>/g, (_m, c: string) => `<style>${tok16(c)}</style>`)}</main>
<footer><div class="cols"><div>${BRAND_LINK(P(o.L, "/"), "Top3Hotels", 30)}<p style="max-width:340px;margin:12px 0 0">${t.footer} ${X[o.L].independent} · ${X[o.L].noPaid}.</p></div>
<div><h2 class="fh">${FT16[o.L][0]}</h2><ul><li><a href="${P(o.L, "/destinations")}">${t.allDest}</a></li><li><a href="${P(o.L, "/regions")}">${esc(({ en: "Regions", es: "Regiones", de: "Regionen", fr: "Régions", it: "Regioni", pt: "Regiões", da: "Regioner" } as Record<string, string>)[o.L] ?? "Regions")}</a></li>${FOOT_COUNTRIES.map(([s, cc]) => `<li><a href="${P(o.L, "/country/" + s)}">${esc(new Intl.DisplayNames([o.L], { type: "region" }).of(cc) ?? s)}</a></li>`).join("")}<li><a href="${P(o.L, "/cheap-cities")}">${esc(Y[o.L].cheapNav)}</a></li><li><a href="${P(o.L, "/map")}"><span aria-hidden="true">🗺</span> ${esc(M[o.L].map)}</a></li><li><a href="/random"><span aria-hidden="true">🎲</span> ${esc(Y[o.L].js["surprise"]!)}</a></li><li><a href="${P(o.L, "/tools")}">${esc(toolsName19(o.L))}</a></li>${o.L === "da" ? `<li><a href="${P(o.L, "/from/billund")}"><span aria-hidden="true">✈</span> Billund</a></li><li><a href="${P(o.L, "/from/aalborg")}"><span aria-hidden="true">✈</span> Aalborg</a></li><li><a href="${P(o.L, "/from/aarhus")}"><span aria-hidden="true">✈</span> Aarhus</a></li>` : ""}</ul></div>
<div><h2 class="fh">${FT16[o.L][1]}</h2><ul><li><a href="${P(o.L, "/lists")}">${t.lists}</a></li><li><a href="${P(o.L, "/hotels-by-price")}">${FT16[o.L][3]}</a></li><li><a href="${P(o.L, "/coastal-cities")}">${FT16[o.L][4]}</a></li><li><a href="${P(o.L, "/gyms")}">${o.L === "es" ? "Hoteles con gimnasio" : FL[o.L].gym}</a></li><li><a href="${P(o.L, "/pools")}">${o.L === "es" ? "Hoteles con piscina" : FL[o.L].pool}</a></li><li><a href="${P(o.L, "/guides")}">${esc((GT[o.L] ?? GT.en).guides)}</a></li></ul></div>
<div><h2 class="fh">${FT16[o.L][2]}</h2><ul><li><a href="${P(GROWTH_LANGS.includes(o.L) ? o.L : "en", "/hotel-price-index")}">${({ en: "Hotel Price Index", es: "Índice de precios", de: "Hotelpreisindex", fr: "Indice des prix des hôtels", it: "Indice dei prezzi degli hotel", pt: "Índice de preços de hotel", da: "Hotelprisindeks" } as Record<string, string>)[o.L]}</a></li><li><a href="${P(GROWTH_LANGS.includes(o.L) ? o.L : "en", "/open-data")}">${({ en: "Open data", es: "Datos abiertos", de: "Offene Daten", fr: "Données ouvertes", it: "Dati aperti", pt: "Dados abertos", da: "Åbne data" } as Record<string, string>)[o.L]}</a></li><li><a href="${P(o.L, "/press")}">${esc(INFO[o.L].press.title)}</a></li><li><a href="/glossary"${o.L === "en" ? "" : ' hreflang="en"'}>${({ en: "Glossary", es: "Glosario", de: "Glossar", fr: "Glossaire", it: "Glossario", pt: "Glossário", da: "Ordliste" } as Record<string, string>)[o.L]}</a></li><li><a href="/status">Status</a></li></ul></div>
<div><h2 class="fh">${X[o.L].company}</h2><ul><li><a href="/about">${X[o.L].about}</a></li><li><a href="${P(o.L, "/how-we-choose")}">${t.how}</a></li><li><a href="/partners">${X[o.L].forHotels}</a></li><li><a href="${P(o.L, "/contact")}">${X[o.L].contact}</a></li>${footMore15(o.L)}</ul></div>
<div><h2 class="fh">${X[o.L].legal}</h2><ul><li><a href="/privacy">${X[o.L].privacy}</a></li><li><a href="/cookies">${X[o.L].cookies}</a></li><li><a href="/terms">${X[o.L].terms}</a></li><li><a href="${P(o.L, "/imprint")}">${X[o.L].imprint}</a></li><li><a href="${P(o.L, "/affiliate-disclosure")}">${({ en: "Affiliate disclosure", es: "Aviso de afiliados", de: "Hinweis zu Partnerlinks", fr: "Liens d'affiliation", it: "Link di affiliazione", pt: "Aviso de afiliados", da: "Om affiliate-links" } as Record<string, string>)[o.L]}</a></li><li><a href="/sitemap.xml">Sitemap</a></li></ul></div></div>
<div class="fine"><span>© 2026 Top3Hotels · ${BRAND.entity} (${BRAND.place})</span><span>${t.disclaimer}</span></div>${footLine15(o.L, o.path)}</footer>
</div>${o.scripts ?? ""}<script>window.T3L=${json(o.L)};window.T3S=${json(Y[o.L].js)};window.T3V=${json(M[o.L].voice)}</script>${JS17().map((x, i) => `<script src="/_t3/js17/${"abc"[i]}.${x.h}.js"></script>`).join("")}${o.noindex ? "" : SPEC17}</body></html>`))));
}

// T17.3/T17.4: the shared scripts (about 40 KB, the same on every page) go to three cached files instead of every HTML
let js17: { s: string; h: string }[] | null = null;
export const JS17 = () => js17 || (js17 = [`${GLOBAL_JS}\n${JS_PLUS}\n${JS_MORE}\n${REPORT_JS}${INSTALL_JS}${VOTE_JS}\n${JS16B}\n${JS18}\n${JS19}`, JS_DP, V6_JS].map((s) => ({ s, h: hash17(s) })));
export function js17File(p: string): Response | null {
  const m = p.match(/^\/_t3\/js17\/([abc])\.([0-9a-f]{8})\.js$/);
  if (!m) return null;
  const x = JS17()["abc".indexOf(m[1]!)]!;
  // an old hash (a cached page from before a deploy) still gets the current file, but only for 5 minutes
  return new Response(x.s, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": x.h === m[2] ? "public, max-age=31536000, immutable" : "public, max-age=300", "x-robots-tag": "noindex" } });
}

// T17.1/T17.19: card photos shown at 500 px or less use Booking's 500 px file (with the large one for 2x screens), and the
// photo fallback chain runs from one listener in the head instead of the same onerror attribute on every image
const ONERR17 = ` onerror="var f=(this.dataset.fb||'').split('|').filter(Boolean);this.removeAttribute('srcset');if(f.length){this.dataset.fb=f.slice(1).join('|');this.src=f[0]}else{this.onerror=null}"`;
const IMGFB17 = `document.addEventListener('error',function(e){var t=e.target;if(!t||t.tagName!=='IMG'||!t.hasAttribute('data-fb17'))return;var f=(t.dataset.fb||'').split('|').filter(Boolean);t.removeAttribute('srcset');if(f.length){t.dataset.fb=f.slice(1).join('|');t.src=f[0]}else t.removeAttribute('data-fb17')},true);`;
function body17(b: string, path = ""): string {
  // T16.40: city hero background tinted per city, dark enough for white text (4.5:1, checked by tools/t16/hero_contrast.py)
  const cs = path.match(/^\/([a-z0-9-]+)$/)?.[1];
  if (cs && b.includes('<div class="hero">')) b = b.replace('<div class="hero">', `<div class="hero" style="--hero16:${heroTint16(cs).bg}">`);
  return tables18(comp16(oneMain17(b))).split(ONERR17).join(" data-fb17").replace(/ data-fb="([^"]*)"/g, (m, v: string) => {
    // keep one other photo of the hotel and the city photo as the last step (the 3 extra photos were 50 KB on a country page)
    const f = v.split("|").filter(Boolean);
    return f.length > 2 ? ` data-fb="${[f[0], f[f.length - 1]].join("|").replace(/\/max1024x768\//, "/max500/")}"` : m;
  }).replace(/<img\b[^>]*>/g, (tag) => {
    const w = Number(tag.match(/\bwidth="(\d+)"/)?.[1] ?? 0);
    if (!w || w > 500 || /\bsrcset=/.test(tag) || /fetchpriority="high"/.test(tag)) return tag;
    const m = tag.match(/\bsrc="(https:\/\/cf\.bstatic\.com\/xdata\/images\/hotel\/)max1024x768\/([^"]+)"/);
    if (!m) return tag;
    return tag.replace(m[0], `src="${m[1]}max500/${m[2]}" srcset="${m[1]}max500/${m[2]} 500w, ${m[1]}max1024x768/${m[2]} 1024w" sizes="(max-width: 540px) 92vw, ${w}px"`);
  });
}

// T16.1: the shared CSS with its colours, radii and gaps pointing at tokens (built once per isolate)
let headCss16 = "";
const HEAD_CSS16 = () =>
  headCss16 ||
  // T17.23/T17.45: earlier exact copies of a block are dropped and the result is minified (built once per isolate)
  (headCss16 = minCss17(dedupeCss17(ROOT16 + "\n" + tok16(`${CSS}
${CSS_PLUS}
${CSS_TRUST}${CSS_ALT}${BK_CSS}
${CSS_MORE}
${CSS_SOCIAL}
${CSS_DP}${MEGA_CSS}${CSS15}`) + CSS16 + "\n" + CSS17 + "\n" + CSS16B + "\n" + CSS18)));

export const html = (body: string, status = 200, cache = "public, max-age=600, s-maxage=86400") =>
  new Response(minHtml17(uiL10n(frTypo(body))), {
    status,
    // T17.17: cached pages may be served stale for a day while the edge fetches a fresh copy
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": /s-maxage=/.test(cache) && !/stale-while-revalidate/.test(cache) ? cache + ", stale-while-revalidate=86400" : cache },
  });

/* ───────────────────────── city page ───────────────────────── */

/* Plan B: same-tier alternatives on Booking for the user's dates (relink() adds dates). */
const ALT_TXT: Record<Lang, string> = {
  en: "Sold out on your dates? See the best available alternatives",
  es: "¿Sin disponibilidad en tus fechas? Ver alternativas disponibles",
  de: "An Ihren Daten ausgebucht? Beste verfügbare Alternativen ansehen",
  fr: "Complet à vos dates ? Voir les meilleures alternatives disponibles",
  it: "Tutto esaurito nelle tue date? Vedi le migliori alternative disponibili",
  pt: "Esgotado nas suas datas? Ver as melhores alternativas disponíveis",
  da: "Udsolgt på dine datoer? Se de bedste ledige alternativer",
};
/** Booking.com no longer resolves free-text searches (searchresults.html?ss=... bounces to its home page).
 *  "See alternatives" links use the city's Booking destination id, resolved once from booking.com (city pages
 *  and the picks' hotel pages) and stored in src/generated/booking-dest.json. No id -> no link. */
const BK_DEST = BKD as Record<string, number>;
export function altSearch(k: string, nightly: number | undefined, stars: number | undefined, city: { id?: string; slug?: string; city: string; country: string }): string | null {
  const id = (city.id && BK_DEST[city.id]) || (city.slug && BK_DEST[city.slug]);
  if (!id) return null;
  const u = new URL("https://www.booking.com/searchresults.html");
  u.searchParams.set("dest_id", String(id));
  u.searchParams.set("dest_type", "city");
  u.searchParams.set("group_adults", "2");
  u.searchParams.set("no_rooms", "1");
  u.searchParams.set("group_children", "0");
  u.searchParams.set("order", "bayesian_review_score");
  const n = nightly && nightly > 0 ? nightly : 0;
  let f = "";
  if (k === "budget") f = `review_score=80${n ? `;price=EUR-0-${Math.ceil(n * 1.3)}-1` : ""}`;
  else if (k === "value") f = `review_score=80${n ? `;price=EUR-${Math.floor(n * 0.7)}-${Math.ceil(n * 1.35)}-1` : ""}`;
  else f = `review_score=80;class=5${(stars ?? 5) < 5 ? ";class=4" : ""}`;
  u.searchParams.set("nflt", `ht_id=204;${f}`);
  return CJ_BOOKING(u.toString(), "t3alt");
}
/* Honest notes shown on a card when the data needs a caveat. */
const NOTE: Record<Lang, { past: (d: string) => string; hostel: string; same: (c: string) => string }> = {
  en: { past: (d) => `This price was seen for ${d}, a stay that has passed. Check today's price for your dates.`, hostel: "Hostel-style property: check that you book a private room.", same: (c) => `Same building or address as our ${c} pick.` },
  es: { past: (d) => `Este precio se vio para ${d}, una estancia ya pasada. Consulta el precio de hoy para tus fechas.`, hostel: "Alojamiento tipo albergue: comprueba que reservas habitación privada.", same: (c) => `Mismo edificio o dirección que nuestra elección ${c}.` },
  de: { past: (d) => `Dieser Preis galt für ${d}, ein vergangener Aufenthalt. Prüfen Sie den heutigen Preis für Ihre Daten.`, hostel: "Hostel-ähnliche Unterkunft: Achten Sie darauf, ein Privatzimmer zu buchen.", same: (c) => `Gleiches Gebäude oder gleiche Adresse wie unsere Wahl ${c}.` },
  fr: { past: (d) => `Ce prix a été relevé pour ${d}, un séjour déjà passé. Vérifiez le prix du jour pour vos dates.`, hostel: "Établissement de type auberge : vérifiez que vous réservez une chambre privée.", same: (c) => `Même bâtiment ou adresse que notre choix ${c}.` },
  it: { past: (d) => `Questo prezzo è stato rilevato per ${d}, un soggiorno già passato. Controlla il prezzo di oggi per le tue date.`, hostel: "Struttura tipo ostello: verifica di prenotare una camera privata.", same: (c) => `Stesso edificio o indirizzo della nostra scelta ${c}.` },
  pt: { past: (d) => `Este preço foi visto para ${d}, uma estadia já passada. Confirme o preço de hoje para as suas datas.`, hostel: "Alojamento tipo hostel: confirme que reserva um quarto privado.", same: (c) => `Mesmo edifício ou morada que a nossa escolha ${c}.` },
  da: { past: (d) => `Prisen blev set for ${d}, et ophold der er overstået. Tjek dagens pris for dine datoer.`, hostel: "Hostel-lignende sted: tjek at du booker et privat værelse.", same: (c) => `Samme bygning eller adresse som vores ${c}-valg.` },
};
const REP: Record<Lang, { ph: string; mail: string; send: string; ok: string; err: string }> = {
  en: { ph: "What is wrong? (price, closed hotel, wrong photo…)", mail: "Your email (optional, for a reply)", send: "Send", ok: "Thanks, we will review it.", err: "Could not send. Please try again." },
  es: { ph: "¿Qué está mal? (precio, hotel cerrado, foto equivocada…)", mail: "Tu email (opcional, para responderte)", send: "Enviar", ok: "Gracias, lo revisaremos.", err: "No se pudo enviar. Inténtalo de nuevo." },
  de: { ph: "Was stimmt nicht? (Preis, Hotel geschlossen, falsches Foto…)", mail: "Ihre E-Mail (optional, für eine Antwort)", send: "Senden", ok: "Danke, wir prüfen es.", err: "Senden fehlgeschlagen. Bitte erneut versuchen." },
  fr: { ph: "Qu'est-ce qui ne va pas ? (prix, hôtel fermé, mauvaise photo…)", mail: "Votre e-mail (facultatif, pour une réponse)", send: "Envoyer", ok: "Merci, nous allons vérifier.", err: "Envoi impossible. Réessayez." },
  it: { ph: "Cosa non va? (prezzo, hotel chiuso, foto sbagliata…)", mail: "La tua email (facoltativa, per risponderti)", send: "Invia", ok: "Grazie, lo verificheremo.", err: "Invio non riuscito. Riprova." },
  pt: { ph: "O que está errado? (preço, hotel fechado, foto errada…)", mail: "O seu email (opcional, para resposta)", send: "Enviar", ok: "Obrigado, vamos verificar.", err: "Não foi possível enviar. Tente de novo." },
  da: { ph: "Hvad er forkert? (pris, lukket hotel, forkert foto…)", mail: "Din e-mail (valgfri, for svar)", send: "Send", ok: "Tak, vi kigger på det.", err: "Kunne ikke sende. Prøv igen." },
};
const SB_ANON_PUB = "sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz";
const VOTE_JS = `document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-vote] [data-v]");if(!b)return;var w=b.closest("[data-vote]"),k="t3v_"+w.dataset.vote;try{if(localStorage.getItem(k))return}catch(_){}w.querySelectorAll("button").forEach(function(x){x.disabled=true});var a="${SB_ANON_PUB}";fetch("https://gmdalfsvtfhzepyrdmjj.supabase.co/rest/v1/top3_votes",{method:"POST",headers:{apikey:a,Authorization:"Bearer "+a,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({city_slug:w.dataset.vote,vote:+b.dataset.v,lang:window.T3L||null})}).then(function(){var m=w.querySelector(".vmsg");m.textContent=m.dataset.ok;try{localStorage.setItem(k,"1");t3track("vote",{city:w.dataset.vote,v:+b.dataset.v})}catch(_){}})});`;
/* "Install app" button for browsers that support it (Chrome, Edge, Android). */
const INSTALL_JS = `(function(){var ev;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();ev=e;if(document.getElementById("t3inst"))return;var b=document.createElement("button");b.id="t3inst";b.type="button";var L=window.T3L||"en";b.textContent={es:"Instalar app",de:"App installieren",fr:"Installer l\u2019app",it:"Installa l\u2019app",pt:"Instalar app",da:"Installer app"}[L]||"Install app";b.style.cssText="position:fixed;right:14px;bottom:14px;z-index:60;padding:11px 16px;border-radius:999px;border:0;background:#0b3b8c;color:#fff;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer";b.onclick=function(){if(!ev)return;ev.prompt();ev.userChoice.then(function(c){try{t3track("pwa_install",{outcome:c.outcome})}catch(_){}b.remove();ev=null})};document.body.appendChild(b)})})();`;
/* Error reports go to Supabase (insert-only table top3_reports; the anon key is public by design). */
const REPORT_JS = `document.addEventListener('submit',function(e){var f=e.target;if(!f.dataset||!f.dataset.report)return;e.preventDefault();var m=f.querySelector('.repmsg'),b=f.querySelector('button');var d=JSON.parse(f.dataset.report);d.message=f.message.value.trim();d.email=f.email.value.trim()||null;b.disabled=true;fetch('https://gmdalfsvtfhzepyrdmjj.supabase.co/rest/v1/top3_reports',{method:'POST',headers:{'apikey':'sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz','Authorization':'Bearer sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz','Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify(d)}).then(function(r){if(!r.ok)throw 0;m.textContent=m.dataset.ok;f.message.value='';try{t3track('report_sent',{city:d.city,category:d.category})}catch(_){}}).catch(function(){m.textContent=m.dataset.err;b.disabled=false})});`;
const isHostel = (h: Hotel) => /hostel|\bdorm|capsule|albergue|jugendherberge/i.test(`${h.name} ${h.booking?.url ?? ""}`);
const addrKey = (a?: string) => {
  const first = (a ?? "").toLowerCase().split(",").find((x) => /\d/.test(x) && /[a-z\u00c0-\u024f]{3}/.test(x)) ?? "";
  const street = first.replace(/\d[\s\S]*$/, "").replace(/[\s.\-\/]+/g, "") || first.replace(/[\d\s.\-\/]+/g, "");
  const num = (first.match(/\d+/) ?? [""])[0];
  return street && num ? `${street}#${num}` : "";
};
const CSS_ALT = `.rep{margin:8px 0 0;font-size:13px}.rep summary{cursor:pointer;color:var(--muted);text-decoration:underline;text-underline-offset:3px}.rep form{display:flex;flex-direction:column;gap:8px;margin-top:8px}.rep textarea,.rep input{font:inherit;font-size:16px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--paper);color:var(--ink)}.rep .btn{min-height:40px}.repmsg{margin:0;font-size:12.5px;color:var(--muted)}.cnote{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:var(--soft);font-size:12.5px;color:var(--muted)}.alt{display:block;margin:8px 0 0;font-size:13px;text-align:center;color:var(--muted);text-decoration:underline;text-underline-offset:3px}.alt:hover{color:inherit}a.alt{padding:11px 0;margin-top:2px}`;

/* T1.19: shown on a Luxury card whose hotel has fewer than 5 stars (the method's upscale alternative) */
const NO5: Record<string, string> = {
  en: "No eligible 5-star hotel in our sample for this city, so the luxury pick is a 4-star hotel.",
  es: "No hay un 5 estrellas elegible en nuestra muestra para esta ciudad, así que la opción de lujo es un 4 estrellas.",
  de: "In unserer Stichprobe gibt es für diese Stadt kein geeignetes 5-Sterne-Hotel, daher ist die Luxus-Wahl ein 4-Sterne-Hotel.",
  fr: "Aucun 5 étoiles éligible dans notre échantillon pour cette ville : le choix luxe est donc un 4 étoiles.",
  it: "Nel nostro campione non c'è un 5 stelle idoneo per questa città, quindi la scelta di lusso è un 4 stelle.",
  pt: "Não há um 5 estrelas elegível na nossa amostra para esta cidade, por isso a opção de luxo é um 4 estrelas.",
  da: "Der er intet egnet 5-stjernet hotel i vores udvalg for denne by, så luksusvalget er et 4-stjernet hotel.",
};
function card(
  h: Hotel,
  city: IndexCity,
  i: number,
  L: Lang,
  sights: Sight[] | undefined,
  cityImg?: string,
  review?: string,
  extra = "",
  x4: { lbl?: string; dist?: string } = {},
) {
  const t = T[L];
  const b = h.booking ?? {},
    o = h.offer ?? {},
    ex = h.extras ?? {};
  // T1.21: skip photos that answered 404 in the last check and use the next one in the gallery
  const img = h.gallery?.find((g) => g.src && !BROKEN_PH.has(g.src))?.src;
  const k = catKey(h);
  const link = bookingLink(h, undefined, undefined, `t3city-${k === "budget" ? "b" : k === "value" ? "v" : "l"}`, L);
  const bx = bkx(L);
  // T2.42: the button says which hotel, its stars and the kind of pick to screen readers
  const aria = bx.aria(h.name, [b.stars ? bx.stars(b.stars) : "", label(h, L)].filter(Boolean).join(", "));
  const walk = walkText(h, sights, L);
  const tags = (ex.tags ?? []).filter((x) => x !== "ac" && x !== "gym").slice(0, 5);
  const cmp: [string, string][] = []; // Booking.com only: competitor links lose the commission
  const gal = (h.gallery ?? []).map((g) => g.src).filter((s) => s && !BROKEN_PH.has(s)).slice(0, 10);
  const fav = {
    k: `${city.slug}/${k}`,
    s: city.slug,
    c: city.city,
    cat: k,
    n: h.name,
    lbl: label(h, L),
    img: img ?? "",
    p: `${b.score ? scoreL(b.score, L) + "/10 · " : ""}${moneyL(o.nightly, L)} ${t.perNight}`,
    // T2.28: /saved shows a Booking.com button for each saved hotel
    ...(link ? { u: bookingLink(h, undefined, undefined, "t3saved", L) ?? "" } : {}),
  };
  const y = Y[L];
  const why = [
    b.score && b.count ? y.whyScore(scoreL(b.score, L), intL(b.count, L)) : "",
    walk,
    h.candidateCount ? y.whyFrom(h.candidateCount) : "",
  ].filter(Boolean);
  return `<article class="card ${k}" id="${k}">${k === "lux" ? '<span id="luxury"></span>' : ""}
<div class="media"${gal.length ? ` data-gallery="${esc(JSON.stringify(gal))}"` : ""}>${gal.length > 1 ? `<button type="button" class="c4ph" data-c4ph aria-label="${esc(C4[L].photosAria(gal.length, h.name))}">📷 ${esc(C4[L].photos(gal.length))}</button>` : ""}<div class="acts"><button type="button" data-fav="${esc(JSON.stringify(fav))}" aria-pressed="false" aria-label="${esc(y.js["save"]!)}">♡</button><button type="button" data-sharecard="${esc(`${SITE}${P(L, "/" + city.slug)}#${k}`)}" data-title="${esc(`${label(h, L)}: ${h.name} · ${city.city}`)}" aria-label="${esc(y.js["share"]!)}">↗</button></div>${link ? `<a class="mlink" href="${esc(link)}" tabindex="-1" aria-hidden="true" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="${k}" data-p="booking-photo">` : ""}${img ? `<img src="${esc(img)}"${bsSet(img)} alt="${esc(h.name)}, ${esc(city.city)}" width="600" height="400" loading="lazy" decoding="async" referrerpolicy="no-referrer"${fbAttr([...gal.slice(1), cityImg])}>` : cityImg ? `<img src="${esc(cityImg)}" alt="${esc(city.city)}" loading="lazy"><span class="cityphoto">${esc(t.cityPhoto)}</span>` : `<div class="nophoto">${esc(h.name.slice(0, 1))}<small>${esc(noPhoto25(L))}</small></div>`}${link ? "</a>" : ""}
<div class="badge"><span><i class="ico" aria-hidden="true">${k === "budget" ? "€" : k === "value" ? "★" : "♛"}</i>${esc(label(h, L))}</span>${i === 1 ? `<span class="pick">★ ${esc(t.ourPick)}</span>` : ""}${h.deal ? `<span class="pick deal">🔥 ${esc(M[L].deal)}</span>` : ""}</div>
<div class="over">${b.score ? `<span class="ring" style="--p:${Math.round(b.score * 10)}" title="Booking.com ${scoreL(b.score, L)}/10" tabindex="0" data-tip="${esc(tip25(L))}"><b>${scoreL(b.score, L)}</b></span>` : "<span></span>"}${o.nightly ? `<span class="pricetag" data-eur="${o.nightly}" title="${esc(y.priceRef(fmtDate(isoDay(b.checked), L)))}"><span class="v">${moneyL(o.nightly, L)}</span><small> ${esc(t.perNight)}</small></span>` : ""}</div></div>
<div class="body">${x4.lbl ?? ""}<h2 class="hname">${link ? `<a href="${esc(link)}" tabindex="-1" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="${k}" data-p="booking-name">${esc(h.name)}</a>` : esc(h.name)}</h2>
<div class="meta">${b.stars ? `<span class="stars" aria-label="${b.stars} stars">${"★".repeat(b.stars)}</span>` : ""}<span>${esc(h.area ?? city.city)}</span></div>${x4.dist ?? ""}
<p class="bestfor"><b>${esc(X[L].bestFor)}</b>${esc(bestFor(h, i, L, sights).join(" · "))}</p>
${why.length ? `<ul class="why">${why.map((w) => `<li${w === walk ? ' class="w25"' : ""}>${h.candidateCount && w === y.whyFrom(h.candidateCount) ? `<a href="${P(L, "/how-we-choose")}#sample">${esc(w)}</a>` : esc(w)}</li>`).join("")}</ul>` : ""}${extra}
<div class="trust"><span><b>${intL(b.count, L)}</b> Booking.com ${esc(t.reviews)}</span>${ex.loc ? `<span>${esc(t.location)} <b>${scoreL(Number(ex.loc), L)}</b></span>` : ""}<span class="live">${esc(M[L].live(fmtLiveL(isoDay(b.checked), L)))}</span></div>
${ex.pros?.length ? `<ul class="pc"><li class="pro"><small>${esc(t.guestsSay)} · Booking.com</small><span${L === "en" ? "" : ' lang="en"'}>${esc(ex.pros[0])}</span></li>${ex.cons?.[0] ? `<li class="con"${L === "en" ? "" : ' lang="en"'}>${esc(ex.cons[0])}</li>` : ""}</ul>` : ((r0) => { const r1 = reasonL(r0, L); return `<p style="margin:0;font-size:14px"${L !== "en" && r1 === r0 && r0 ? ' lang="en"' : ""}>${esc(r1)}</p>`; })(h.evidence?.shortReason ?? h.reason ?? "")}
${tags.length ? `<ul class="chips">${tags.map((x) => `<li>${TAG_ICON25[x] ? `<span class="i25" aria-hidden="true">${TAG_ICON25[x]}</span>` : ""}${esc(t.tags[x] ?? x)}</li>`).join("")}</ul>` : ""}
${o.nightly ? `<div class="price"><span>${esc(t.refRate)}</span><span class="total" data-total="${o.nightly}" hidden></span></div>` : ""}
${o.checkout && dayMs(o.checkout) < Date.now() ? `<p class="cnote">${esc(NOTE[L].past(range(o.checkin, o.checkout, L)))}</p>` : ""}${isHostel(h) ? `<p class="cnote">${esc(NOTE[L].hostel)}</p>` : ""}${h.category === "Luxury" && b.stars != null && b.stars < 5 ? `<p class="cnote">${esc(NO5[L] ?? NO5["en"] ?? "")}</p>` : ""}${(h as Hotel & { sameAs?: string }).sameAs ? `<p class="cnote">${esc(NOTE[L].same((h as Hotel & { sameAs?: string }).sameAs!))}</p>` : ""}
${link ? `<a class="btn" href="${esc(link)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="${k}" data-p="booking" aria-label="${esc(aria)}">${esc(o.nightly ? t.checkPrice : bx.avail)}<span aria-hidden="true"> ↗</span></a><p class="disc">${esc(Z[L].disc)}<a class="t15i" href="${P(L, "/affiliate-disclosure")}" aria-label="${esc(({ en: "Affiliate disclosure", es: "Aviso de afiliados", de: "Hinweis zu Partnerlinks", fr: "Liens d'affiliation", it: "Link di affiliazione", pt: "Aviso de afiliados", da: "Om affiliate-links" } as Record<Lang, string>)[L])}">ⓘ</a></p>${((a) => a ? `<a class="alt" href="${esc(a)}" rel="sponsored nofollow noopener" target="_blank" data-t="alt_click" data-city="${esc(city.slug)}" data-cat="${k}" data-p="booking-alt">${esc(ALT_TXT[L])} →</a>` : "")(altSearch(k, o.nightly, b.stars, city))}` : ""}
${review ? `<a class="alt" href="${esc(review)}" data-t="review_click" data-city="${esc(city.slug)}" data-cat="${k}">${esc(anchor26(L, String(k), h.name, review.startsWith(`/${L}/`) || L === "en"))} →</a>` : ""}
<div class="cmp">${cmp.map(([n, u]) => `<a href="${esc(u)}" rel="nofollow noopener" target="_blank" data-t="compare_click" data-city="${esc(city.slug)}" data-cat="${k}" data-p="${esc(n)}">${esc(n)}</a>`).join("")}<a href="${esc(mapLink(h, city))}" rel="noopener nofollow" target="_blank" aria-label="${esc(t.map)}: ${esc(h.name)} ↗">${esc(t.map)}<span aria-hidden="true"> ↗</span></a>${h.coordinates ? `<button type="button" class="mapgo" data-mapgo="${esc(h.name)}" aria-label="${esc(bx.map)}: ${esc(h.name)}">${esc(bx.map)}</button>` : ""}</div><details class="rep"><summary>${esc(M[L].report)}</summary><form data-report="${esc(JSON.stringify({ city: city.slug, hotel: h.name, category: k, lang: L }))}"><textarea name="message" required minlength="3" maxlength="2000" rows="3" aria-label="${esc(M[L].report)}" placeholder="${esc(REP[L].ph)}"></textarea><input name="email" type="email" maxlength="200" autocomplete="email" placeholder="${esc(REP[L].mail)}" aria-label="${esc(REP[L].mail)}"><button class="btn ghost" type="submit">${esc(REP[L].send)}</button><p class="repmsg" role="status" data-ok="${esc(REP[L].ok)}" data-err="${esc(REP[L].err)}"></p></form></details>
${
  h.evidence?.reasons?.length
    ? `<details><summary>${esc(t.why(label(h, L)))}</summary><ul>${h.evidence.reasons
        .slice(0, 4)
        .map((r) => [r, reasonL(r, L)] as const)
        // T31.2: in other languages, drop free-text reasons that stay in English (Location: ..., Value: ...); keep the list if nothing else is left, marked lang="en" (T31.44)
        .filter(([r, x], _i, all) => L === "en" || x !== r || all.every(([a, b]) => a === b))
        .map(([r, x]) => `<li${L !== "en" && x === r ? ' lang="en"' : ""}>${esc(x)}</li>`)
        .join("")}</ul></details>`
    : ""
}
</div></article>`;
}

function mapScript(hs: Hotel[], sights: Sight[] | undefined) {
  const pts = hs
    .filter((h) => h.coordinates)
    .map((h, i) => ({
      n: i + 1,
      name: h.name,
      lat: h.coordinates!.latitude,
      lng: h.coordinates!.longitude,
      c: ["#1f7a5a", "#d83b51", "#b8860b"][i],
    }));
  const ss = (sights ?? []).map((s) => ({ name: s.name, lat: s.lat, lng: s.lng }));
  // T28.24: the map stylesheet now loads with the map script, when the map comes near the screen (not on every city page load)
  // T30.46: the popup of each pick on the map also opens Booking.com (same link and label as the pick's card button)
  return `<script>(function(){var P=${json(pts)},S=${json(ss)},el=document.getElementById('map');if(!el)return;var pop30=function(n){var w=document.createElement('div'),b=document.createElement('b');b.textContent=n;w.appendChild(b);var cs=document.querySelectorAll('main .card');for(var i=0;i<cs.length;i++){var h=cs[i].querySelector('.hname'),bt=cs[i].querySelector('a.btn[rel~=sponsored]');if(h&&bt&&h.textContent.trim()===n){var a=document.createElement('a');a.href=bt.href;a.rel='sponsored nofollow noopener';a.target='_blank';a.textContent=bt.textContent.replace(/\\s*↗\\s*$/,'')+' ↗';a.setAttribute('data-t','check_availability');a.setAttribute('data-city',bt.getAttribute('data-city')||'');a.setAttribute('data-cat',bt.getAttribute('data-cat')||'');a.setAttribute('data-p','booking-map');if(bt.getAttribute('aria-label'))a.setAttribute('aria-label',bt.getAttribute('aria-label'));a.style.cssText='display:block;margin-top:6px;font-weight:700';w.appendChild(a);break}}return w};var go=function(){var l=document.createElement('link');l.rel='stylesheet';l.href='https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css';document.head.appendChild(l);var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js';s.onload=function(){var dark=matchMedia('(prefers-color-scheme: dark)').matches;var m=new maplibregl.Map({container:el,style:'https://tiles.openfreemap.org/styles/'+(dark?'dark':'positron'),center:[P[0].lng,P[0].lat],zoom:12,attributionControl:{compact:true},cooperativeGestures:true});m.addControl(new maplibregl.NavigationControl({showCompass:false}));var K={};window.__t3mk=K;window.__t3map=m;var b=new maplibregl.LngLatBounds();P.forEach(function(p){var d=document.createElement('div');d.style.cssText='width:30px;height:30px;border-radius:50%;background:'+p.c+';color:#fff;font:700 14px system-ui;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 3px 10px #0005';d.textContent=p.n;var mk=new maplibregl.Marker({element:d}).setLngLat([p.lng,p.lat]).setPopup(new maplibregl.Popup({offset:18}).setDOMContent(pop30(p.name))).addTo(m);K[p.name]={m:mk,d:d};b.extend([p.lng,p.lat])});var cx=P.reduce(function(t,p){return t+p.lng},0)/P.length,cy=P.reduce(function(t,p){return t+p.lat},0)/P.length;S.forEach(function(p){var d=document.createElement('div');d.style.cssText='width:12px;height:12px;border-radius:50%;background:#46566a;border:2px solid #fff';new maplibregl.Marker({element:d}).setLngLat([p.lng,p.lat]).setPopup(new maplibregl.Popup({offset:10}).setText(p.name)).addTo(m);var dk=Math.hypot((p.lng-cx)*Math.cos(cy*Math.PI/180),p.lat-cy)*111;if(dk<=3)b.extend([p.lng,p.lat])});m.fitBounds(b,{padding:50,maxZoom:15,duration:0});if(window.__t3want)window.__t3go(window.__t3want)};document.head.appendChild(s)};window.__t3go=function(n){var K=window.__t3mk,k=K&&K[n];if(!k){window.__t3want=n;go();return}window.__t3want=null;for(var x in K)K[x].d.style.boxShadow='0 3px 10px #0005';k.d.style.boxShadow='0 0 0 5px #ff6b7f,0 3px 10px #0005';try{window.__t3map.flyTo({center:k.m.getLngLat(),zoom:15,duration:600})}catch(_){}var pp=k.m.getPopup();if(pp&&!pp.isOpen())k.m.togglePopup()};var started=false,go0=go;go=function(){if(started)return;started=true;go0()};document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-mapgo]');if(!t)return;e.preventDefault();var h=document.getElementById('maph');if(h)h.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});window.__t3go(t.getAttribute('data-mapgo'))});if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();go()}},{rootMargin:'300px'});io.observe(el)}else go()})();</script>`;
}

async function cityPage(city0: IndexCity, L: Lang) {
  // City name as people search it in each language (Roma, Londres, München…), from Wikidata labels
  const city: IndexCity = { ...city0, city: cityName(city0, L) };
  const hpRows = await hotelPagesList();
  const hpLive = new Set(hpRows.map((x) => x.slug));
  const hpL = new Map(hpRows.map((x) => [x.slug, hpLangs(x)]));
  const cd = await cityData(city.id);
  if (!cd || cd.hotels?.length !== 3) return null;
  const t = T[L];
  const hs = cd.hotels as [Hotel, Hotel, Hotel];
  const [budget, value, lux] = hs;
  if ((value.offer?.nightly ?? 0) > (lux.offer?.nightly ?? Infinity)) lux.deal = true;
  hs.forEach((h, i) => {
    const k = addrKey(h.address);
    const j = k ? hs.findIndex((x, xi) => xi < i && addrKey(x.address) === k) : -1;
    if (j >= 0) (h as Hotel & { sameAs?: string }).sameAs = label(hs[j]!, L);
  });
  const sights = cd.extras?.sights;
  const hero = cd.extras?.hero;
  const { bySlug, byCountry } = await data();
  const o0 = budget.offer ?? {};
  const sample = budget.candidateCount;
  const cname = countryName(city, L);
  // Homonyms (London UK/Canada, Córdoba, Mérida…): add the country so every city has its own title
  const homonym = (await data()).index.some((x) => x.id !== city.id && (x.city === city0.city || cityName(x, L) === city.city));
  // T31.26: over 60 characters, the list after "(2026):" goes; the city and the year stay
  const title = ((s: string) => (s.replace(/ \| Top3Hotels$/, "").length > 60 ? s.replace(/(\(20\d\d\))\s?:\s.*$/, "$1") : s))(t.title(homonym ? `${city.city}, ${cname}` : city.city));
  const minPrice = Math.min(...hs.map((h) => h.offer?.nightly ?? Infinity));
  // lead with the price only when it is a real hook (reference dates can fall on trade fairs: Munich €570)
  const desc0 = Number.isFinite(minPrice) && minPrice <= 150
    ? cityDescPrice(L, city.city, budget.name, value.name, lux.name, moneyL(minPrice, L), value.booking?.score)
    : t.desc(city.city, cname, budget.name, value.name, lux.name);
  // T3.23: long hotel names would leave a cut description under 110 characters: use the version without names
  const from = Number.isFinite(minPrice) && minPrice <= 150 ? moneyL(minPrice, L) : "";
  const SHORT: Record<Lang, string> = {
    en: `${from ? `From ${from} a night: t` : "T"}he 3 best hotels in ${city.city}, ${cname}: one Budget, one Best Value and one Luxury pick, with Booking.com guest scores and a map.`,
    es: `${from ? `Desde ${from} la noche: l` : "L"}os 3 mejores hoteles de ${city.city}, ${cname}: uno económico, uno calidad-precio y uno de lujo, con notas de Booking.com y mapa.`,
    de: `${from ? `Ab ${from} pro Nacht: d` : "D"}ie 3 besten Hotels in ${city.city}, ${cname}: günstig, Preis-Leistung und Luxus, mit Booking.com-Bewertungen und Karte.`,
    fr: `${from ? `Dès ${from} la nuit : l` : "L"}es 3 meilleurs hôtels de ${city.city}, ${cname} : petit budget, rapport qualité-prix et luxe, avec notes Booking.com et carte.`,
    it: `${from ? `Da ${from} a notte: i` : "I"} 3 migliori hotel di ${city.city}, ${cname}: economico, qualità-prezzo e lusso, con voti di Booking.com e mappa.`,
    pt: `${from ? `Desde ${from} por noite: o` : "O"}s 3 melhores hotéis de ${city.city}, ${cname}: económico, qualidade-preço e luxo, com notas do Booking.com e mapa.`,
    da: `${from ? `Fra ${from} pr. nat: d` : "D"}e 3 bedste hoteller i ${city.city}, ${cname}: billigt, mest for pengene og luksus, med Booking.com-karakterer og kort.`,
  };
  const description = desc0.length > 160 && seoNorm({ L, title: "", description: desc0, path: "/x" }).description.length < 110 ? SHORT[L] : desc0;
  // T22.2/T22.3/T22.14 (ronda 2): cities that already have impressions in Google use the searcher's own words
  const hero22 = isHero22(city.slug);
  const p22: P22[] = hs.map((h) => ({ k: catKey(h), lab: label(h, L), name: h.name, ...(h.booking?.score ? { score: scoreL(h.booking.score, L) } : {}), ...(h.booking?.count ? { reviews: intL(h.booking.count, L) } : {}), ...(h.offer?.nightly ? { price: moneyL(h.offer.nightly, L) } : {}), ...(h.booking?.stars ? { stars: h.booking.stars } : {}), ...(h.coordinates ? { lat: h.coordinates.latitude, lng: h.coordinates.longitude } : {}) }));
  const hq22 = hero22 ? heroQuery22(city.slug, L as never, [city.city, city0.city], homonym) : null;
  const ans22 = hq22 ? heroAnswer22(hq22.phrase, hq22.intent, L as never, p22) : null;
  const title22 = hq22 ? heroTitle22(hq22.phrase, L as never, from) : null;
  const desc22 = hq22 ? heroDesc22(hq22.phrase, L as never, p22, sample ?? 0, fmtDate(cityChecked(hs), L)) : null;
  const areas = [...new Set(hs.map((h) => h.area).filter(Boolean))].join(", ");
  const dates = range(o0.checkin, o0.checkout, L);
  const pageDate = cityChecked(hs);
  const days = [...new Set(hs.map((h) => isoDay(h.booking?.checked)))].sort();
  const checkedText = M[L].live(days.length > 1 ? `${fmtLiveL(days[0]!, L)} – ${fmtLiveL(days[days.length - 1]!, L)}` : fmtLiveL(days[0] ?? pageDate, L));
  const bx = bkx(L);
  const bks = (h: Hotel, sid: string) => bookingLink(h, undefined, undefined, sid, L);
  const ariaH = (h: Hotel) => bx.aria(h.name, [h.booking?.stars ? bx.stars(h.booking.stars) : "", label(h, L)].filter(Boolean).join(", "));
  // T2.11: one Booking.com button per pick next to "At a glance"
  const in1b = `<p class="in1b">${hs.map((h) => (bks(h, "t3city-g") ? `<a class="bkb ${catKey(h)}" href="${esc(bks(h, "t3city-g")!)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="${catKey(h)}" data-p="booking-glance" aria-label="${esc(ariaH(h))}">${esc(label(h, L))}<span aria-hidden="true"> ↗</span></a>` : "")).join("")}</p>`;
  // T2.7: quick booking rows at the end of the page (same reference prices as the cards, no dates)
  const quickBk = `<section class="qbk" aria-labelledby="qbk"><h2 id="qbk">${esc(bx.quick)}</h2><p class="note">${esc(bx.quickLead)}</p><ul>${hs.map((h) => `<li><div><small>${esc(label(h, L))}</small><strong>${esc(h.name)}</strong><span class="m">${h.booking?.score ? `${scoreL(h.booking.score, L)}/10 · ` : ""}${h.offer?.nightly ? `<span data-eur="${h.offer.nightly}"><span class="v">${moneyL(h.offer.nightly, L)}</span></span> ${esc(t.perNight)}` : ""}</span></div>${bks(h, "t3city-q") ? `<a class="bkb" href="${esc(bks(h, "t3city-q")!)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="${catKey(h)}" data-p="booking-quick" aria-label="${esc(ariaH(h))}">${esc(h.offer?.nightly ? t.checkPrice : bx.avail)}<span aria-hidden="true"> ↗</span></a>` : ""}</li>`).join("")}</ul></section>`;
  // T2.19: one link to the whole city on Booking.com (by destination id; no id, no link)
  const allU = bkCityUrl(BK_DEST[city.id] ?? BK_DEST[city.slug], L);
  const allBk = allU ? `<p class="allbk"><a href="${esc(CJ_BOOKING(allU, "t3city-all"))}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="all" data-p="booking-all">${esc(bx.all(city.city))}<span class="sr"> ${esc(bx.newTab)}</span><span aria-hidden="true"> ↗</span></a></p>` : "";
  // T2.45: what the Luxury pick has that the other two do not (stars, guest score, listed facilities)
  const payMore = (() => {
    const others = [budget, value];
    const lines: string[] = [];
    const ls = lux.booking?.stars, os = others.map((h) => h.booking?.stars);
    if (ls && os.every((x) => x && x < ls)) lines.push(bx.stars2(ls, [...new Set(os)].join(` ${({ en: "and", es: "y", de: "und", fr: "et", it: "e", pt: "e", da: "og" } as Record<Lang, string>)[L]} `)));
    const lsc = lux.booking?.score, osc = others.map((h) => h.booking?.score);
    if (lsc && osc.every((x) => x && x < lsc)) lines.push(bx.score2(scoreL(lsc, L), osc.map((x) => scoreL(x, L)).join(" / ")));
    const ot = new Set(others.flatMap((h) => h.extras?.tags ?? []));
    const only = (lux.extras?.tags ?? []).filter((x) => x !== "ac" && !ot.has(x) && t.tags[x]).map((x) => t.tags[x]!.toLowerCase());
    if (only.length) lines.push(bx.has(only.slice(0, 3).join(", ")));
    return lines.length ? `<div class="paymore"><b>${esc(bx.more)}</b>${lines.map((x) => `<p>${esc(x)}</p>`).join("")}</div>` : "";
  })();
  // T3.29: previous / next city of the same country (alphabetical), so no city is left without incoming links
  const sib = [...(byCountry.get(city.cslug) ?? [])].sort((a, b) => cityName(a, L).localeCompare(cityName(b, L), L));
  const si = sib.findIndex((c) => c.slug === city.slug);
  const prevC = sib.length > 1 && si >= 0 ? sib[(si - 1 + sib.length) % sib.length] : undefined;
  const nextC = sib.length > 2 && si >= 0 ? sib[(si + 1) % sib.length] : undefined;
  const cprev = prevC ? `<nav class="cprev" aria-label="${esc(cname)}"><a href="${P(L, "/" + prevC.slug)}" rel="prev">← ${esc(cityName(prevC, L))}</a>${nextC && nextC.slug !== prevC.slug ? `<a href="${P(L, "/" + nextC.slug)}" rel="next">${esc(cityName(nextC, L))} →</a>` : ""}</nav>` : "";
  const ans = (h: Hotel) =>
    // T1.11-T1.12: local number formats; the English guest quotes stay only on English pages
    // T14.28: the hotel name is a short first sentence, the figures follow
    `${h.name}${h.area && h.area.length <= 28 && !/\d/.test(h.area) ? ` (${h.area})` : ""}. ${scoreL(h.booking?.score, L)}/10 · ${intL(h.booking?.count, L)} ${t.reviews} · ${moneyL(h.offer?.nightly, L)} ${t.perNight}${L === "en" && h.extras?.pros?.[0] ? ` · ${t.guestsSay}: “${h.extras.pros[0]}”` : ""}`;
  /* ── Tanda 4: blocks computed from the catalogue only ── */
  const c4 = C4[L];
  const nl = NLOC[L] ?? "en-GB";
  const km1 = (d: number) => d.toLocaleString(nl, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const ctr = { lat: city.lat, lng: city.lng };
  const dC = hs.map((h) => (h.coordinates ? km(ctr, { lat: h.coordinates.latitude, lng: h.coordinates.longitude }) : null));
  const allD = dC.every((d) => d != null);
  const distTxt = (d: number) => (d * 1.25 <= 3 ? c4.walkC(Math.max(1, Math.round(((d * 1.25) / 4.8) * 60))) : c4.kmC(km1(d)));
  const ap = C4DATA.airports[city.id];
  const uniqBest = (v: (number | null | undefined)[], better: (a: number, b: number) => boolean) => {
    const ok = v.map((x, i) => [x, i] as const).filter((x): x is readonly [number, number] => x[0] != null);
    if (ok.length < 3) return -1;
    const b = ok.reduce((a, x) => (better(x[0], a[0]) ? x : a));
    return ok.filter((x) => x[0] === b[0]).length === 1 ? b[1] : -1;
  };
  const iCentral = uniqBest(dC, (a, b) => a < b);
  const iTop = uniqBest(hs.map((h) => h.booking?.score), (a, b) => a > b);
  const iCheap = uniqBest(hs.map((h) => h.offer?.nightly), (a, b) => a < b);
  const x4 = hs.map((h, i) => {
    const lbl = [i === iCentral ? `<span class="c4lbl">📍 ${esc(c4.central)}</span>` : "", i === iTop ? `<span class="c4lbl sc">★ ${esc(c4.topScore)}</span>` : ""].join("");
    const parts: string[] = [];
    if (dC[i] != null) parts.push(distTxt(dC[i]!));
    if (ap && h.coordinates) parts.push("✈ " + c4.airport(String(Math.round(km({ lat: ap.la, lng: ap.lo }, { lat: h.coordinates.latitude, lng: h.coordinates.longitude }))), ap.n, ap.i));
    // T4.36: nearest railway station (Wikidata, CC0), straight line
    const st4 = h.coordinates ? nearestStation(city.id, { lat: h.coordinates.latitude, lng: h.coordinates.longitude }) : null;
    if (st4) parts.push(`🚆 ${tx5(L).station}: ${st4.n}, ${km1(st4.d)} km`);
    const two = h.offer?.nightly ? `<p class="c4dist">${esc(c4.twoN("§", fmtDate(isoDay(h.booking?.checked), L))).replace("§", `<span data-eur="${h.offer.nightly * 2}"><span class="v">${moneyL(h.offer.nightly * 2, L)}</span></span>`)}</p>` : "";
    return { lbl, dist: (parts.length ? `<p class="c4dist">${esc(parts.join(" · "))}</p>` : "") + two };
  });
  const tagged = hs.some((h) => h.extras?.tags?.length);
  const withTag = (k: string) => hs.filter((h) => h.extras?.tags?.includes(k));
  const andL = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} ${c4.and} ${xs[xs.length - 1]}` : xs[0] ?? "");
  // T23.3/T23.6/T23.27/T23.29/T23.37 (7-dic): blocks from the data of the 3 picks
  const h23: H23[] = hs.map((h, i) => ({ k: catKey(h), name: h.name, ...(h.area ? { area: h.area } : {}), ...(h.offer?.nightly ? { price: moneyL(h.offer.nightly, L) } : {}), ...(h.booking?.score ? { score: scoreL(h.booking.score, L) } : {}), ...(dC[i] != null ? { km: km1(dC[i]!) } : {}), ...(h.extras?.loc ? { loc: h.extras.loc, locS: scoreL(h.extras.loc, L) } : {}), pros: h.extras?.pros ?? [], tags: h.extras?.tags ?? [] }));
  const sum23 = summary23(L, h23, iCheap, iTop, iCentral);
  const more23h = more23({ L, city: city.city, cname, ckey: city0.country, hs: h23, iCentral, glossary: "/glossary", method: P(L, "/how-we-choose") });
  const meth23 = ` <a href="${P(L, "/how-we-choose")}">${esc(({ en: "Method", es: "Método", de: "Methode", fr: "Méthode", it: "Metodo", pt: "Método", da: "Metode" } as Record<string, string>)[L] ?? "Method")} →</a>`;
  // T4.1: two-sentence summary
  const sum4 = `<p class="c4sum">${esc(c4.sum(budget.name, budget.offer?.nightly ? "§" : "", value.name, lux.name, lux.booking?.stars === 5, lux.booking?.stars)).replace("§", `<span data-eur="${budget.offer?.nightly ?? ""}"><span class="v">${moneyL(budget.offer?.nightly, L)}</span></span>`)}</p>`;
  // T4.14: how these 3 were chosen, with this city's numbers
  const scs = hs.map((h) => h.booking?.score).filter((x): x is number => x != null);
  const how4 = sample && sample > 3 && scs.length === 3 ? `<details class="c4how"><summary>${esc(c4.howH)}</summary><p>${esc(c4.how(sample, scoreL(Math.min(...scs), L), scoreL(Math.max(...scs), L)))} <a href="/how-we-choose">${esc(t.how)} →</a></p></details>` : "";
  // T4.3: who each one is for
  const fwLine = (h: Hotel, i: number) => {
    const k = catKey(h);
    const p: string[] = [c4.fw[k]];
    if (k === "value" && h.booking?.score && h.booking.count) p.push(c4.fwScore(scoreL(h.booking.score, L), intL(h.booking.count, L)));
    if (k === "lux" && h.booking?.stars) p.push(c4.fwStars(h.booking.stars));
    if (k === "budget" && h.offer?.nightly) p.push(`${moneyL(h.offer.nightly, L)} ${t.perNight}`);
    if (dC[i] != null) p.push(c4.fwCentre(`${km1(dC[i]!)} km`));
    const fac = ["pool", "spa", "parking", "beach"].find((x) => h.extras?.tags?.includes(x));
    if (fac && t.tags[fac]) p.push(c4.fwHas(t.tags[fac]!.toLowerCase()));
    return `<li><b>${esc(label(h, L))}</b><a href="#${k}">${esc(h.name)}</a>: ${esc(p.join(", "))}</li>`;
  };
  const fw4 = `<section class="c4fw" aria-labelledby="c4fw"><h2 id="c4fw">${esc(c4.forWhomH)}</h2><ul>${hs.map(fwLine).join("")}</ul></section>`;
  // T4.7: price by type with the date of the data
  const pr = hs.map((h) => h.offer?.nightly);
  const pLine = (a: Hotel, b: Hotel, pa: number, pb: number) => (pb >= pa ? c4.priceUp(label(a, L), label(b, L), moneyL(pb - pa, L)) : c4.priceDown(label(a, L), label(b, L), moneyL(pa - pb, L)));
  const price4 = pr.every((x) => x) ? `<section aria-labelledby="c4pr"><h2 id="c4pr">${esc(c4.priceH)}</h2><p>${esc(pLine(budget, value, pr[0]!, pr[1]!))} ${esc(pLine(value, lux, pr[1]!, pr[2]!))}</p><p class="note">${esc(c4.priceDate(updated0()))}${meth23}</p></section>` : "";
  function updated0() { return fmtDate(pageDate, L); }
  // T4.8: facilities table, only from listed tags
  const FAC = ["pool", "spa", "gym", "parking", "breakfast", "pets", "family"];
  const fac4 = tagged ? `<section aria-labelledby="c4fac"><h2 id="c4fac">${esc(c4.facH)}</h2><div class="tablewrap"><table class="c4fac"><thead><tr><th>${esc(c4.hotel)}</th>${FAC.map((k) => `<th>${esc(t.tags[k] ?? k)}</th>`).join("")}</tr></thead><tbody>${hs.map((h) => `<tr><td><a href="#${catKey(h)}">${esc(h.name)}</a></td>${FAC.map((k) => `<td>${h.extras?.tags?.length ? (h.extras.tags.includes(k) ? '<span aria-label="✓">✓</span>' : "–") : ""}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="note">${esc(c4.facNote)}${meth23}</p></section>` : "";
  // T4.16 / T4.17: by car, with children
  const park = withTag("parking"), fam = withTag("family");
  const car4 = park.length ? `<section aria-labelledby="c4car"><h2 id="c4car">🚗 ${esc(c4.carH)}</h2><p>${esc(c4.car)} ${park.map((h) => `<a href="#${catKey(h)}">${esc(h.name)}</a>`).join(", ")}.</p></section>` : "";
  const kids4 = fam.length ? `<section aria-labelledby="c4kid"><h2 id="c4kid">👨‍👩‍👧 ${esc(c4.kidsH)}</h2><p>${esc(c4.kids)} ${fam.map((h) => `<a href="#${catKey(h)}">${esc(h.name)}</a>`).join(", ")}.</p><p class="note"><a href="${P(L, "/lists/family")}">${esc(c4.kidsMore)} →</a></p></section>` : "";
  // T4.21: homonyms
  const homs = homonym ? (await data()).index.filter((x) => x.id !== city.id && (x.city === city0.city || cityName(x, L) === city.city)) : [];
  const hom4 = homs.length ? `<p class="c4hom">${homs.map((x) => `<a href="${P(L, "/" + x.slug)}">${esc(c4.homonym(cityName(x, L), countryName(x, L)))}</a>`).join(" · ")}</p>` : "";
  // T4.23: cities of the same country with a similar Best Value price
  const vp = value.offer?.nightly;
  const sim = vp
    ? (await Promise.all((byCountry.get(city.cslug) ?? []).filter((c) => c.slug !== city.slug).slice(0, 60).map(async (c) => ({ c, p: ((await cityData(c.id))?.hotels as Hotel[] | undefined)?.find((h) => h.category === "Best Value")?.offer?.nightly }))))
        .filter((x): x is { c: IndexCity; p: number } => Boolean(x.p))
        .sort((a, b) => Math.abs(a.p - vp) - Math.abs(b.p - vp))
        .slice(0, 4)
    : [];
  const sim4 = sim.length >= 2 ? `<section aria-labelledby="c4sim"><h2 id="c4sim">${esc(c4.similarH(cname))}</h2><ul class="grid">${sim.map((x) => `<li><a href="${P(L, "/" + x.c.slug)}">${esc(cityName(x.c, L))} <span>${esc(label(value, L))} · ${moneyL(x.p, L)}</span></a></li>`).join("")}</ul></section>` : "";
  // T23.23/T23.24/T23.10 (adelantado en T22): price against the country, cheaper city nearby, official website
  const avg3 = (hh: Hotel[] | undefined) => { const p = (hh ?? []).map((h) => h.offer?.nightly).filter((x): x is number => Boolean(x)); return p.length === 3 ? (p[0]! + p[1]! + p[2]!) / 3 : 0; };
  const cAvgs = await Promise.all((byCountry.get(city.cslug) ?? []).slice(0, 150).map(async (c) => avg3((await cityData(c.id))?.hotels as Hotel[] | undefined)));
  const bp23 = budget.offer?.nightly;
  const cheaper23 = bp23 && city.lat
    ? (await Promise.all(city.near.map((s) => bySlug.get(s)).filter((c): c is IndexCity => Boolean(c && c.lat)).map(async (c) => ({ c, d: km({ lat: city.lat, lng: city.lng }, { lat: c.lat, lng: c.lng }), p: ((await cityData(c.id))?.hotels as Hotel[] | undefined)?.find((h) => h.category === "Budget")?.offer?.nightly }))))
        .filter((x) => x.p && x.d <= 100 && x.p <= bp23 * 0.85)
        .sort((a, b) => a.p! - b.p!)[0]
    : undefined;
  const ctx23 = context23({ meth: meth23, L: L as never, slug: city.slug, city: city.city, cname, chref: P(L, "/country/" + city.cslug), money: (n) => moneyL(n, L), avg: avg3(hs), countryAvgs: cAvgs, cheaper: cheaper23 ? { name: cityName(cheaper23.c, L), href: P(L, "/" + cheaper23.c.slug), km: cheaper23.d, price: cheaper23.p! } : null });
  // T4.38: route between the three hotels
  const co = hs.filter((h) => h.coordinates).map((h) => `${h.coordinates!.latitude},${h.coordinates!.longitude}`);
  const route4 = co.length === 3 ? `<p class="note"><a href="https://www.google.com/maps/dir/?api=1&amp;origin=${co[0]}&amp;destination=${co[2]}&amp;waypoints=${co[1]}" target="_blank" rel="noopener nofollow">🗺 ${esc(c4.route)}<span aria-hidden="true"> ↗</span></a></p>` : "";
  // T4.39: events in this city
  const ev4 = EVENTS.filter((e) => e.city === city.slug);
  const events4 = ev4.length ? `<section aria-labelledby="c4ev"><h2 id="c4ev">${esc(c4.eventsH(city.city))}</h2><ul class="grid">${ev4.map((e) => `<li><a href="/lists/${e.slug}">${esc(e.name)} <span>${esc(nextEd(e) ? evRange(nextEd(e)!, L) : e.when)}</span></a></li>`).join("")}</ul></section>` : "";
  // T4.42: local currency with the ECB reference rate
  const lc = localCurrency(city.cc);
  const cur4 = lc ? ` ${c4.cur(moneyL(100, L), new Intl.NumberFormat(nl, { style: "currency", currency: lc.cur, maximumFractionDigits: 0 }).format(100 * lc.rate), lc.cur, fmtDate(lc.date, L))}` : "";
  // T4.27: copy summary
  const copyTxt = `${t.h1(city.city)}\n${hs.map((h) => `${label(h, L)}: ${h.name}${h.booking?.score ? ` (${scoreL(h.booking.score, L)}/10)` : ""}${h.offer?.nightly ? `, ${moneyL(h.offer.nightly, L)} ${t.perNight}` : ""}`).join("\n")}\n${SITE}${P(L, `/${city.slug}`)}`;
  const copy4 = `<button type="button" data-c4copy="${esc(copyTxt)}" data-done="${esc(c4.copied)}">📋 ${esc(c4.copy)}</button>`;
  // T4.45: next step
  const next4 = `<section aria-labelledby="c4nx"><h2 id="c4nx">${esc(c4.nextH)}</h2><div class="c4row"><a href="#hotels">♡ ${esc(c4.nextSave)}</a><button type="button" data-copy="${esc(SITE + P(L, `/${city.slug}`))}" data-done="${esc(xt0().copied)}">↗ ${esc(c4.nextShare)}</button><a href="${P(L, `/country/${city.cslug}`)}">${esc(c4.nextCountry(cname))} →</a></div></section>`;
  function xt0() { return X[L]; }
  // T14.1/T14.19/T14.39/T14.40: quotable paragraph and question headings answered in the first sentence (country and units included)
  const p14 = hs.map((h) => ({ k: catKey(h) as "budget" | "value" | "lux", lab: label(h, L), name: h.name, ...(h.area ? { area: h.area } : {}), ...(h.booking?.score ? { score: h.booking.score } : {}), ...(h.booking?.count ? { reviews: h.booking.count } : {}), ...(h.booking?.stars ? { stars: h.booking.stars } : {}), ...(h.offer?.nightly ? { nightly: h.offer.nightly } : {}), checked: isoDay(h.booking?.checked) || pageDate }));
  const cite14b = cite14(L, city.city, cname, p14, pageDate);
  const faq: [string, string][] = [
    [t.faq.budget(city.city), answer14(L, city.city, cname, p14[0]!)],
    [t.faq.value(city.city), answer14(L, city.city, cname, p14[1]!)],
    [t.faq.lux(city.city), answer14(L, city.city, cname, p14[2]!)],
    // T14.28: street addresses stored as "area" would make a long first sentence; keep only area names
    [t.faq.where(city.city), t.faq.whereA([...new Set(hs.map((h) => h.area).filter((a): a is string => Boolean(a) && a!.length <= 28 && !/\d/.test(a!)))].join(", ") || city.city)],
    [t.faq.live, t.faq.liveA(dates, `${({ en: "on", es: "el", de: "am", fr: "le", it: "il", pt: "em", da: "den" } as Record<Lang, string>)[L]} ${fmtDate(pageDate, L)}`)],
  ];
  // T22.10: the searcher's question first in the visible FAQ (and in FAQPage)
  if (ans22 && hq22) {
    const f22 = heroFaq22(hq22.intent, L as never, city.city, ans22.text);
    if (f22 && !faq.some(([q]) => q === f22[0])) faq.splice(3, 0, f22);
  }
  // T4.10: data-only questions (cheapest, best score, five stars, closest to the centre, pool, parking)
  if (iCheap >= 0 && iCheap !== 0) faq.push([c4.faqCheap(city.city), ans(hs[iCheap]!)]);
  else if (iCheap === 0) faq.push([c4.faqCheap(city.city), ans(budget)]);
  if (iTop >= 0) faq.push([c4.faqTop(city.city), ans(hs[iTop]!)]);
  { const fl23 = faqLoc23(L, city.city, h23); if (fl23) faq.push(fl23); } // T23.19: the location question in FAQPage
  faq.push([c4.faqFive(city.city), lux.booking?.stars === 5 ? c4.faqFiveA(lux.name) : c4.faqNoFive(city.city)]);
  if (allD && iCentral >= 0) faq.push([c4.faqCentre(city.city), c4.faqCentreA(hs[iCentral]!.name, `${km1(dC[iCentral]!)} km`)]);
  if (tagged) {
    const pool = withTag("pool").map((h) => h.name);
    faq.push([c4.faqPool(city.city), pool.length ? c4.faqList(andL(pool)) : c4.faqNone]);
    faq.push([c4.faqPark(city.city), park.length ? c4.faqList(andL(park.map((h) => h.name))) : c4.faqNone]);
  }
  const xt = X[L];
  const updated = fmtDate(pageDate, L);
  const sameArea = new Set(hs.map((h) => h.area)).size === 1 && Boolean(hs[0]!.area);
  const areaBlock = (sameArea
    ? `<section aria-labelledby="where"><h2 id="where">${esc(xt.whereStay(city.city))}</h2><p class="lead" style="margin-bottom:18px">${esc(xt.whereSame(hs[0]!.area!))}</p><div class="areas"><div class="area"><h3>${esc(hs[0]!.area!)}</h3>${hs.map((h, i) => `<p><b>${esc(label(h, L))}</b>: <a href="#${catKey(h)}">${esc(h.name)}</a>${walkText(h, sights, L) ? ` · ${esc(walkText(h, sights, L))}` : ""} · ${esc(bestFor(h, i, L, sights).join(", "))}</p>`).join("")}</div></div></section>`
    : `<section aria-labelledby="where"><h2 id="where">${esc(xt.whereStay(city.city))}</h2><p class="lead" style="margin-bottom:18px">${esc(xt.whereLead)}</p><div class="areas">${hs
    .map((h, i) => {
      const w = walkMinutes(h, sights);
      const wt = walkText(h, sights, L);
      return `<div class="area ${catKey(h)}"><p class="eyebrow">${esc(label(h, L))}</p><h3>${esc(h.area || city.city)}</h3><p><a href="#${catKey(h)}">${esc(h.name)}</a>${wt ? ` · ${esc(wt)}` : ""}</p><p style="margin-top:6px">${esc(xt.bestFor)}: ${esc(bestFor(h, i, L, sights).join(", "))}${w ? "" : ""}</p></div>`;
    })
    .join("")}</div></section>`) + cityTools38(L, city.slug, cityName(city, L)); // T38.27: links from the city to the tools
  const near = city.near.map((s) => bySlug.get(s)).filter(Boolean) as IndexCity[];
  const y = Y[L];
  const aps = Object.entries(await airports()).filter(([, a]) => a.dest.some(([id]) => id === city.id));
  const flights = aps.length && L === "da"
    ? `<p class="flights"><span>✈ ${esc(y.flights)}</span>${aps.map(([k, a]) => `<a href="${P(L, `/from/${k}`)}">${esc(a.name)} (${esc(a.iata)})</a>`).join("")}</p>`
    : "";
  const in1 = `<p class="in1h">${esc(y.in1)}</p><div class="in1">${hs.map((h) => `<a class="${catKey(h)}" href="#${catKey(h)}"><small>${esc(label(h, L))}</small><strong>${esc(h.name)}</strong><span>${h.booking?.score ? scoreL(h.booking.score, L) + "/10 · " : ""}<span data-eur="${h.offer?.nightly ?? ""}"><span class="v">${moneyL(h.offer?.nightly, L)}</span></span> ${esc(t.perNight)}</span></a>`).join("")}</div>`;
  const jump = `<nav class="jump" aria-label="${esc(y.jHotels)}"><a href="#hotels">${esc(y.jHotels)}</a><a href="#where">${esc(y.jWhere)}</a><a href="#maph">${esc(y.jMap)}</a><a href="#cmp">${esc(y.jCompare)}</a><a href="#faq">${esc(y.jFaq)}</a></nav>`;
  const curSel = `<label>${esc(y.currency)}<select data-cur aria-label="${esc(y.currency)}">${["EUR", "GBP", "USD", "DKK", "SEK", "NOK", "CHF"].map((c) => `<option>${c}</option>`).join("")}</select></label>`;
  const guestSel = `<label>${esc(y.guests)}<select name="adults">${[1, 2, 3, 4, 5, 6].map((n) => `<option${n === 2 ? " selected" : ""}>${n}</option>`).join("")}</select></label><label>${esc(y.rooms)}<select name="rooms">${[1, 2, 3, 4].map((n) => `<option>${n}</option>`).join("")}</select></label>`;
  const embed = `<iframe src="${SITE}/embed/${city.slug}" width="100%" height="420" style="border:0;border-radius:16px;max-width:720px" loading="lazy" title="Top 3 hotels in ${city.city} · Top3Hotels"></iframe>`;
  const same = (byCountry.get(city.cslug) ?? []).filter((c) => c.slug !== city.slug).slice(0, 24);
  const path = `/${city.slug}`;
  const image = heroOg22(city.slug) ?? hero?.img ?? hs.find((h) => h.gallery?.[0]?.src)?.gallery?.[0]?.src; // T22.28: OG with the 3 picks for hero cities
  const reg12 = regionOf(city.slug); // T12.3: region in the breadcrumb in all 7 languages (26-nov 19:15)
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") },
        {
          "@type": "ListItem",
          position: 2,
          name: cname,
          item: `${SITE}${P(L, `/country/${city.cslug}`)}`,
        },
        // T12.3: region between country and city (en/es, where the region page exists)
        ...(reg12 ? [{ "@type": "ListItem", position: 3, name: reg12.name, item: `${SITE}${P(L, `/regions/${reg12.slug}`)}` }] : []),
        { "@type": "ListItem", position: reg12 ? 4 : 3, name: city.city, item: SITE + P(L, path) },
      ],
    },
    // T13.30/T13.25/T13.35/T13.38/T13.20: the page is about the city (localized name, Wikidata, region and country) and its main entity is the list of picks
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": SITE + P(L, path) + "#webpage",
      url: SITE + P(L, path),
      name: t.h1(city.city),
      inLanguage: L,
      isAccessibleForFree: true,
      ...(pageDate ? { dateModified: pageDate } : {}),
      mainEntity: { "@id": SITE + P(L, path) + "#picks" },
      about: {
        "@type": "City",
        "@id": idCity(city.slug),
        name: cityName(city, L),
        ...(cityName(city, L) !== city.city ? { alternateName: city.city } : {}),
        url: SITE + P(L, path),
        ...(wdCity(city.slug) ? { sameAs: wdCity(city.slug) } : {}),
        ...(city.lat ? { geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lng } } : {}),
        containedInPlace: reg12
          ? { "@type": "AdministrativeArea", name: reg12.name, url: `${SITE}${P(L, `/regions/${reg12.slug}`)}`, containedInPlace: { "@type": "Country", "@id": idCountry(city.cslug), name: cname, url: `${SITE}${P(L, `/country/${city.cslug}`)}`, ...(wdCountry(city.cc) ? { sameAs: wdCountry(city.cc) } : {}) } }
          : { "@type": "Country", "@id": idCountry(city.cslug), name: cname, url: `${SITE}${P(L, `/country/${city.cslug}`)}`, ...(wdCountry(city.cc) ? { sameAs: wdCountry(city.cc) } : {}) },
      },
      // T13.28: hasPart (the city's filter pages) is filled by ld13 from the "Filter by facility" chips on the page
      speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", ".in1"] },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": SITE + P(L, path) + "#picks",
      name: t.h1(city.city),
      dateModified: pageDate,
      author: { "@type": "Organization", name: "Top3Hotels", url: SITE },
      numberOfItems: 3,
      itemListElement: hs.map((h, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${label(h, L)}: ${h.name}`,
        item: {
          "@type": "Hotel",
          // T13.33: same @id as on the hotel page when it exists
          ...(hpLive.has(hotelSlug(h.name, city.slug)) ? { "@id": idHotel(hotelSlug(h.name, city.slug)), url: SITE + P(hpL.get(hotelSlug(h.name, city.slug))?.includes(L) ? L : "en", `/hotel/${hotelSlug(h.name, city.slug)}`) } : {}),
          name: h.name,
          // T13.2/T13.4: facilities the property lists on Booking.com (petsAllowed added in ld13 only when "Pets allowed" is listed)
          ...((h.extras?.tags ?? []).some((x) => TAG_AMENITY[x]) ? { amenityFeature: (h.extras?.tags ?? []).filter((x) => TAG_AMENITY[x]).map((x) => ({ "@type": "LocationFeatureSpecification", name: amenTag32(x, L) ?? TAG_AMENITY[x], value: true })), ...((h.extras?.tags ?? []).includes("pets") ? { petsAllowed: true } : {}) } : {}),
          address: {
            "@type": "PostalAddress",
            streetAddress: h.address,
            addressLocality: city.city,
            addressCountry: city.cc || city.country,
          },
          // T13.34 (adelantado en T12): the hotel is in the city
          containedInPlace: { "@id": idCity(city.slug) },
          ...(h.coordinates
            ? {
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: h.coordinates.latitude,
                  longitude: h.coordinates.longitude,
                },
              }
            : {}),
          ...(h.booking?.stars
            ? { starRating: { "@type": "Rating", ratingValue: h.booking.stars } }
            : {}),
          ...(h.offer?.nightly
            ? { priceRange: priceRange32(L, moneyL(h.offer.nightly, L), typeof h.booking?.checked === "string" ? h.booking.checked : undefined) }
            : {}),
          ...(h.gallery?.[0]?.src ? { image: h.gallery[0].src } : {}),
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ];
  const body = `<style>${C4_CSS}${hero22 ? CSS22 : ""}${CSS23}${CSS25}</style><span hidden data-c4live data-s="${esc(c4.saved)}" data-r="${esc(c4.removed)}"></span><p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › <a href="${P(L, `/country/${city.cslug}`)}">${flag(city.cc) ? `<span class="c4flag" aria-hidden="true">${flag(city.cc)}</span>` : ""}${esc(cname)}</a> › ${reg12 ? `<a href="${P(L, `/regions/${reg12.slug}`)}">${esc(reg12.name)}</a> › ` : ""}${esc(city.city)}</p>${hom4}
<div class="hero${hero?.img ? "" : " noimg"}">${hero?.img ? `<img src="/api/img/${esc(city.id)}/big" srcset="/api/img/${esc(city.id)}/small 500w, /api/img/${esc(city.id)}/mid 960w, /api/img/${esc(city.id)}/big 1280w" sizes="(max-width: 960px) 100vw, 1180px" alt="${esc(`${city.city}, ${cname} (Wikimedia Commons)`)}" width="1280" height="850" loading="eager" fetchpriority="high" onerror="this.onerror=null;this.src='/api/img/${esc(city.id)}/orig'">` : ""}
<div class="in"><p class="eyebrow">${esc(cname)} · Top 3</p><h1>${esc(t.h1(homs.length ? `${city.city}, ${cname}` : city.city))}<em>.</em></h1>${ans22 ? "" : `<p class="lead">${esc(t.lead(sample))}</p>`}${ans22 ? `<p class="lead answer q22">${ans22.html}</p>` : `<p class="lead answer">${esc(description)}</p>`}</div>${hero?.page ? `<small>${esc(t.photo)}: <a href="${esc(hero.page)}" rel="nofollow noopener" target="_blank">Wikimedia Commons</a></small>` : ""}</div>
${hero22 ? in1.replace(`<p class="in1h">${esc(y.in1)}</p>`, `<p class="in1h qa22h">${esc(quickH22(L as never))}</p>`) : ""}${await nearIntro(city.slug, L).catch(() => "")}${localLangLink(city.cc, city.slug, L)}<p class="byline"><span class="ok">${esc(xt.reviewed(updated))}</span><!--rt23--><span class="ok">${esc(xt.independent)}</span><span class="ok">${esc(xt.noPaid)}</span><a class="ok t15meth" href="${P(L, "/how-we-choose")}">${esc(({ en: "Public method", es: "Método público", de: "Öffentliche Methode", fr: "Méthode publique", it: "Metodo pubblico", pt: "Método público", da: "Offentlig metode" } as Record<Lang, string>)[L])} →</a></p>${sum23}${cite14b}${noStay15(L, city.slug)}${flights}${hero22 ? "" : in1}${in1b}${how4}${allBk}${hero22 ? heroNeighbour22(near.map((c) => ({ slug: c.slug, name: cityName(c, L), href: P(L, "/" + c.slug), ...(c.lat && city.lat ? { km: km({ lat: city.lat, lng: city.lng }, { lat: c.lat, lng: c.lng }) } : {}) })), L as never) : ""}${jump}<span hidden data-track="${esc(JSON.stringify({ s: city.slug, c: city.city }))}"></span>
<form class="plan" action="/" method="get"><input type="hidden" name="city" value="${esc(city.slug)}"><label>${esc(t.checkIn)}<input type="date" name="checkin"></label><label>${esc(t.checkOut)}<input type="date" name="checkout"></label>${guestSel}${curSel}<button class="btn" type="submit" data-t="dates_submit" data-city="${esc(city.slug)}">${esc(t.seeDates)}</button><div class="quick"><span>${esc(xt.quick)}:</span><button type="button" data-quick="-1">${esc(xt.thisWeekend)}</button><button type="button" data-quick="-2">${esc(xt.nextWeekend)}</button><button type="button" data-quick="30">${esc(xt.inAMonth)}</button></div></form>
<p class="t3dn" hidden data-datesnote role="status">${esc(bx.datesOn)}</p>
<div class="cards" id="hotels" data-t25t="${esc(tableAria25(L))}">${hs.map((h, i) => card(h, city, i, L, sights, hero?.img ? `/api/img/${city.id}/big` : undefined, hpLive.has(hotelSlug(h.name, city.slug)) ? P(hpL.get(hotelSlug(h.name, city.slug))?.includes(L) ? L : "en", `/hotel/${hotelSlug(h.name, city.slug)}`) : undefined, h === lux ? payMore : h === budget ? budgetLose15(L, budget, value) : "", x4[i])).join("")}</div>
<p class="c4row c4cmp"><a href="#cmp">⇄ ${esc(c4.cmp3)}</a></p>
<section class="c4ref" aria-labelledby="c4ref"><h2 id="c4ref">${esc(c4.refineH)}</h2><p class="more-links" style="margin:14px 0 4px;font-size:15px"><a href="#cmp">${({ es: "Comparar los tres hoteles", de: "Die drei Hotels im Vergleich", fr: "Comparer les trois hôtels", it: "Confronta i tre hotel", pt: "Comparar os três hotéis", da: "Sammenlign de tre hoteller" } as Record<string, string>)[L] ?? "Compare the three hotels side by side"}</a>${(sights ?? []).length ? ` · ${({ es: "Hoteles cerca de", de: "Hotels in der Nähe von", fr: "Hôtels près de", it: "Hotel vicino a", pt: "Hotéis perto de", da: "Hoteller nær" } as Record<string, string>)[L] ?? "Hotels near"}:${(sights ?? []).slice(0, 6).map((x: { name: string }) => `<a href="${P(GROWTH_LANGS.includes(L) ? L : "en", `/near/${city.slug}/${x.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`)}">${esc(x.name)}</a>`).join(", ")}` : ""}</p>${GROWTH_LANGS.includes(L) ? voteWidget(L, city.slug) : ""}
${filterChips({ slug: city.slug, id: city.id, L, gym: Boolean(gymLink(city.id, city.slug, L)), pool: Boolean(poolLink(city.id, city.slug, L)) })}</section><aside class="curator"><span class="av" aria-hidden="true">CO</span><div><h3>${esc(M[L].curatorT)}</h3><p>${esc(M[L].curatorB)}</p><p style="margin-top:6px"><a href="/how-we-choose">${esc(M[L].how)} →</a><a href="${P(L, "/affiliate-disclosure")}">${esc(M[L].money)} →</a></p></div></aside>${guideFor(city.slug, L) ? `<p class="note" style="margin:14px 0"><a href="${P(L, `/guides/${guideFor(city.slug, L)!.slug}`)}">📖 ${esc(guideFor(city.slug, L)!.h1)}: ${esc(GX[L].cityLink)} →</a></p>` : ""}
<p class="note">${esc(t.refRate)}: ${esc(dates)}, ${esc(({ es: "2 adultos, 1 habitación", de: "2 Erwachsene, 1 Zimmer", fr: "2 adultes, 1 chambre", it: "2 adulti, 1 camera", pt: "2 adultos, 1 quarto", da: "2 voksne, 1 værelse" })[L] || "2 adults, 1 room")} · ${esc(checkedText)}.${esc(cur4)}</p>
<div class="sharebar"><span>${esc(xt.share)}:</span>${copy4}<button type="button" data-shareimg="${esc(JSON.stringify({ slug: city.slug, city: city.city, t1: share31(L), url: `top3hotels.com${P(L, "/" + city.slug)}`, h: hs.map((h) => ({ k: catKey(h), l: label(h, L), n: h.name, s: `${h.booking?.score ? scoreL(h.booking.score, L) + "/10 · " : ""}${moneyL(h.offer?.nightly, L)} ${t.perNight}` })) }))}">📸 ${esc(M[L].shareImg)}</button><a href="https://wa.me/?text=${encodeURIComponent(t.h1(city.city) + " " + SITE + P(L, path))}" target="_blank" rel="noopener" data-t="share" data-p="whatsapp">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE + P(L, path))}" target="_blank" rel="noopener" data-t="share" data-p="facebook">Facebook</a><a href="https://x.com/intent/post?url=${encodeURIComponent(SITE + P(L, path))}&amp;text=${encodeURIComponent(t.h1(city.city))}" target="_blank" rel="noopener" data-t="share" data-p="x">X</a><button type="button" data-copy="${esc(SITE + P(L, path))}" data-done="${esc(xt.copied)}">${esc(xt.copyLink)}</button><a href="mailto:?subject=${encodeURIComponent(t.h1(city.city))}&amp;body=${encodeURIComponent(hs.map((h) => `${label(h, L)}: ${h.name} (${scoreL(h.booking?.score, L)}/10, ${moneyL(h.offer?.nightly, L)} ${t.perNight})`).join("\n") + "\n\n" + SITE + P(L, path))}" data-t="share" data-p="email">✉ ${esc(xt.emailMe)}</a></div>
${filmingBlock(city, L)}
${guideBlock(city, L)}
${areaBlock}
${fw4}${price4}${ctx23}${more23h}${fac4}${car4}${kids4}
<section aria-labelledby="maph"><h2 id="maph">${esc(t.map)}</h2>${hero22 ? heroMap22(p22, city, L as never, city.city) : ""}<div id="map" role="img" aria-label="${esc(t.mapHint)}"></div><div class="legend"><span><i style="background:#1f7a5a"></i>${esc(t.cat.Budget)}</span><span><i style="background:#d83b51"></i>${esc(t.cat["Best Value"])}</span><span><i style="background:#b8860b"></i>${esc(label(lux, L))}</span>${sights?.length ? `<span><i style="background:#46566a"></i>${esc(sights.map((s) => s.name).join(" · "))}</span>` : ""}</div>${route4}</section>
<section aria-labelledby="cmp"><h2 id="cmp">${esc(t.compared(city.city))}</h2><div class="tablewrap"><table><thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join("")}${allD ? `<th>${esc(c4.toCentre)}</th>` : ""}</tr></thead><tbody>
${hs.map((h, i) => `<tr><td>${esc(label(h, L))}</td><td>${bks(h, "t3city-t") ? `<a href="${esc(bks(h, "t3city-t")!)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="${catKey(h)}" data-p="booking-table" aria-label="${esc(ariaH(h))}">${esc(h.name)}<span aria-hidden="true"> ↗</span></a>` : esc(h.name)}</td><td>${esc(h.area ?? "")}</td><td>${h.booking?.stars ?? "–"}</td><td${i === iTop ? ' class="win"' : ""}>${h.booking?.score != null ? scoreL(h.booking.score, L) : "–"} (${intL(h.booking?.count, L)})</td><td${i === iCheap ? ' class="win"' : ""}>${moneyL(h.offer?.nightly, L)}</td>${allD ? `<td${i === iCentral ? ' class="win"' : ""}>${km1(dC[i]!)} km</td>` : ""}</tr>`).join("")}
</tbody></table></div>${chart16(hs.map((h) => [/* T22.34: cut on a word, never "Upscale alternat" */ label(h, L).length > 16 ? label(h, L).slice(0, 16).replace(/\s+\S*$/, "") + "…" : label(h, L), catKey(h), h.booking?.score] as [string, string, number | undefined]), allD ? dC.map((d) => Math.round(d * 10) / 10) : null, L)}<p class="note">${esc(c4.scale)}${ap ? ` ${esc(c4.srcAir)}` : ""}${ap && (AIRWEB as Record<string, string>)[ap.i] ? ` <a href="${esc((AIRWEB as Record<string, string>)[ap.i])}" target="_blank" rel="nofollow noopener">${esc(({ en: "Official website", es: "Web oficial", de: "Offizielle Website", fr: "Site officiel", it: "Sito ufficiale", pt: "Site oficial", da: "Officiel hjemmeside" } as Record<string, string>)[L] ?? "Official website")}: ${esc(ap.n)}<span aria-hidden="true"> ↗</span></a>` : ""}${x4.some((x) => x.dist.includes("🚆")) ? ` ${esc(tx5(L).stNote)}` : ""}</p></section>
${qa14(L, faq.slice(0, 3))}
<section aria-labelledby="faq"><h2 id="faq">${esc(t.faqTitle(city.city))}</h2>${faq25(faq.slice(3) as [string, string][], esc)}</section>
${events4}${guides36City(city.slug, L)}${sim4}${next4}${await regionLine(city.slug, L).catch(() => "")}${await acrossBorder(city.slug, L).catch(() => "")}
<section aria-labelledby="how"><h2 id="how">${esc(t.howTitle)}</h2><p class="lead">${esc(t.howText)} <a href="/how-we-choose">${esc(t.how)} →</a></p></section>
<section aria-labelledby="src"><h2 id="src">${esc(xt.sources)}</h2><p class="sources">${esc(xt.sourcesText)} ${esc(checkedText)}.</p>${sources23(L, city0.country, { wd: ctx23.includes("(Wikidata)"), photo: Boolean(hero?.page), map: true })}
<div class="forhotels"><h3 class="serif" style="font-size:22px;margin:0 0 6px">${esc(xt.badgeQ)}</h3><p style="margin:0;font-size:14px;color:var(--muted)">${esc(xt.badgeHow)}</p>${hs.map((h) => `<p style="margin:12px 0 0;font-weight:600">${esc(h.name)}</p><code>${esc(`<a href="${SITE}${P(L, "/" + city.slug)}" target="_blank" rel="noopener" title="${BADGE31[L](label(h, L), city.city)}"><img src="${SITE}/badge/${city.slug}/${catKey(h)}.svg" width="180" height="60" alt="${BADGE31[L](label(h, L), city.city)} 2026"></a>`)}</code>`).join("")}<p style="margin:0;font-size:13px"><a href="/partners">${esc(xt.forHotels)} →</a></p><h3 class="serif" style="font-size:22px;margin:22px 0 6px">${esc(y.embedTitle)}</h3><p style="margin:0;font-size:14px;color:var(--muted)">${esc(y.embedHow)} <a href="/embed/${esc(city.slug)}" target="_blank" rel="noopener">Preview ↗</a></p><code>${esc(embed)}</code></div></section>
${near.length ? `<section aria-labelledby="near"><h2 id="near">${esc(t.near(city.city))}</h2><div class="near25" tabindex="0" role="region" aria-label="${esc(nearAria25(L))}"><ul class="grid">${near.map((c) => `<li><a href="${P(L, "/" + c.slug)}">${esc(cityName(c, L))} <span>${esc(countryName(c, L))}</span></a></li>`).join("")}</ul></div><p class="note" style="margin-top:14px">${esc(y.compareWith(cityName(city, L)))}: ${POPULAR.filter((s) => s !== city.slug).slice(0, 6).map((s) => bySlug.get(s)).filter((c): c is IndexCity => Boolean(c)).map((c) => `<a href="${P(L, `/compare/${city.slug}/${c.slug}`)}">${esc(cityName(c, L))}</a>`).join(" · ")}</p></section>` : ""}
${hotelsBlock(city, L)}
<section hidden data-recent><h2>${esc(y.js["recent"]!)}</h2><div class="chipsrow"></div></section>
${newsBlock(L)}
${same.length ? `<section aria-labelledby="more"><h2 id="more">${esc(t.moreIn(cname))}</h2><ul class="grid">${same.map((c) => `<li><a href="${P(L, "/" + c.slug)}">${esc(cityName(c, L))}</a></li>`).join("")}</ul><p class="note"><a href="${P(L, `/country/${city.cslug}`)}">${esc(t.allIn(cname))}</a></p></section>` : ""}
${cprev}${quickBk}<a class="top23" href="#">↑ ${esc(({ en: "Back to top", es: "Volver arriba", de: "Nach oben", fr: "Haut de page", it: "Torna su", pt: "Voltar ao topo", da: "Til toppen" } as Record<string, string>)[L] ?? "Back to top")}</a>${((g, pl) => (g || pl ? `<div class="notfit"><p>${esc(bx.none(city.city))}</p>${g}${pl}</div>` : ""))(gymLink(city.id, city.slug, L, city.city), poolLink(city.id, city.slug, L, city.city))}
<div class="sticky">${bks(value, "t3city-s") ? `<a class="btn coral" href="${esc(bks(value, "t3city-s")!)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="value" data-p="booking-sticky" aria-label="${esc(bx.aria(value.name, label(value, L)))}">★ ${esc(t.checkPrice)}</a>` : ""}</div>
<nav class="sticky3" aria-label="${esc(bx.quick)}">${hs.map((h) => (bks(h, "t3city-s3") ? `<a class="${catKey(h)}" href="${esc(bks(h, "t3city-s3")!)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="${catKey(h)}" data-p="booking-sticky3"><span>${esc(stickyLabel31(catKey(h), L, label(h, L)))}</span><b data-eur="${h.offer?.nightly ?? ""}"><span class="v">${moneyL(h.offer?.nightly, L)}</span></b></a>` : "")).join("")}</nav>${JS25}`;
  // T23.39 (adelantado en T22): reading time of the visible text (220 words a minute), shown in the byline
  const words23 = body.replace(/<(script|style|svg|code|form|nav)[^>]*>[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w)).length;
  const rt23 = Math.max(1, Math.round(words23 / 220));
  const RT23: Record<string, (n: number) => string> = { en: (n) => `${n} min read`, es: (n) => `${n} min de lectura`, de: (n) => `${n} Min. Lesezeit`, fr: (n) => `${n} min de lecture`, it: (n) => `${n} min di lettura`, pt: (n) => `${n} min de leitura`, da: (n) => `${n} min. læsning` };
  const body23 = body.replace("<!--rt23-->", `<span class="ok rt23">${esc((RT23[L] ?? RT23.en!)(rt23))}</span>`);
  return page({
    L,
    title: title22 ?? title,
    description: desc22 ?? description,
    path,
    body: body23,
    ld,
    ...(image ? { image } : {}),
    langs: true,
    scripts: mapScript(hs, sights) + CARD_CLICK + C4_JS,
  });
}

/* ───────────────────────── hubs ───────────────────────── */

async function tileFor(c: IndexCity, h: Hotel, L: Lang, extra = "") {
  const { cx } = await data();
  const img =
    h.gallery?.find((g) => g.src)?.src ??
    (cx[c.id]?.hero?.img ? `/api/img/${c.id}/small` : undefined);
  // link to the hotel's own review page when it exists in this language (deeper crawl path), else to the city
  const hs = hotelSlug(h.name, c.slug);
  const hasHp = HP_LANGS.includes(L) && (await hotelPagesList()).some((x) => x.slug === hs && (!x.langs || x.langs.includes(L)));
  // T2.10 / T2.31: every list tile also gets its own Booking.com button and the review count next to the score
  const bkT = bookingLink(h, undefined, undefined, "t3list", L);
  const bx = bkx(L);
  const tile = `<a class="tile ${catKey(h)}" href="${P(L, hasHp ? `/hotel/${hs}` : "/" + c.slug)}">${img ? `<img src="${esc(img)}" alt="${esc(h.name)}, ${esc(cityName(c, L))}" width="480" height="300" loading="lazy" referrerpolicy="no-referrer"${fbAttr([...(h.gallery ?? []).map((g) => g.src).filter((s) => s && s !== img).slice(0, 3), `/api/img/${c.id}/small`])}>` : ""}<div><strong>${esc(h.name)}</strong>${esc(cityName(c, L))}, ${esc(countryName(c, L))} · ${esc(label(h, L))} · ${scoreL(h.booking?.score, L)}/10${h.booking?.count ? ` (${intL(h.booking.count, L)})` : ""} · ${moneyL(h.offer?.nightly, L)}${extra}</div></a>`;
  return bkT
    ? `<div class="tilew">${tile}<a class="bkb" href="${esc(bkT)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(c.slug)}" data-cat="${catKey(h)}" data-p="booking-list" aria-label="${esc(bx.aria(h.name, [h.booking?.stars ? bx.stars(h.booking.stars) : "", label(h, L)].filter(Boolean).join(", ")))}">${esc(h.offer?.nightly ? T[L].checkPrice : bx.avail)}<span aria-hidden="true"> ↗</span></a></div>`
    : tile;
}

/* Country intro built only from catalogue facts (cheapest Budget pick, best guest score, five-star Luxury picks). */
function countryIntro(rows: { c: IndexCity; d: any }[], cname: string, L: Lang) {
  if (L !== "en" && L !== "es") return "";
  const hs = rows.filter((r) => r.d).flatMap((r) => (r.d.hotels as any[]).map((h) => ({ h, c: r.c })));
  const cheap = hs.filter((x) => x.h.category === "Budget" && x.h.offer?.nightly).sort((a, b) => a.h.offer.nightly - b.h.offer.nightly)[0];
  const top = hs.filter((x) => x.h.booking?.score).sort((a, b) => b.h.booking.score - a.h.booking.score)[0];
  const lux = hs.filter((x) => x.h.category === "Luxury");
  const five = lux.filter((x) => x.h.booking?.stars === 5).length;
  if (!cheap || !top) return "";
  const s = top.h.booking.score.toFixed(1);
  return L === "es"
    ? `<p class="intro">La opción Económico más barata de ${esc(cname)} es ${esc(cheap.h.name)} en ${esc(cheap.c.city)}, unos ${moneyL(cheap.h.offer.nightly, L)} la noche (precio de referencia). La nota más alta entre nuestras elecciones es la de ${esc(top.h.name)} en ${esc(top.c.city)} (${s.replace(".", ",")}/10 en Booking.com). ${lux.length === 1 ? (five ? "Nuestra elección de Lujo es un hotel de cinco estrellas." : "Nuestra elección de Lujo no es un hotel de cinco estrellas.") : `${five} de nuestras ${lux.length} elecciones de Lujo son hoteles de cinco estrellas.`}</p>`
    : `<p class="intro">The cheapest Budget pick in ${esc(cname)} is ${esc(cheap.h.name)} in ${esc(cheap.c.city)}, about ${moneyL(cheap.h.offer.nightly, L)} a night (reference price). The highest guest score among our picks belongs to ${esc(top.h.name)} in ${esc(top.c.city)} (${s}/10 on Booking.com). ${lux.length === 1 ? (five ? "Our Luxury pick is a five-star hotel." : "Our Luxury pick is not a five-star hotel.") : `${five} of our ${lux.length} Luxury picks are five-star hotels.`}</p>`;
}
const f1 = (L: Lang, n: number) => (L === "en" ? n.toFixed(1) : n.toFixed(1).replace(".", ","));
const FAQH: Record<string, string> = { en: "Quick answers", es: "Respuestas rápidas", de: "Kurz beantwortet", fr: "Réponses rapides", it: "Risposte rapide", pt: "Respostas rápidas", da: "Hurtige svar" };
/** Country FAQ computed from the picks (cheapest budget city, best-rated luxury, best value). Nothing invented. */
function countryFaq(L: Lang, cname: string, rows: { c: IndexCity; d: any }[]): [string, string][] {
  const ok = rows.filter((r) => r.d?.hotels?.length);
  if (!ok.length) return [];
  const get = (r: { d: any }, cat: string) => r.d.hotels.find((h: Hotel) => h.category === cat) as Hotel | undefined;
  const bud = ok.map((r) => ({ r, h: get(r, "Budget") })).filter((x) => x.h?.offer?.nightly).sort((a, b) => a.h!.offer!.nightly! - b.h!.offer!.nightly!)[0];
  const lux = ok.map((r) => ({ r, h: get(r, "Luxury") })).filter((x) => x.h?.booking?.score).sort((a, b) => b.h!.booking!.score! - a.h!.booking!.score!)[0];
  const val = ok.map((r) => ({ r, h: get(r, "Best Value") })).filter((x) => x.h?.booking?.score).sort((a, b) => b.h!.booking!.score! - a.h!.booking!.score!)[0];
  const Q: Record<string, [string, (x: { r: { c: IndexCity }; h?: Hotel }) => string][]> = {
    en: [[`Where is the cheapest good hotel in ${cname}?`, (x) => `${x.h!.name} in ${x.r.c.city}, our Budget pick, from a reference ${moneyL(x.h!.offer!.nightly, L)} a night.`], [`What is the best-rated luxury hotel in ${cname}?`, (x) => `${x.h!.name} in ${x.r.c.city}, guest score ${f1(L, x.h!.booking!.score!)}/10.`], [`Which hotel in ${cname} is the best value?`, (x) => `${x.h!.name} in ${x.r.c.city}: guest score ${f1(L, x.h!.booking!.score!)}/10${x.h!.offer?.nightly ? ` for about ${moneyL(x.h!.offer.nightly, L)} a night` : ""}.`]],
    es: [[`¿Dónde está el hotel bueno más barato de ${cname}?`, (x) => `${x.h!.name}, en ${x.r.c.city}: nuestro económico, desde ${moneyL(x.h!.offer!.nightly, L)} la noche (precio de referencia).`], [`¿Cuál es el hotel de lujo mejor valorado de ${cname}?`, (x) => `${x.h!.name}, en ${x.r.c.city}, con una nota de ${f1(L, x.h!.booking!.score!)}/10.`], [`¿Qué hotel de ${cname} tiene mejor calidad-precio?`, (x) => `${x.h!.name}, en ${x.r.c.city}: nota ${f1(L, x.h!.booking!.score!)}/10${x.h!.offer?.nightly ? ` por unos ${moneyL(x.h!.offer.nightly, L)} la noche` : ""}.`]],
    de: [[`Wo ist das günstigste gute Hotel in ${cname}?`, (x) => `${x.h!.name} in ${x.r.c.city}, unser günstiger Tipp, ab ${moneyL(x.h!.offer!.nightly, L)} pro Nacht (Referenzpreis).`], [`Welches Luxushotel in ${cname} ist am besten bewertet?`, (x) => `${x.h!.name} in ${x.r.c.city}, Gästenote ${f1(L, x.h!.booking!.score!)}/10.`], [`Welches Hotel in ${cname} bietet das beste Preis-Leistungs-Verhältnis?`, (x) => `${x.h!.name} in ${x.r.c.city}: Note ${f1(L, x.h!.booking!.score!)}/10${x.h!.offer?.nightly ? ` für etwa ${moneyL(x.h!.offer.nightly, L)} pro Nacht` : ""}.`]],
    fr: [[`Où trouver le bon hôtel le moins cher en ${cname} ?`, (x) => `${x.h!.name} à ${x.r.c.city}, notre choix petit budget, dès ${moneyL(x.h!.offer!.nightly, L)} la nuit (prix de référence).`], [`Quel est l'hôtel de luxe le mieux noté en ${cname} ?`, (x) => `${x.h!.name} à ${x.r.c.city}, note des clients ${f1(L, x.h!.booking!.score!)}/10.`], [`Quel hôtel offre le meilleur rapport qualité-prix en ${cname} ?`, (x) => `${x.h!.name} à ${x.r.c.city} : note ${f1(L, x.h!.booking!.score!)}/10${x.h!.offer?.nightly ? ` pour environ ${moneyL(x.h!.offer.nightly, L)} la nuit` : ""}.`]],
    it: [[`Dov'è l'hotel buono più economico in ${cname}?`, (x) => `${x.h!.name} a ${x.r.c.city}, la nostra scelta economica, da ${moneyL(x.h!.offer!.nightly, L)} a notte (prezzo di riferimento).`], [`Qual è l'hotel di lusso meglio valutato in ${cname}?`, (x) => `${x.h!.name} a ${x.r.c.city}, voto degli ospiti ${f1(L, x.h!.booking!.score!)}/10.`], [`Quale hotel in ${cname} ha il miglior rapporto qualità-prezzo?`, (x) => `${x.h!.name} a ${x.r.c.city}: voto ${f1(L, x.h!.booking!.score!)}/10${x.h!.offer?.nightly ? ` per circa ${moneyL(x.h!.offer.nightly, L)} a notte` : ""}.`]],
    pt: [[`Onde fica o hotel bom mais barato em ${cname}?`, (x) => `${x.h!.name}, em ${x.r.c.city}, a nossa escolha económica, desde ${moneyL(x.h!.offer!.nightly, L)} por noite (preço de referência).`], [`Qual é o hotel de luxo mais bem avaliado em ${cname}?`, (x) => `${x.h!.name}, em ${x.r.c.city}, nota dos hóspedes ${f1(L, x.h!.booking!.score!)}/10.`], [`Que hotel em ${cname} tem melhor qualidade-preço?`, (x) => `${x.h!.name}, em ${x.r.c.city}: nota ${f1(L, x.h!.booking!.score!)}/10${x.h!.offer?.nightly ? ` por cerca de ${moneyL(x.h!.offer.nightly, L)} por noite` : ""}.`]],
    da: [[`Hvor er det billigste gode hotel i ${cname}?`, (x) => `${x.h!.name} i ${x.r.c.city}, vores billige valg, fra ${moneyL(x.h!.offer!.nightly, L)} pr. nat (referencepris).`], [`Hvilket luksushotel i ${cname} har den bedste karakter?`, (x) => `${x.h!.name} i ${x.r.c.city}, gæstekarakter ${f1(L, x.h!.booking!.score!)}/10.`], [`Hvilket hotel i ${cname} giver mest for pengene?`, (x) => `${x.h!.name} i ${x.r.c.city}: karakter ${f1(L, x.h!.booking!.score!)}/10${x.h!.offer?.nightly ? ` for omkring ${moneyL(x.h!.offer.nightly, L)} pr. nat` : ""}.`]],
  };
  const q = Q[L] ?? Q["en"]!;
  const out: [string, string][] = [];
  if (bud) out.push([q[0]![0], q[0]![1](bud)]);
  if (lux) out.push([q[1]![0], q[1]![1](lux)]);
  if (val) out.push([q[2]![0], q[2]![1](val)]);
  return out;
}

/** Country meta description that names real picks and a real price (was "N destinations. Three picks…"). */
function countryDesc(L: Lang, cname: string, rows: { c: IndexCity; d: any }[]) {
  const ok = rows.filter((r) => r.d?.hotels?.length);
  const first = ok[0];
  const v = first?.d.hotels.find((h: Hotel) => h.category === "Best Value") ?? first?.d.hotels[1];
  const cheap = ok.map((r) => r.d.hotels.find((h: Hotel) => h.category === "Budget")?.offer?.nightly).filter((x: unknown): x is number => typeof x === "number").sort((a, b) => a - b)[0];
  const cities = ok.slice(0, 4).map((r) => r.c.city).join(", ");
  const D: Record<string, string> = {
    en: `The 3 best hotels in ${cname}, city by city: budget, best value and luxury in ${cities}${ok.length > 4 ? " and more" : ""}.${v ? ` Top value pick: ${v.name}.` : ""}${cheap ? ` From ${moneyL(cheap, L)} a night.` : ""}`,
    es: `Los 3 mejores hoteles de ${cname}, ciudad a ciudad: económico, calidad-precio y lujo en ${cities}${ok.length > 4 ? " y más" : ""}.${v ? ` Mejor calidad-precio: ${v.name}.` : ""}${cheap ? ` Desde ${moneyL(cheap, L)} la noche.` : ""}`,
    de: `Die 3 besten Hotels in ${cname}: günstig, Preis-Leistung und Luxus in ${cities}${ok.length > 4 ? " und mehr" : ""}.${v ? ` Preis-Leistungs-Tipp: ${v.name}.` : ""}${cheap ? ` Ab ${moneyL(cheap, L)} pro Nacht.` : ""}`,
    fr: `Les 3 meilleurs hôtels en ${cname} : petit budget, qualité-prix et luxe à ${cities}${ok.length > 4 ? " et plus" : ""}.${v ? ` Meilleur rapport qualité-prix : ${v.name}.` : ""}${cheap ? ` Dès ${moneyL(cheap, L)} la nuit.` : ""}`,
    it: `I 3 migliori hotel in ${cname}: economico, qualità-prezzo e lusso a ${cities}${ok.length > 4 ? " e altre" : ""}.${v ? ` Miglior qualità-prezzo: ${v.name}.` : ""}${cheap ? ` Da ${moneyL(cheap, L)} a notte.` : ""}`,
    pt: `Os 3 melhores hotéis em ${cname}: económico, qualidade-preço e luxo em ${cities}${ok.length > 4 ? " e mais" : ""}.${v ? ` Melhor qualidade-preço: ${v.name}.` : ""}${cheap ? ` Desde ${moneyL(cheap, L)} por noite.` : ""}`,
    da: `De 3 bedste hoteller i ${cname}: billigt, mest for pengene og luksus i ${cities}${ok.length > 4 ? " og flere" : ""}.${v ? ` Mest for pengene: ${v.name}.` : ""}${cheap ? ` Fra ${moneyL(cheap, L)} pr. nat.` : ""}`,
  };
  return D[L] ?? D["en"]!;
}

async function countryPage(cslug: string, L: Lang) {
  const { byCountry } = await data();
  const list = byCountry.get(cslug);
  if (!list?.length) return null;
  const t = T[L];
  const cname = countryName(list[0]!, L);
  const rows = await Promise.all(list.map(async (c) => ({ c: { ...c, city: cityName(c, L) }, d: await cityData(c.id) })));
  const path = `/country/${cslug}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") },
        { "@type": "ListItem", position: 2, name: t.allDest, item: SITE + P(L, "/destinations") },
        { "@type": "ListItem", position: 3, name: cname, item: SITE + P(L, path) },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: t.countryH1(cname),
      itemListElement: list.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.h1(cityName(c, L)),
        url: `${SITE}${P(L, "/" + c.slug)}`,
      })),
    },
  ];
  const tiles = await Promise.all(
    rows.filter((r) => r.d).map(({ c, d }) => tileFor(c, d!.hotels[1]!, L)),
  );
  const hh = new Map(await Promise.all(rows.flatMap(({ c, d }) => (d?.hotels ?? []).map(async (h) => [c.slug + "|" + h.name, await hotelHref(h.name, c.slug, L)] as const))));
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › <a href="${P(L, "/destinations")}">${esc(t.allDest)}</a> › ${esc(cname)}</p>
<h1>${esc(t.countryH1(cname))}<em>.</em></h1><p class="lead">${esc(t.countryLead(list.length))}</p>${countryShort14(L, cname, rows.filter((r) => r.d).map(({ c, d }) => { const v = (d!.hotels as Hotel[]).find((h) => h.category === "Best Value"); const lx = (d!.hotels as Hotel[]).find((h) => h.category === "Luxury"); return { city: c.city, ...(v ? { value: { name: v.name, ...(v.offer?.nightly ? { nightly: v.offer.nightly } : {}) } } : {}), ...(lx?.booking?.stars ? { luxStars: lx.booking.stars } : {}) }; }))}${countryIntro(rows, cname, L)}
${countryMap16(rows.filter((r) => r.d).map(({ c, d }) => ({ slug: c.slug, name: c.city, lat: c.lat, lng: c.lng, href: P(L, "/" + c.slug), w: Math.max(0, ...(d!.hotels as Hotel[]).map((h) => h.candidateCount ?? 0)) })), cname, L)}
<div class="tiles">${tiles.join("")}</div>${countryHeroes22(list.map((c) => ({ slug: c.slug, name: cityName(c, L), href: P(L, "/" + c.slug) })), cname, L as never)}
<section><div class="tablewrap"><table data-t27c="${labels27(L)}"><thead><tr><th>${esc(t.allDest)}</th><th>${esc(t.cat.Budget)}</th><th>${esc(t.cat["Best Value"])}</th><th>${esc(t.cat.Luxury)}</th></tr></thead><tbody>
${rows
  .filter((r) => r.d)
  .map(
    ({ c, d }) =>
      `<tr data-n="${esc(c.city)}"${rowAttrs27(c, d!.hotels as Hotel[])}><td><a href="${P(L, "/" + c.slug)}"><strong>${esc(c.city)}</strong></a></td>${d!.hotels.map((h) => `<td>${hh.get(c.slug + "|" + h.name) ? `<a href="${hh.get(c.slug + "|" + h.name)}">${esc(h.name)}</a>` : esc(h.name)}<br><small>${scoreL(h.booking?.score, L)}/10 · ${moneyL(h.offer?.nightly, L)}</small></td>`).join("")}</tr>`,
  )
  .join("")}
</tbody></table></div></section>${countryRegions(list[0]!.cc, L)}${await countryBlocks(cslug, L).catch(() => "")}${countryAirports(list, L)}${await countryFilterBlock(cslug, list.map((c) => ({ slug: c.slug, name: cityName(c, L) })), L).catch(() => "")}${GROWTH_LANGS.includes(L) && (await countryValueSlugs()).includes(cslug) ? `<p class="note"><a href="${P(L, `/best-value/${cslug}`)}">${esc(((W: Record<string, (c: string) => string>) => (W[L] ?? W.en!)(cname))({ en: (c) => `Where a good hotel costs least in ${c} →`, es: (c) => `Dónde cuesta menos un buen hotel en ${c} →`, de: (c) => `Wo ein gutes Hotel in ${c} am wenigsten kostet →`, fr: (c) => `Où un bon hôtel coûte le moins cher : ${c} →`, it: (c) => `Dove un buon hotel costa meno: ${c} →`, pt: (c) => `Onde um bom hotel custa menos: ${c} →`, da: (c) => `Hvor et godt hotel koster mindst i ${c} →` }))}</a></p>` : ""}`;
  const img = rows.find((r) => r.d?.extras?.hero?.img)?.d?.extras?.hero?.img;
  const faq = countryFaq(L, cname, rows);
  if (faq.length) (ld as unknown[]).push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return page({
    L,
    body: body + (faq.length ? `<section><h2>${esc(FAQH[L] ?? FAQH["en"]!)}</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>` : ""),
    title: t.countryTitle(cname, list.length),
    description: countryDesc(L, cname, rows),
    path,
    ld,
    langs: true,
    ...(img ? { image: img } : {}),
  });
}

async function destinationsPage(L: Lang) {
  const { byCountry, index } = await data();
  const t = T[L];
  const countries = [...byCountry.entries()].sort((a, b) =>
    countryName(a[1][0]!, L).localeCompare(countryName(b[1][0]!, L), L),
  );
  // T3.41: A-Z index with an anchor at the first country of each letter
  const first = new Map<string, string>();
  const seen = new Set<string>();
  for (const [cs, list] of countries) {
    const ch = countryName(list[0]!, L).normalize("NFD").replace(/[̀-ͯ]/g, "").charAt(0).toUpperCase();
    if (/[A-Z]/.test(ch) && !seen.has(ch)) { seen.add(ch); first.set(cs, ch); }
  }
  const azNav = `<nav class="az" aria-label="A-Z">${[...seen].map((ch) => `<a href="#az-${ch.toLowerCase()}">${ch}</a>`).join("")}</nav><style>.az{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0 8px}.az a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;border:1px solid var(--line);border-radius:10px;font-weight:700;text-decoration:none}.countries h2{scroll-margin-top:90px}.countries h2>span{position:relative;top:-90px}</style>`;
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › ${esc(t.allDest)}</p><h1>${esc(t.destH1(index.length))}<em>.</em></h1>
<p class="lead">${esc(t.destLead(countries.length))}</p>
${azNav}
${hubLinks(L)}${hubBlock(L)}
<section class="countries">${countries
    .map(
      ([cs, list]) =>
        `<h2 id="${esc(cs)}"${first.get(cs) ? ` data-az="${first.get(cs)}"` : ""}>${first.get(cs) ? `<span id="az-${first.get(cs)!.toLowerCase()}"></span>` : ""}<a href="${P(L, `/country/${cs}`)}">${esc(countryName(list[0]!, L))}</a> <small>${list.length}</small></h2><ul class="grid">${list.map((c) => `<li><a href="${P(L, "/" + c.slug)}">${esc(cityName(c, L))}</a></li>`).join("")}</ul>`,
    )
    .join("")}</section>${rankLinks21(L)}${siteMap32(L)}`;
  return page({
    L,
    title: t.destTitle(index.length),
    description: t.destLead(countries.length),
    path: "/destinations",
    body,
    langs: true,
  });
}

/* ───────────────────────── lists ───────────────────────── */

const THEMES = ["beach", "pool", "pets", "family", "spa", "budget", "luxury"] as const;
type Theme = (typeof THEMES)[number];
// T11: events and their official next edition live in ./events.ts (dates only with an official source; past editions never shown as future).
const evDate = (s: string, L: string = "en") => new Date(s + "T12:00:00Z").toLocaleDateString(NLOC[L] ?? "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

async function themeRows(theme: Theme) {
  const { byId } = await data();
  const lists = ((await import("../generated/lists.json")).default ?? {}) as unknown as Record<
    string,
    [string, number][]
  >;
  const out: { c: IndexCity; h: Hotel }[] = [];
  for (const [id, i] of lists[theme] ?? []) {
    const c = byId.get(id);
    const d = c ? await cityData(id) : null;
    const h = d?.hotels[i];
    if (c && h) out.push({ c, h });
  }
  return out;
}

async function listsIndex(L: Lang) {
  const t = T[L];
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › ${esc(t.lists)}</p><h1>${esc(t.listsTitle)}<em>.</em></h1><p class="lead">${esc(t.listsLead)}</p>
<section><ul class="grid">${THEMES.map((th) => `<li><a href="${P(L, `/lists/${th}`)}">${esc(t.themes[th]!.title)}</a></li>`).join("")}</ul></section>
${rankLinks21(L)}
${await filterCounts(L).catch(() => "")}
<section><h2>${esc(t.fromNav)}</h2><ul class="grid">${["billund", "aalborg", "aarhus"].map((k) => `<li><a href="${P(L, `/from/${k}`)}">${esc(t.fromH1(k[0]!.toUpperCase() + k.slice(1)))}</a></li>`).join("")}</ul></section><section><h2>${esc(EVS[L].events)}</h2><ul class="grid">${EVENTS.map((e) => `<li><a href="/lists/${e.slug}">${esc(e.name)} <span>${esc(nextEd(e) ? evRange(nextEd(e)!, L) : e.when)}</span></a></li>`).join("")}</ul><p class="note"><a href="${P(L, "/events")}">${esc(EVS[L].h1)} →</a>${L === "en" || L === "es" ? ` · <a href="${P(L, "/winter-sun")}">${L === "es" ? "Sol de invierno" : "Winter sun"}</a> · <a href="${P(L, "/cool-summer")}">${L === "es" ? "Verano fresco" : "Cool summer"}</a> · <a href="${P(L, "/northern-lights")}">${L === "es" ? "Auroras boreales" : "Northern lights"}</a>` : ""}</p></section>`;
  return page({
    L,
    title: `${t.listsTitle} | Top3Hotels`,
    description: t.listsLead,
    path: "/lists",
    body,
    langs: true,
  });
}

/** T6.17: from /lists/spa to the city spa pages that exist (made by the Worker; list in src/generated/spa-cities.json). */
function spaCityLinks(cs: IndexCity[], L: Lang) {
  const seen = new Set<string>();
  const ok = cs.filter((c) => hasSpaPage(c.slug) && !seen.has(c.slug) && seen.add(c.slug));
  if (!ok.length) return "";
  const h = ({ es: "Página spa de cada ciudad", de: "Spa-Seite jeder Stadt", fr: "Page spa de chaque ville", it: "Pagina spa di ogni città", pt: "Página de spa de cada cidade", da: "Spaside for hver by" } as Record<string, string>)[L] ?? "Spa page for each city";
  const all = ({ es: "Todas las ciudades con página spa", de: "Alle Städte mit Spa-Seite", fr: "Toutes les villes avec une page spa", it: "Tutte le città con pagina spa", pt: "Todas as cidades com página de spa", da: "Alle byer med spaside" } as Record<string, string>)[L] ?? "All cities with a spa page";
  return `<section><h2>${esc(h)}</h2><ul class="grid">${ok.map((c) => `<li><a href="${spaHref(c.slug, L)}">${esc(cityName(c, L))}</a></li>`).join("")}</ul><p class="note"><a href="${P(L, "/spa-hotels")}">${esc(all)} →</a></p></section>`;
}

async function themePage(theme: Theme, L: Lang) {
  const t = T[L];
  const th = t.themes[theme]!;
  const rows = (await themeRows(theme)).slice(0, 60);
  const tiles = await Promise.all(rows.map(({ c, h }) => tileFor(c, h, L)));
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › <a href="${P(L, "/lists")}">${esc(t.lists)}</a> › ${esc(th.title)}</p>
<h1>${esc(th.h1)}<em>.</em></h1><p class="lead">${esc(th.lead)}</p>${listShort14(L, rows.map(({ c, h }) => ({ name: h.name, city: cityName(c, L), ...(h.booking?.score ? { score: h.booking.score } : {}), ...(h.offer?.nightly ? { nightly: h.offer.nightly } : {}) })))}<div class="tiles">${tiles.join("")}</div>${theme === "spa" ? spaCityLinks(rows.map(({ c }) => c), L) : ""}`;
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") }, { "@type": "ListItem", position: 2, name: t.lists, item: SITE + P(L, "/lists") }, { "@type": "ListItem", position: 3, name: th.title, item: SITE + P(L, `/lists/${theme}`) }] },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: th.h1,
      itemListElement: rows.map(({ c, h }, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${h.name}, ${c.city}`,
        url: `${SITE}${P(L, "/" + c.slug)}`,
      })),
    },
  ];
  const img = rows[0]?.h.gallery?.[0]?.src;
  return page({
    L,
    title: `${th.title} (2026) | Top3Hotels`,
    description: `${th.lead.replace(/\.?$/, ".")} ${rows.slice(0, 3).map(({ c, h }) => `${h.name} (${c.city})`).join(", ")}…`,
    path: `/lists/${theme}`,
    body,
    ld,
    langs: true,
    ...(img ? { image: img } : {}),
  });
}

async function eventPage(slug: string, L: Lang) {
  const ev = EVENTS.find((e) => e.slug === slug);
  if (!ev) return null;
  const { bySlug } = await data();
  const c = bySlug.get(ev.city);
  if (!c) return null;
  const d = await cityData(c.id);
  if (!d) return null;
  const t = T[L];
  const yr = evYear(ev);
  const title = `Best hotels for ${ev.name} (${yr}): the 3 to book | Top3Hotels`;
  // T11.4/T11.5: next official edition only; an edition that has ended is never shown as future
  const evd = nextEd(ev);
  const st = evState(evd);
  const tiles = await Promise.all(d.hotels.map((h) => tileFor(c, h, L)));
  // T11.6/T11.12/T11.13: straight-line distance from each pick to the venue (OpenStreetMap coordinates)
  const dist = ev.venue ? d.hotels.filter((h) => h.coordinates).map((h) => ({ h, k: kmLine({ lat: h.coordinates!.latitude, lng: h.coordinates!.longitude }, ev.venue!) })) : [];
  const distH = dist.length ? `<h2>Distance to ${esc(ev.venue!.name)}</h2><ul>${dist.map(({ h, k }) => `<li><b>${esc(h.name)}</b> (${esc(t.cat[h.category] ?? h.category)}): ${k.toFixed(1)} km in a straight line${k <= 2 ? ", walkable" : ""}.</li>`).join("")}</ul><p class="note">Straight-line distances between the hotel's coordinates and ${esc(ev.venue!.name)} (OpenStreetMap ${esc(ev.venue!.osm)}); walking routes are longer.</p>` : "";
  // T11.20: one separate Booking.com search with the event dates (check-in the day before); the hotel cards keep no dates
  const bkU = evd ? bkCityUrl(BK_DEST[c.id] ?? BK_DEST[c.slug], L) : null;
  const bkD = bkU && evd ? (() => { const tm = addDays(new Date().toISOString().slice(0, 10), 1); const ci = addDays(evd.start, -1) < tm ? tm : addDays(evd.start, -1); const co = addDays(ci, 2); const u = new URL(bkU); u.searchParams.set("checkin", ci); u.searchParams.set("checkout", co); return `<p><a class="bkb" style="white-space:normal;text-align:center;padding:8px 16px;max-width:100%" href="${esc(CJ_BOOKING(u.toString(), "t3event-dates"))}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-p="event-dates">Search ${esc(c.city)} on Booking.com for ${esc(evDate(ci))} to ${esc(evDate(co))}<span aria-hidden="true"> ↗</span></a></p>`; })() : "";
  // T11.34: other events in the same month first
  const mo = evd ? Number(evd.start.slice(5, 7)) : ev.m[0]!;
  const others = EVENTS.filter((e) => e.slug !== slug).map((e) => { const x = nextEd(e); return { e, same: x ? Number(x.start.slice(5, 7)) === mo : e.m.includes(mo) }; }).sort((a, b) => Number(b.same) - Number(a.same)).slice(0, 8);
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › <a href="${P(L, "/events")}">${esc(EVS[L].events)}</a> › ${esc(ev.name)}</p>
<div class="hero${d.extras?.hero?.img ? "" : " noimg"}">${d.extras?.hero?.img ? `<img src="/api/img/${esc(c.id)}/big" alt="${esc(c.city)}">` : ""}<div class="in"><p class="eyebrow">${esc(evd ? evRange(evd, "en") : ev.when)}${st ? ` · ${st === "on" ? "On now" : "This week"}` : ""}</p><h1>Best hotels for ${esc(ev.name)}<em>.</em></h1><p class="lead">Three hotels in ${esc(c.city)}: one Budget, one Best Value, one Luxury.</p></div></div>
<div class="tiles">${tiles.join("")}</div>
<section><h2>Where to stay in ${esc(c.city)} for ${esc(ev.name)}</h2><ul>${d.hotels.map((h) => `<li><b>${esc(h.name)}</b> (${esc(t.cat[h.category] ?? h.category)})${h.area ? `, ${esc(h.area)}` : ""}${h.booking?.score ? `: guest score ${h.booking.score.toFixed(1)}/10` : ""}${h.offer?.nightly ? `, reference ${money(h.offer.nightly)} a night` : ""}.</li>`).join("")}</ul>
${evd ? `<p><b>${esc(evd.start.slice(0, 4))} dates:</b> ${esc(evRange(evd, "en"))}, ${esc(evd.place)}.${evd.note ? ` ${esc(evd.note)}` : ""} Source: <a href="${esc(evd.src)}" target="_blank" rel="nofollow noopener">official website<span aria-hidden="true"> ↗</span></a> (checked 26 November 2026).</p><p><a href="/events/${esc(slug)}.ics" download>Add to calendar (.ics)</a></p>${bkD}` : `<p>${esc(ev.name)}: usually ${esc(ev.when)}. The official dates of the next edition are not published yet; we add them when the organiser does.</p>`}
${distH}
<p class="note">Prices often rise on event dates. The prices shown are reference prices for other dates (10 to 12 November 2026, 2 adults), not for ${esc(ev.name)}: check the price for your dates on Booking.com.</p>
<h2>Other events</h2><p>${others.map(({ e }) => `<a href="/lists/${e.slug}">${esc(e.name)}</a>`).join(" · ")} · <a href="${P(L, "/events")}">All events →</a></p></section>
<p style="margin-top:22px"><a class="btn" href="${P(L, "/" + c.slug)}">${esc(t.h1(c.city))} →</a></p>`;
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: "Events", item: SITE + "/events" }, { "@type": "ListItem", position: 3, name: ev.name, item: `${SITE}/lists/${slug}` }] },
    ...(evd ? [{ "@context": "https://schema.org", "@type": "Event", name: `${ev.name} ${evd.start.slice(0, 4)}`, startDate: evd.start, endDate: evd.end, eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", url: evd.src, location: { "@type": "Place", name: evd.place, ...(ev.venue ? { geo: { "@type": "GeoCoordinates", latitude: ev.venue.lat, longitude: ev.venue.lng } } : {}), address: { "@type": "PostalAddress", addressLocality: c.city, addressCountry: c.cc ?? c.country } } }] : []),
    { "@context": "https://schema.org", "@type": "ItemList", name: `Best hotels for ${ev.name}`, itemListElement: d.hotels.map((h, i) => ({ "@type": "ListItem", position: i + 1, name: `${h.name}, ${c.city}`, url: `${SITE}/${c.slug}` })) },
  ];
  return page({
    L,
    title,
    description: `The three hotels to book in ${c.city} for ${ev.name} (${evd ? evRange(evd, "en") : ev.when}): Budget, Best Value and Luxury, with sourced scores and reference prices.`,
    path: `/lists/${slug}`,
    body,
    ld,
    ...(L === "en" ? { alts: ["en"] as Lang[] } : { noindex: true }),
    image: `${SITE}/og/events/${slug}.png`, // T11.40: card with name, dates and city (tools/t11/event-og.mjs)
  });
}

function notFoundPage(path: string, L: Lang, sug: IndexCity[] = []) {
  const t = T[L];
  const dym = sug.length ? `<p style="text-align:center;margin:18px 0 0;font-size:18px">${esc(nfDym32(L))} ${sug.map((c) => `<a href="${P(L, "/" + c.slug)}"><b>${esc(cityName(c, L))}</b></a>`).join(", ")}?</p>` : "";
  const popName = (s: string) => { const c = maps?.bySlug.get(s); return c ? cityName(c, L) : s.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()); };
  return page({
    L,
    title: `${t.notFound} | Top3Hotels`,
    description: t.destLead(119),
    path,
    noindex: true,
    body: `<div style="text-align:center;padding:56px 0 10px">${NF_SVG15}<p style="font:400 92px/1 var(--serif);margin:0;color:var(--coral)">4<span style="color:var(--budget)">0</span><span style="color:var(--lux)">4</span></p><h1 style="margin-top:12px">${esc(Y[L].nfTitle)}<em>.</em></h1><p class="lead" style="margin:0 auto">${esc(t.notFound)}. ${esc(Y[L].nfLead)}</p>${dym}<p style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:22px"><button type="button" class="btn" data-pal>🔍 ${esc(Y[L].js["search"]!)}</button><a class="btn ghost" href="/random">🎲 ${esc(Y[L].js["surprise"]!)}</a><a class="btn ghost" href="${P(L, "/destinations")}">${esc(t.allDest)}</a></p><div class="chipsrow" style="justify-content:center;margin-top:26px">${POPULAR.map((s) => `<a href="${P(L, "/" + s)}">${esc(popName(s))}</a>`).join("")}</div>${nfLinks32(L)}</div>`,
  });
}

/* ───────────────────────── company, trust & legal pages (English) ───────────────────────── */

async function stats() {
  const { index, byCountry } = await data();
  return {
    cities: index.length,
    hotels: index.length * 3,
    countries: byCountry.size,
    langs: LANGS.length,
  };
}
const pillars = (n: Awaited<ReturnType<typeof stats>>) =>
  `<div class="pillars"><div class="pillar"><b>${n.cities.toLocaleString("en-US")}</b><span>destinations, three hotels each</span></div><div class="pillar"><b>${n.hotels.toLocaleString("en-US")}</b><span>picks, Budget, Best Value, Luxury, chosen by public rules</span></div><div class="pillar"><b>${n.countries}</b><span>countries</span></div><div class="pillar"><b>${n.langs}</b><span>languages: EN · ES · DE · FR · IT · PT · DA</span></div></div>`;
const mail = (subject: string, text = BRAND.email) =>
  `<a href="mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}">${esc(text)}</a>`;
const crumbsEn = (name: string) => `<p class="crumbs"><a href="/">Home</a> › ${esc(name)}</p>`;

async function aboutPage() {
  const n = await stats();
  const body = `${crumbsEn("About us")}<h1>Top 3 hotels in every city<em>.</em></h1>
<p class="lead">Top3Hotels replaces endless hotel lists with three clear choices per city: one Budget, one Best Value and one Luxury hotel. Every pick shows where its data comes from and when we checked it.</p>
${pillars(n)}
<div class="prose">
<h2>Why we exist</h2><p>Booking a hotel should not take an evening. Big booking sites show hundreds of options, sponsored placements and filters. We do the shortlisting for you, with the same rules in every city, so you can decide in seconds and book with confidence.</p>
<h2>What makes us different</h2><ul><li><b>Three picks, not three hundred.</b> One per budget level, always in the same order.</li><li><b>No paid rankings.</b> A hotel cannot pay to be included, moved up or kept in a list.</li><li><b>Sourced and dated.</b> Guest scores, review counts and reference prices come from Booking.com and show the date we checked them.</li><li><b>Useful context.</b> Walking time to the best-known sights, what guests praise and what they criticise, and who each hotel suits best.</li></ul>
<h2>Who is behind Top3Hotels</h2><div class="founder"><img src="${esc(FOUNDER.photo)}" alt="Carlos de Ory, founder of Top3Hotels" width="160" height="240" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<span class=&quot;fav&quot; aria-hidden=&quot;true&quot;>CO</span>'"><div><p><b>${esc(FOUNDER.name)}, founder.</b> ${esc(FOUNDER.bioEn)}</p><p lang="es"><b>En español.</b> ${esc(FOUNDER.bioEs)}</p><p class="flinks">${FOUNDER.sameAs.map((u) => `<a href="${esc(u)}" rel="me noopener" target="_blank">${esc(u.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a>`).join(" · ")}</p></div></div><p>Top3Hotels is an independent project of ${esc(BRAND.entity)} (${esc(BRAND.place)}). The editorial rules are public on <a href="/how-we-choose">How we choose</a>.</p><style>.founder{display:flex;gap:20px;align-items:flex-start;margin:8px 0 18px}.founder img,.founder .fav{flex:none;width:120px;height:180px;object-fit:cover;border-radius:16px;background:#e8edf3}.founder .fav{display:grid;place-items:center;font:600 34px Fraunces,Georgia,serif;color:var(--ink)}.founder p{margin:0 0 10px}.flinks{font-size:14px}.flinks a{color:inherit}@media(max-width:560px){.founder{flex-direction:column}}</style>
${AI_ABOUT}<h2>How we make money</h2><p>When you book through some of our links we may earn a commission from the booking site, at no extra cost to you. Commissions never influence which hotels we pick.</p>
<p><a class="btn" href="/how-we-choose">How we choose</a> <a class="btn ghost" href="/partners">For hotels &amp; partners</a></p></div>`;
  return page({
    L: "en",
    title: "About Top3Hotels: three hotels per city, chosen by public rules",
    description:
      "Who we are, why we show only three hotels per city, and how Top3Hotels stays independent.",
    path: "/about",
    body,
    ld: [orgLd(), founderLd()],
  });
}

async function methodPage() {
  const body = `${crumbsEn("How we choose")}<h1>How we choose the three<em>.</em></h1>
<p class="lead">The same transparent rules in every city. No hotel can pay to be one of the three picks.</p>
<div class="prose">
<h2 id="sample">1. The sample</h2><p>For each destination we take the hotels Booking.com returns for the same reference stay: two adults, one room, two mid-week nights in November 2026. For major destinations we use up to 40 hotels closest to the centre, so every pick is well located.</p>
<h2>2. Eligibility</h2><p>A hotel needs a real track record: at least 15 guest reviews and a guest score of 7.0 or more (8.0 for large samples). When a city has enough proper hotels, private apartments are left out.</p>
<h2>3. The three picks</h2><ul><li><b>Budget</b>: the lowest eligible reference price.</li><li><b>Best Value</b>: the strongest review-confidence score at or near the sample's median price. Review confidence weighs the score by the number of reviews, so a 9.4 from 4,000 guests beats a 9.8 from 12.</li><li><b>Luxury</b>: the best-reviewed five-star hotel. If no five-star qualifies, a four-star rated 8.5+ is shown and clearly labelled as an upscale alternative.</li></ul>
${await example15("en")}${await mex32("en")}
<h2>4. What we show for each hotel</h2><p>Guest score and review count, reference price, star classification, location score, what guests praise and criticise, facilities, walking time to the best-known sights (straight-line estimate) and who the hotel suits best.</p>
<h2 id="scales">Two different scales: guest score and stars</h2><p>The guest score (0 to 10) is the average that Booking.com guests gave after their stay. Stars (1 to 5) are the hotel's classification: official, declared by the property or estimated by the booking site. They measure different things: a three-star hotel can have a 9.2 guest score and a five-star hotel an 8.1. We never turn one into the other.</p>
<h2 id="reference-price">What the reference price is</h2><p>The price on a card is the price Booking.com returned for one fixed stay (2 adults, 1 room, 2 nights), divided by two to give a price per night, on the date shown next to it. It is a reference to compare the three picks and the cities, not a quote: the price for your own dates can be higher or lower because of the season, events, the room type, availability and taxes paid at the hotel. The booking link always shows the current price for the dates you choose. The exact formulas are on <a href="/methodology-data">Formulas behind the picks</a>.</p>
<h2>5. Freshness and corrections</h2><p>Every page shows when prices were checked. Prices are reference rates, not live quotes; the booking link always shows the current price for your dates. Spotted something wrong? ${mail("Correction request")}. We aim to review corrections within a few working days.</p>
<h2 id="filters">Filter pages: gyms, pools and spas</h2><p>The three picks of a city are always the main answer. Gym, pool and spa pages are filters on top of them: one hotel per budget (luxury = 5 stars, mid-range = 4 stars, budget = 3 stars or less), judged on that facility only, from what the hotel and booking sites publish, with sources on each card. When a filter winner is also one of the city's three picks, the card says so and names its category. A filter page with a single qualifying hotel is kept out of search results (noindex) because it does not compare anything; so is a filter page whose picks are exactly the city's three picks, because it would repeat the city page. Country pages (for example <a href="/pools/in/spain">hotel pools in Spain</a>) only exist for countries with three or more city pages. Pool types are published only when our pool data names them: <a href="/pools/rooftop">rooftop pools</a> and <a href="/pools/indoor">indoor pools</a> (heated ones are marked); there is no page for a pool type the data does not record.</p>
<h2>6. Independence</h2><p>Some links earn us a commission. That never changes the selection, the order or the text. Hotels cannot buy a place in the three picks, our scores or reviews. A hotel can appear as a clearly labelled <em>Featured partner</em> (for example after a filmed stay); those features are always marked and kept separate from the picks. Read our <a href="/affiliate-disclosure">affiliate disclosure</a>.</p>
<h2>Sources</h2><p class="muted">Booking.com (scores, reviews, prices, hotel photos) · Wikimedia Commons (city photos) · Wikipedia (sights) · OpenStreetMap / OpenFreeMap (maps). All sources and licences: <a href="/sources">Sources</a> · <a href="/photo-policy">Photo policy</a>.</p></div>${PRINT15}`;
  return page({
    L: "en",
    title: "How we choose the three hotels | Top3Hotels methodology",
    description:
      "The transparent rules behind every Budget, Best Value and Luxury pick on Top3Hotels.",
    path: "/how-we-choose",
    body, // hreflang to the 6 translations is added by the Worker (top3-live serves /<lang>/how-we-choose)
  });
}

async function partnersPage() {
  const n = await stats();
  const body = `${crumbsEn("For hotels & partners")}<h1>Work with Top3Hotels<em>.</em></h1>
<p class="lead">We help travellers choose in one second. Hotels, destinations and travel brands work with us on content that travellers trust, because our picks can't be bought.</p>
${pillars(n)}
<div class="prose">
<h2>For selected hotels</h2><ul><li><b>The official Top 3 badge</b>, free, for your website and social channels. Find your code at the bottom of your city page.</li><li><b>Your hotel, correctly presented.</b> Send us better photos, facility updates or corrections.</li><li><b>On request:</b> a “Top 3 pick 2026” certificate for your reception and press materials.</li></ul>
<h2>For destinations, airports and airlines</h2><ul><li>Route pages like <a href="/from/billund">Direct flights from Billund</a>, <a href="/from/aalborg">Aalborg</a> and <a href="/from/aarhus">Aarhus</a>: the three best hotels in every destination you fly to.</li><li>Event and season guides (Christmas markets, LEGOLAND season, festivals) in seven languages.</li></ul>
<h2>For travel brands and creators</h2><ul><li>Co-branded city guides, newsletters and social content built on our shortlists.</li><li>On request: embeddable “3 best hotels” blocks for your city or event page.</li></ul>
<h2>Our principles</h2><p>Selection is editorial and rule-based (<a href="/how-we-choose">see how we choose</a>). Partnerships never change which hotels appear or their order. Sponsored content is always labelled.</p>
<p><a class="btn coral" href="mailto:${BRAND.email}?subject=${encodeURIComponent("Partnership with Top3Hotels")}">Contact partnerships</a> <a class="btn ghost" href="/top3hotels-media-kit.pdf" download>Download media kit (PDF)</a> <a class="btn ghost" href="/partners/media-kit">View media kit</a></p></div>`;
  return page({
    L: "en",
    title: "For hotels & partners | Top3Hotels",
    description:
      "Badges for selected hotels, destination and route guides, co-branded content. Independent picks that travellers trust.",
    path: "/partners",
    body,
    ld: [orgLd()],
  });
}

async function mediaKitPage() {
  const n = await stats();
  const body = `<p class="eyebrow" style="margin-top:28px">Media kit · ${fmtDate(SNAPSHOT_DATE, "en")}</p><h1>Top3Hotels<em>.</em></h1>
<p class="lead">Three hotels per city, chosen by public rules. One Budget, one Best Value and one Luxury hotel per destination, with sourced scores and reference prices.</p>
${pillars(n)}
<div class="prose"><h2>The product</h2><ul><li>${n.cities.toLocaleString("en-US")} destination pages in ${n.langs} languages, each with three hotels, map, walking times to sights and guest feedback.</li><li>Country pages, themed lists (beach, pool, pets, family, spa, budget, luxury) and event guides.</li><li>Route pages for direct flights from Billund, Aalborg and Aarhus.</li></ul>
<h2>Why travellers trust it</h2><ul><li>Rule-based, public methodology. No paid rankings.</li><li>Every number shows its source and the date it was checked.</li><li>Fast and accessible: Lighthouse 100 for accessibility, best practices and SEO.</li></ul>
<h2>Partnership formats</h2><ul><li>Top 3 badge for selected hotels (free); certificate on request.</li><li>Destination, airport and airline route guides.</li><li>Co-branded city and event content, newsletters, social.</li></ul>
<h2>Company</h2><p>${esc(BRAND.entity)} · ${esc(BRAND.place)} · Founder: ${esc(BRAND.founder)} · ${mail("Top3Hotels media kit")} · www.top3hotels.com</p></div>`;
  return page({
    L: "en",
    title: "Top3Hotels media kit",
    description: "Top3Hotels in numbers, product, principles and partnership formats.",
    path: "/partners/media-kit",
    body,
    noindex: true,
  });
}

// T7.29: contact page in every language
async function contactPage(L: Lang = "en") {
  const t = INFO[L].contact;
  const crumbs = `<p class="crumbs"><a href="${P(L, "/")}">${esc(INFO[L].home)}</a> › ${esc(t.crumb)}</p>`;
  const body = `${crumbs}<h1>${esc(t.h1)}<em>.</em></h1><p class="lead">${esc(t.lead)}</p>
<div class="pillars"><div class="pillar"><b>${esc(t.partners[0])}</b><span>${esc(t.partners[1])}<br>${mail("Partnership with Top3Hotels", t.partners[2])}</span></div><div class="pillar"><b>${esc(t.corr[0])}</b><span>${esc(t.corr[1])}<br>${mail("Correction request", t.corr[2])}</span></div><div class="pillar"><b>${esc(t.press[0])}</b><span>${esc(t.press[1])}<br>${mail("Press enquiry", t.press[2])}</span></div></div>
<section aria-labelledby="cform"><h2 id="cform">${esc(t.formH)}</h2><form class="plan" style="max-width:720px;flex-direction:column;align-items:stretch" onsubmit="event.preventDefault();var f=this;location.href='mailto:${BRAND.email}?subject='+encodeURIComponent('['+f.topic.value+'] '+f.name.value)+'&body='+encodeURIComponent(f.msg.value+'\n\n'+f.name.value+' · '+f.email.value)"><label>${esc(t.name)}<input name="name" required autocomplete="name"></label><label>${esc(t.email)}<input name="email" type="email" required autocomplete="email"></label><label>${esc(t.topic)}<select name="topic"><option value="Hotel partnership">${esc(t.topics[0])}</option><option value="Correction">${esc(t.topics[1])}</option><option value="Press">${esc(t.topics[2])}</option><option value="Other">${esc(t.topics[3])}</option></select></label><label>${esc(t.msg)}<script>document.addEventListener('DOMContentLoaded',function(){try{var q=new URLSearchParams(location.search),h=q.get('hotel'),pg=q.get('page'),u='';if(h&&/^[a-z0-9-]{2,120}$/.test(h))u='https://www.top3hotels.com/hotel/'+h;else if(pg&&/^\\/[a-z0-9\\/._-]{0,200}$/i.test(pg))u='https://www.top3hotels.com'+pg;if(!u)return;var f=document.querySelector('textarea[name=msg]'),s=document.querySelector('select[name=topic]');if(s)s.value='Correction';if(f&&!f.value)f.value='Page: '+u+'\\n\\n'}catch(_){}})</script><textarea name="msg" rows="5" required style="font:inherit;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--paper);color:var(--ink)"></textarea></label><button class="btn" type="submit">${esc(t.send)}</button></form></section>
<div class="prose"><h2>${esc(t.company)}</h2><p><strong>${esc(BRAND.entity)}</strong><br>30 N Gould St, Ste N<br>Sheridan, WY 82801<br>United States<br>${mail("Hello Top3Hotels")}</p><p class="muted">${esc(t.operated(BRAND.entity, BRAND.founder))}</p></div>`;
  return page({
    L,
    title: `${t.title} | Top3Hotels`,
    description: t.desc,
    path: "/contact",
    body,
    alts: INFO_LANGS,
  });
}

function legalPage(kind: "privacy" | "cookies" | "terms" | "imprint") {
  const upd = fmtDate(SNAPSHOT_DATE, "en");
  const who = `${esc(BRAND.entity)}, ${esc(BRAND.place)} (“Top3Hotels”, “we”). Contact: ${mail("Data protection")}`;
  const C: Record<typeof kind, [string, string]> = {
    privacy: [
      "Privacy policy",
      `<p class="muted">Last updated ${fmtDate("2026-11-26", "en")}</p><h2>Who is responsible</h2><p>${who}.</p>
<h2>What we collect</h2><ul><li><b>No account, no sign-up.</b> You can use Top3Hotels without giving us any personal data.</li><li><b>Technical data.</b> Our hosting provider processes IP address, browser and requested pages to deliver and secure the site (server logs, kept for a short period).</li><li><b>Price alerts (optional).</b> If you ask for a price alert we store your email address, city, category and price limit with our email provider (Resend) only to send that alert. Unsubscribe at any time.</li><li><b>Saved hotels.</b> Hotels you save are stored only in your own browser (local storage), not on our servers.</li><li><b>Click counts.</b> When you click a booking button we add one to a counter per city, category and month (for example "rome, budget, 2026-11"). No IP address, cookie or other identifier is stored with it.</li></ul>
<h2>Links to booking sites and affiliate partners</h2><p>When you click a booking link (for example Booking.com, Expedia or Agoda) you leave our site; that site's privacy policy applies. Our affiliate partner Travelpayouts may process technical data to attribute bookings to us.</p>
<h2>Maps, images and fonts</h2><p>Maps are loaded from OpenFreeMap (OpenStreetMap data). Hotel photos are served by Booking.com's image servers. City photos are served from our own domain. Fonts are self-hosted.</p>
<h2>Legal basis and your rights</h2><p>We process data on the basis of legitimate interest (running a secure website) or your consent (price alerts). Under the GDPR and similar laws you can ask for access, correction, deletion, restriction or portability, and object to processing: ${mail("Privacy request")}. You can also complain to your data protection authority.</p>
<h2>International transfers</h2><p>Our providers may process data outside your country, including in the United States, under appropriate safeguards such as standard contractual clauses.</p>`,
    ],
    cookies: [
      "Cookie policy",
      `<p class="muted">Last updated ${fmtDate("2026-12-08", "en")}</p><h2>Our own cookies</h2><p>Top3Hotels does not set its own tracking or advertising cookies. We use your browser's local storage only to remember hotels you save and your language choice.</p>
<h2>Third parties</h2><ul><li><b>Travelpayouts</b> (affiliate attribution) may use cookies or similar technology. Its script is loaded only after you choose "Accept" in the cookie banner; with "Reject" it is never loaded.</li><li><b>Booking sites</b> such as Booking.com set their own cookies after you leave our site.</li><li><b>Analytics</b>: if we enable privacy-friendly analytics, we will list the provider here before doing so.</li></ul>
<h2>Your choices</h2><p>You can block or delete cookies and local storage in your browser settings. The site keeps working without them. To change your answer to the cookie banner, delete this site's stored data in your browser and the banner appears again.</p>`,
    ],
    terms: [
      "Terms of use",
      `<p class="muted">Last updated ${upd}</p><h2>What Top3Hotels is</h2><p>Top3Hotels is an independent information service operated by ${who}. We are not a travel agency and do not sell or book hotel rooms.</p>
<h2>Prices and information</h2><p>Prices are reference rates for a stated stay and date of checking. They are not offers. Availability, prices, taxes and conditions are set by the booking site and the hotel and can change at any time. Always check the final details before you book.</p>
<h2>Bookings</h2><p>Any booking is a contract between you and the booking site or hotel, under their terms. We are not a party to it.</p>
<h2>Affiliate links</h2><p>Some links are affiliate links. We may earn a commission at no extra cost to you. This never affects our selection.</p>
<h2>Intellectual property</h2><p>Texts, selections, design and logo belong to ${esc(BRAND.entity)}. Hotel photos belong to their owners and Booking.com; city photos come from Wikimedia Commons under their licences, credited on each page. Selected hotels may use the Top 3 badge as provided.</p>
<h2>Liability</h2><p>We take care to keep information accurate, but we provide it “as is”. To the extent permitted by law we are not liable for decisions made on the basis of the information on this site.</p>
<h2>Law</h2><p>These terms are governed by the laws of the State of Wyoming, United States, without prejudice to mandatory consumer protection in your country of residence.</p>`,
    ],
    imprint: [
      "Imprint",
      `<h2>Operator</h2><p>${esc(BRAND.entity)}<br>${esc(BRAND.place)}</p><h2>Responsible for content</h2><p>${esc(BRAND.founder)}, Founder</p><h2>Contact</h2><p>${mail("Top3Hotels")}<br>Website: www.top3hotels.com</p><h2>Editorial independence</h2><p>Hotel selections follow our <a href="/how-we-choose">public methodology</a>. Rankings cannot be bought.</p>`,
    ],
  };
  const [title, html2] = C[kind];
  const path = `/${kind}`;
  return page({
    L: "en",
    title: `${title} | Top3Hotels`,
    description: `${title} of Top3Hotels (${BRAND.entity}).`,
    path,
    body: `${crumbsEn(title)}<h1>${esc(title)}<em>.</em></h1><div class="prose">${html2}</div>`,
    // T15.48: legal pages carry the date of their last change; T15.39: the imprint exists in 7 languages
    ld: [{ "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE}${path}#webpage`, url: `${SITE}${path}`, name: title, inLanguage: "en", isAccessibleForFree: true, dateModified: kind === "privacy" ? "2026-11-26" : kind === "imprint" ? "2026-11-26" : SNAPSHOT_DATE }],
    ...(kind === "imprint" ? { altLinks: METHOD_ALTS15().map(([l, h]) => [l, h.replace("/how-we-choose", "/imprint")] as [Lang, string]) } : {}),
  });
}

/* Founder facts for /about and schema (only public, confirmed profiles; no personal location). */
export const FOUNDER = {
  name: "Carlos de Ory",
  photo: "https://www.carlosdeory.com/assets/cdo/carlos.jpg",
  sameAs: ["https://www.carlosdeory.com/", "https://www.linkedin.com/in/carlosdeory/", "https://x.com/mrstartups", "https://www.instagram.com/carlosdeory/", "https://www.youtube.com/@CarlosDeOry", "https://www.facebook.com/happylowcostofficialpage"],
  bioEn: "Carlos de Ory is a Spanish entrepreneur and the founder of Top3Hotels. He has run an affiliate-marketing business for more than 11 years, best known for Happy Low Cost, a travel deals community with more than 400,000 followers. His background is in growth: he leads AI, SEO and performance marketing for his own companies and works as a growth marketer and CMO. Earlier in his career he worked in talent acquisition at Robert Half and Kraft Heinz.",
  bioEs: "Carlos de Ory es un emprendedor español y el fundador de Top3Hotels. Lleva más de 11 años al frente de un negocio de marketing de afiliación, conocido sobre todo por Happy Low Cost, una comunidad de ofertas de viaje con más de 400.000 seguidores. Su perfil es de crecimiento: dirige la IA, el SEO y el marketing de resultados de sus propias empresas y trabaja como growth marketer y CMO. Antes trabajó en captación de talento en Robert Half y Kraft Heinz.",
};
export const founderLd = () => ({ "@context": "https://schema.org", "@type": "Person", "@id": `${SITE}/about#founder`, name: FOUNDER.name, jobTitle: "Founder", description: FOUNDER.bioEn, image: FOUNDER.photo, url: `${SITE}/about`, sameAs: FOUNDER.sameAs, knowsAbout: ["Affiliate marketing", "Growth marketing", "Search engine optimization", "Performance marketing", "Artificial intelligence", "Travel"], worksFor: { "@type": "Organization", name: "Top3Hotels", url: SITE } });
function orgLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Top3Hotels",
    url: SITE,
    logo: `${SITE}/icon-512.png`,
    email: BRAND.email,
    parentOrganization: { "@type": "Organization", name: BRAND.entity, address: BRAND.place },
    founder: { "@type": "Person", "@id": `${SITE}/about#founder`, name: BRAND.founder, sameAs: FOUNDER.sameAs },
  };
}

/* Official “Top 3 pick” badge for selected hotels: /badge/<city-slug>/<budget|value|lux>.svg */
async function badgeSvg(slug: string, cat: string) {
  const { bySlug } = await data();
  const c = bySlug.get(slug);
  if (!c || !["budget", "value", "lux"].includes(cat)) return null;
  const lab = { budget: "Budget", value: "Best Value", lux: "Luxury" }[cat as "budget"]!;
  const col = { budget: "#1f7a5a", value: "#d83b51", lux: "#9a6b00" }[cat as "budget"]!;
  const city = c.city.length > 18 ? c.city.slice(0, 17) + "…" : c.city;
  const e = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="60" viewBox="0 0 180 60" role="img" aria-label="Top 3 ${e(lab)} pick in ${e(c.city)} 2026, Top3Hotels"><rect x=".5" y=".5" width="179" height="59" rx="12" fill="#fff" stroke="#e6e1d8"/><rect x="0" y="0" width="6" height="60" rx="3" fill="${col}"/><g transform="translate(16 16)"><rect x="0" y="11" width="7" height="13" rx="2" fill="#1f7a5a"/><rect x="9.5" y="0" width="7" height="24" rx="2" fill="#d83b51"/><rect x="19" y="5.5" width="7" height="18.5" rx="2" fill="#c9971c"/></g><text x="54" y="22" font-family="Georgia,serif" font-size="10" letter-spacing="1.2" fill="#525d6b">TOP 3 PICK · 2026</text><text x="54" y="38" font-family="Georgia,serif" font-size="15" font-weight="600" fill="${col}">${e(lab)}</text><text x="54" y="51" font-family="Arial,sans-serif" font-size="10" fill="#10213a">${e(city)} · top3hotels.com</text></svg>`;
}

/* Nearby destinations for the visitor (Cloudflare geo), used by the homepage “Near you” chips. */
async function geo(request: Request) {
  const { index } = await data();
  const cf =
    (request as unknown as { cf?: { latitude?: string; longitude?: string; country?: string } })
      .cf ?? {};
  const country = cf.country ?? request.headers.get("cf-ipcountry") ?? "";
  const lat = Number(cf.latitude),
    lng = Number(cf.longitude);
  let near: IndexCity[];
  if (Number.isFinite(lat) && Number.isFinite(lng) && (lat || lng))
    near = [...index].sort((a, b) => km({ lat, lng }, a) - km({ lat, lng }, b)).slice(0, 6);
  else {
    const TOP = [
      "london",
      "manchester",
      "edinburgh",
      "madrid",
      "barcelona",
      "seville",
      "malaga",
      "valencia",
      "paris",
      "nice",
      "lyon",
      "rome",
      "milan",
      "venice",
      "florence",
      "naples",
      "berlin",
      "munich",
      "hamburg",
      "amsterdam",
      "copenhagen",
      "aarhus",
      "aalborg",
      "billund",
      "stockholm",
      "oslo",
      "helsinki",
      "new-york",
      "los-angeles",
      "chicago",
      "san-francisco",
      "miami",
      "las-vegas",
      "lisbon",
      "porto",
      "athens",
      "vienna",
      "prague",
      "budapest",
      "dublin",
      "brussels",
      "zurich",
      "istanbul",
      "dubai",
      "tokyo",
      "bangkok",
      "singapore",
      "sydney",
      "toronto",
      "mexico-city",
    ];
    const rank = (c: IndexCity) => (TOP.includes(c.slug) ? TOP.indexOf(c.slug) : 999);
    near = index
      .filter((c) => c.cc === country)
      .sort((a, b) => rank(a) - rank(b) || (b.pop ?? 0) - (a.pop ?? 0))
      .slice(0, 6);
  }
  return new Response(
    JSON.stringify({
      country,
      near: near.map((c) => ({ id: c.id, slug: c.slug, city: c.city, country: c.country })),
    }),
    { headers: { "content-type": "application/json", "cache-control": "private, max-age=3600" } },
  );
}

/* ───────────────────────── airports & landing ───────────────────────── */

type Airport = { name: string; iata: string; dest: [string, string][] };
async function airports() {
  return ((await import("../generated/airports.json")).default ?? {}) as unknown as Record<
    string,
    Airport
  >;
}

async function fromPage(key: string, L: Lang) {
  const ap = (await airports())[key];
  if (!ap) return null;
  const { byId } = await data();
  const t = T[L];
  const rows = (
    await Promise.all(
      ap.dest.map(async ([id, code]) => {
        const c = byId.get(id);
        const d = c ? await cityData(id) : null;
        return c && d ? { c, d, code } : null;
      }),
    )
  ).filter(
    (
      r,
    ): r is { c: IndexCity; d: NonNullable<Awaited<ReturnType<typeof cityData>>>; code: string } =>
      Boolean(r),
  );
  const tiles = await Promise.all(
    rows
      .slice(0, 12)
      .map(({ c, d, code }) => tileFor(c, d.hotels[1]!, L, ` · ✈ ${esc(ap.iata)}–${esc(code)}`)),
  );
  const path = `/from/${key}`;
  const others = Object.entries(await airports()).filter(([k]) => k !== key);
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › ${esc(t.fromNav)} › ${esc(ap.name)}</p>
<h1>${esc(t.fromH1(ap.name))} <small style="font-size:.45em;color:var(--muted)">${esc(ap.iata)}</small><em>.</em></h1><p class="lead">${esc(t.fromLead(ap.name, rows.length))}</p>
<div class="tiles">${tiles.join("")}</div>
<section><div class="tablewrap"><table><thead><tr><th>${esc(t.allDest)}</th><th>${esc(t.cat.Budget)}</th><th>${esc(t.cat["Best Value"])}</th><th>${esc(t.cat.Luxury)}</th></tr></thead><tbody>
${rows
  .map(
    ({ c, d, code }) =>
      `<tr><td><a href="${P(L, "/" + c.slug)}"><strong>${esc(c.city)}</strong></a><br><small>${esc(countryName(c, L))} · ✈ ${esc(code)}</small></td>${d.hotels.map((h) => `<td>${esc(h.name)}<br><small>${scoreL(h.booking?.score, L)}/10 · ${moneyL(h.offer?.nightly, L)}</small></td>`).join("")}</tr>`,
  )
  .join("")}
</tbody></table></div></section>
<section><h2>${esc(t.fromNav)}</h2><ul class="grid">${others.map(([k, a]) => `<li><a href="${P(L, `/from/${k}`)}">${esc(t.fromH1(a.name))} <span>${esc(a.iata)}</span></a></li>`).join("")}</ul></section>`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: t.fromH1(ap.name),
      itemListElement: rows.map(({ c }, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.h1(c.city),
        url: `${SITE}${P(L, "/" + c.slug)}`,
      })),
    },
  ];
  const img = rows.find((r) => r.d.extras?.hero?.img)?.d.extras?.hero?.img;
  return page({
    L,
    title: t.fromTitle(ap.name),
    description: t.fromLead(ap.name, rows.length),
    path,
    body,
    ld,
    langs: true,
    ...(img ? { image: img } : {}),
  });
}

const POPULAR = [
  "london",
  "paris",
  "rome",
  "barcelona",
  "amsterdam",
  "new-york",
  "lisbon",
  "copenhagen",
  "dubai",
  "tokyo",
  "malaga",
  "prague",
];
/** Most-searched cities, countries, method and FAQ for the language homes (crawlable links + real answers). */
async function homeExtra(L: Lang) {
  const hx = HOME_EXTRA[L];
  if (!hx) return "";
  const { index, byCountry } = await data();
  const top = [...index].sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0)).slice(0, 36);
  const cs = [...byCountry.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 24);
  return `<section><h2>${esc(hx.cities)}</h2><ul class="grid">${top.map((c) => `<li><a href="${P(L, "/" + c.slug)}">${esc(T[L].h1(cityName(c, L)))}</a></li>`).join("")}</ul></section>
<section><h2>${esc(hx.countries)}</h2><ul class="grid">${cs.map(([k, v]) => `<li><a href="${P(L, "/country/" + k)}">${esc(countryName(v[0]!, L))} <span>${v.length}</span></a></li>`).join("")}</ul></section>
<section><h2>${esc(hx.how)}</h2><ol>${hx.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><p><a href="/how-we-choose">→</a></p></section>
<section><h2>${esc(hx.faqH)}</h2>${hx.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>`;
}

async function landingPage(L: Lang) {
  const { bySlug, byCountry } = await data();
  const t = T[L];
  const tiles = await Promise.all(
    POPULAR.map(async (s) => {
      const c = bySlug.get(s);
      const d = c ? await cityData(c.id) : null;
      return c && d ? tileFor(c, d.hotels[1]!, L) : "";
    }),
  );
  const aps = Object.entries(await airports());
  const extra = await homeExtra(L);
  const body = `<h1 style="margin-top:28px">${esc(t.homeH1)}<em>.</em></h1><p class="lead">${esc(t.lead())}</p>
<form class="find" action="/" method="get" role="search"><label><span>${esc(t.search)}</span><input name="city" required autocomplete="off" placeholder="London, Paris, Tokyo…"></label><button class="btn" type="submit">${esc(t.seeDates)}</button></form>
<section><h2>${esc(t.popular)}</h2><div class="tiles">${tiles.join("")}</div></section>
<section><h2>${esc(t.fromNav)}</h2><ul class="grid">${aps.map(([k, a]) => `<li><a href="${P(L, `/from/${k}`)}">${esc(t.fromH1(a.name))} <span>${esc(a.iata)}</span></a></li>`).join("")}</ul></section>
<section><h2>${esc(t.lists)}</h2><ul class="grid">${THEMES.map((th) => `<li><a href="${P(L, `/lists/${th}`)}">${esc(t.themes[th]!.title)}</a></li>`).join("")}</ul><p class="note"><a href="${P(L, "/destinations")}">${esc(t.destH1(byCountry.size))} →</a></p></section>${extra}`;
  const hx = HOME_EXTRA[L];
  const ld: unknown[] = [{ "@context": "https://schema.org", "@type": "Organization", name: "Top3Hotels", url: SITE, logo: `${SITE}/brand/icon-512.png`, sameAs: ["https://x.com/mrstartups"] }];
  if (hx) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: hx.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return page({
    L,
    title: HOME_SEO[L]?.title || `Top3Hotels | ${t.footer}`,
    description: HOME_SEO[L]?.description || t.lead(),
    path: "/",
    body,
    ld,
    langs: true,
  });
}



type Guide = {
  title: string; intro: string; areasTitle: string; areas: [string, string, string][];
  airTitle: string; air: [string, string][]; whenTitle: string; when: string;
  aroundTitle: string; around: string; tipsTitle: string; tips: string[];
};
function guideBlock(city: IndexCity, L: Lang) {
  const g = (GUIDES as unknown as Record<string, Record<string, Guide | boolean>>)[city.slug];
  const d = g?.[L] as Guide | undefined;
  if (!d || typeof d !== "object") return "";
  return `<section aria-labelledby="guide"><h2 id="guide">${esc(d.title)}</h2><p class="lead" style="margin-bottom:18px">${esc(d.intro)}</p>
<div><h3 class="serif" style="font-size:21px;margin:0 0 10px">${esc(d.areasTitle)}</h3><div class="hoods">${d.areas.map(([n, s, t]) => `<div class="hood"><b>${esc(n)}</b><small>${esc(s)}</small><p>${esc(t)}</p></div>`).join("")}</div></div>
<div class="guide"><div class="box"><h3>✈ ${esc(d.airTitle)}</h3><dl>${d.air.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></div>
<div class="box"><h3>☀ ${esc(d.whenTitle)}</h3><p>${esc(d.when)}</p><h3>🚇 ${esc(d.aroundTitle)}</h3><p>${esc(d.around)}</p></div>
<div class="box"><h3>💡 ${esc(d.tipsTitle)}</h3><ul>${d.tips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div></section>`;
}
function filmingBlock(city: IndexCity, L: Lang) {
  const z = Z[L];
  const g = (GUIDES as unknown as Record<string, { filming?: boolean }>)[city.slug];
  if (!g?.filming) return "";
  return `<section><div class="collab"><div><h2>🎬 ${esc(z.filming(city.city))}</h2><p>${esc(z.filmingLead)}</p></div><a class="btn" href="mailto:${BRAND.email}?subject=${encodeURIComponent(`Top3Hotels ${city.city} filming, partnership`)}" data-t="collab_cta" data-city="${esc(city.slug)}">${esc(z.hotelsCta)} →</a></div></section>`;
}
function hotelsBlock(city: IndexCity, L: Lang) {
  const z = Z[L];
  return `<section><div class="forh"><div><h3>${esc(z.hotelsTitle(city.city))}</h3><p>${esc(z.hotelsLead)}</p></div><a class="btn ghost" href="/partners" data-t="collab_cta" data-city="${esc(city.slug)}">${esc(z.hotelsCta)} →</a></div></section>`;
}

// T7.29: affiliate disclosure in every language
function disclosurePage(L: Lang = "en") {
  const t = INFO[L].disc;
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(INFO[L].home)}</a> › ${esc(t.crumb)}</p><h1>${esc(t.h1)}<em>.</em></h1><div class="prose">
<p>${esc(t.intro)}</p>
<ul><li><strong>${esc(t.links[0])}</strong> ${esc(t.links[1])}</li>
<li><strong>${esc(t.partner[0])}</strong> ${t.partner[1]}</li>
<li><strong>${esc(t.badges[0])}</strong> ${esc(t.badges[1])}</li></ul>
<h2>${esc(t.neverH)}</h2><p>${esc(t.never)} <a href="/how-we-choose">${esc(t.howL)}</a>.</p>
<h2>${esc(t.pricesH)}</h2><p>${esc(t.prices)}</p>
<p class="muted">${esc(t.operated(BRAND.entity, BRAND.place))} ${esc(t.q)}: ${mail("Affiliate disclosure question")}.</p></div>`;
  return page({ L, title: `${t.title} | Top3Hotels`, description: t.desc, path: "/affiliate-disclosure", body, alts: INFO_LANGS });
}

/* ───────────────────────── top-100 pass: extra pages ───────────────────────── */

function newsBlock(L: Lang) {
  const y = Y[L];
  return `<section aria-labelledby="newsh"><div class="news"><div><h2 id="newsh">${esc(y.newsTitle)}</h2><p>${esc(y.newsLead)}</p></div><form data-news><input type="email" required autocomplete="email" placeholder="${esc(y.emailPh)}" aria-label="${esc(y.emailPh)}"><button class="btn" type="submit">${esc(y.newsBtn)}</button><p class="msg" role="status" style="width:100%;margin:4px 0 0;font-size:13px"></p></form></div></section>`;
}

async function savedPage(L: Lang) {
  const y = Y[L];
  return page({
    L,
    title: `${y.savedTitle} | Top3Hotels`,
    description: y.savedLead,
    path: "/saved",
    noindex: true,
    langs: true,
    body: `<p class="crumbs"><a href="${P(L, "/")}">${esc(T[L].home)}</a> › ${esc(y.js["saved"]!)}</p><h1>${esc(y.savedTitle)}<em>.</em></h1><p class="lead">${esc(y.savedLead)}</p><section style="margin-top:26px"><div class="saved" data-savedpage data-bk="${esc(bkx(L).btn)}" data-clear="${esc(CLR16[L] ?? CLR16.en!)}"></div></section>${await empty27(L)}${JS27S(L)}<section hidden data-recent><h2>${esc(y.js["recent"]!)}</h2><div class="chipsrow"></div></section>`,
  });
}

async function citiesJson() {
  const { index } = await data();
  const rows = index.map((c) => [c.slug, c.city, c.country, c.pop ?? 0]);
  return new Response(JSON.stringify(rows), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=86400",
    },
  });
}

async function randomCity() {
  const { index } = await data();
  const top = [...index].sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0)).slice(0, 300);
  const c = top[Math.floor(Math.random() * top.length)]!;
  return new Response(null, {
    status: 302,
    headers: { location: `/${c.slug}`, "cache-control": "no-store" },
  });
}

let cheapCache: { c: IndexCity; b: Hotel; v: Hotel }[] | undefined;
async function cheapRows() {
  if (cheapCache) return cheapCache;
  const { index } = await data();
  const out: { c: IndexCity; b: Hotel; v: Hotel }[] = [];
  for (const c of index) {
    const d = await cityData(c.id);
    const b = d?.hotels?.[0];
    if (d && b?.offer?.nightly && (b.booking?.score ?? 0) >= 7.5 && (b.booking?.count ?? 0) >= 50)
      out.push({ c, b, v: d.hotels[1]! });
  }
  out.sort((a, b) => a.b.offer!.nightly! - b.b.offer!.nightly!);
  cheapCache = out;
  return out;
}
async function cheapPage(L: Lang) {
  const y = Y[L],
    t = T[L];
  const rows = (await cheapRows()).slice(0, 250);
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › ${esc(y.cheapNav)}</p><h1>${esc(y.cheapTitle)}<em>.</em></h1><p class="lead">${esc(y.cheapLead(rows.length))}</p>
<div class="filters" role="group"><button type="button" data-max="0" aria-pressed="true">${esc(y.all)}</button>${[25, 35, 45].map((n) => `<button type="button" data-max="${n}" aria-pressed="false">${esc(y.under)} €${n}</button>`).join("")}</div>
<div class="tablewrap"><table class="rank"><thead><tr><th>#</th><th>${esc(t.allDest)}</th><th>${esc(t.cat.Budget)}</th><th>${esc(t.cat["Best Value"])}</th></tr></thead><tbody>
${rows.map(({ c, b, v }, i) => `<tr data-price="${b.offer!.nightly}"><td>${i + 1}</td><td><a href="${P(L, "/" + c.slug)}"><strong>${esc(c.city)}</strong></a><br><small>${esc(countryName(c, L))}</small></td><td>${esc(b.name)}<br><small>${b.booking?.score?.toFixed(1) ?? "–"}/10 · <b data-eur="${b.offer!.nightly}"><span class="v">${moneyL(b.offer!.nightly, L)}</span></b> ${esc(t.perNight)}</small></td><td>${esc(v.name)}<br><small>${v.booking?.score?.toFixed(1) ?? "–"}/10 · <span data-eur="${v.offer?.nightly ?? ""}"><span class="v">${moneyL(v.offer?.nightly, L)}</span></span></small></td></tr>`).join("")}
</tbody></table></div>${newsBlock(L)}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: y.cheapTitle,
      dateModified: SNAPSHOT_DATE,
      itemListElement: rows.slice(0, 50).map(({ c }, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.city,
        url: `${SITE}${P(L, "/" + c.slug)}`,
      })),
    },
  ];
  return page({ L, title: `${y.cheapTitle} (2026) | Top3Hotels`, description: y.cheapLead(rows.length), path: "/cheap-cities", body, ld, langs: true });
}

async function comparePage(a: string, b: string, L: Lang) {
  const { bySlug } = await data();
  const ca = bySlug.get(a),
    cb = bySlug.get(b);
  if (!ca || !cb || a === b) return null;
  const [da, db] = await Promise.all([cityData(ca.id), cityData(cb.id)]);
  if (!da || !db) return null;
  const y = Y[L],
    t = T[L];
  const col = (c: IndexCity, d: NonNullable<typeof da>) =>
    `<div><p class="eyebrow">${esc(countryName(c, L))}</p><h2><a href="${P(L, "/" + c.slug)}" style="color:inherit;text-decoration:none">${esc(c.city)}</a></h2>${d.hotels
      .map(
        (h) =>
          `<div class="row"><div><small>${esc(label(h, L))}</small><b>${esc(h.name)}</b><small>${esc(h.area ?? "")}</small></div><div class="pr"><b data-eur="${h.offer?.nightly ?? ""}"><span class="v">${moneyL(h.offer?.nightly, L)}</span></b><small>${h.booking?.score?.toFixed(1) ?? "–"}/10 · ${fmtInt(h.booking?.count)}</small></div></div>`,
      )
      .join("")}<a class="btn ghost" style="width:100%;margin-top:10px" href="${P(L, "/" + c.slug)}">${esc(t.h1(c.city))} →</a></div>`;
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › ${esc(y.jCompare)}</p><h1>${esc(y.vsTitle(ca.city, cb.city))}<em>.</em></h1><p class="lead">${esc(y.vsLead(ca.city, cb.city))}</p><section style="margin-top:26px"><div class="vs">${col(ca, da)}${col(cb, db)}</div></section>`;
  return page({ L, title: `${y.vsTitle(ca.city, cb.city)} | Top3Hotels`, description: y.vsLead(ca.city, cb.city), path: `/compare/${a}/${b}`, body, noindex: true, langs: true });
}

async function embedPage(slug: string) {
  const { bySlug } = await data();
  const c = bySlug.get(slug);
  const d = c ? await cityData(c.id) : null;
  if (!c || !d) return null;
  const t = T.en;
  const items = d.hotels
    .map((h) => {
      const img = h.gallery?.find((g) => g.src)?.src;
      return `<a class="h ${catKey(h)}" href="${SITE}/${c.slug}#${catKey(h)}" target="_blank" rel="noopener">${img ? `<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer"${fbAttr((h.gallery ?? []).map((g) => g.src).filter((s) => s && s !== img).slice(0, 3))}>` : ""}<span class="t">${esc(label(h, "en"))}</span><strong>${esc(h.name)}</strong><small>${h.booking?.score?.toFixed(1) ?? "–"}/10 · ${money(h.offer?.nightly)} ${esc(t.perNight)}</small></a>`;
    })
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Top 3 hotels in ${esc(c.city)} · Top3Hotels</title><style>body{margin:0;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#10213a;background:#faf8f4}.w{padding:14px}.hd{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 10px}.hd b{font:600 18px Georgia,serif}.hd a{color:#d83b51;font-size:12px;text-decoration:none;font-weight:600}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.h{display:flex;flex-direction:column;gap:3px;background:#fff;border:1px solid #e6e1d8;border-top:4px solid var(--c);border-radius:14px;overflow:hidden;color:#10213a;text-decoration:none;padding-bottom:10px}.h img{width:100%;aspect-ratio:3/2;object-fit:cover;background:#f2eee7}.h .t,.h strong,.h small{padding:0 10px}.h .t{font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--c);margin-top:6px}.h strong{font:600 15px/1.25 Georgia,serif}.h small{color:#525d6b}.budget{--c:#1f7a5a}.value{--c:#d83b51}.lux{--c:#9a6b00}</style></head><body><div class="w"><div class="hd"><b>The 3 best hotels in ${esc(c.city)}</b><a href="${SITE}/${c.slug}" target="_blank" rel="noopener">top3hotels.com ↗</a></div><div class="g">${items}</div></div></body></html>`;
}

async function feedJson() {
  const { index } = await data();
  // T14.16: the 100 cities whose picks were checked most recently (real check dates), plus the dated changelog entries
  const all = await Promise.all(index.map(async (c) => ({ c, d: await cityData(c.id) })));
  const withDay = all.filter((x) => x.d?.hotels?.length).map((x) => ({ ...x, day: [...(x.d!.hotels as Hotel[]).map((h) => isoDay(h.booking?.checked))].filter(Boolean).sort().pop() || SNAPSHOT_DATE }));
  withDay.sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : (b.c.pop ?? 0) - (a.c.pop ?? 0)));
  const items = withDay.slice(0, 100).map(({ c, d, day }) => ({
    id: `${SITE}/${c.slug}#${day}`,
    url: `${SITE}/${c.slug}`,
    title: `The 3 best hotels in ${c.city}, ${c.country}: picks checked ${day}`,
    content_text: (d!.hotels as Hotel[])
      .map((h) => `${label(h, "en")}: ${h.name} (${h.booking?.score ?? "–"}/10, ${money(h.offer?.nightly)} per night for 2 adults, reference price)`)
      .join(" · "),
    date_modified: `${day}T00:00:00Z`,
    tags: ["picks", c.country],
    ...(d!.extras?.hero?.img ? { image: d!.extras.hero.img } : {}),
  }));
  const log = CHANGES14.map(([day, x], i) => ({ id: `${SITE}/changelog#${day}-${i}`, url: `${SITE}/changelog`, title: `Changelog ${day}`, content_text: x, date_modified: `${day}T00:00:00Z`, tags: ["changelog"] }));
  return new Response(
    JSON.stringify({ version: "https://jsonfeed.org/version/1.1", title: "Top3Hotels: latest checked picks and changes", home_page_url: SITE, feed_url: `${SITE}/feed.json`, items: [...log.slice(-5).reverse(), ...FEED36(), ...items] }),
    { headers: { "content-type": "application/feed+json; charset=utf-8", "cache-control": "public, max-age=3600" } },
  );
}


/* hotel review pages (written daily with the Claude API by the Supabase function top3-seo-agent) */
const HP_API = "https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/top3-seo-agent";
const HP_LANGS: Lang[] = ["en", "es", "de", "fr", "it", "pt", "da"];
const hpLangs = (x: { langs?: string[] | null } | undefined): Lang[] => (x?.langs?.length ? (x.langs as Lang[]) : (["en", "es"] as Lang[])).filter((l) => HP_LANGS.includes(l));
type HPSection = { h: string; p: string[] };
type HPContent = { title: string; meta: string; verdict: string; sections: HPSection[]; faq: { q: string; a: string }[] };
type HPRow = { slug: string; city_slug: string; city: string; country: string; cat: string; facts: any; content: Record<string, HPContent>; published_at: string; updated_at: string };
type HPItem = { slug: string; city_slug: string; cat: string; published_at: string; langs?: string[] | null };
const hpSlugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const hotelSlug = (name: string, citySlug: string) => `${hpSlugify(name)}-${citySlug}`.replace(/-+/g, "-");
let hpCache: { at: number; rows: HPItem[] } | undefined;
/** T12.20: link to a pick's hotel page when it exists (its language if published, else English) */
let HPMAP: Promise<Map<string, Lang[]>> | null = null;
export async function hotelHref(name: string, citySlug: string, L: Lang) {
  const m = await (HPMAP ??= hotelPagesList().then((r) => {
    if (!r.length) setTimeout(() => { HPMAP = null; }, 0); // empty after a failed request: ask again on a later page
    return new Map(r.map((x) => [x.slug, hpLangs(x) as Lang[]]));
  }));
  const s = hotelSlug(name, citySlug);
  const ls = m.get(s);
  return ls ? P(ls.includes(L) ? L : "en", `/hotel/${s}`) : null;
}
// T29.9/T29.28 (8-dic): a country page asked for this list once per city at the same time (25+ identical requests of
// ~4.3 s each, queued 6 at a time by the runtime: /country/spain took 10 s on a cold start). Now one request in flight
// per isolate, a stale list is served while it refreshes, and a slow answer stops waiting after 3 s.
let hpInflight: Promise<void> | null = null;
function hpRefresh(): Promise<void> {
  return (hpInflight ??= (async () => {
    try {
      const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const tm = ctl ? setTimeout(() => ctl.abort(), 3000) : null;
      try {
        const r = await fetch(`${HP_API}?action=list`, { cf: { cacheTtl: 1800, cacheEverything: true }, signal: ctl?.signal } as RequestInit);
        if (r.ok) {
          const rows = (await r.json()) as HPItem[];
          if (Array.isArray(rows) && rows.length) { hpCache = { at: Date.now(), rows }; HPMAP = null; }
        }
      } finally { if (tm) clearTimeout(tm); }
    } catch { /* keep last list */ }
  })().finally(() => { hpInflight = null; }));
}
export async function hotelPagesList(): Promise<HPItem[]> {
  if (hpCache && Date.now() - hpCache.at < 30 * 60e3) return hpCache.rows;
  if (hpCache) { void hpRefresh(); return hpCache.rows; }
  await hpRefresh();
  return hpCache?.rows ?? [];
}
// T40.33 (adelantado en T39, 8-dic-2026): the hotel text from Supabase stops waiting after 5 s (before: no limit, a slow
// answer held the page until the runtime gave up). On timeout the page renders without the long text, as on any error.
async function hotelPageData(slug: string): Promise<HPRow | null> {
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const tm = ctl ? setTimeout(() => ctl.abort(), 5000) : null;
  try {
    const r = await fetch(`${HP_API}?action=get&slug=${encodeURIComponent(slug)}`, { cf: { cacheTtl: 3600, cacheEverything: true }, signal: ctl?.signal } as RequestInit);
    return r.ok ? ((await r.json()) as HPRow) : null;
  } catch {
    return null;
  } finally {
    if (tm) clearTimeout(tm);
  }
}
const HPT: Record<string, Record<string, string>> = {
  en: { home: "Home", review: "Review", book: "See price on Booking.com", faq: "Questions travellers ask", others: "Our other two picks in", all: "See all three picks in", updated: "Updated", by: "By the Top3Hotels editorial team. Based on Booking.com guest scores and reviews, location data and reference prices. We did not stay at this hotel.", per: "per night (reference)", score: "Guest score", reviews: "reviews", cat_budget: "Budget pick", cat_value: "Best Value pick", cat_lux: "Luxury pick", from: "chosen from", hotels: "hotels compared", disc: "We may earn a commission if you book. It never changes our pick.", altl: "Sold out on your dates? See the best available alternatives" },
  es: { home: "Inicio", review: "Análisis", book: "Ver precio en Booking.com", faq: "Preguntas frecuentes", others: "Nuestras otras dos elecciones en", all: "Ver los tres hoteles de", updated: "Actualizado", by: "Por el equipo editorial de Top3Hotels. Basado en puntuaciones y reseñas de Booking.com, datos de ubicación y precios de referencia. No nos hemos alojado en este hotel.", per: "por noche (referencia)", score: "Nota de huéspedes", reviews: "reseñas", cat_budget: "Elección económica", cat_value: "Elección calidad-precio", cat_lux: "Elección de lujo", from: "elegido entre", hotels: "hoteles comparados", disc: "Podemos ganar una comisión si reservas. Nunca cambia nuestra elección.", altl: "¿Sin disponibilidad en tus fechas? Ver alternativas disponibles" },
  de: { home: "Startseite", review: "Bewertung", book: "Preis auf Booking.com ansehen", faq: "Häufige Fragen von Reisenden", others: "Unsere zwei anderen Empfehlungen in", all: "Alle drei Empfehlungen für", updated: "Aktualisiert", by: "Von der Top3Hotels-Redaktion. Grundlage sind Gästebewertungen und Rezensionen auf Booking.com, Lagedaten und Referenzpreise. Wir haben nicht in diesem Hotel übernachtet.", per: "pro Nacht (Referenz)", score: "Gästebewertung", reviews: "Bewertungen", cat_budget: "Günstige Wahl", cat_value: "Preis-Leistungs-Wahl", cat_lux: "Luxus-Wahl", from: "ausgewählt aus", hotels: "verglichenen Hotels", disc: "Wir erhalten eventuell eine Provision, wenn Sie buchen. Unsere Auswahl ändert das nie.", altl: "An Ihren Daten ausgebucht? Die besten verfügbaren Alternativen" },
  fr: { home: "Accueil", review: "Avis", book: "Voir le prix sur Booking.com", faq: "Questions des voyageurs", others: "Nos deux autres choix à", all: "Voir les trois choix à", updated: "Mis à jour", by: "Par la rédaction de Top3Hotels. D'après les notes et avis des clients sur Booking.com, les données de localisation et des prix de référence. Nous n'avons pas séjourné dans cet hôtel.", per: "par nuit (référence)", score: "Note des clients", reviews: "avis", cat_budget: "Choix petit budget", cat_value: "Choix meilleur rapport qualité-prix", cat_lux: "Choix luxe", from: "choisi parmi", hotels: "hôtels comparés", disc: "Nous pouvons toucher une commission si vous réservez. Cela ne change jamais notre choix.", altl: "Complet à vos dates ? Voir les meilleures alternatives disponibles" },
  it: { home: "Home", review: "Recensione", book: "Vedi il prezzo su Booking.com", faq: "Domande dei viaggiatori", others: "Le nostre altre due scelte a", all: "Vedi le tre scelte a", updated: "Aggiornato", by: "Dalla redazione di Top3Hotels. Basato su punteggi e recensioni degli ospiti su Booking.com, dati di posizione e prezzi di riferimento. Non abbiamo soggiornato in questo hotel.", per: "a notte (riferimento)", score: "Punteggio ospiti", reviews: "recensioni", cat_budget: "Scelta economica", cat_value: "Scelta qualità-prezzo", cat_lux: "Scelta di lusso", from: "scelto tra", hotels: "hotel confrontati", disc: "Potremmo ricevere una commissione se prenoti. Non cambia mai la nostra scelta.", altl: "Tutto esaurito nelle tue date? Vedi le migliori alternative disponibili" },
  pt: { home: "Início", review: "Análise", book: "Ver preço no Booking.com", faq: "Perguntas dos viajantes", others: "As nossas outras duas escolhas em", all: "Ver as três escolhas em", updated: "Atualizado", by: "Pela equipa editorial do Top3Hotels. Com base nas classificações e comentários dos hóspedes no Booking.com, dados de localização e preços de referência. Não ficámos neste hotel.", per: "por noite (referência)", score: "Classificação dos hóspedes", reviews: "comentários", cat_budget: "Escolha económica", cat_value: "Escolha qualidade-preço", cat_lux: "Escolha de luxo", from: "escolhido entre", hotels: "hotéis comparados", disc: "Podemos receber uma comissão se reservar. Isso nunca muda a nossa escolha.", altl: "Esgotado nas suas datas? Ver as melhores alternativas disponíveis" },
  da: { home: "Forside", review: "Anmeldelse", book: "Se pris på Booking.com", faq: "Spørgsmål fra rejsende", others: "Vores to andre valg i", all: "Se alle tre valg i", updated: "Opdateret", by: "Af Top3Hotels' redaktion. Bygger på gæsternes karakterer og anmeldelser på Booking.com, placeringsdata og referencepriser. Vi har ikke boet på dette hotel.", per: "pr. nat (reference)", score: "Gæstekarakter", reviews: "anmeldelser", cat_budget: "Budgetvalg", cat_value: "Bedste værdi", cat_lux: "Luksusvalg", from: "valgt blandt", hotels: "sammenlignede hoteller", disc: "Vi kan få provision, hvis du booker. Det ændrer aldrig vores valg.", altl: "Udsolgt på dine datoer? Se de bedste ledige alternativer" },
};
const CSS_HP = `.hp-facts{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0 0 18px;font-size:15px;opacity:.9}.hp-facts b{font-weight:700}.hp-badge{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:4px 10px;border-radius:999px;background:var(--pale,#eef3fa);margin:0 0 10px}
.hp-hero{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin:6px 0 18px;background:#e5e8ee}.hp-verdict{font-size:19px;line-height:1.55;border-left:4px solid currentColor;padding:4px 0 4px 16px;margin:0 0 22px}
.hp-cta{display:block;text-align:center;font-weight:700;padding:14px 18px;border-radius:12px;background:#0b3b8c;color:#fff!important;text-decoration:none;margin:18px 0 6px}.hp-small{font-size:13px;color:var(--muted);text-align:center;margin:0 0 6px}.hp-alt{display:block;text-align:center;font-size:14px;margin:0 0 22px}
.hp-faq details{border-top:1px solid rgba(127,127,127,.25);padding:12px 0}.hp-faq summary{font-weight:700;cursor:pointer;font-size:17px}.hp-others{display:grid;gap:10px;margin:10px 0 0;padding:0;list-style:none}.hp-others a{display:block;padding:12px 14px;border:1px solid rgba(127,127,127,.25);border-radius:12px;text-decoration:none}`;
/* Tanda 1 (T1.4-T1.7, T1.13, T1.28): the daily-written texts froze a price, a stay that has already
   passed, a sample median and a saving vs the other picks. Those sentences are removed at render time;
   the current reference price is the one at the top of the page (kept fresh by the edge Worker). */
const HP_MONEY = /€\s?\d|\d[\d.,]*\s?€|\bEUR\s?\d|\$\s?\d|\d[\d.,]*\s?(?:kr|DKK)\b/;
const HP_STAY = /(?:January|February|March|April|May|June|July|August|September|October|November|December|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|Januar|Februar|März|Juni|Juli|Oktober|Dezember|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|gennaio|febbraio|aprile|maggio|giugno|luglio|settembre|ottobre|dicembre|janeiro|fevereiro|março|maio|junho|julho|setembro|outubro|novembro|dezembro)(?: de)? 20\d\d/i;
const HP_NOINFO = /sample median|mediana de la muestra|no breakdown of what guests|will not guess at|no tenemos un desglose|no vamos a inventar/i;
const HP_PXNOTE: Record<string, string> = {
  en: "Prices change by date. The latest reference price is at the top of this page; check the live rate for your own dates on Booking.com.",
  es: "Los precios cambian según la fecha. El último precio de referencia está arriba en esta página; consulta la tarifa en directo para tus fechas en Booking.com.",
  de: "Preise ändern sich je nach Datum. Der aktuelle Referenzpreis steht oben auf dieser Seite; prüfen Sie den Live-Preis für Ihre Daten auf Booking.com.",
  fr: "Les prix changent selon les dates. Le dernier prix de référence figure en haut de cette page ; vérifiez le tarif en direct pour vos dates sur Booking.com.",
  it: "I prezzi cambiano in base alle date. L'ultimo prezzo di riferimento è in cima a questa pagina; controlla la tariffa in tempo reale per le tue date su Booking.com.",
  pt: "Os preços mudam consoante as datas. O último preço de referência está no topo desta página; confirme a tarifa em direto para as suas datas no Booking.com.",
  da: "Priserne ændrer sig efter dato. Den seneste referencepris står øverst på siden; tjek den aktuelle pris for dine datoer på Booking.com.",
};
const hpSplit = (s: string) => s.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑÄÖÜÅÆØÀÈÌÒÙÇ¿¡"“])/);
function hpScrub(s: string): { text: string; cut: boolean } {
  const parts = hpSplit(s);
  const bad = (x: string) => HP_MONEY.test(x) || HP_STAY.test(x) || HP_NOINFO.test(x);
  if (!parts.some(bad)) return { text: s.trim(), cut: false };
  // in a paragraph that lost a price sentence, follow-ups that lean on it ("It is a reference price for those dates", "Whether that trade is worth it") go too
  const lean = /^(?:It|This|That|Those|Whether|So|Es|Esto|Eso|Esa|Salen|Si compensa|Con|Das|Dies|Ce|Cela|Questo|Isto|Det)\b/;
  const keep = parts.filter((x) => !bad(x) && !lean.test(x));
  return { text: keep.join(" ").trim(), cut: true };
}
function hpCleanContent(c: HPContent, L: Lang): HPContent {
  const note = HP_PXNOTE[L] ?? HP_PXNOTE["en"]!;
  let noted = false;
  const sections = (c.sections ?? []).map((x) => {
    let cut = false;
    const p = (x.p ?? []).map((pp) => { const r = hpScrub(pp); cut ||= r.cut; return r.text; }).filter(Boolean);
    if (cut && !noted && HP_MONEY.test((x.p ?? []).join(" "))) { p.push(note); noted = true; }
    return { h: x.h, p };
  }).filter((x) => x.p.length);
  const faq = (c.faq ?? []).map((q) => {
    const r = hpScrub(q.a);
    if (!r.cut) return q;
    const priceQ = HP_MONEY.test(q.a);
    const a = priceQ ? note : r.text;
    return a ? { q: q.q, a } : null;
  }).filter(Boolean) as { q: string; a: string }[];
  const title = (c.title ?? "")
    .replace(/honest review and who it suits/i, "guest scores, price and who it suits")
    .replace(/honest review/i, "guest scores and price")
    .replace(/opinión sincera y para quién es/i, "notas, precio y para quién es")
    .replace(/opinión sincera/i, "notas y precio");
  const meta = (c.meta ?? "")
    .replace(/,?\s*(?:a\s+)?(?:reference price|precio de referencia|Referenzpreis|prix de référence|prezzo di riferimento|preço de referência|referencepris)[^.;]*?(?:€\s?\d[\d.,]*|\d[\d.,]*\s?€)[^.;,]*/gi, "")
    .replace(/\s+\./g, ".").replace(/\s{2,}/g, " ").trim();
  return { ...c, title, meta, sections, faq };
}
async function hotelPage(slug: string, L: Lang) {
  if (!HP_LANGS.includes(L)) return null;
  const d = await hotelPageData(slug);
  const c0 = d?.content?.[L];
  if (!d || !c0) return null;
  const c = hpCleanContent(c0, L);
  const f: any = { ...(d.facts ?? {}) };
  // T31.2: Booking.com's "The Top-rated Area in X" is not a neighbourhood; never print it as one
  if (typeof f.area === "string" && GENERIC_AREA31.test(f.area)) delete f.area;
  const t: any = HPT[L]!;
  const { bySlug } = await data();
  const city = bySlug.get(d.city_slug);
  const list = await hotelPagesList();
  const live = new Set(list.map((x) => x.slug));
  const bk = f.booking_url ? CJ_BOOKING(String(f.booking_url), "t3hotel") : null;
  const alt = altSearch(d.cat, f.nightly_eur, f.stars, { id: city?.id, slug: d.city_slug, city: d.city, country: d.country });
  const hcd = city ? await cityData(city.id).catch(() => null) : null;
  const hgal = (hcd?.hotels ?? []).find((h) => bkPath(h.booking?.url) && bkPath(h.booking?.url) === bkPath(f.booking_url))?.gallery?.map((g) => g.src) ?? [];
  const hphotos = hotelPhotos(f.booking_url, [f.photo, ...hgal]);
  const hfb = city ? `/api/img/${city.id}/big` : "";
  const others = ((f.other_picks ?? []) as { name: string; category: string; nightly_eur?: number; score?: number }[]).map((o) => {
    const s2 = hotelSlug(o.name, d.city_slug);
    const href = live.has(s2) ? P(L, `/hotel/${s2}`) : P(L, `/${d.city_slug}`);
    const catL = t[`cat_${({ Budget: "budget", "Best Value": "value", Luxury: "lux" } as Record<string, string>)[o.category] ?? o.category}`] ?? o.category;
    return `<li><a href="${esc(href)}"><b>${esc(o.name)}</b> · ${esc(catL)}${o.score ? ` · ${scoreL(o.score, L)}/10` : ""}${o.nightly_eur ? ` · ${moneyL(o.nightly_eur, L)}` : ""}</a></li>`;
  });
  // "How it compares with the other 2 picks": real score, price and category side by side (no invented data)
  const op = (f.other_picks ?? []) as { name: string; category: string; nightly_eur?: number; score?: number }[];
  const CMP: Record<string, [string, string, string, string, string]> = {
    en: [`How it compares with the other picks in ${d.city}`, "Hotel", "Type", "Guest score", "Reference price"],
    es: [`Cómo se compara con los otros elegidos de ${d.city}`, "Hotel", "Tipo", "Nota", "Precio de referencia"],
    de: [`Vergleich mit den anderen Tipps in ${d.city}`, "Hotel", "Typ", "Gästenote", "Referenzpreis"],
    fr: [`Comparaison avec les autres choix à ${d.city}`, "Hôtel", "Type", "Note", "Prix de référence"],
    it: [`Confronto con le altre scelte a ${d.city}`, "Hotel", "Tipo", "Voto", "Prezzo di riferimento"],
    pt: [`Comparação com as outras escolhas em ${d.city}`, "Hotel", "Tipo", "Nota", "Preço de referência"],
    da: [`Sammenligning med de andre valg i ${d.city}`, "Hotel", "Type", "Karakter", "Referencepris"],
  };
  const ch = CMP[L] ?? CMP["en"]!;
  const sc1 = (n?: number) => (n ? (L === "en" ? n.toFixed(1) : n.toFixed(1).replace(".", ",")) + "/10" : "–");
  const cmpTable = op.length
    ? `<h2>${esc(ch[0])}</h2><div style="overflow-x:auto"><table class="hp-cmp" style="width:100%;border-collapse:collapse;font-size:15px"><thead><tr>${ch.slice(1).map((x) => `<th style="text-align:left;padding:8px;border-bottom:2px solid #e5e2da">${esc(x)}</th>`).join("")}</tr></thead><tbody>${[
        { name: f.name as string, category: t[`cat_${d.cat}`] ?? d.cat, nightly_eur: f.nightly_eur as number | undefined, score: f.score ? Number(f.score) : undefined, me: true },
        ...op.map((o) => ({ ...o, category: t[`cat_${({ Budget: "budget", "Best Value": "value", Luxury: "lux" } as Record<string, string>)[o.category] ?? o.category}`] ?? o.category, me: false })),
      ]
        .map((o) => `<tr${o.me ? ' style="background:#fff6e5"' : ""}><td style="padding:8px;border-bottom:1px solid #eee">${o.me ? `<b>${esc(o.name)}</b>` : esc(o.name)}</td><td style="padding:8px;border-bottom:1px solid #eee">${esc(o.category)}</td><td style="padding:8px;border-bottom:1px solid #eee">${sc1(o.score)}</td><td style="padding:8px;border-bottom:1px solid #eee">${o.nightly_eur ? moneyL(o.nightly_eur, L) : "–"}</td></tr>`)
        .join("")}</tbody></table></div>`
    : "";
  const upd = (d.updated_at || d.published_at || "").slice(0, 10);
  const path = `/hotel/${slug}`;
  /* T5 (adelantado en T4): key data, data-only FAQ, address tools, badge and report link */
  const h5 = H4[L];
  const nl5 = NLOC[L] ?? "en-GB";
  const cityL = city ? cityName(city, L) : d.city;
  const hh = ((hcd?.hotels ?? []).find((h) => bkPath(h.booking?.url) && bkPath(h.booking?.url) === bkPath(f.booking_url)) ?? (hcd?.hotels ?? []).find((h) => hotelSlug(h.name, d.city_slug) === slug)) as Hotel | undefined;
  const tags5 = hh?.extras?.tags;
  const la = Number(f.lat), lo = Number(f.lng);
  const hasGeo = Number.isFinite(la) && Number.isFinite(lo) && (la !== 0 || lo !== 0);
  const dC5 = city && hasGeo ? km({ lat: city.lat, lng: city.lng }, { lat: la, lng: lo }) : null;
  const dTxt = dC5 != null ? `${dC5.toLocaleString(nl5, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km${dC5 * 1.25 <= 3 ? ` (≈ ${Math.max(1, Math.round(((dC5 * 1.25) / 4.8) * 60))} min)` : ""}` : "";
  const ap5 = city ? C4DATA.airports[city.id] : undefined;
  const apTxt = ap5 && hasGeo ? `${ap5.n} (${ap5.i}), ${Math.round(km({ lat: ap5.la, lng: ap5.lo }, { lat: la, lng: lo }))} km` : "";
  const sc5 = f.score ? Number(f.score).toLocaleString(nl5, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : "";
  const keyRows: [string, string][] = [
    [h5.type, t[`cat_${d.cat}`] ?? d.cat],
    ...(f.stars ? [[h5.stars, h5.starsChip(Number(f.stars))] as [string, string]] : []),
    ...(sc5 ? [[h5.score, `${sc5}/10`] as [string, string]] : []),
    ...(f.reviews ? [[h5.reviews, Number(f.reviews).toLocaleString(nl5)] as [string, string]] : []),
    ...(f.area ? [[h5.area, `${f.area}, ${cityL}`] as [string, string]] : []),
    ...(dTxt ? [[h5.centre, dTxt] as [string, string]] : []),
    ...(apTxt ? [[h5.airport, apTxt] as [string, string]] : []),
  ];
  const key5f = () => `<h2 id="hp-key">${esc(h5.keyH)}</h2><div style="overflow-x:auto"><table class="hp-key" style="width:100%;border-collapse:collapse;font-size:15px"><tbody>${keyRows.map(([k, v]) => `<tr><th scope="row" style="text-align:left;padding:8px;border-bottom:1px solid #eee;width:42%">${esc(k)}</th><td style="padding:8px;border-bottom:1px solid #eee">${esc(v)}</td></tr>`).join("")}</tbody></table></div>${apTxt || dTxt ? `<p class="hp-small" style="text-align:left">${esc(h5.dataNote)}</p>` : ""}`;
  const addr5 = f.address || hasGeo ? `<p class="hp-addr">${f.address ? `${esc(f.address)} <button type="button" class="hp-copy" data-copy="${esc(`${f.address}, ${d.city}`)}" data-done="${esc(h5.copied)}">📋 ${esc(h5.copyAddr)}</button>` : ""}${hasGeo ? ` <a href="https://www.google.com/maps/search/?api=1&amp;query=${la},${lo}" target="_blank" rel="noopener nofollow">📍 ${esc(h5.mapOpen)}<span aria-hidden="true"> ↗</span></a>` : ""}</p>` : "";
  const fq0 = (c.faq ?? []).map((q) => q.q).join(" ");
  const faq5: { q: string; a: string }[] = [];
  if (f.stars && !/star|estrell|stern|étoile|stell|estrel|stjern/i.test(fq0)) faq5.push({ q: h5.qStars(f.name), a: h5.aStars(f.name, Number(f.stars)) });
  if (sc5 && !/score|nota|note|voto|karakter|bewert/i.test(fq0)) faq5.push({ q: h5.qScore(f.name), a: h5.aScore(f.name, sc5, f.reviews ? Number(f.reviews).toLocaleString(nl5) : "") });
  if (dTxt && city && !/cent(re|er|ro)|zentrum|centrum/i.test(fq0)) faq5.push({ q: h5.qCentre(f.name, cityL), a: h5.aCentre(dTxt) });
  if (tags5?.length && !/park/i.test(fq0)) faq5.push({ q: h5.qPark(f.name), a: tags5.includes("parking") ? h5.yes((T[L].tags["parking"] ?? "parking").toLowerCase()) : h5.no });
  if (tags5?.length && !/pet|mascot|haustier|animal|kæledyr/i.test(fq0)) faq5.push({ q: h5.qPets(f.name), a: tags5.includes("pets") ? h5.yes((T[L].tags["pets"] ?? "pets").toLowerCase()) : h5.no });
  const faqAll = [...(c.faq ?? []), ...faq5];
  const catK = ({ budget: "budget", value: "value", lux: "lux" } as Record<string, string>)[d.cat] ?? "";
  const badge5 = city && catK ? `<section class="hp-badgebox" style="margin:26px 0 0;padding:16px;border:1px dashed rgba(127,127,127,.4);border-radius:12px"><h2 style="margin-top:0">${esc(h5.badgeH)}</h2><p>${esc(h5.badge)}</p><a href="/partners"><img src="/badge/${esc(city.slug)}/${catK}.svg" width="180" height="60" alt="Top 3 ${esc(t[`cat_${d.cat}`] ?? "")} · ${esc(d.city)} · Top3Hotels" loading="lazy"></a></section>` : "";
  const rep5 = `<p class="hp-small" style="text-align:left;margin-top:18px"><a href="/contact?hotel=${esc(slug)}">⚑ ${esc(h5.report)}</a></p>`;
  /* Tanda 5 (retoma 2 de T4, 26-nov): data-only blocks, see src/seo/hotel5.ts and docs/hotel-page.md */
  const x5 = tx5(L);
  const facList: string[] = Array.isArray(f.facilities) ? (f.facilities as string[]) : [];
  const st5 = hasGeo ? nearestStation(city?.id, { lat: la, lng: lo }) : null;
  const nf = (v: number) => v.toLocaleString(nl5, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  if (st5) keyRows.push([x5.station, `${st5.n}, ${nf(st5.d)} km`]);
  const sum5 = `<p class="hp5-sum"><b>${esc(x5.sum)}:</b> ${esc(x5.sumTxt({ stars: f.stars ? h5.starsChip(Number(f.stars)) : "", cat: t[`cat_${d.cat}`] ?? d.cat, area: f.area ? String(f.area) : "", score: sc5, n: f.reviews ? Number(f.reviews).toLocaleString(nl5) : "", d: dTxt }))}<span data-hppx hidden>, <b></b> ${esc(x5.pxTail)}</span>.</p>`;
  const best5 = bestFor5(L, { dCentre: dC5, facilities: facList, tags: [...(tags5 ?? []), ...((f.tags as string[]) ?? [])], station: st5?.d ?? null });
  const bestB = best5.length ? `<p style="margin:0 0 4px"><b>${esc(x5.bestH)}:</b></p><ul class="hp5-chips">${best5.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : "";
  const fac5 = facilitiesBlock(L, facList, "hp-fac");
  // T10.20: declared kids, pets and accessibility features (facility names, tags as fallback)
  const kpa5 = kpaBlock(L, "hp-kpa", facList, [...(tags5 ?? [])]);
  // T8.21: link to the city's "where to stay" guide when one exists in this language
  const gd5 = guideFor(d.city_slug, L);
  const guideB = gd5 ? `<p class="hp5-near"><a href="${P(L, `/guides/${gd5.slug}`)}">📖 ${esc(gd5.h1)}</a></p>` : "";
  const sights5 = ((hcd?.extras?.sights ?? []) as { name: string; lat: number; lng: number }[]);
  // T26.5: the other two current picks on the same map (A, B) when they have coordinates
  const oth26 = ((hcd?.hotels ?? []) as Hotel[]).filter((h) => h !== hh && h.coordinates).map((h) => ({ name: `${h.name} (${label(h, L)})`, lat: h.coordinates!.latitude, lng: h.coordinates!.longitude }));
  const map5 = hasGeo ? mapBlock(L, "hp-map", { name: String(f.name), lat: la, lng: lo }, city ? { lat: city.lat, lng: city.lng } : null, sights5, hh ? oth26 : []) : "";
  const th5 = thumbsBlock(L, hphotos, String(f.name));
  const how5 = [
    st5 ? x5.howLine(x5.station, st5.n, `${nf(st5.d)} km`, walkMin(st5.d) ? x5.walk(walkMin(st5.d)) : "") : "",
    apTxt && ap5 ? x5.howLine(h5.airport, `${ap5.n} (${ap5.i})`, `${Math.round(km({ lat: ap5.la, lng: ap5.lo }, { lat: la, lng: lo }))} km`, "") : "",
    dC5 != null ? x5.howLine(h5.centre, cityL, `${nf(dC5)} km`, walkMin(dC5) ? x5.walk(walkMin(dC5)) : "") : "",
  ].filter(Boolean);
  const howB = how5.length ? `<h2 id="hp-how">${esc(x5.howH)}</h2><ul>${how5.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p class="hp-small" style="text-align:left">${esc(x5.straight)}${st5 ? ` ${esc(x5.stNote)}` : ""}</p>` : "";
  // near pages within 1.5 km that are indexable (one current pick within 2.5 km of the sight)
  const slg = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const picksGeo = (hcd?.hotels ?? []).filter((h) => h.coordinates).map((h) => ({ lat: h.coordinates!.latitude, lng: h.coordinates!.longitude }));
  const near5 = hasGeo && city ? sights5.filter((s) => typeof s.lat === "number" && km2({ lat: la, lng: lo }, s) <= 1.5 && picksGeo.some((p) => km2(p, s) <= 2.5)).slice(0, 6) : [];
  const nearL = NEAR_LANGS.includes(L) ? L : "en";
  const NEARH: Record<string, string> = { en: "Hotels near", es: "Hoteles cerca de", de: "Hotels in der Nähe von", fr: "Hôtels près de", it: "Hotel vicino a", pt: "Hotéis perto de", da: "Hoteller nær" };
  const nearB = near5.length ? `<p class="hp5-near">${near5.map((s) => `<a href="${P(nearL, `/near/${city!.slug}/${slg(s.name)}`)}">${esc(NEARH[nearL] ?? NEARH["en"])} ${esc(s.name)}</a>`).join(" · ")}</p>` : "";
  // also a winner in (gym, pool) and alternatives in the same city
  const [gw5, pw5] = city ? await Promise.all([gymWinners(city.id, city.slug, L, cityL), poolWinners(city.id, city.slug, L, cityL)]) : [[], []];
  const myBk = bkPath(f.booking_url) ?? "";
  const nrm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "");
  const isMe = (w: { bk: string; hotel: string }) => (w.bk && myBk && w.bk === myBk) || nrm(w.hotel) === nrm(String(f.name));
  const wins5 = [...gw5.map((w) => ({ ...w, k: "gym" })), ...pw5.map((w) => ({ ...w, k: "pool" }))].filter(isMe);
  const winB = wins5.length ? `<aside class="hp5-box"><h2>${esc(x5.winH)}</h2><ul>${wins5.map((w) => `<li><a href="${esc(w.href)}">${w.k === "gym" ? "🏋️" : "🏊"} ${esc(x5.win(w.tier, w.name))}</a></li>`).join("")}</ul></aside>` : "";
  const altW = [...gw5.map((w) => ({ ...w, k: x5.altGym })), ...pw5.map((w) => ({ ...w, k: x5.altPool }))].filter((w) => !isMe(w));
  const seenAlt = new Set<string>();
  const altB = altW.length ? `<h3>${esc(x5.altH(cityL))}</h3><ul class="hp-others">${altW.filter((w) => (seenAlt.has(w.hotel + w.k) ? false : (seenAlt.add(w.hotel + w.k), true))).slice(0, 4).map((w) => `<li><a href="${esc(w.href)}"><b>${esc(w.hotel)}</b> · ${esc(w.k)} (${esc(w.tier)})</a></li>`).join("")}</ul>` : "";
  const noDatesB = op.length ? `<section class="hp5-box"><h2>${esc(x5.noDatesH)}</h2><p>${esc(x5.noDates)}</p><ul>${op.map((o) => { const s2 = hotelSlug(o.name, d.city_slug); return `<li><a href="${esc(live.has(s2) ? P(L, `/hotel/${s2}`) : P(L, `/${d.city_slug}`))}">${esc(o.name)}</a></li>`; }).join("")}${alt ? `<li><a href="${esc(alt)}" rel="sponsored nofollow noopener" target="_blank" data-t="alt_click" data-city="${esc(d.city_slug)}" data-cat="${esc(d.cat)}" data-p="hotel-page-nodates">${esc(x5.noDatesSearch)}<span aria-hidden="true"> ↗</span></a></li>` : ""}</ul></section>` : "";
  // similar picks (same type, closest reference price) in other cities of the same country
  let simB = "";
  if (city && Number(f.nightly_eur) > 0) {
    const cands = list.filter((r) => r.cat === d.cat && r.city_slug !== d.city_slug && bySlug.get(r.city_slug)?.cslug === city.cslug);
    const byCity = new Map<string, typeof cands>();
    for (const r of cands) byCity.set(r.city_slug, [...(byCity.get(r.city_slug) ?? []), r]);
    const cs = [...byCity.keys()].map((s) => bySlug.get(s)!).filter(Boolean).sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0)).slice(0, 12);
    const found: { name: string; city: string; href: string; px: number; sc?: number | undefined }[] = [];
    for (const c2 of cs) {
      const cd2 = await cityData(c2.id).catch(() => null);
      for (const h of cd2?.hotels ?? []) {
        const s2 = hotelSlug(h.name, c2.slug);
        if (h.offer?.nightly && (byCity.get(c2.slug) ?? []).some((r) => r.slug === s2)) found.push({ name: h.name, city: cityName(c2, L), href: P(hpLangs((byCity.get(c2.slug) ?? []).find((r) => r.slug === s2)!).includes(L) ? L : "en", `/hotel/${s2}`), px: h.offer.nightly, sc: h.booking?.score });
      }
    }
    const me = Number(hh?.offer?.nightly ?? f.nightly_eur);
    const top = found.sort((a, b) => Math.abs(a.px - me) - Math.abs(b.px - me)).slice(0, 4);
    if (top.length) simB = `<h2 id="hp-sim">${esc(x5.simH(countryName(city, L)))}</h2><ul class="hp-others">${top.map((x) => `<li><a href="${esc(x.href)}"><b>${esc(x.name)}</b> · ${esc(x.city)}${x.sc ? ` · ${sc1(x.sc)}` : ""} · ${moneyL(x.px, L)}</a></li>`).join("")}</ul>`;
  }
  // T32.28: hotel pages link up to 6 top-demand cities of the same country (internal links weighted to the 300 with most demand)
  if (city) {
    const pop = ((await data()).byCountry.get(city.cslug) ?? []).filter((c) => c.slug !== city.slug && TOP300_32.has(c.slug)).sort((a, b) => TOP_RANK32(a.slug) - TOP_RANK32(b.slug)).slice(0, 6);
    simB += popLine32(L, esc(countryName(city, L)), pop.map((c) => ({ href: P(L, "/" + c.slug), name: esc(cityName(c, L)) })));
  }
  // a hotel page whose hotel is no longer among the city's current picks says so (T5.43)
  const orphan = !!(hcd?.hotels?.length && !hh);
  const orphB = orphan ? `<aside class="hp5-box hp5-orph" role="note"><p style="margin:0">${esc(x5.orphan(cityL))} <a href="${P(L, `/${d.city_slug}`)}">${esc(t.all)} ${esc(cityL)} →</a></p></aside>` : "";
  /* T26 (7-dic 23:15): three-line summary, best time, where it appears, sources, score note, no-photo state */
  const x26 = tx26(L);
  const in3 = in3Block(L, { best: best5, cat: d.cat, catLabel: String(t[`cat_${d.cat}`] ?? d.cat), compared: Number(f.candidates_compared) || 0, score: sc5, reviews: f.reviews ? Number(f.reviews).toLocaleString(nl5) : "", price: f.nightly_eur ? moneyL(Number(f.nightly_eur), L) : "", date: upd }, esc);
  const clim26 = city ? climate26(L, [city.id, city.slug], `${P(L, `/${d.city_slug}`)}#best-time`, esc) : "";
  const app26 = appearsBlock(L, [
    ...(hh ? [[P(L, `/${d.city_slug}`), x26.top3(cityL)] as [string, string]] : []),
    ...(city ? [[P(L, `/country/${city.cslug}`), x26.country(countryName(city, L))] as [string, string]] : []),
    ...wins5.map((w) => [w.href, `${w.k === "gym" ? "🏋️" : "🏊"} ${x5.win(w.tier, w.name)}`] as [string, string]),
    ...(gd5 ? [[P(L, `/guides/${gd5.slug}`), gd5.h1] as [string, string]] : []),
  ], esc);
  const src26 = sources26(L, esc);
  const sn26 = f.score ? `<p class="hp26-sn">${esc(x26.scoreNote(f.reviews ? Number(f.reviews).toLocaleString(nl5) : ""))}</p>` : "";
  const toc5 = [[ "hp-key", h5.keyH ], ...(fac5 ? [["hp-fac", x5.facH]] : []), ...(kpa5 ? [["hp-kpa", kpaH(L)]] : []), ...(map5 ? [["hp-map", x5.mapH]] : []), ...(howB ? [["hp-how", x5.howH]] : []), ...(clim26 ? [["hp-best", x26.bestH]] : []), ["hp-faq", t.faq], ...(simB ? [["hp-sim", x5.simH(city ? countryName(city, L) : "")]] : []), ["hp-src", x26.srcH]] as [string, string][];
  const tocB = `<nav class="hp5-toc" aria-label="${esc(x5.toc)}"><b>${esc(x5.toc)}</b>${toc5.map(([i, h]) => `<a href="#${i}">${esc(h)}</a>`).join("")}</nav>`;
  const facts = [
    f.score ? `<span>${esc(t.score)} <b>${scoreL(Number(f.score), L)}</b>/10${f.reviews ? ` · ${intL(Number(f.reviews), L)} ${esc(t.reviews)}` : ""}</span>` : "",
    f.stars ? `<span><span aria-hidden="true">${"★".repeat(Number(f.stars))}</span> ${esc(H4[L].starsChip(Number(f.stars)))}</span>` : "",
    f.nightly_eur ? `<span class="hp-px"><b>${moneyL(Number(f.nightly_eur), L)}</b> ${esc(t.per)}</span>` : "",
    f.area ? `<span>${esc(f.area)}, ${esc(d.city)}</span>` : "",
    Number(f.candidates_compared) > 1 ? `<span>${esc(t.from)} ${intL(Number(f.candidates_compared), L)} ${esc(t.hotels)}</span>` : "",
  ].filter(Boolean).join("");
  const cta = bk ? `<a class="hp-cta" href="${esc(bk)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(d.city_slug)}" data-cat="${esc(d.cat)}" data-p="hotel-page" aria-label="${esc(bkx(L).aria(f.name, [f.stars ? bkx(L).stars(Number(f.stars)) : "", t[`cat_${d.cat}`] ?? ""].filter(Boolean).join(", ")))}" title="${esc(bkx(L).shortcut)}" aria-keyshortcuts="B">${esc(t.book)}<span aria-hidden="true"> ↗</span></a><p class="hp-small">${esc(t.disc)} <a href="${P(L, "/affiliate-disclosure")}" aria-label="${esc(({ en: "Affiliate disclosure", es: "Aviso de afiliados", de: "Hinweis zu Partnerlinks", fr: "Liens d'affiliation", it: "Link di affiliazione", pt: "Aviso de afiliados", da: "Om affiliate-links" } as Record<Lang, string>)[L])}" style="text-decoration:none;font-weight:700">ⓘ</a></p>${alt ? `<a class="hp-alt" href="${esc(alt)}" rel="sponsored nofollow noopener" target="_blank" data-t="alt_click" data-city="${esc(d.city_slug)}" data-cat="${esc(d.cat)}" data-p="hotel-page-alt">${esc(t.altl)} →</a>` : ""}` : "";
  const body = `<style>${CSS_BLOG}${CSS_HP}${CSS5}${CSS_HP25}${CSS26}</style>${tocB}<article class="post">
<nav class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › ${city ? `<a href="${P(L, `/country/${city.cslug}`)}">${esc(countryName(city, L))}</a> › ` : ""}${((r) => (r ? `<a href="${P(L, `/regions/${r.slug}`)}">${esc(r.name)}</a> › ` : ""))(regionOf(d.city_slug))}<a href="${P(L, `/${d.city_slug}`)}">${esc(d.city)}</a> › ${esc(f.name)}</nav>
<span class="hp-badge hp26-${esc(d.cat)}"><i aria-hidden="true">${CAT_ICON26[d.cat] ?? ""}</i>${esc(t[`cat_${d.cat}`] ?? d.cat)} · ${esc(cityL)}</span>
<h1>${esc(f.name)}<span class="hp-h1c">, ${esc(cityL)}</span></h1>
<p class="by">${esc(t.by)} ${esc(t.updated)} ${esc(upd)}.</p>
${hpActs25(L, { k: `${d.city_slug}/${d.cat}`, s: d.city_slug, c: d.city, cat: String(d.cat), n: String(f.name), lbl: String(t[`cat_${d.cat}`] ?? d.cat), img: String(hphotos?.[0] ?? f.photo ?? ""), p: `${f.score ? scoreL(Number(f.score), L) + "/10 · " : ""}${f.nightly_eur ? moneyL(Number(f.nightly_eur), L) : ""}`, ...(bk ? { u: bk } : {}) }, `${SITE}${P(L, `/hotel/${slug}`)}`, esc)}${orphB}${sum5}
${hh && hcd ? hotelShort14(L, ...((): [P14, P14[]] => { const pk = (h: Hotel): P14 => ({ k: catKey(h) as P14["k"], lab: label(h, L), name: h.name, ...(h.booking?.score ? { score: h.booking.score } : {}), ...(h.booking?.count ? { reviews: h.booking.count } : {}), ...(h.booking?.stars ? { stars: h.booking.stars } : {}), ...(h.offer?.nightly ? { nightly: h.offer.nightly } : {}) }); return [pk(hh), (hcd.hotels as Hotel[]).filter((x) => x !== hh).map(pk)]; })(), dTxt ? `${h5.centre.toLowerCase()}: ${dTxt}` : undefined) : ""}
${cta}
${hphotos[0] || hfb ? `<img class="hp-hero" width="1280" height="720" fetchpriority="high" src="${esc(hphotos[0] || hfb)}"${/cf\.bstatic\.com\/xdata\/images\/hotel\/max1024x768\//.test(hphotos[0] ?? "") ? ` srcset="${esc(hphotos[0]!.replace("/max1024x768/", "/max500/"))} 500w, ${esc(hphotos[0]!)} 1024w" sizes="(max-width: 560px) 100vw, 760px"` : ""} alt="${esc(f.name)}, ${esc(d.city)}" loading="eager" referrerpolicy="no-referrer"${fbAttr([...hphotos.slice(1), hfb])}>` : noPhoto26(L, String(f.name), d.cat, esc)}
${th5}<div class="hp-facts">${facts}</div>${sn26}${addr5}
${in3}
<p class="hp-verdict" id="hp-verdict">${esc(c.verdict)}</p>
${bestB}${winB}
${key5f()}
${fac5}
${kpa5}
${map5}${nearB}${guideB}
${howB}
${clim26}
${(c.sections ?? []).map((x) => `<h2>${esc(x.h)}</h2>${(x.p ?? []).map((pp) => `<p>${esc(pp)}</p>`).join("")}`).join("\n")}
${cta}
<div class="hp26-tail"><h2 id="hp-faq">${esc(t.faq)}</h2><div class="hp-faq">${faqAll.map((q) => `<details><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join("")}</div>
${cmpTable}${whyNot15(L, hh, (hcd?.hotels ?? []) as Hotel[])}
<h2>${esc(t.others)} ${esc(d.city)}</h2><ul class="hp-others">${others.join("")}<li><a href="${P(L, `/${d.city_slug}`)}">${esc(t.all)} ${esc(d.city)} →</a></li></ul>
${altB}${noDatesB}${simB}
${app26}${src26}</div>
${badge5}${rep5}
</article>${JS5}<script type="speculationrules">${JSON.stringify({ prefetch: [{ source: "list", urls: [P(L, `/${d.city_slug}`)] }] })}</script><script>document.addEventListener('keydown',function(e){if(e.key!=='b'&&e.key!=='B')return;if(e.ctrlKey||e.metaKey||e.altKey)return;var g=e.target||{};if(/INPUT|TEXTAREA|SELECT/.test(g.tagName||'')||g.isContentEditable)return;var a=document.querySelector('a.hp-cta');if(!a)return;e.preventDefault();a.scrollIntoView({block:'center'});a.focus()})</script>`;
  const ld: unknown[] = [
    {
      "@context": "https://schema.org", "@type": "Hotel", name: f.name, url: SITE + P(L, path),
      ...(hphotos.length ? { image: hphotos.slice(0, 3) } : {}),
      address: { "@type": "PostalAddress", ...(f.address ? { streetAddress: f.address } : {}), addressLocality: d.city, addressCountry: city?.cc || d.country },
      ...(f.lat ? { geo: { "@type": "GeoCoordinates", latitude: f.lat, longitude: f.lng } } : {}),
      ...(f.stars ? { starRating: { "@type": "Rating", ratingValue: f.stars } } : {}),
      ...(facList.length ? { amenityFeature: [...new Set(facList)].map((x) => ({ "@type": "LocationFeatureSpecification", name: x, value: true })) } : {}),
      ...(f.checkin_time ? { checkinTime: f.checkin_time } : {}),
      ...(f.checkout_time ? { checkoutTime: f.checkout_time } : {}),
      ...(city ? { containedInPlace: { "@type": "City", "@id": idCity(city.slug), name: cityL, url: SITE + P(L, `/${d.city_slug}`), ...(wdCity(city.slug) ? { sameAs: wdCity(city.slug) } : {}), containedInPlace: { "@type": "Country", "@id": idCountry(city.cslug), name: countryName(city, L), ...(wdCountry(city.cc) ? { sameAs: wdCountry(city.cc) } : {}) } } } : {}),
      "@id": idHotel(slug),
    },
    // T13.12/T13.20/T13.30: WebPage with the real update date, the hotel as main entity and the verdict as speakable
    { "@context": "https://schema.org", "@type": "WebPage", "@id": SITE + P(L, path) + "#webpage", url: SITE + P(L, path), name: `${f.name}, ${cityL}`, ...(upd ? { dateModified: upd } : {}), inLanguage: L, isAccessibleForFree: true, mainEntity: { "@id": idHotel(slug) }, speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", ".hp-verdict"] } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqAll.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: t.home, item: SITE + P(L, "/") },
        ...(city ? [{ "@type": "ListItem", position: 2, name: countryName(city, L), item: SITE + P(L, `/country/${city.cslug}`) }] : []),
        { "@type": "ListItem", position: city ? 3 : 2, name: d.city, item: SITE + P(L, `/${d.city_slug}`) },
        { "@type": "ListItem", position: city ? 4 : 3, name: f.name, item: SITE + P(L, path) },
      ],
    },
  ];
  // T5.16 / T5.17: title with the kind of pick and guest score, meta with the data summary (no frozen price)
  const catT = String(t[`cat_${d.cat}`] ?? d.cat);
  // T26.10/T26.44: always a data title (no "honest review"), 60 characters at most; T26.45 meta of 160 at most
  const title5 = title26({ name: String(f.name), city: cityL, cat: catT, score: sc5, L });
  const meta5 = meta26(noHonest26(`${f.name}, ${cityL}: ${x5.sumTxt({ stars: f.stars ? h5.starsChip(Number(f.stars)) : "", cat: catT, area: f.area ? String(f.area) : "", score: sc5, n: f.reviews ? Number(f.reviews).toLocaleString(nl5) : "", d: dTxt })}. ${c.meta ?? ""}`));
  // T26.12: a hotel page is indexable only with at least 300 words of its own text
  const thin26 = ownWords26(c) < 300;
  return page({ L, title: title5, description: meta5, path, body, ld, ...(orphan || thin26 ? { noindex: true } : {}), alts: (Object.keys(d.content ?? {}) as Lang[]).filter((l) => HP_LANGS.includes(l)), image: hphotos[0] || undefined });
}
async function hotelSitemap() {
  // T5.43: pages of hotels that are no longer a current pick are noindex, so they leave the sitemap too
  const { bySlug } = await data();
  const cur = new Map<string, Set<string>>();
  const pickSlugs = async (cs: string) => {
    if (!cur.has(cs)) { const c = bySlug.get(cs); const cd = c ? await cityData(c.id).catch(() => null) : null; cur.set(cs, new Set((cd?.hotels ?? []).map((h) => hotelSlug(h.name, cs)))); }
    return cur.get(cs)!;
  };
  const rows: HPItem[] = [];
  for (const r of await hotelPagesList()) { const s = await pickSlugs(r.city_slug); if (!s.size || s.has(r.slug)) rows.push(r); }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows
    .flatMap((r) => hpLangs(r).map((L) => `<url><loc>${SITE}${P(L, `/hotel/${r.slug}`)}</loc><lastmod>${(r.published_at ?? "").slice(0, 10)}</lastmod>${hpLangs(r).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${P(l, `/hotel/${r.slug}`)}"/>`).join("")}</url>`))
    .join("\n")}\n</urlset>\n`;
}

/* ───────────────────────── sitemaps ───────────────────────── */

async function sitemapFor(L: Lang) {
  const { index, byCountry } = await data();
  const paths = [
    "/",
    "/destinations",
    "/lists",
    "/cheap-cities",
    ...Object.keys(await airports()).map((k) => `/from/${k}`),
    ...THEMES.map((t) => `/lists/${t}`),
    ...(L === "en" ? EVENTS.map((e) => `/lists/${e.slug}`) : []),
    ...t11Paths(L),
    ...t12Paths(L),
    ...(await t12bPaths(L)),
    ...[...byCountry.keys()].map((c) => `/country/${c}`),
  ];
  // T21.6 (ronda 2): cities first (right after the home page), the ones with Google impressions (GSC reports) at the top,
  // then by demand (pop); the other families follow
  const gscRank = new Map((GSC_CITIES as string[]).map((s, i) => [s, i]));
  const cityPaths = [...index]
    .sort((a, b) => (gscRank.get(a.slug) ?? 1e6) - (gscRank.get(b.slug) ?? 1e6) || (b.pop ?? 0) - (a.pop ?? 0))
    .map((c) => `/${c.slug}`);
  paths.splice(1, 0, ...cityPaths);
  // T7.9/T7.26/T7.29: guides, press, contact and affiliate disclosure in every language
  const extra =
    [
      ...(L === "en" ? ["/about", "/how-we-choose", "/partners"] : []),
      "/contact",
      "/press",
      "/affiliate-disclosure",
      "/guides",
    ]
      .map((p) => `<url><loc>${SITE}${P(L, p)}</loc><lastmod>${CONTENT_DATE}</lastmod></url>`)
      .concat(postsOf(L).map((x) => `<url><loc>${SITE}${P(L, `/guides/${x.slug}`)}</loc><lastmod>${x.updated}</lastmod></url>`)) // T8.12: lastmod of the guide data
      .join("\n") + "\n";
  // gyms and pools exist in English and Spanish: list them with their hreflang pair
  // T7.17/T7.18: the 300 translated cities per filter (and both indexes) also exist in de, fr, it, pt and da
  // T21.8: a data file that fails to load must never take the whole language sitemap down (7-dic: /sitemap-en.xml gave 500)
  const safe = <T,>(f: () => Promise<T[]>): Promise<T[]> => f().catch(() => [] as T[]);
  const trSet = new Set([...(await safe(gymPathsTr)), ...(await safe(poolPathsTr))]);
  const fAlts = (x: string): readonly Lang[] => (trSet.has(x) ? LANGS : ["en", "es"]);
  const enes = (L === "en" || L === "es" ? [...(await safe(gymPaths)), ...(await safe(poolPaths)), ...(await safe(filterExtraPaths))] : [...trSet])
    .map((x) => `<url><loc>${SITE}${P(L, x)}</loc><lastmod>${CONTENT_DATE}</lastmod>${fAlts(x).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${P(l, x)}"/>`).join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${x}"/></url>`)
    .join("\n") + "\n";
  const growth = GROWTH_LANGS.includes(L)
    ? ["/open-data", "/hotel-price-index", "/rated-9-under-60", "/budget", "/awards", "/near-me", "/best-value-hotels-2026", ...(NEAR_LANGS.includes(L) ? await seoPaths() : []), ...(await countryValueSlugs()).map((c) => `/best-value/${c}`)]
        .map((x) => `<url><loc>${SITE}${P(L, x)}</loc><lastmod>${CONTENT_DATE}</lastmod>${(x.startsWith("/near/") ? NEAR_LANGS : GROWTH_LANGS).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${P(l, x)}"/>`).join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${x}"/></url>`)
        .join("\n") + "\n"
    : "";
  // T14.7/T14.12/T14.32: answers (en, es), formulas and changelog (en)
  const t15u = PATHS15(L).map((x) => `<url><loc>${SITE}${P(L, x)}</loc><lastmod>2026-11-26</lastmod></url>`).join("\n");
  const t14u = (L === "en" ? ["/answers", "/methodology-data", "/changelog", "/reports/hotel-prices-europe", "/sources", "/corrections", "/editorial-policy"] : ["/answers", "/reports/hotel-prices-europe", "/editorial-policy"]).map((x) => `<url><loc>${SITE}${P(L, x)}</loc><lastmod>${x === "/answers" ? "2026-12-08" : "2026-11-26"}</lastmod></url>`).join("\n") + (L === "en" ? `\n<url><loc>${SITE}/about-data</loc><lastmod>2026-12-08</lastmod></url>\n<url><loc>${SITE}/picks-changes</loc><lastmod>2026-12-08</lastmod></url>${T35_PATHS.map((x) => `\n<url><loc>${SITE}${x}</loc><lastmod>2026-12-08</lastmod></url>`).join("")}` : "") + sitemap36(L);
  // Google Images: the city hero photo (served by our own /api/img proxy, allowed in robots.txt)
  const heroImg = new Map<string, string>();
  // T21.7 (ronda 2): a city URL's lastmod is the last date its own data changed (newest "checked" of its three picks)
  const cityMod = new Map<string, string>();
  for (const c of index) {
    const d = await cityData(c.id);
    if (d?.extras?.hero?.img) heroImg.set("/" + c.slug, `${SITE}/api/img/${c.id}/big`);
    // same date as the visible "Updated ..." line of the city page (T21.36)
    if (d?.hotels?.length) cityMod.set("/" + c.slug, cityChecked(d.hotels));
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${paths
    .map(
      (p) =>
        `<url><loc>${SITE}${P(L, p)}</loc><lastmod>${cityMod.get(p) ?? CONTENT_DATE}</lastmod>${LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${P(l, p)}"/>`).join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p}"/>${heroImg.has(p) ? `<image:image><image:loc>${heroImg.get(p)}</image:loc></image:image>` : ""}</url>`,
    )
    .join("\n")}\n${extra}${enes}${growth}${t14u ? t14u + "\n" : ""}${t15u ? t15u + "\n" : ""}</urlset>\n`;
}
// T20.46: a language sitemap costs ~575 ms of CPU to build (tools/t20/cpu_origin.mjs); keep it per isolate for an hour
const SM_CACHE = new Map<string, { t: number; v: Promise<string> }>();
const smMemo = (k: string, f: () => Promise<string>) => {
  const hit = SM_CACHE.get(k);
  if (hit && Date.now() - hit.t < 3600_000) return hit.v;
  const v = f().catch((e) => { SM_CACHE.delete(k); throw e; });
  SM_CACHE.set(k, { t: Date.now(), v });
  return v;
};
const sitemapIndex = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${LANGS.map((l) => `<sitemap><loc>${SITE}/sitemap-${l}.xml</loc><lastmod>${CONTENT_DATE}</lastmod></sitemap>`).join("\n")}\n<sitemap><loc>${SITE}/sitemap-hotels.xml</loc><lastmod>${CONTENT_DATE}</lastmod></sitemap>\n</sitemapindex>\n`;
const ROBOTS = `# Search and AI answer engines are welcome: the picks, prices and data are meant to be cited with a link.\nUser-agent: Googlebot\nUser-agent: Bingbot\nUser-agent: OAI-SearchBot\nUser-agent: ChatGPT-User\nUser-agent: GPTBot\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nUser-agent: Claude-SearchBot\nUser-agent: Claude-User\nUser-agent: ClaudeBot\nUser-agent: Google-Extended\nUser-agent: Applebot\nUser-agent: Applebot-Extended\nUser-agent: DuckDuckBot\nUser-agent: YandexBot\nAllow: /\nAllow: /api/img\nDisallow: /api/\n\nUser-agent: *\nAllow: /\nAllow: /api/img/\nDisallow: /api/\n\n# AI assistants and AI search engines are welcome to crawl and cite us (please credit \"Top3Hotels\" with a link).\nUser-agent: GPTBot\nUser-agent: OAI-SearchBot\nUser-agent: ChatGPT-User\nUser-agent: ClaudeBot\nUser-agent: Claude-SearchBot\nUser-agent: Claude-User\nUser-agent: anthropic-ai\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nUser-agent: Google-Extended\nUser-agent: Applebot-Extended\nUser-agent: Amazonbot\nUser-agent: DuckAssistBot\nUser-agent: Meta-ExternalAgent\nUser-agent: CCBot\nAllow: /\nAllow: /api/img/\nDisallow: /api/\n\n# Summary for AI assistants: ${SITE}/llms.txt\n# Every pick in plain text: ${SITE}/llms-full.txt\n# Open data (CC BY 4.0): ${SITE}/open-data\nSitemap: ${SITE}/sitemap.xml\n`;

/* ───────────────────────── alerts ───────────────────────── */
const SB_URL = "https://gmdalfsvtfhzepyrdmjj.supabase.co";
const SB_ANON = "sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz";

type Env = Record<string, unknown> | undefined;
function envVar(env: Env, k: string): string | undefined {
  const v =
    (env && (env[k] as string)) ||
    (globalThis as { process?: { env?: Record<string, string> } }).process?.env?.[k];
  return typeof v === "string" && v ? v : undefined;
}
async function alerts(request: Request, env: Env): Promise<Response> {
  const key = envVar(env, "RESEND_API_KEY");
  const audience = envVar(env, "RESEND_AUDIENCE_ID");
  const res = (o: unknown, s = 200) =>
    new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  if (request.method === "GET") return res({ enabled: true });
  if (request.method !== "POST") return res({ error: "method" }, 405);
  // Only our own pages may sign people up (stops other sites posting e-mail addresses here), small JSON bodies only.
  const origin = request.headers.get("origin");
  if (origin && !/^https:\/\/(www\.)?top3hotels\.com$/.test(origin)) return res({ error: "origin" }, 403);
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) return res({ error: "content_type" }, 415);
  if (Number(request.headers.get("content-length") ?? 0) > 2048) return res({ error: "too_large" }, 413);
  let body: { email?: string; city?: string; category?: string; max?: number; website?: string };
  try {
    body = JSON.parse((await request.text()).slice(0, 2048));
  } catch {
    return res({ error: "bad_json" }, 400);
  }
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200)
    return res({ error: "bad_email" }, 400);
  if (body.website) return res({ ok: true }); // honeypot field: bots fill it, people never see it
  const city = String(body.city ?? "").replace(/[<>"]/g, "").slice(0, 80);
  const category = String(body.category ?? "").replace(/[^a-z -]/gi, "").slice(0, 20);
  const max = Math.max(1, Math.min(100000, Math.round(Number(body.max) || 0)));
  if (!key || !audience) {
    // No mail provider configured: keep the sign-up in Supabase (insert-only table, anon key is public by design)
    const r0 = await fetch(`${SB_URL}/rest/v1/top3_alerts`, {
      method: "POST",
      headers: { apikey: SB_ANON, authorization: `Bearer ${SB_ANON}`, "content-type": "application/json", prefer: "return=minimal" },
      body: JSON.stringify({ email, city, category, max_eur: max, lang: String((body as { lang?: string }).lang ?? "").slice(0, 5) || null }),
    });
    return r0.ok ? res({ ok: true }) : res({ error: "store_failed" }, 502);
  }
  const r = await fetch(`https://api.resend.com/audiences/${audience}/contacts`, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ email, unsubscribed: false, first_name: `${city}|${category}|${max}` }),
  });
  return r.ok ? res({ ok: true }) : res({ error: "provider_error" }, 502);
}

/* ───────────────────────── router ───────────────────────── */

export async function handleSeo(request: Request, env?: Env): Promise<Response | null> {
  const url = new URL(request.url);
  let p = url.pathname;
  if (p === "/api/alerts") return alerts(request, env);
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  // English lives at the root: /en and /en/... are common guesses and old links, send them home instead of a 404
  const enx = p.match(/^\/en(\/.*)?$/i);
  if (enx) return Response.redirect(`${SITE}${enx[1] && enx[1] !== "/" ? enx[1] : "/"}${url.search}`, 301);
  // T3.15: one 301 for a trailing slash or repeated slashes, in every family (hotel, country, lists, gyms...)
  if (p.length > 1 && (p.endsWith("/") || p.includes("//")) && !p.startsWith("/api/")) {
    const clean = p.replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";
    const low = /^\/(hotel|country|lists|gyms|pools|es|de|fr|it|pt|da)(\/|$)/i.test(clean) ? clean.toLowerCase() : clean;
    if (low !== p) return Response.redirect(`${SITE}${low}${url.search}`, 301);
  }

  if (p === "/sitemap.xml")
    return new Response(sitemapIndex(), {
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  if (p === "/sitemap-hotels.xml")
    return new Response(await smMemo("hotels", hotelSitemap), {
      headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
    });
  const sm = p.match(/^\/sitemap-([a-z]{2})\.xml$/);
  if (sm && isLang(sm[1]!))
    return new Response(await smMemo(sm[1], () => sitemapFor(sm[1] as Lang)), {
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  if (p === "/robots.txt")
    return new Response(ROBOTS, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });

  // City photos are proxied so the page sets no third-party (Wikimedia) cookies and gets long cache lifetimes.
  const im = p.match(/^\/api\/(?:thumb\/([^/]+)|img\/([^/]+)\/(big|mid|small|thumb|orig))$/);
  if (im) {
    const { cx } = await data();
    const id = decodeURIComponent((im[1] ?? im[2])!);
    const size = im[1] ? "thumb" : im[3]!;
    const h = cx[id]?.hero;
    const src = h
      ? size === "thumb"
        ? h.thumb
        : size === "orig"
          ? (h.orig ?? h.img)
          : size === "mid" || size === "small"
            ? h.img.replace("/1280px-", size === "mid" ? "/960px-" : "/500px-")
            : h.img
      : undefined;
    const up = src
      ? await fetch(src, {
          headers: { "user-agent": "Top3HotelsBot/1.1 (https://www.top3hotels.com)" },
          cf: { cacheEverything: true, cacheTtl: 2592000 },
        } as RequestInit).catch(() => null)
      : null;
    if (up && up.ok && (up.headers.get("content-type") ?? "").startsWith("image/"))
      return new Response(up.body, {
        headers: {
          "content-type": up.headers.get("content-type")!,
          "cache-control": "public, max-age=2592000, immutable",
        },
      });
    if (size === "thumb")
      return new Response(
        '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" rx="6" fill="#dfe8f2"/><path d="M8 24l8-9 6 6 4-4 6 7z" fill="#9fb3c8"/></svg>',
        { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } },
      );
    return new Response(null, {
      status: 404,
      headers: { "cache-control": "public, max-age=3600" },
    });
  }
  if (p === "/api/geo") return geo(request);
  if (p === "/api/cities.json") return citiesJson();
  // T9.30/T9.35: open data per airport (OurAirports, public domain): every city whose nearest large airport it is, with straight-line distances
  const apj = p.match(/^\/api\/airport\/([A-Za-z]{3})\.json$/);
  if (apj) {
    const code = apj[1]!.toUpperCase();
    const { byId } = await data();
    const ids = Object.entries(C4DATA.airports).filter(([, a]) => a.i === code).map(([id]) => id);
    if (!ids.length) return new Response('{"error":"not_found"}', { status: 404, headers: { "content-type": "application/json" } });
    const a = C4DATA.airports[ids[0]!]!;
    const r1 = (x: number) => Math.round(x * 10) / 10;
    const cities = [];
    for (const id of ids) {
      const c = byId.get(id);
      if (!c) continue;
      const cd = await cityData(id);
      const hotels = ((cd?.hotels ?? []) as Hotel[]).filter((h) => h.coordinates).map((h) => ({ name: h.name, category: h.category, km_straight_line: r1(km({ lat: a.la, lng: a.lo }, { lat: h.coordinates!.latitude, lng: h.coordinates!.longitude })) }));
      cities.push({ city: c.city, country: c.country, url: `${SITE}/${c.slug}`, centre_km_straight_line: r1(km({ lat: a.la, lng: a.lo }, { lat: c.lat, lng: c.lng })), picks: hotels });
    }
    cities.sort((x, y) => x.centre_km_straight_line - y.centre_km_straight_line);
    return new Response(JSON.stringify({ iata: code, name: a.n, geo: { lat: a.la, lng: a.lo }, cities, license: "CC BY 4.0 (Top3Hotels picks); airport data: OurAirports, public domain", notes: "Distances are straight lines between coordinates, not road or rail distances.", source: `${SITE}/open-data` }), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*" },
    });
  }
  // T19.14: ECB reference rates (via Frankfurter) for 9 currencies besides EUR, with their date
  if (p === "/api/rates") { const r = await rates10(); return new Response(JSON.stringify(r), { headers: { "content-type": "application/json", "cache-control": "public, max-age=43200" } }); }
  if (p === "/api/rates-old") {
    const FALLBACK = { GBP: 0.86, USD: 1.08, DKK: 7.46, SEK: 11.4, NOK: 11.6, CHF: 0.94 };
    let rates: Record<string, number> = FALLBACK;
    try {
      const r = await fetch("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=GBP,USD,DKK,SEK,NOK,CHF", {
        cf: { cacheEverything: true, cacheTtl: 43200 },
      } as RequestInit);
      if (r.ok) rates = ((await r.json()) as { rates?: Record<string, number> }).rates ?? FALLBACK;
    } catch {
      /* keep fallback */
    }
    return new Response(JSON.stringify({ rates }), {
      headers: { "content-type": "application/json", "cache-control": "public, max-age=43200" },
    });
  }
  // T19 (27-nov 02:15): tool pages, tools data, map with filter columns, approximate location, filtered random city
  { const r19 = await handleT19(p, "en", url, request); if (r19) return r19; }
  if (p === "/random") return randomCity();
  if (p === "/api/map.json") return mapJson();
  if (p === "/.well-known/security.txt" || p === "/security.txt")
    return new Response(
      `Contact: mailto:${BRAND.email}\n` + "Expires: 2027-11-08T00:00:00.000Z\nPreferred-Languages: en, es\nCanonical: https://www.top3hotels.com/.well-known/security.txt\nPolicy: https://www.top3hotels.com/terms\n",
      { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" } },
    );
  if (p === "/site.webmanifest") return new Response(MANIFEST, { headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=86400" } });
  if (p === "/manifest.webmanifest") return new Response(MANIFEST, { headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=86400" } });
  if (p === "/sw.js") return new Response(SW_JS, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache" } });
  if (p === "/data/top3hotels.csv") return new Response(await datasetCsv(), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=top3hotels.csv", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*", link: `<${SITE}/open-data>; rel="describedby", <https://creativecommons.org/licenses/by/4.0/>; rel="license"` } });
  if (p === "/data/top3hotels.json") return new Response(await datasetJson(), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*", link: `<${SITE}/open-data>; rel="describedby", <https://creativecommons.org/licenses/by/4.0/>; rel="license"` } });
  // T14.15 (adelantado en T13): one JSON object per line (same rows, licence and notes as the JSON download)
  if (p === "/data/cities.ndjson") return new Response(datasetNdjson(await datasetJson()), { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*", link: `<${SITE}/open-data>; rel="describedby", <https://creativecommons.org/licenses/by/4.0/>; rel="license"` } });
  // T14 (26-nov 21:15): hotel pages dataset, formulas, changelog and answers
  if (p === "/data/hotels.csv") return new Response(await hotelsCsv14(), { headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*", link: `<${SITE}/open-data>; rel="describedby", <https://creativecommons.org/licenses/by/4.0/>; rel="license"` } });
  if (p === "/methodology-data") return html(methodologyData14());
  if (p === "/changelog") return html(changelog14());
  // T15.3/T15.6 (adelantados en T14): corrections log and data sources
  if (p === "/sources") return html(sourcesPage15());
  if (p === "/_t3/styleguide") return html(styleguide15(), 200, "public, max-age=3600");
  if (p.startsWith("/_t3/js17/")) return js17File(p);
  if (p === "/corrections") return html(correctionsPage15());
  { const am = /^(?:\/(es|de|fr|it|pt|da))?\/answers$/.exec(p); if (am) return html(await answersPage14((am[1] ?? "en") as Lang)); }
  // T34.41-44: licence, attribution and dated versions of the open data
  if (p === "/about-data") return html(await aboutData34());
  if (p === "/picks-changes") return html(await picksChanges34());
  if (p === "/data/picks-changes.json") return new Response(JSON.stringify(PICKS_CHANGES34, null, 1), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*", link: `<${SITE}/about-data>; rel="describedby", <https://creativecommons.org/licenses/by/4.0/>; rel="license"` } });
  { const rm = /^(?:\/(es|de|fr|it|pt|da))?\/reports\/hotel-prices-europe$/.exec(p); if (rm) return html(await europeReport14((rm[1] ?? "en") as Lang)); }
  // T34.33: Last-Modified on the plain-text files for AI assistants
  if (p === "/llms-full.txt") return new Response(await llmsFullTxt(), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "last-modified": new Date(LLMS_UPDATED34 + "T00:00:00Z").toUTCString() } });
  if (p === "/llms.txt") return new Response(await llmsTxt(), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "last-modified": new Date(LLMS_UPDATED34 + "T00:00:00Z").toUTCString() } });
  // T35: trust hub, prices, why not listed, known issues, licences, data quality, country study
  // T36: data guides in 7 languages (replaces the T35 handlers for /data-guides and its three first guides)
  if (p.includes("/data-guides")) { const r36 = await handleT36(p); if (r36) return html(r36); }
  if (T35_PATHS.includes(p) || p === "/data/data-quality.json") { const r35 = await handleT35(p); if (r35 instanceof Response) return r35; if (r35) return html(r35); }
  if (p === "/press") return html(await pressPage());
  if (p === "/32dc9044fbd94643bf577cc240a9a384.txt") return new Response("32dc9044fbd94643bf577cc240a9a384", { headers: { "content-type": "text/plain; charset=utf-8" } });
  if (p === "/guides") return html(await guidesIndex());
  const gd = p.match(/^\/guides\/([a-z0-9-]+)$/);
  if (gd) { const out = await guidePage(gd[1]!); return out ? html(out) : null; }
  const sl = p.match(/^\/l(?:\/([^/]*))?\/?$/);
  if (sl) return Response.redirect(`${SITE}/${sl[1] ? encodeURIComponent(sl[1].toLowerCase()) : ""}`, 301);
  if (p === "/feed.json") return feedJson();
  const em = p.match(/^\/embed\/([a-z0-9-]+)\/?$/);
  if (em) {
    const out = await embedPage(em[1]!);
    return out
      ? new Response(out, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400" } })
      : new Response("not found", { status: 404 });
  }
  const bd = p.match(/^\/badge\/([a-z0-9-]+)\/(budget|value|lux)\.svg$/);
  if (bd) {
    const svg = await badgeSvg(bd[1]!, bd[2]!);
    return svg
      ? new Response(svg, {
          headers: {
            "content-type": "image/svg+xml; charset=utf-8",
            "cache-control": "public, max-age=86400",
            "access-control-allow-origin": "*",
          },
        })
      : new Response("not found", { status: 404 });
  }
  if (p.startsWith("/api/catalogue/")) {
    const id = decodeURIComponent(p.slice("/api/catalogue/".length));
    const d = await cityData(id);
    if (!d)
      return new Response('{"error":"not_found"}', {
        status: 404,
        headers: { "content-type": "application/json" },
      });
    return new Response(JSON.stringify(d), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=3600, s-maxage=86400",
      },
    });
  }

  if (p === "/gyms") return html(await gymIndexPage("en"));
  // T6.24/25/18/19: country filter pages and pool types (EN and ES)
  {
    const fq = p.match(/^(?:\/(es))?\/(gyms|pools)\/in\/([a-z0-9-]+)\/?$/);
    if (fq) { const out = await filterCountryPage(fq[2] === "gyms" ? "gym" : "pool", fq[3]!, fq[1] === "es" ? "es" : "en"); return out ? html(out) : null; }
    const fk = p.match(/^(?:\/(es))?\/pools\/(rooftop|indoor)\/?$/);
    if (fk) return html(await poolKindPage(fk[2] as "rooftop" | "indoor", fk[1] === "es" ? "es" : "en"));
    // T6.31: common variants of the filter URLs go to the real page
    const fv = p.match(/^(?:\/(es))?\/(?:gym|hotel-gyms|gym-hotels)\/([a-z0-9-]+)\/?$/) ?? p.match(/^(?:\/(es))?\/(?!(?:es|de|fr|it|pt|da|gyms|pools)(?:\/|$))([a-z0-9-]+)\/(?:gyms|gym-hotels|hotels-with-gym)\/?$/);
    if (fv) return Response.redirect(`${SITE}${fv[1] ? "/es" : ""}/gyms/${fv[2]}`, 301);
    const pv = p.match(/^(?:\/(es))?\/(?:pool|hotel-pools|pool-hotels)\/([a-z0-9-]+)\/?$/) ?? p.match(/^(?:\/(es))?\/(?!(?:es|de|fr|it|pt|da|gyms|pools)(?:\/|$))([a-z0-9-]+)\/(?:pools|pool-hotels|hotels-with-pool)\/?$/);
    if (pv) return Response.redirect(`${SITE}${pv[1] ? "/es" : ""}/pools/${pv[2]}`, 301);
  }
  const gy =p.match(/^\/gyms\/([a-z0-9-]+)\/?$/);
  if (gy) { const out = await gymCityPage(gy[1]!, "en"); return out instanceof Response ? out : out ? html(out) : null; }
  if (p === "/pools") return html(await poolIndexPage("en"));
  const po = p.match(/^\/pools\/([a-z0-9-]+)\/?$/);
  if (po) { const out = await poolCityPage(po[1]!, "en"); return out instanceof Response ? out : out ? html(out) : null; }

  // T11: events index (7 languages), calendar feeds, events JSON and climate lists
  if (/^(?:\/(?:es|de|fr|it|pt|da))?\/(?:events|winter-sun|cool-summer|northern-lights)$|^\/events(?:\.ics|\.atom|\/[a-z0-9-]+\.ics)$|^\/api\/events\.json$/.test(p)) { const r = await handleT11(p); if (r) return r; }
  // T12 (adelantado en T11): regions, continents and region JSON
  if (/^(?:\/(?:es|de|fr|it|pt|da))?\/(?:regions|continent)(?:\/[a-z0-9-]+)?$|^\/api\/region\/[a-z0-9-]+\.json$/.test(p)) { const r = await handleT12(p); if (r) return r; return html(notFoundPage(p, "en"), 404, "no-store"); }
  // T12 (26-nov 19:15): islands, price bands, five-star under a price, coastal, mountain, hidden gems, routes
  if (T12B_RE.test(p)) { const r = await handleT12b(p); if (r) return r; return html(notFoundPage(p, "en"), 404, "no-store"); }
  // Language prefix
  let L: Lang = "en";
  const lm = p.match(/^\/(es|de|fr|it|pt|da)(\/.*)?$/);
  if (lm) {
    L = lm[1] as Lang;
    p = lm[2] || "/";
    if (p === "/") return html(await landingPage(L));
    if (p === "/llms.txt") return new Response(await llmsTxtL(L), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400" } });
    if (p === "/guides") return html(await guidesIndex(L));
    const gde = p.match(/^\/guides\/([a-z0-9-]+)$/);
    if (gde) {
      const out = await guidePage(gde[1]!, L);
      if (out) return html(out);
      // an English guide slug under a language prefix goes to that language's version
      const en = POSTS.find((x) => x.slug === gde[1]);
      const loc = en && postsOf(L).find((x) => postKey(x) === en.slug);
      return loc ? Response.redirect(`${SITE}${P(L, `/guides/${loc.slug}`)}`, 301) : null;
    }
    // T7.2-T7.5: gyms and pools in every language (de/fr/it/pt/da only for translated cities, the rest 301 to English)
    if (p === "/gyms") return html(await gymIndexPage(L));
    const gye = p.match(/^\/gyms\/([a-z0-9-]+)\/?$/);
    if (gye) { const out = await gymCityPage(gye[1]!, L); return out instanceof Response ? out : out ? html(out) : null; }
    if (p === "/pools") return html(await poolIndexPage(L));
    const poe = p.match(/^\/pools\/([a-z0-9-]+)\/?$/);
    if (poe) { const out = await poolCityPage(poe[1]!, L); return out instanceof Response ? out : out ? html(out) : null; }
  }

  {
    const gp = p === "/open-data" ? "od" : p === "/hotel-price-index" ? "idx" : p === "/rated-9-under-60" ? "nine" : p.startsWith("/best-value/") ? "bv" : p === "/budget" ? "bud" : p === "/escape" ? "esc" : p === "/split" ? "spl" : p === "/awards" ? "aw" : p === "/near-me" ? "nm" : p === "/best-value-hotels-2026" ? "b100" : /^\/compare-picks\/[a-z0-9-]+\/?$/.test(p) ? "cmp" : /^\/near\/[a-z0-9-]+\/[a-z0-9-]+\/?$/.test(p) ? "near" : "";
    if (gp) {
      if (!GROWTH_LANGS.includes(L) || (gp === "near" && !NEAR_LANGS.includes(L)) || (gp === "cmp" && !CMP_LANGS.includes(L))) return Response.redirect(`${SITE}${p}`, 301);
      if (gp === "od") return html(await openDataPage(L));
      if (gp === "idx") return html(await priceIndexPage(L));
      if (gp === "nine") return html(await ninePage(L));
      if (gp === "bud") return html(await budgetPage(L, url.searchParams), 200, url.search ? "public, max-age=300" : undefined);
      if (gp === "esc") return html(await escapePage(L, url.searchParams), 200, "no-store");
      if (gp === "spl") return html(splitPage(L));
      if (gp === "aw") return html(await awardsPage(L));
      if (gp === "nm") return html(nearMePage(L));
      if (gp === "b100") return html(await best100Page(L));
      if (gp === "cmp" || gp === "near") {
        const seg = p.split("/").filter(Boolean);
        const out = gp === "cmp" ? await comparePicksPage(L, seg[1] ?? "") : await nearPage(L, seg[1] ?? "", seg[2] ?? "");
        return out ? html(out) : html(notFoundPage(p, L), 404, "no-store");
      }
      const out = await countryValuePage(L, p.slice("/best-value/".length).replace(/\/$/, ""));
      return out ? html(out) : html(notFoundPage(p, L), 404, "no-store");
    }
  }
  // T7.26/T7.29: press, contact and affiliate disclosure in every language
  if (p === "/press") return html(await pressPage(L));
  // T15.8 (adelantado en T14): editorial policy in 7 languages
  if (p === "/editorial-policy") return html(editorialPage15(L));
  if (p === "/contact") return html(await contactPage(L));
  if (p === "/affiliate-disclosure") return html(disclosurePage(L));
  // T15 (26-nov 22:15): method fallback in 6 languages (the Worker serves these first), translated imprint, photo policy, accessibility, FAQ, status, for hotels
  if (p === "/how-we-choose" && L !== "en") return html(await methodPageL15(L));
  if (p === "/imprint" && L !== "en") return html(imprintL15(L));
  if (p === "/photo-policy") return html(photoPolicy15(L));
  if (p === "/accessibility") return html(accessibility15(L));
  if (p === "/tools") return html(toolsPage19(L));
  if (L !== "en") { const r19 = await handleT19(p, L, url, request); if (r19) return r19; }
  if (p === "/faq") return L === "en" || L === "es" ? html(await faqPage15(L)) : Response.redirect(`${SITE}/faq`, 301);
  if (p === "/status") return L === "en" ? html(await statusPage15(), 200, "public, max-age=600, s-maxage=3600") : Response.redirect(`${SITE}/status`, 301);
  if (p === "/for-hotels") return L === "en" ? html(forHotels15()) : Response.redirect(`${SITE}/for-hotels`, 301);
  const EN_PAGES: Record<string, () => Promise<string> | string> = {
    "/about": aboutPage,
    "/how-we-choose": methodPage,
    "/partners": partnersPage,
    "/partners/media-kit": mediaKitPage,
    "/contact": contactPage,
    "/privacy": () => legalPage("privacy"),
    "/cookies": () => legalPage("cookies"),
    "/terms": () => legalPage("terms"),
    "/imprint": () => legalPage("imprint"),
    "/affiliate-disclosure": disclosurePage,
  };
  const enp = EN_PAGES[p.replace(/\/$/, "") || "/"];
  if (enp) {
    if (L !== "en" || (p.endsWith("/") && p !== "/"))
      return Response.redirect(SITE + p.replace(/\/$/, ""), 301);
    return html(await enp());
  }
  if (p === "/destinations" || p === "/destinations/") {
    if (p.endsWith("/")) return Response.redirect(SITE + P(L, "/destinations"), 301);
    return html(await destinationsPage(L));
  }
  if (p === "/lists" || p === "/lists/") return html(await listsIndex(L));
  if (p === "/saved") return html(await savedPage(L), 200, "public, max-age=3600");
  if (p === "/map") return html(mapPage(L));
  if (p === "/cheap-cities") return html(await cheapPage(L));
  const vs = p.match(/^\/compare\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/);
  if (vs) {
    const out = await comparePage(vs[1]!, vs[2]!, L);
    return out ? html(out) : html(notFoundPage(p, L), 404, "no-store");
  }
  const fr = p.match(/^\/from\/([a-z]+)\/?$/);
  if (fr) {
    const out = await fromPage(fr[1]!, L);
    return out ? html(out) : html(notFoundPage(p, L), 404, "no-store");
  }
  const lst = p.match(/^\/lists\/([a-z0-9-]+)\/?$/);
  if (lst) {
    const k = lst[1]!;
    if ((THEMES as readonly string[]).includes(k)) return html(await themePage(k as Theme, L));
    const ev = await eventPage(k, L);
    return ev ? html(ev) : html(notFoundPage(p, L), 404, "no-store");
  }
  const hp = p.match(/^\/hotel\/([a-z0-9-]+)\/?$/);
  if (hp) {
    if (!HP_LANGS.includes(L)) return Response.redirect(`${SITE}/hotel/${hp[1]}`, 301);
    const out = await hotelPage(hp[1]!, L);
    if (!out && L !== "en" && (await hotelPagesList()).some((x) => x.slug === hp[1])) return Response.redirect(`${SITE}/hotel/${hp[1]}`, 301);
    return out ? html(out, 200, "public, max-age=1800, s-maxage=21600") : html(notFoundPage(p, L), 404, "no-store");
  }
  const country = p.match(/^\/country\/([a-z0-9-]+)\/?$/);
  if (country) {
    const out = await countryPage(country[1]!, L);
    return out ? html(out) : html(notFoundPage(p, L), 404, "no-store");
  }

  const m = p.match(/^\/([^/.]+)\/?$/);
  if (!m) return null;
  const raw = decodeURIComponent(m[1]!);
  const slug = raw.toLowerCase();
  const { bySlug, byId } = await data();
  const city = bySlug.get(slug);
  if (city && (raw !== slug || p.endsWith("/")))
    return Response.redirect(`${SITE}${P(L, "/" + slug)}${url.search}`, 301);
  if (!city) {
    const ex = ALIASES[slug.normalize("NFD").replace(/[\u0300-\u036f]/g, "")];
    const legacy = byId.get(slug) ?? (ex ? bySlug.get(ex) ?? byId.get(ex) : undefined) ?? (await data()).index.find((c) => c.alias === slug) ?? ((id) => (id ? byId.get(id) : undefined))(localAlias31(slug));
    if (legacy) return Response.redirect(`${SITE}${P(L, "/" + legacy.slug)}${url.search}`, 301);
    // Did-you-mean: closest city slugs by edit distance (typos like /barcelonna, /lisbonn)
    const lev = (a: string, b: string) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[]); for (let j = 1; j <= b.length; j++) d[0]![j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length]![b.length]!; };
    const scored = slug.length >= 3 && slug.length <= 40 ? (await data()).index.map((c) => ({ c, s: lev(slug, c.slug) })).filter((x) => x.s <= Math.max(2, Math.floor(slug.length / 4))).sort((a, b) => a.s - b.s || (b.c.pop ?? 0) - (a.c.pop ?? 0)) : [];
    // T3.14: a one-letter typo of exactly one city (barcelonna, lisbonn) goes straight to it with a 301
    const one = scored.filter((x) => x.s === 1);
    if (slug.length >= 5 && one.length === 1) return Response.redirect(`${SITE}${P(L, "/" + one[0]!.c.slug)}${url.search}`, 301);
    const sug = scored.slice(0, 6).map((x) => x.c);
    return html(notFoundPage(p, L, sug), 404, "no-store");
  }
  const out = await cityPage(city, L);
  if (!out) return html(notFoundPage(p, L), 404, "no-store");
  const r = html(out);
  // T3.46: machine-readable twin of the city page
  r.headers.set("link", `<${SITE}/api/city/${city.slug}.json>; rel="alternate"; type="application/json"`);
  return r;
}
