/**
 * Server-rendered SEO layer for Top3Hotels.
 *
 * Every destination gets a fast, crawlable page built from the REAL catalogue
 * (src/generated/catalogue-packed.json, produced by work/build-seo.py).
 * No React, no client JS: plain HTML + inline CSS so each page is tiny and indexable.
 */

type Packed = { dictionary: [string[], string[][]]; cities: Record<string, unknown> };
type IndexCity = {
  id: string;
  slug: string;
  city: string;
  country: string;
  cslug: string;
  lat: number;
  lng: number;
  near: string[];
};

export interface Hotel {
  id: number;
  name: string;
  category: "Budget" | "Best Value" | "Luxury";
  area?: string;
  address?: string;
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
  evidence?: {
    shortReason?: string;
    reasons?: string[];
    highlights?: string[];
    sampleMedianNightly?: number;
  };
}

export const SITE = "https://www.top3hotels.com";
const SNAPSHOT_DATE = "2026-09-20";

let loaded: Promise<{ packed: Packed; index: IndexCity[] }> | undefined;
function load() {
  if (!loaded) {
    loaded = Promise.all([
      import("../generated/catalogue-packed.json").then(
        (m) => (m.default ?? m) as unknown as Packed,
      ),
      import("../generated/seo-data.json").then(
        (m) => ((m.default ?? m) as unknown as { cities: IndexCity[] }).cities,
      ),
    ]).then(([packed, index]) => ({ packed, index }));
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
  const { packed, index } = await load();
  if (!maps) {
    const bySlug = new Map(index.map((c) => [c.slug, c]));
    const byId = new Map(index.map((c) => [c.id, c]));
    const byCountry = new Map<string, IndexCity[]>();
    for (const c of index) {
      const list = byCountry.get(c.cslug) ?? [];
      list.push(c);
      byCountry.set(c.cslug, list);
    }
    for (const list of byCountry.values()) list.sort((a, b) => a.city.localeCompare(b.city));
    maps = { bySlug, byId, byCountry };
  }
  return { packed, index, ...maps };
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

/** Drop gallery images from hosts that set third-party cookies. */
const BLOCKED_IMG = /onthebeach\.co\.uk/;
function cleanCity(c: unknown): unknown {
  const city = c as { hotels?: Hotel[] };
  for (const h of city.hotels ?? [])
    if (h.gallery) h.gallery = h.gallery.filter((g) => !BLOCKED_IMG.test(g.src ?? ""));
  return c;
}

async function hotelsFor(id: string): Promise<[Hotel, Hotel, Hotel] | null> {
  const { packed } = await data();
  const raw = packed.cities[id];
  if (!raw) return null;
  const city = cleanCity(unpack(packed, raw)) as { hotels: Hotel[] };
  return city.hotels?.length === 3 ? (city.hotels as [Hotel, Hotel, Hotel]) : null;
}

/* ───────────────────────── helpers ───────────────────────── */

const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
const money = (n?: number, cur = "EUR") =>
  n == null
    ? ""
    : new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: cur,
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
const label = (h: Hotel) =>
  h.category === "Luxury" && (h.booking?.stars ?? 5) < 5 ? "Upscale alternative" : h.category;
const tagline: Record<string, string> = {
  Budget: "Spend thoughtfully",
  "Best Value": "The balanced pick",
  Luxury: "Make it exceptional",
};

function bookingLink(h: Hotel) {
  if (!h.booking?.url) return null;
  try {
    const u = new URL(h.booking.url);
    u.searchParams.delete("checkin");
    u.searchParams.delete("checkout");
    u.searchParams.set("group_adults", "2");
    u.searchParams.set("no_rooms", "1");
    u.searchParams.set("label", "top3hotels-seo");
    return u.toString();
  } catch {
    return null;
  }
}
const mapLink = (h: Hotel, city: IndexCity) =>
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(`${h.name}, ${h.address ?? ""}, ${city.city}, ${city.country}`);
const routeLink = (hs: Hotel[], city: IndexCity) => {
  const stops = hs.map((h) => encodeURIComponent(`${h.name}, ${city.city}`));
  return `https://www.google.com/maps/dir/${stops.join("/")}`;
};

/* ───────────────────────── layout ───────────────────────── */

const CSS = `:root{--paper:#f7f8fa;--ink:#142d4e;--muted:#4a5a6e;--blue:#164982;--coral:#d83b51;--line:#e2e7ed;--card:#fff;--soft:#eef3f9}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--blue)}a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--coral);outline-offset:3px}
.wrap{width:min(1180px,calc(100% - 32px));margin:0 auto}
.top{display:flex;align-items:center;justify-content:space-between;height:64px;border-bottom:1px solid var(--line)}
.logo{font-weight:700;font-size:23px;letter-spacing:-1px;color:#173c67;text-decoration:none}.logo em{color:var(--coral);font-style:normal}
.top nav{display:flex;gap:18px;font-size:13px}.top nav a{color:var(--ink);text-decoration:none;min-height:44px;display:inline-flex;align-items:center}
.crumbs{font-size:12px;color:var(--muted);margin:18px 0 0}.crumbs a{color:var(--muted)}
h1,h2{font-family:Georgia,"Times New Roman",serif;font-weight:400;letter-spacing:-.03em;line-height:1.08}
h1{font-size:clamp(34px,5vw,54px);margin:10px 0 10px}h1 em{color:var(--coral)}
h2{font-size:clamp(26px,3.2vw,36px);margin:0 0 14px}
.lead{max-width:720px;color:var(--muted);font-size:16px;margin:0}
.eyebrow{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#4a5a6e;display:flex;align-items:center;gap:8px}.eyebrow:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--coral)}
.plan{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:22px 0 0;background:#fff;border:1px solid #d7e0e9;border-radius:14px;padding:12px 14px}
.plan label{display:flex;flex-direction:column;font-size:11px;font-weight:600;color:#526478;gap:4px}
.plan input{font:inherit;border:1px solid var(--line);border-radius:10px;padding:9px 10px;min-height:44px;color:var(--ink)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 18px;border-radius:10px;background:var(--blue);color:#fff;font-weight:600;text-decoration:none;border:0;font:inherit;font-weight:600;cursor:pointer}
.btn.coral{background:var(--coral)}.btn.ghost{background:#fff;color:var(--ink);border:1px solid var(--line)}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin:28px 0 8px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:flex;flex-direction:column}
.card.best{border-color:#f0b6bf;box-shadow:0 10px 30px #d83b5114}
.card .head{display:flex;justify-content:space-between;align-items:center;padding:13px 18px;border-bottom:1px solid var(--line);font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700}
.card.best .head{background:#fff4f5;color:#b4233a}.card .head small{letter-spacing:0;text-transform:none;font-weight:400;color:var(--muted)}
.card img{width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;display:block;background:var(--soft)}
.card .body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:10px;flex:1}
.card .hname{font:600 21px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:-.4px;margin:0}
.meta{font-size:13px;color:var(--muted)}.stars{color:#b87737;letter-spacing:1px}
.score{display:flex;gap:10px;align-items:center;font-size:13px}.score b{background:var(--blue);color:#fff;border-radius:8px 8px 8px 2px;padding:6px 8px;font-size:15px}
.why{margin:0;font-size:14px}.chips{display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0;list-style:none}.chips li{font-size:12px;background:var(--soft);border-radius:6px;padding:3px 8px;color:#3d5169}
.price{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
.price strong{font:700 30px/1 system-ui,sans-serif;letter-spacing:-1px}.price span{font-size:12px;color:var(--muted);text-align:right}
.card .btn{width:100%}.card .links{display:flex;justify-content:space-between;font-size:13px}
details{border-top:1px solid var(--line);padding-top:8px;font-size:13px}summary{cursor:pointer;font-weight:600;min-height:32px}
details ul{padding-left:18px;color:var(--muted);margin:6px 0 0}
.note{font-size:12px;color:var(--muted);margin:6px 0 0}
section{margin:44px 0}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden;font-size:14px}
th,td{padding:11px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{background:var(--soft);font-size:12px;letter-spacing:.3px}
.tablewrap{overflow-x:auto}
.faq dt{font-weight:700;margin:16px 0 4px}.faq dd{margin:0;color:#34465c}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px 18px;padding:0;margin:0;list-style:none}
.grid a{display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid var(--line);text-decoration:none;color:var(--ink)}.grid a span{color:var(--muted);font-size:13px}
.countries h2{font:600 15px/1.3 system-ui,sans-serif;margin:22px 0 6px}
footer{border-top:1px solid var(--line);margin-top:56px;padding:26px 0 40px;font-size:13px;color:var(--muted);display:flex;flex-wrap:wrap;gap:12px 28px;justify-content:space-between}
footer a{color:var(--muted)}
@media (max-width:900px){.cards{grid-template-columns:1fr}.top nav a.hide-sm{display:none}}`;

function page(o: {
  title: string;
  description: string;
  path: string;
  body: string;
  ld?: unknown[];
  noindex?: boolean;
  image?: string;
}) {
  const url = SITE + o.path;
  const image = o.image ?? `${SITE}/og.png`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.description)}">
${o.noindex ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${esc(url)}"><meta name="robots" content="index,follow,max-image-preview:large">`}
<meta property="og:site_name" content="Top3Hotels"><meta property="og:type" content="website"><meta property="og:url" content="${esc(url)}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}"><meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.description)}"><meta name="twitter:image" content="${esc(image)}">
<meta name="theme-color" content="#f7f8fa"><link rel="icon" href="/favicon.ico">
<style>${CSS}</style>
${(o.ld ?? []).map((x) => `<script type="application/ld+json">${json(x)}</script>`).join("")}
</head><body><div class="wrap">
<header class="top"><a class="logo" href="/">top3hotels<em>.</em></a><nav aria-label="Main"><a href="/destinations">All destinations</a><a class="hide-sm" href="/#how">How we choose</a><a href="/">Search</a></nav></header>
<main>${o.body}</main>
<footer><span><a class="logo" href="/" style="font-size:18px">top3hotels<em>.</em></a> The best hotel in every city, picked in 1 second.</span><span><a href="/destinations">All destinations</a> · <a href="/#how">How we choose</a> · <a href="/sitemap.xml">Sitemap</a></span><span>Independent guide. Booking links may earn us a commission at no cost to you. Reference prices, not live quotes.</span></footer>
</div></body></html>`;
}

const html = (body: string, status = 200, cache = "public, max-age=600, s-maxage=86400") =>
  new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": cache },
  });

/* ───────────────────────── city page ───────────────────────── */

function card(h: Hotel, city: IndexCity, i: number) {
  const b = h.booking ?? {},
    o = h.offer ?? {};
  const img = h.gallery?.find((g) => g.src)?.src;
  const link = bookingLink(h);
  const reasons = h.evidence?.reasons ?? [];
  const chips = (h.evidence?.highlights ?? h.attributes ?? []).slice(0, 4);
  return `<article class="card${i === 1 ? " best" : ""}" id="${esc(h.category.toLowerCase().replace(/\s+/g, "-"))}">
