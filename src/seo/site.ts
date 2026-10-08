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
const SNAPSHOT_DATE = "2026-09-22";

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
async function data() {
  const d = await load();
  if (!maps) {
    const bySlug = new Map(d.index.map((c) => [c.slug, c]));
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
  for (const h of city.hotels ?? []) {
    if (h.gallery) h.gallery = h.gallery.filter((g) => !BLOCKED_IMG.test(g.src ?? ""));
    const e = hx[hotelKey(h)];
    if (e) h.extras = e;
  }
  const extra = cx[id];
  city.extras = extra ?? {};
  city.slug = byId.get(id)?.slug ?? id;
  return city;
}

/* ───────────────────────── helpers ───────────────────────── */

const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
const money = (n?: number) =>
  n == null
    ? ""
    : new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }).format(n);
const fmtInt = (n?: number) => (n == null ? "" : n.toLocaleString("en-US"));
const range = (a?: string, b?: string) => {
  if (!a || !b) return "";
  const da = new Date(a + "T12:00:00Z"),
    db = new Date(b + "T12:00:00Z");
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
const countryName = (c: IndexCity, L: Lang) => {
  if (L === "en" || !c.cc) return c.country;
  try {
    return new Intl.DisplayNames([L], { type: "region" }).of(c.cc) ?? c.country;
  } catch {
    return c.country;
  }
};
const P = (L: Lang, path: string) => (L === "en" ? path : `/${L}${path === "/" ? "" : path}`);

function withDates(u: URL, ci?: string, co?: string) {
  if (ci && co) {
    u.searchParams.set("checkin", ci);
    u.searchParams.set("checkout", co);
  }
  return u;
}
function bookingLink(h: Hotel, ci?: string, co?: string) {
  if (!h.booking?.url) return null;
  try {
    const u = new URL(h.booking.url);
    u.searchParams.delete("checkin");
    u.searchParams.delete("checkout");
    u.searchParams.set("group_adults", "2");
    u.searchParams.set("no_rooms", "1");
    u.searchParams.set("label", "top3hotels-seo");
    return withDates(u, ci, co).toString();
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

const LOGO = `<svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true"><rect x="0" y="10" width="7" height="12" rx="1.5" fill="#1f7a5a"/><rect x="9.5" y="0" width="7" height="22" rx="1.5" fill="#d83b51"/><rect x="19" y="5" width="7" height="17" rx="1.5" fill="#b8860b"/></svg>`;

const CSS = `:root{--paper:#f7f8fa;--ink:#142d4e;--muted:#46566a;--blue:#164982;--coral:#d83b51;--line:#e2e7ed;--card:#fff;--soft:#eef3f9;--budget:#1f7a5a;--value:#d83b51;--lux:#9a6b00;--shadow:0 12px 34px #142d4e14}
@media (prefers-color-scheme:dark){:root{--paper:#0e1520;--ink:#e7eef7;--muted:#a9b6c6;--blue:#7fb2ff;--line:#243244;--card:#141d2a;--soft:#1b2636;--shadow:0 12px 34px #0006;--lux:#e0b441}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--blue)}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--coral);outline-offset:3px}
.wrap{width:min(1180px,calc(100% - 32px));margin:0 auto}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;height:64px;border-bottom:1px solid var(--line)}
.logo{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:22px;letter-spacing:-1px;color:var(--ink);text-decoration:none}.logo em{color:var(--coral);font-style:normal}
.top nav{display:flex;gap:16px;font-size:13px;align-items:center;min-width:0}
.find{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin:18px 0 8px}.find label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600;color:var(--muted);flex:1 1 260px}.find input{font:inherit;font-size:16px;min-height:48px;border:1px solid var(--line);border-radius:10px;padding:0 12px;background:var(--paper);color:var(--ink)}.find .btn{min-height:48px}
@media (max-width:480px){.top{gap:8px}.top .logo{font-size:19px}.top nav{gap:10px}.top nav>a:first-child{max-width:96px;line-height:1.15}.lang select{max-width:92px;padding:6px 4px}}.top nav a{color:var(--ink);text-decoration:none;min-height:44px;display:inline-flex;align-items:center}
.lang select{font:inherit;font-size:13px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:6px 8px;min-height:36px}
.crumbs{font-size:12px;color:var(--muted);margin:16px 0 0}.crumbs a{color:var(--muted)}
h1,h2{font-family:Georgia,"Times New Roman",serif;font-weight:400;letter-spacing:-.03em;line-height:1.08}
h1{font-size:clamp(34px,5vw,56px);margin:8px 0 10px}h1 em{color:var(--coral)}
h2{font-size:clamp(26px,3.2vw,36px);margin:0 0 14px}
.lead{max-width:720px;color:var(--muted);font-size:16px;margin:0}
.eyebrow{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--muted);display:flex;align-items:center;gap:8px}.eyebrow:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--coral)}
.hero{position:relative;margin:14px 0 0;border-radius:22px;overflow:hidden;min-height:250px;display:flex;align-items:flex-end;background:#142d4e}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0000 20%,#0b1422d9)}
.hero .in{position:relative;z-index:1;padding:26px 28px;color:#fff;width:100%}.hero .in .eyebrow{color:#e5ecf5}.hero .in .lead{color:#e5ecf5}
.hero h1{color:#fff}.hero small{position:absolute;right:12px;bottom:8px;z-index:1;font-size:10px;color:#dfe7f1}.hero small a{color:#dfe7f1}
.noimg{background:linear-gradient(120deg,#164982,#142d4e)}
.plan{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:18px 0 0;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.plan label{display:flex;flex-direction:column;font-size:11px;font-weight:600;color:var(--muted);gap:4px}
.plan input{font:inherit;border:1px solid var(--line);border-radius:10px;padding:9px 10px;min-height:44px;color:var(--ink);background:var(--paper)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 18px;border-radius:12px;background:var(--blue);color:#fff;text-decoration:none;border:0;font:inherit;font-weight:650;cursor:pointer}
@media (prefers-color-scheme:dark){.btn{background:#2b6cd1}}
.btn.coral{background:var(--coral)}.btn.ghost{background:var(--card);color:var(--ink);border:1px solid var(--line)}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin:26px 0 8px}
.card{background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:var(--shadow);border-top:5px solid var(--c)}
.card.budget{--c:var(--budget)}.card.value{--c:var(--value)}.card.lux{--c:var(--lux)}
.media{position:relative;aspect-ratio:4/3;background:var(--soft)}
.media img{width:100%;height:100%;object-fit:cover;display:block;animation:fade .5s ease both}
@keyframes fade{from{opacity:0}to{opacity:1}}
.badge{position:absolute;left:12px;top:12px;display:flex;gap:6px;flex-wrap:wrap}
.badge span{font-size:11px;font-weight:750;letter-spacing:.6px;text-transform:uppercase;padding:6px 10px;border-radius:999px;background:var(--c);color:#fff}
.badge .pick{background:#fff;color:var(--value)}
.over{position:absolute;left:12px;right:12px;bottom:12px;display:flex;justify-content:space-between;align-items:flex-end}
.score{background:#164982;color:#fff;font-weight:750;font-size:16px;border-radius:10px 10px 10px 3px;padding:7px 10px;box-shadow:0 4px 14px #0004}
.pricetag{background:#fffffff2;color:#142d4e;border-radius:12px;padding:6px 12px;font:750 22px/1 system-ui,sans-serif;letter-spacing:-.5px;box-shadow:0 4px 14px #0003}.pricetag small{font-size:12px;font-weight:500;color:#46566a}
.cityphoto{position:absolute;right:10px;top:12px;z-index:2;font-size:10px;background:#000a;color:#fff;border-radius:6px;padding:3px 6px}
.nophoto{display:flex;align-items:center;justify-content:center;height:100%;font:400 30px Georgia,serif;color:var(--muted)}
.body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:10px;flex:1}
.hname{font:650 20px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:-.4px;margin:0}
.meta{font-size:13px;color:var(--muted);display:flex;flex-wrap:wrap;gap:4px 10px}.stars{color:#b87737;letter-spacing:1px}
.trust{font-size:12px;color:var(--muted);display:flex;flex-wrap:wrap;gap:4px 12px}.trust b{color:var(--ink)}
.pc{list-style:none;padding:0;margin:0;display:grid;gap:6px;font-size:13.5px}
.pc li{padding-left:22px;position:relative}.pc li:before{position:absolute;left:0;top:0;font-weight:800}
.pc .pro:before{content:"+";color:var(--budget)}.pc .con:before{content:"–";color:var(--coral)}
.pc small{display:block;color:var(--muted);font-size:11px;letter-spacing:.3px;text-transform:uppercase;margin-bottom:2px}
.chips{display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0;list-style:none}.chips li{font-size:12px;background:var(--soft);border-radius:999px;padding:4px 10px;color:var(--ink)}
.price{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:12px;margin-top:auto;font-size:12px;color:var(--muted)}
.card .btn{width:100%;background:var(--c)}
.cmp{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:12.5px}.cmp span{color:var(--muted)}
details{border-top:1px solid var(--line);padding-top:8px;font-size:13px}summary{cursor:pointer;font-weight:600;min-height:32px}
details ul{padding-left:18px;color:var(--muted);margin:6px 0 0}
.note{font-size:12px;color:var(--muted);margin:6px 0 0}
section{margin:44px 0}
#map{height:380px;border-radius:18px;border:1px solid var(--line);background:var(--soft)}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:8px}.legend i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden;font-size:14px}
th,td{padding:11px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{background:var(--soft);font-size:12px;letter-spacing:.3px}
.tablewrap{overflow-x:auto}
.faq dt{font-weight:700;margin:16px 0 4px}.faq dd{margin:0;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px 18px;padding:0;margin:0;list-style:none}
.grid a{display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid var(--line);text-decoration:none;color:var(--ink)}.grid a span{color:var(--muted);font-size:13px}
.countries h2{font:600 15px/1.3 system-ui,sans-serif;margin:22px 0 6px;letter-spacing:0}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;margin-top:20px}
.tile{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;text-decoration:none;color:var(--ink);border-top:4px solid var(--c)}
.tile.budget{--c:var(--budget)}.tile.value{--c:var(--value)}.tile.lux{--c:var(--lux)}
.tile img{width:100%;aspect-ratio:16/10;object-fit:cover;background:var(--soft)}.tile div{padding:12px 14px;font-size:13px;color:var(--muted)}.tile strong{display:block;color:var(--ink);font-size:15px;margin-bottom:2px}
footer{border-top:1px solid var(--line);margin-top:56px;padding:26px 0 40px;font-size:13px;color:var(--muted);display:flex;flex-wrap:wrap;gap:12px 28px;justify-content:space-between}
footer a{color:var(--muted)}
.sticky{display:none}
@media (max-width:900px){.cards{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:14px;padding-bottom:6px;margin-right:-16px;scrollbar-width:none}.cards::-webkit-scrollbar{display:none}.card{flex:0 0 86%;scroll-snap-align:start}.top nav a.hide-sm{display:none}
.sticky{display:flex;position:fixed;left:12px;right:12px;bottom:12px;z-index:50;gap:8px}.sticky a{flex:1;min-height:48px;font-size:14px;border-radius:14px;box-shadow:0 8px 24px #0004}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;scroll-behavior:auto!important}}`;

function page(o: {
  L: Lang;
  title: string;
  description: string;
  path: string; // language-neutral path, e.g. "/rome"
  body: string;
  ld?: unknown[];
  noindex?: boolean;
  image?: string;
  langs?: boolean; // page exists in every language
  scripts?: string;
}) {
  const t = T[o.L];
  const url = SITE + P(o.L, o.path);
  const image = o.image ?? `${SITE}/og.png`;
  const alt = o.langs
    ? LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${P(l, o.path)}">`).join(
        "",
      ) + `<link rel="alternate" hreflang="x-default" href="${SITE}${o.path}">`
    : "";
  const langSel = o.langs
    ? `<label class="lang"><span class="sr" hidden>Language</span><select aria-label="Language" onchange="location.href=this.value">${LANGS.map(
        (l) =>
          `<option value="${P(l, o.path)}"${l === o.L ? " selected" : ""}>${T[l].name}</option>`,
      ).join("")}</select></label>`
    : "";
  return `<!doctype html><html lang="${t.htmlLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.description)}">
${o.noindex ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${esc(url)}"><meta name="robots" content="index,follow,max-image-preview:large">`}${alt}
<meta property="og:site_name" content="Top3Hotels"><meta property="og:type" content="website"><meta property="og:url" content="${esc(url)}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}"><meta property="og:image" content="${esc(image)}"><meta property="og:locale" content="${t.htmlLang}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.description)}"><meta name="twitter:image" content="${esc(image)}">
<meta name="theme-color" content="#f7f8fa" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0e1520" media="(prefers-color-scheme: dark)"><meta name="color-scheme" content="light dark"><link rel="icon" href="/favicon.ico">
<style>${CSS}</style>
${(o.ld ?? []).map((x) => `<script type="application/ld+json">${json(x)}</script>`).join("")}
<script>window.t3track=function(e,p){try{(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:e},p||{}));if(window.gtag)gtag('event',e,p||{});if(window.plausible)plausible(e,{props:p||{}})}catch(_){}};document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('[data-t]');if(a)t3track(a.dataset.t,{city:a.dataset.city,category:a.dataset.cat,provider:a.dataset.p})});</script>
<script data-noptimize="1" data-cfasync="false" data-no-defer="1" data-cmp-ab="2">(function(){function tp(){var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://tp-em.com/NTc2OTIx.js?t=576921";document.head.appendChild(s);}function go(){(window.requestIdleCallback||function(f){setTimeout(f,1500)})(tp);}if(document.readyState==="complete")go();else addEventListener("load",go);})();</script></head><body><div class="wrap">
<header class="top"><a class="logo" href="${P(o.L, "/")}">${LOGO}top3hotels<em>.</em></a><nav aria-label="Main"><a href="${P(o.L, "/destinations")}">${t.allDest}</a><a class="hide-sm" href="${P(o.L, "/lists")}">${t.lists}</a><a class="hide-sm" href="/#how">${t.how}</a>${langSel}</nav></header>
<main>${o.body}</main>
<footer><span><a class="logo" href="${P(o.L, "/")}" style="font-size:18px">${LOGO}top3hotels<em>.</em></a> ${t.footer}</span><span><a href="${P(o.L, "/destinations")}">${t.allDest}</a> · <a href="${P(o.L, "/lists")}">${t.lists}</a> · <a href="${P(o.L, "/from/billund")}">Billund</a> · <a href="${P(o.L, "/from/aalborg")}">Aalborg</a> · <a href="${P(o.L, "/from/aarhus")}">Aarhus</a> · <a href="/sitemap.xml">Sitemap</a></span><span>${t.disclaimer}</span></footer>
</div>${o.scripts ?? ""}</body></html>`;
}

const html = (body: string, status = 200, cache = "public, max-age=600, s-maxage=86400") =>
  new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": cache },
  });

/* ───────────────────────── city page ───────────────────────── */

function card(
  h: Hotel,
  city: IndexCity,
  i: number,
  L: Lang,
  sights: Sight[] | undefined,
  cityImg?: string,
) {
  const t = T[L];
  const b = h.booking ?? {},
    o = h.offer ?? {},
    ex = h.extras ?? {};
  const img = h.gallery?.find((g) => g.src)?.src;
  const k = catKey(h);
  const link = bookingLink(h);
  const walk = walkText(h, sights, L);
  const tags = (ex.tags ?? []).filter((x) => x !== "ac" && x !== "gym").slice(0, 5);
  const cmp = compareLinks(h, city).slice(1);
  return `<article class="card ${k}" id="${k}">
<div class="media">${img ? `<img src="${esc(img)}" alt="${esc(h.name)}, ${esc(city.city)}" loading="${i === 0 ? "eager" : "lazy"}"${i === 0 ? ' fetchpriority="high"' : ""} referrerpolicy="no-referrer" onerror="this.remove()">` : cityImg ? `<img src="${esc(cityImg)}" alt="${esc(city.city)}" loading="lazy"><span class="cityphoto">${esc(t.cityPhoto)}</span>` : `<div class="nophoto">${esc(h.name.slice(0, 1))}</div>`}
<div class="badge"><span>${esc(label(h, L))}</span>${i === 1 ? `<span class="pick">★ ${esc(t.ourPick)}</span>` : ""}</div>
<div class="over">${b.score ? `<span class="score" title="Booking.com">${b.score.toFixed(1)}</span>` : "<span></span>"}<span class="pricetag">${money(o.nightly)}<small> ${esc(t.perNight)}</small></span></div></div>
<div class="body"><h2 class="hname">${esc(h.name)}</h2>
<div class="meta">${b.stars ? `<span class="stars" aria-label="${b.stars} stars">${"★".repeat(b.stars)}</span>` : ""}<span>${esc(h.area ?? city.city)}</span>${walk ? `<span>${esc(walk)}</span>` : ""}</div>
<div class="trust"><span><b>${fmtInt(b.count)}</b> Booking.com ${esc(t.reviews)}</span>${ex.loc ? `<span>${esc(t.location)} <b>${ex.loc}</b></span>` : ""}<span>${esc(t.checked(daysSince(b.checked)))}</span></div>
${ex.pros?.length ? `<ul class="pc"><li class="pro"><small>${esc(t.guestsSay)}</small>${esc(ex.pros[0])}</li>${ex.cons?.[0] ? `<li class="con">${esc(ex.cons[0])}</li>` : ""}</ul>` : `<p style="margin:0;font-size:14px">${esc(h.evidence?.shortReason ?? h.reason ?? "")}</p>`}
${tags.length ? `<ul class="chips">${tags.map((x) => `<li>${esc(t.tags[x] ?? x)}</li>`).join("")}</ul>` : ""}
<div class="price"><span>${esc(t.refRate)} · ${esc(range(o.checkin, o.checkout))} · 2 adults</span></div>
${link ? `<a class="btn" href="${esc(link)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="${k}" data-p="booking">${esc(t.checkPrice)} ↗</a>` : ""}
<div class="cmp"><span>${esc(t.compare)}:</span>${cmp.map(([n, u]) => `<a href="${esc(u)}" rel="nofollow noopener" target="_blank" data-t="compare_click" data-city="${esc(city.slug)}" data-cat="${k}" data-p="${esc(n)}">${esc(n)}</a>`).join("")}<a href="${esc(mapLink(h, city))}" rel="noopener nofollow" target="_blank">${esc(t.map)} ↗</a></div>
${
  h.evidence?.reasons?.length
    ? `<details><summary>${esc(t.why(label(h, L)))}</summary><ul>${h.evidence.reasons
        .slice(0, 4)
        .map((r) => `<li>${esc(r)}</li>`)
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
  return `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css" media="print" onload="this.media='all'">
<script>(function(){var P=${json(pts)},S=${json(ss)},el=document.getElementById('map');if(!el)return;var go=function(){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js';s.onload=function(){var dark=matchMedia('(prefers-color-scheme: dark)').matches;var m=new maplibregl.Map({container:el,style:'https://tiles.openfreemap.org/styles/'+(dark?'dark':'positron'),center:[P[0].lng,P[0].lat],zoom:12,attributionControl:{compact:true},cooperativeGestures:true});m.addControl(new maplibregl.NavigationControl({showCompass:false}));var b=new maplibregl.LngLatBounds();P.forEach(function(p){var d=document.createElement('div');d.style.cssText='width:30px;height:30px;border-radius:50%;background:'+p.c+';color:#fff;font:700 14px system-ui;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 3px 10px #0005';d.textContent=p.n;new maplibregl.Marker({element:d}).setLngLat([p.lng,p.lat]).setPopup(new maplibregl.Popup({offset:18}).setText(p.name)).addTo(m);b.extend([p.lng,p.lat])});S.forEach(function(p){var d=document.createElement('div');d.style.cssText='width:12px;height:12px;border-radius:50%;background:#46566a;border:2px solid #fff';new maplibregl.Marker({element:d}).setLngLat([p.lng,p.lat]).setPopup(new maplibregl.Popup({offset:10}).setText(p.name)).addTo(m);b.extend([p.lng,p.lat])});m.fitBounds(b,{padding:50,maxZoom:15,duration:0})};document.head.appendChild(s)};if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();go()}},{rootMargin:'300px'});io.observe(el)}else go()})();</script>`;
}

async function cityPage(city: IndexCity, L: Lang) {
  const cd = await cityData(city.id);
  if (!cd || cd.hotels?.length !== 3) return null;
  const t = T[L];
  const hs = cd.hotels as [Hotel, Hotel, Hotel];
  const [budget, value, lux] = hs;
  const sights = cd.extras?.sights;
  const hero = cd.extras?.hero;
  const { bySlug, byCountry } = await data();
  const o0 = budget.offer ?? {};
  const sample = budget.candidateCount;
  const cname = countryName(city, L);
  const title = t.title(city.city);
  const description = t.desc(city.city, cname, budget.name, value.name, lux.name);
  const areas = [...new Set(hs.map((h) => h.area).filter(Boolean))].join(", ");
  const dates = range(o0.checkin, o0.checkout);
  const checked = t.checked(daysSince(budget.booking?.checked)).toLowerCase();
  const ans = (h: Hotel) =>
    `${h.name}${h.area ? ` (${h.area})` : ""}: ${h.booking?.score ?? "–"}/10 · ${fmtInt(h.booking?.count)} ${t.reviews} · ${money(h.offer?.nightly)} ${t.perNight}${h.extras?.pros?.[0] ? ` · ${t.guestsSay}: “${h.extras.pros[0]}”` : ""}`;
  const faq: [string, string][] = [
    [t.faq.budget(city.city), ans(budget)],
    [t.faq.value(city.city), ans(value)],
    [t.faq.lux(city.city), ans(lux)],
    [t.faq.where(city.city), t.faq.whereA(areas || city.city)],
    [t.faq.live, t.faq.liveA(dates, checked)],
  ];
  const near = city.near.map((s) => bySlug.get(s)).filter(Boolean) as IndexCity[];
  const same = (byCountry.get(city.cslug) ?? []).filter((c) => c.slug !== city.slug).slice(0, 24);
  const path = `/${city.slug}`;
  const image = hero?.img ?? hs.find((h) => h.gallery?.[0]?.src)?.gallery?.[0]?.src;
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
        { "@type": "ListItem", position: 3, name: city.city, item: SITE + P(L, path) },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: t.h1(city.city),
      numberOfItems: 3,
      itemListElement: hs.map((h, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${label(h, L)}: ${h.name}`,
        item: {
          "@type": "Hotel",
          name: h.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: h.address,
            addressLocality: city.city,
            addressCountry: city.cc || city.country,
          },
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
            ? { priceRange: `from ${money(h.offer.nightly)} per night (reference)` }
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
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › <a href="${P(L, `/country/${city.cslug}`)}">${esc(cname)}</a> › ${esc(city.city)}</p>
<div class="hero${hero?.img ? "" : " noimg"}">${hero?.img ? `<img src="/api/img/${esc(city.id)}/big" srcset="/api/img/${esc(city.id)}/small 500w, /api/img/${esc(city.id)}/mid 960w, /api/img/${esc(city.id)}/big 1280w" sizes="(max-width: 960px) 100vw, 1180px" alt="${esc(city.city)}" fetchpriority="high" onerror="this.onerror=null;this.src='/api/img/${esc(city.id)}/orig'">` : ""}
<div class="in"><p class="eyebrow">${esc(cname)} · 3 · ${esc(t.ourPick)}</p><h1>${esc(t.h1(city.city))}<em>.</em></h1><p class="lead">${esc(t.lead(sample))}</p></div>${hero?.page ? `<small>${esc(t.photo)}: <a href="${esc(hero.page)}" rel="nofollow noopener" target="_blank">Wikimedia Commons</a></small>` : ""}</div>
<form class="plan" action="/" method="get"><input type="hidden" name="city" value="${esc(city.slug)}"><label>${esc(t.checkIn)}<input type="date" name="checkin"></label><label>${esc(t.checkOut)}<input type="date" name="checkout"></label><button class="btn" type="submit" data-t="dates_submit" data-city="${esc(city.slug)}">${esc(t.seeDates)}</button></form>
<div class="cards">${hs.map((h, i) => card(h, city, i, L, sights, hero?.img ? `/api/img/${city.id}/big` : undefined)).join("")}</div>
<p class="note">${esc(t.refRate)}: ${esc(dates)}, 2 adults, 1 room · Booking.com · ${esc(checked)}.</p>
<section aria-labelledby="maph"><h2 id="maph">${esc(t.map)}</h2><div id="map" role="img" aria-label="${esc(t.mapHint)}"></div><div class="legend"><span><i style="background:#1f7a5a"></i>${esc(t.cat.Budget)}</span><span><i style="background:#d83b51"></i>${esc(t.cat["Best Value"])}</span><span><i style="background:#b8860b"></i>${esc(label(lux, L))}</span>${sights?.length ? `<span><i style="background:#46566a"></i>${esc(sights.map((s) => s.name).join(" · "))}</span>` : ""}</div></section>
<section aria-labelledby="cmp"><h2 id="cmp">${esc(t.compared(city.city))}</h2><div class="tablewrap"><table><thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>
${hs.map((h) => `<tr><td>${esc(label(h, L))}</td><td>${esc(h.name)}</td><td>${esc(h.area ?? "")}</td><td>${h.booking?.stars ?? "–"}</td><td>${h.booking?.score?.toFixed(1) ?? "–"} (${fmtInt(h.booking?.count)})</td><td>${money(h.offer?.nightly)}</td></tr>`).join("")}
</tbody></table></div></section>
<section aria-labelledby="faq"><h2 id="faq">${esc(t.faqTitle(city.city))}</h2><dl class="faq">${faq.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join("")}</dl></section>
<section aria-labelledby="how"><h2 id="how">${esc(t.howTitle)}</h2><p class="lead">${esc(t.howText)}</p></section>
${near.length ? `<section aria-labelledby="near"><h2 id="near">${esc(t.near(city.city))}</h2><ul class="grid">${near.map((c) => `<li><a href="${P(L, "/" + c.slug)}">${esc(c.city)} <span>${esc(countryName(c, L))}</span></a></li>`).join("")}</ul></section>` : ""}
${same.length ? `<section aria-labelledby="more"><h2 id="more">${esc(t.moreIn(cname))}</h2><ul class="grid">${same.map((c) => `<li><a href="${P(L, "/" + c.slug)}">${esc(c.city)}</a></li>`).join("")}</ul><p class="note"><a href="${P(L, `/country/${city.cslug}`)}">${esc(t.allIn(cname))}</a></p></section>` : ""}
<div class="sticky">${bookingLink(value) ? `<a class="btn coral" href="${esc(bookingLink(value)!)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(city.slug)}" data-cat="value" data-p="booking-sticky">★ ${esc(t.checkPrice)}</a>` : ""}</div>`;
  return page({
    L,
    title,
    description,
    path,
    body,
    ld,
    ...(image ? { image } : {}),
    langs: true,
    scripts: mapScript(hs, sights),
  });
}

/* ───────────────────────── hubs ───────────────────────── */

async function tileFor(c: IndexCity, h: Hotel, L: Lang, extra = "") {
  const { cx } = await data();
  const img =
    h.gallery?.find((g) => g.src)?.src ??
    (cx[c.id]?.hero?.img ? `/api/img/${c.id}/small` : undefined);
  return `<a class="tile ${catKey(h)}" href="${P(L, "/" + c.slug)}">${img ? `<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<div><strong>${esc(h.name)}</strong>${esc(c.city)}, ${esc(countryName(c, L))} · ${esc(label(h, L))} · ${h.booking?.score?.toFixed(1) ?? "–"}/10 · ${money(h.offer?.nightly)}${extra}</div></a>`;
}

async function countryPage(cslug: string, L: Lang) {
  const { byCountry } = await data();
  const list = byCountry.get(cslug);
  if (!list?.length) return null;
  const t = T[L];
  const cname = countryName(list[0]!, L);
  const rows = await Promise.all(list.map(async (c) => ({ c, d: await cityData(c.id) })));
  const path = `/country/${cslug}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") },
        { "@type": "ListItem", position: 2, name: cname, item: SITE + P(L, path) },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: t.countryH1(cname),
      itemListElement: list.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.h1(c.city),
        url: `${SITE}${P(L, "/" + c.slug)}`,
      })),
    },
  ];
  const tiles = await Promise.all(
    rows.filter((r) => r.d).map(({ c, d }) => tileFor(c, d!.hotels[1]!, L)),
  );
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › <a href="${P(L, "/destinations")}">${esc(t.allDest)}</a> › ${esc(cname)}</p>
<h1>${esc(t.countryH1(cname))}<em>.</em></h1><p class="lead">${esc(t.countryLead(list.length))}</p>
<div class="tiles">${tiles.join("")}</div>
<section><div class="tablewrap"><table><thead><tr><th>${esc(t.allDest)}</th><th>${esc(t.cat.Budget)}</th><th>${esc(t.cat["Best Value"])}</th><th>${esc(t.cat.Luxury)}</th></tr></thead><tbody>
${rows
  .filter((r) => r.d)
  .map(
    ({ c, d }) =>
      `<tr><td><a href="${P(L, "/" + c.slug)}"><strong>${esc(c.city)}</strong></a></td>${d!.hotels.map((h) => `<td>${esc(h.name)}<br><small>${h.booking?.score?.toFixed(1) ?? "–"}/10 · ${money(h.offer?.nightly)}</small></td>`).join("")}</tr>`,
  )
  .join("")}
</tbody></table></div></section>`;
  const img = rows.find((r) => r.d?.extras?.hero?.img)?.d?.extras?.hero?.img;
  return page({
    L,
    title: t.countryTitle(cname, list.length),
    description: `${t.countryLead(list.length)} ${list
      .slice(0, 5)
      .map((c) => c.city)
      .join(", ")}…`,
    path,
    body,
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
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › ${esc(t.allDest)}</p><h1>${esc(t.destH1(index.length))}<em>.</em></h1>
<p class="lead">${esc(t.destLead(countries.length))}</p>
<section class="countries">${countries
    .map(
      ([cs, list]) =>
        `<h2><a href="${P(L, `/country/${cs}`)}">${esc(countryName(list[0]!, L))}</a> <small>${list.length}</small></h2><ul class="grid">${list.map((c) => `<li><a href="${P(L, "/" + c.slug)}">${esc(c.city)}</a></li>`).join("")}</ul>`,
    )
    .join("")}</section>`;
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
const EVENTS: { slug: string; city: string; name: string; when: string }[] = [
  {
    slug: "oktoberfest",
    city: "munich",
    name: "Oktoberfest",
    when: "late September – early October",
  },
  { slug: "rio-carnival", city: "rio-de-janeiro", name: "Rio Carnival", when: "February / March" },
  { slug: "venice-carnival", city: "venice", name: "Venice Carnival", when: "February" },
  {
    slug: "christmas-markets-vienna",
    city: "vienna",
    name: "Vienna Christmas markets",
    when: "mid-November – December",
  },
  {
    slug: "christmas-markets-prague",
    city: "prague",
    name: "Prague Christmas markets",
    when: "late November – early January",
  },
  {
    slug: "christmas-markets-strasbourg",
    city: "strasbourg",
    name: "Strasbourg Christmas market",
    when: "late November – December",
  },
  {
    slug: "christkindlesmarkt-nuremberg",
    city: "nuremberg",
    name: "Nuremberg Christkindlesmarkt",
    when: "late November – December",
  },
  { slug: "cologne-carnival", city: "cologne", name: "Cologne Carnival", when: "February" },
  {
    slug: "cherry-blossom-tokyo",
    city: "tokyo",
    name: "Cherry blossom in Tokyo",
    when: "late March – early April",
  },
  {
    slug: "cherry-blossom-kyoto",
    city: "kyoto",
    name: "Cherry blossom in Kyoto",
    when: "early April",
  },
  { slug: "las-fallas", city: "valencia-spain", name: "Las Fallas", when: "15–19 March" },
  { slug: "feria-de-abril", city: "seville", name: "Seville April Fair", when: "April" },
  {
    slug: "edinburgh-fringe",
    city: "edinburgh",
    name: "Edinburgh Festival Fringe",
    when: "August",
  },
  {
    slug: "new-years-eve-sydney",
    city: "sydney",
    name: "New Year's Eve in Sydney",
    when: "31 December",
  },
  {
    slug: "new-years-eve-new-york",
    city: "new-york",
    name: "New Year's Eve in New York",
    when: "31 December",
  },
  { slug: "san-fermin", city: "pamplona", name: "San Fermín", when: "6–14 July" },
  { slug: "cannes-film-festival", city: "cannes", name: "Cannes Film Festival", when: "May" },
  {
    slug: "salzburg-festival",
    city: "salzburg",
    name: "Salzburg Festival",
    when: "late July – August",
  },
];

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
<section><h2>${esc(t.fromNav)}</h2><ul class="grid">${["billund", "aalborg", "aarhus"].map((k) => `<li><a href="${P(L, `/from/${k}`)}">${esc(t.fromH1(k[0]!.toUpperCase() + k.slice(1)))}</a></li>`).join("")}</ul></section><section><h2>Events</h2><ul class="grid">${EVENTS.map((e) => `<li><a href="${P(L, `/lists/${e.slug}`)}">${esc(e.name)} <span>${esc(e.when)}</span></a></li>`).join("")}</ul></section>`;
  return page({
    L,
    title: `${t.listsTitle} | Top3Hotels`,
    description: t.listsLead,
    path: "/lists",
    body,
    langs: true,
  });
}

async function themePage(theme: Theme, L: Lang) {
  const t = T[L];
  const th = t.themes[theme]!;
  const rows = (await themeRows(theme)).slice(0, 60);
  const tiles = await Promise.all(rows.map(({ c, h }) => tileFor(c, h, L)));
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › <a href="${P(L, "/lists")}">${esc(t.lists)}</a> › ${esc(th.title)}</p>
<h1>${esc(th.h1)}<em>.</em></h1><p class="lead">${esc(th.lead)}</p><div class="tiles">${tiles.join("")}</div>`;
  const ld = [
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
    description: th.lead,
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
  const title = `Best hotels for ${ev.name} (2026): the 3 to book | Top3Hotels`;
  const tiles = await Promise.all(d.hotels.map((h) => tileFor(c, h, L)));
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(t.home)}</a> › <a href="${P(L, "/lists")}">${esc(t.lists)}</a> › ${esc(ev.name)}</p>
<div class="hero${d.extras?.hero?.img ? "" : " noimg"}">${d.extras?.hero?.img ? `<img src="/api/img/${esc(c.id)}/big" alt="${esc(c.city)}">` : ""}<div class="in"><p class="eyebrow">${esc(ev.when)}</p><h1>Best hotels for ${esc(ev.name)}<em>.</em></h1><p class="lead">Three hotels in ${esc(c.city)}: one Budget, one Best Value, one Luxury. Book early: prices rise fast around ${esc(ev.name)}.</p></div></div>
<div class="tiles">${tiles.join("")}</div><p style="margin-top:22px"><a class="btn" href="${P(L, "/" + c.slug)}">${esc(t.h1(c.city))} →</a></p>`;
  return page({
    L,
    title,
    description: `The three hotels to book in ${c.city} for ${ev.name} (${ev.when}): Budget, Best Value and Luxury, with sourced scores and reference prices.`,
    path: `/lists/${slug}`,
    body,
    langs: true,
    ...(d.extras?.hero?.img ? { image: d.extras.hero.img } : {}),
  });
}

function notFoundPage(path: string, L: Lang) {
  const t = T[L];
  return page({
    L,
    title: `${t.notFound} — Top3Hotels`,
    description: t.destLead(119),
    path,
    noindex: true,
    body: `<h1 style="margin-top:48px">${esc(t.notFound)}<em>.</em></h1><p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn" href="/">${esc(t.search)}</a><a class="btn ghost" href="${P(L, "/destinations")}">${esc(t.allDest)}</a></p>`,
  });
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
      `<tr><td><a href="${P(L, "/" + c.slug)}"><strong>${esc(c.city)}</strong></a><br><small>${esc(countryName(c, L))} · ✈ ${esc(code)}</small></td>${d.hotels.map((h) => `<td>${esc(h.name)}<br><small>${h.booking?.score?.toFixed(1) ?? "–"}/10 · ${money(h.offer?.nightly)}</small></td>`).join("")}</tr>`,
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
  const body = `<h1 style="margin-top:28px">${esc(t.homeH1)}<em>.</em></h1><p class="lead">${esc(t.lead())}</p>
<form class="find" action="/" method="get" role="search"><label><span>${esc(t.search)}</span><input name="city" required autocomplete="off" placeholder="London, Paris, Billund…"></label><button class="btn" type="submit">${esc(t.seeDates)}</button></form>
<section><h2>${esc(t.popular)}</h2><div class="tiles">${tiles.join("")}</div></section>
<section><h2>${esc(t.fromNav)}</h2><ul class="grid">${aps.map(([k, a]) => `<li><a href="${P(L, `/from/${k}`)}">${esc(t.fromH1(a.name))} <span>${esc(a.iata)}</span></a></li>`).join("")}</ul></section>
<section><h2>${esc(t.lists)}</h2><ul class="grid">${THEMES.map((th) => `<li><a href="${P(L, `/lists/${th}`)}">${esc(t.themes[th]!.title)}</a></li>`).join("")}</ul><p class="note"><a href="${P(L, "/destinations")}">${esc(t.destH1(byCountry.size))} →</a></p></section>`;
  return page({
    L,
    title: `Top3Hotels — ${t.footer}`,
    description: t.lead(),
    path: "/",
    body,
    langs: true,
  });
}

/* ───────────────────────── sitemaps ───────────────────────── */

async function sitemapFor(L: Lang) {
  const { index, byCountry } = await data();
  const paths = [
    "/",
    "/destinations",
    "/lists",
    ...Object.keys(await airports()).map((k) => `/from/${k}`),
    ...THEMES.map((t) => `/lists/${t}`),
    ...EVENTS.map((e) => `/lists/${e.slug}`),
    ...[...byCountry.keys()].map((c) => `/country/${c}`),
    ...index.map((c) => `/${c.slug}`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${paths
    .map(
      (p) =>
        `<url><loc>${SITE}${P(L, p)}</loc><lastmod>${SNAPSHOT_DATE}</lastmod>${LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${P(l, p)}"/>`).join("")}</url>`,
    )
    .join("\n")}\n</urlset>\n`;
}
const sitemapIndex = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${LANGS.map((l) => `<sitemap><loc>${SITE}/sitemap-${l}.xml</loc><lastmod>${SNAPSHOT_DATE}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>\n`;
const ROBOTS = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`;

/* ───────────────────────── alerts ───────────────────────── */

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
  if (request.method === "GET") return res({ enabled: Boolean(key && audience) });
  if (!key || !audience) return res({ error: "alerts_not_configured" }, 503);
  let body: { email?: string; city?: string; category?: string; max?: number };
  try {
    body = await request.json();
  } catch {
    return res({ error: "bad_json" }, 400);
  }
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200)
    return res({ error: "bad_email" }, 400);
  const city = String(body.city ?? "").slice(0, 80);
  const category = String(body.category ?? "").slice(0, 20);
  const max = Math.max(1, Math.min(100000, Math.round(Number(body.max) || 0)));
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

  if (p === "/sitemap.xml")
    return new Response(sitemapIndex(), {
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  const sm = p.match(/^\/sitemap-([a-z]{2})\.xml$/);
  if (sm && isLang(sm[1]!))
    return new Response(await sitemapFor(sm[1]), {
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

  // Language prefix
  let L: Lang = "en";
  const lm = p.match(/^\/(es|de|fr|it|pt)(\/.*)?$/);
  if (lm) {
    L = lm[1] as Lang;
    p = lm[2] || "/";
    if (p === "/") return html(await landingPage(L));
  }

  if (p === "/destinations" || p === "/destinations/") {
    if (p.endsWith("/")) return Response.redirect(SITE + P(L, "/destinations"), 301);
    return html(await destinationsPage(L));
  }
  if (p === "/lists" || p === "/lists/") return html(await listsIndex(L));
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
    const legacy = byId.get(slug) ?? (await data()).index.find((c) => c.alias === slug);
    if (legacy) return Response.redirect(`${SITE}${P(L, "/" + legacy.slug)}${url.search}`, 301);
    return html(notFoundPage(p, L), 404, "no-store");
  }
  const out = await cityPage(city, L);
  return out ? html(out) : html(notFoundPage(p, L), 404, "no-store");
}