<div class="head"><span>${esc(label(h))}</span><small>${esc(tagline[h.category] ?? "")}</small></div>
${img ? `<img src="${esc(img)}" alt="${esc(h.name)}, ${esc(city.city)}" loading="${i === 0 ? "eager" : "lazy"}"${i === 0 ? ' fetchpriority="high"' : ""} width="640" height="400" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}
<div class="body"><h2 class="hname">${esc(h.name)}</h2>
<div class="meta">${esc(h.area ?? "")}${h.area ? " · " : ""}${esc(city.city)}${b.stars ? ` · <span class="stars" aria-label="${b.stars} stars">${"★".repeat(b.stars)}</span>` : ""}</div>
${b.score ? `<div class="score"><b>${b.score.toFixed(1)}</b><span>${fmtInt(b.count)} Booking.com reviews<br><small class="meta">Checked ${esc(b.checked ?? "")}</small></span></div>` : ""}
<p class="why">${esc(h.evidence?.shortReason ?? h.reason ?? "")}</p>
${chips.length ? `<ul class="chips">${chips.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
<div class="price"><div><strong>${money(o.nightly, o.currency)}</strong> <small class="meta">/ night</small></div><span>Reference rate<br>${esc(range(o.checkin, o.checkout))} · 2 adults</span></div>
${link ? `<a class="btn${i === 1 ? " coral" : ""}" href="${esc(link)}" rel="sponsored nofollow noopener" target="_blank">Check price &amp; availability ↗</a>` : ""}
<div class="links"><a href="${esc(mapLink(h, city))}" rel="noopener nofollow" target="_blank">Map ↗</a><a href="/?city=${esc(city.slug)}">Compare with dates</a></div>
${
  reasons.length
    ? `<details><summary>Why this ${esc(label(h))} pick</summary><ul>${reasons
        .slice(0, 4)
        .map((r) => `<li>${esc(r)}</li>`)
        .join("")}</ul></details>`
    : ""
}
</div></article>`;
}

async function cityPage(city: IndexCity) {
  const hs = await hotelsFor(city.id);
  if (!hs) return null;
  const { bySlug, byCountry } = await data();
  const [budget, value, lux] = hs;
  const o0 = budget.offer ?? {};
  const sample = budget.candidateCount;
  const title = `Best Hotels in ${city.city} (2026): Budget, Best Value & Luxury | Top3Hotels`;
  const description = `The 3 best hotels in ${city.city}, ${city.country}: ${budget.name} (budget, ${money(budget.offer?.nightly)}/night), ${value.name} (best value, ${value.booking?.score ?? ""}/10) and ${lux.name} (${label(lux).toLowerCase()}). Picked in 1 second.`;
  const areas = [...new Set(hs.map((h) => h.area).filter(Boolean))];
  const dateText = range(o0.checkin, o0.checkout);
  const faq: [string, string][] = [
    [
      `What is the best budget hotel in ${city.city}?`,
      `${budget.name}${budget.area ? ` in ${budget.area}` : ""}: rated ${budget.booking?.score ?? "–"}/10 from ${fmtInt(budget.booking?.count)} Booking.com reviews, with a reference rate of about ${money(budget.offer?.nightly)} per night (${dateText}, 2 adults). It was the lowest eligible rate${sample ? ` among the ${sample} hotels in our sample` : ""}.`,
    ],
    [
      `What is the best value hotel in ${city.city}?`,
      `${value.name}${value.area ? ` in ${value.area}` : ""}. It balances guest feedback (${value.booking?.score ?? "–"}/10 from ${fmtInt(value.booking?.count)} reviews) against price (about ${money(value.offer?.nightly)} per night).`,
    ],
    [
      `What is the best luxury hotel in ${city.city}?`,
      `${lux.name}${lux.area ? ` in ${lux.area}` : ""}${lux.booking?.stars ? `, a ${lux.booking.stars}-star hotel` : ""} rated ${lux.booking?.score ?? "–"}/10 from ${fmtInt(lux.booking?.count)} reviews${(lux.booking?.stars ?? 5) < 5 ? ". No five-star hotel qualified, so this is labelled as an upscale alternative" : ""}.`,
    ],
    [
      `Where should I stay in ${city.city}?`,
      areas.length
        ? `Our three picks are in ${areas.join(", ")}. Open each hotel on the map to see the neighbourhood before you book.`
        : `Open each hotel on the map to see the neighbourhood before you book.`,
    ],
    [
      `Are these hotel prices live?`,
      `No. They are reference rates for ${dateText}, 2 adults and 1 room, checked on Booking.com on ${budget.booking?.checked ?? "the date shown"}. Your price depends on your dates; the booking link shows the current rate.`,
    ],
  ];
  const near = city.near.map((s) => bySlug.get(s)).filter(Boolean) as IndexCity[];
  const same = (byCountry.get(city.cslug) ?? []).filter((c) => c.slug !== city.slug).slice(0, 24);
  const path = `/${city.slug}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + "/" },
        {
          "@type": "ListItem",
          position: 2,
          name: city.country,
          item: `${SITE}/country/${city.cslug}`,
        },
        { "@type": "ListItem", position: 3, name: city.city, item: SITE + path },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `The 3 best hotels in ${city.city}`,
      numberOfItems: 3,
      itemListElement: hs.map((h, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${label(h)}: ${h.name}`,
        item: {
          "@type": "Hotel",
          name: h.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: h.address,
            addressLocality: city.city,
            addressCountry: city.country,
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
  const body = `<p class="crumbs"><a href="/">Home</a> › <a href="/country/${esc(city.cslug)}">${esc(city.country)}</a> › ${esc(city.city)}</p>
<p class="eyebrow" style="margin-top:18px">${esc(city.country)} · 3 hotels · Done</p>
<h1>The 3 best hotels in ${esc(city.city)}<em>.</em></h1>
<p class="lead">One Budget, one Best Value, one Luxury${sample ? `, chosen from ${sample} hotels Booking.com returned for the same stay` : ""}. No endless list: pick your style and book.</p>
<form class="plan" action="/" method="get" aria-label="Check your dates"><input type="hidden" name="city" value="${esc(city.slug)}"><label>Check in<input type="date" name="checkin"></label><label>Check out<input type="date" name="checkout"></label><button class="btn" type="submit">See the 3 for my dates</button></form>
<div class="cards">${hs.map((h, i) => card(h, city, i)).join("")}</div>
<p class="note">Reference rates for ${esc(dateText)}, 2 adults, 1 room · Booking.com snapshot ${esc(budget.booking?.checked ?? "")}. Prices change: always confirm on the booking page. <a href="${esc(routeLink(hs, city))}" target="_blank" rel="noopener nofollow">Route between the three on Google Maps ↗</a></p>
<section aria-labelledby="cmp"><h2 id="cmp">${esc(city.city)} hotels compared</h2><div class="tablewrap"><table><thead><tr><th>Pick</th><th>Hotel</th><th>Area</th><th>Stars</th><th>Guest score</th><th>Ref. price / night</th></tr></thead><tbody>
${hs.map((h) => `<tr><td>${esc(label(h))}</td><td>${esc(h.name)}</td><td>${esc(h.area ?? "")}</td><td>${h.booking?.stars ?? "–"}</td><td>${h.booking?.score?.toFixed(1) ?? "–"} (${fmtInt(h.booking?.count)})</td><td>${money(h.offer?.nightly)}</td></tr>`).join("")}
</tbody></table></div></section>
<section aria-labelledby="faq"><h2 id="faq">Questions about hotels in ${esc(city.city)}</h2><dl class="faq">${faq.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join("")}</dl></section>
<section aria-labelledby="how"><h2 id="how">How we pick the three</h2><p class="lead">Budget is the lowest eligible reference rate. Best Value balances price and guest score. Luxury prioritises five-star hotels; if none qualify, a four-star rated 8.5+ is labelled as an upscale alternative. Every pick shows its source, review count and the date we checked it. This is a data-based shortlist, not a paid ranking.</p></section>
${near.length ? `<section aria-labelledby="near"><h2 id="near">Near ${esc(city.city)}</h2><ul class="grid">${near.map((c) => `<li><a href="/${esc(c.slug)}">${esc(c.city)} <span>${esc(c.country)}</span></a></li>`).join("")}</ul></section>` : ""}
${same.length ? `<section aria-labelledby="more"><h2 id="more">More in ${esc(city.country)}</h2><ul class="grid">${same.map((c) => `<li><a href="/${esc(c.slug)}">${esc(c.city)} <span>3 hotels</span></a></li>`).join("")}</ul><p class="note"><a href="/country/${esc(city.cslug)}">All ${esc(city.country)} destinations →</a></p></section>` : ""}`;
  const image = hs.find((h) => h.gallery?.[0]?.src)?.gallery?.[0]?.src;
  return page({ title, description, path, body, ld, ...(image ? { image } : {}) });
}

/* ───────────────────────── hubs ───────────────────────── */

async function countryPage(cslug: string) {
  const { byCountry, packed } = await data();
  const list = byCountry.get(cslug);
  if (!list?.length) return null;
  const country = list[0]!.country;
  const rows = await Promise.all(
    list.map(async (c) => {
      const hs = (unpack(packed, packed.cities[c.id]) as { hotels: Hotel[] }).hotels;
      return { c, hs };
    }),
  );
  const title = `Best Hotels in ${country}: ${list.length} ${list.length === 1 ? "City" : "Cities"}, 3 Picks Each | Top3Hotels`;
  const description = `Budget, Best Value and Luxury hotel picks for ${list.length} destinations in ${country}, from ${list
    .slice(0, 4)
    .map((c) => c.city)
    .join(", ")} and more. 1 city. 3 hotels. Done.`;
  const path = `/country/${cslug}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: country, item: SITE + path },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `Best hotels in ${country}`,
      itemListElement: list.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `Best hotels in ${c.city}`,
        url: `${SITE}/${c.slug}`,
      })),
    },
  ];
  const body = `<p class="crumbs"><a href="/">Home</a> › <a href="/destinations">Destinations</a> › ${esc(country)}</p>
<h1>The best hotels in ${esc(country)}<em>.</em></h1><p class="lead">${list.length} destinations. Three picks in each: Budget, Best Value and Luxury.</p>
<section><div class="tablewrap"><table><thead><tr><th>Destination</th><th>Budget</th><th>Best Value</th><th>Luxury</th></tr></thead><tbody>
${rows.map(({ c, hs }) => `<tr><td><a href="/${esc(c.slug)}"><strong>${esc(c.city)}</strong></a></td>${hs.map((h) => `<td>${esc(h.name)}<br><small class="meta">${h.booking?.score?.toFixed(1) ?? "–"}/10 · ${money(h.offer?.nightly)}</small></td>`).join("")}</tr>`).join("")}
</tbody></table></div></section>`;
  return page({ title, description, path, body, ld });
}

async function destinationsPage() {
  const { byCountry, index } = await data();
  const countries = [...byCountry.entries()].sort((a, b) =>
    a[1][0]!.country.localeCompare(b[1][0]!.country),
  );
  const body = `<p class="crumbs"><a href="/">Home</a> › Destinations</p><h1>All ${index.length.toLocaleString("en-US")} destinations<em>.</em></h1>
<p class="lead">Every city has exactly three hotels: Budget, Best Value and Luxury. ${countries.length} countries.</p>
<section class="countries">${countries
    .map(
      ([cs, list]) =>
        `<h2><a href="/country/${esc(cs)}">${esc(list[0]!.country)}</a> <small class="meta">${list.length}</small></h2><ul class="grid">${list.map((c) => `<li><a href="/${esc(c.slug)}">${esc(c.city)}</a></li>`).join("")}</ul>`,
    )
    .join("")}</section>`;
  return page({
    title: `All ${index.length.toLocaleString("en-US")} Destinations — Best Hotels by City | Top3Hotels`,
    description: `Browse ${index.length.toLocaleString("en-US")} cities in ${countries.length} countries. Each one has exactly three hotel picks: Budget, Best Value and Luxury.`,
    path: "/destinations",
    body,
  });
}

function notFoundPage(path: string) {
  return page({
    title: "We're not in that city yet — Top3Hotels",
    description: "This page doesn't exist. Search 1,283 destinations with three hotel picks each.",
    path,
    noindex: true,
    body: `<h1 style="margin-top:48px">We're not in that city yet<em>.</em></h1><p class="lead">Try the search, or browse every destination.</p><p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn" href="/">Search destinations</a><a class="btn ghost" href="/destinations">All destinations</a></p>`,
  });
}

async function sitemap() {
  const { index, byCountry } = await data();
  const urls = [
    `${SITE}/`,
    `${SITE}/destinations`,
    ...[...byCountry.keys()].map((c) => `${SITE}/country/${c}`),
    ...index.map((c) => `${SITE}/${c.slug}`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `<url><loc>${u}</loc><lastmod>${SNAPSHOT_DATE}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`;
}

const ROBOTS = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`;

/* ───────────────────────── router ───────────────────────── */

/** Returns a Response for SEO/API paths, or null to let the app handle the request. */
export async function handleSeo(request: Request): Promise<Response | null> {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  const p = url.pathname;

  if (p === "/sitemap.xml")
    return new Response(await sitemap(), {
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

  if (p.startsWith("/api/catalogue/")) {
    // One destination, fully unpacked (~5 KB). The homepage fetches this when a city is chosen.
    const { packed } = await data();
    const id = decodeURIComponent(p.slice("/api/catalogue/".length));
    const raw = Object.prototype.hasOwnProperty.call(packed.cities, id)
      ? packed.cities[id]
      : undefined;
    if (!raw)
      return new Response('{"error":"not_found"}', {
        status: 404,
        headers: { "content-type": "application/json" },
      });
    return new Response(JSON.stringify(cleanCity(unpack(packed, raw))), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=3600, s-maxage=86400",
      },
    });
  }

  if (p === "/destinations" || p === "/destinations/") {
    if (p.endsWith("/")) return Response.redirect(SITE + "/destinations", 301);
    return html(await destinationsPage());
  }

  const country = p.match(/^\/country\/([a-z0-9-]+)\/?$/);
  if (country) {
    const out = await countryPage(country[1]!);
    return out ? html(out) : html(notFoundPage(p), 404, "no-store");
  }

  const m = p.match(/^\/([^/.]+)\/?$/);
  if (!m) return null;
  const raw = decodeURIComponent(m[1]!);
  const slug = raw.toLowerCase();
  const { bySlug, byId } = await data();
  const city = bySlug.get(slug);
  if (city && (raw !== slug || p.endsWith("/")))
    return Response.redirect(`${SITE}/${slug}${url.search}`, 301);
  if (!city) {
    const legacy = byId.get(slug);
    if (legacy) return Response.redirect(`${SITE}/${legacy.slug}${url.search}`, 301);
    return html(notFoundPage(p), 404, "no-store");
  }
  const out = await cityPage(city);
  return out ? html(out) : html(notFoundPage(p), 404, "no-store");
}
