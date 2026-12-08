/* Tanda 22 (ronda 2, 7-dic-2026): city pages that already have impressions in Google Search Console ("héroes").
   Real queries come from docs/gsc-weekly via tools/t22/heroes.py (src/generated/gsc-hero-q.json). Nothing here is
   invented: the phrases are the searchers' own words, the figures are the page's own picks (Booking.com data). */
import HQ from "../generated/gsc-hero-q.json";
import GSC from "../generated/gsc-cities.json";
import OG22 from "../generated/og22.json"; // T22.28: tools/t22/og22.cjs, images in pub/_lovable og/h22/
const OGSET = new Set(OG22 as string[]);
/** T22.28: OG image with the 3 picks for hero cities (null when not generated) */
export const heroOg22 = (slug: string) => (OGSET.has(slug) ? `https://www.top3hotels.com/og/h22/${slug}.jpg` : null);

type Lang = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
export type P22 = { k: string; lab: string; name: string; score?: string; reviews?: string; price?: string; stars?: number; lat?: number; lng?: number };

const HEROES: string[] = GSC as string[];
const HSET = new Set(HEROES);
export const isHero22 = (slug: string) => HSET.has(slug);
/** rank of a city in the GSC list (lower = more searched); -1 when absent */
export const heroRank22 = (slug: string) => HEROES.indexOf(slug);

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

/* Query shapes (city words replaced by {C}) mapped to how the phrase is written in a title, per language.
   Only these shapes are used: an odd query ("hotel di hangzhou", "500 rue ...") leaves the page as it was. */
type Intent = "best" | "near" | "star3" | "value" | "cheap" | "stay" | "wellness" | "plain";
const SHAPES: Record<string, Record<string, [string, Intent]>> = {
  en: {
    "hotel {C}": ["Hotel {C}", "plain"], "{C} hotel": ["{C} Hotel", "plain"], "{C} hotels": ["{C} Hotels", "plain"], "hotels {C}": ["Hotels {C}", "plain"],
    "hotels in {C}": ["Hotels in {C}", "plain"], "hotel in {C}": ["Hotel in {C}", "plain"], "hotels in {C} uk": ["Hotels in {C}, UK", "plain"],
    "best hotels in {C}": ["Best Hotels in {C}", "best"], "best hotels {C}": ["Best Hotels in {C}", "best"], "best hotel {C}": ["Best Hotel in {C}", "best"], "best hotel in {C}": ["Best Hotel in {C}", "best"],
    "hotels near {C}": ["Hotels near {C}", "near"], "book hotels in {C}": ["Book Hotels in {C}", "plain"], "recommend hotels in {C}": ["Recommended Hotels in {C}", "best"],
    "3 star hotel in {C}": ["3-Star Hotel in {C}", "star3"], "{C} 3 star hotels": ["{C} 3-Star Hotels", "star3"], "best value accommodation {C}": ["Best Value Accommodation in {C}", "value"],
  },
  es: {
    "hoteles {C}": ["Hoteles en {C}", "plain"], "hoteles en {C}": ["Hoteles en {C}", "plain"], "hotel {C}": ["Hotel en {C}", "plain"], "hospedaje en {C}": ["Hospedaje en {C}", "stay"],
    "alojamiento en {C}": ["Alojamiento en {C}", "stay"], "los mejores hoteles de {C}": ["Los mejores hoteles de {C}", "best"], "mejores hoteles {C}": ["Mejores hoteles en {C}", "best"],
  },
  fr: { "hotels a {C}": ["Hôtels à {C}", "plain"], "hotel a {C}": ["Hôtel à {C}", "plain"], "hotel {C}": ["Hôtel {C}", "plain"] },
  de: { "hotel {C} gunstig": ["Hotel {C} günstig", "cheap"], "{C} wellnesshotel": ["Wellnesshotel {C}", "wellness"], "hotels in {C}": ["Hotels in {C}", "plain"] },
  da: { "ophold {C}": ["Ophold i {C}", "stay"], "hotel {C}": ["Hotel i {C}", "plain"] },
};

/** Best usable query for this page (most impressions among the known shapes), or null. */
export function heroQuery22(slug: string, L: Lang, cityNames: string[], homonym: boolean): { phrase: string; intent: Intent; q: string } | null {
  if (homonym) return null; // "hotel la paz" belongs to two cities: keep the generic title
  const rows = ((HQ as Record<string, { l: string; q: string; p: number; i: number }[]>)[slug] ?? []).slice().sort((a, b) => b.i - a.i || a.p - b.p);
  const cw = cityNames.map(norm).filter(Boolean).sort((a, b) => b.length - a.length);
  const disp = cityNames[0]!;
  for (const r of rows) {
    let s = " " + norm(r.q) + " ";
    const hit = cw.find((c) => s.includes(" " + c + " "));
    if (!hit) continue;
    s = s.replace(" " + hit + " ", " {C} ").trim().replace(/\s+/g, " ");
    // the language of the page decides; an English-looking "hotel X" is only used on English pages
    const want = r.l === L ? SHAPES[L]?.[s] : L !== "en" && r.l === "en" && /gunstig|wellnesshotel/.test(s) ? SHAPES[L]?.[s] : undefined;
    if (want) return { phrase: want[0].replace("{C}", disp), intent: want[1], q: r.q };
  }
  return null;
}

const TT: Record<string, { t: (ph: string, pr: string) => string; t0: (ph: string) => string }> = {
  en: { t: (ph, pr) => `${ph}: Top 3 Picks for 2026 (from ${pr})`, t0: (ph) => `${ph}: Top 3 Picks for 2026 (Budget to Luxury)` },
  es: { t: (ph, pr) => `${ph}: los 3 mejores de 2026 (desde ${pr})`, t0: (ph) => `${ph}: los 3 mejores de 2026 (económico a lujo)` },
  fr: { t: (ph, pr) => `${ph} : les 3 meilleurs en 2026 (dès ${pr})`, t0: (ph) => `${ph} : les 3 meilleurs en 2026` },
  de: { t: (ph, pr) => `${ph}: die 3 besten 2026 (ab ${pr})`, t0: (ph) => `${ph}: die 3 besten 2026` },
  da: { t: (ph, pr) => `${ph}: de 3 bedste hoteller i 2026 (fra ${pr})`, t0: (ph) => `${ph}: de 3 bedste hoteller i 2026` },
};
/** T22.2: title in the searcher's words; the price is only added when it is a real hook (same rule as the description). */
export function heroTitle22(ph: string, L: Lang, fromPrice: string) {
  const f = TT[L];
  if (!f) return null;
  const a = fromPrice ? f.t(ph, fromPrice) : f.t0(ph);
  return a.length <= 66 ? a : f.t0(ph).length <= 66 ? f.t0(ph) : null;
}

type W = { s1: (v: P22) => string; s2: (b: P22, l: P22) => string; star3: (hs: P22[]) => string; desc: (ph: string, b: P22, v: P22, l: P22, n: number, d: string) => string; descS: (ph: string, b: P22, v: P22, l: P22, n: number, d: string) => string; q: Record<string, (c: string) => string> };
const st = (n?: number) => (n ? ` ${"★".repeat(n)}` : "");
const WW: Record<string, W> = {
  en: {
    s1: (v) => `our pick is ${v.name} (${v.lab}${v.score ? `, ${v.score}/10${v.reviews ? ` from ${v.reviews} reviews` : ""}` : ""}${v.price ? `, about ${v.price} a night` : ""}).`,
    s2: (b, l) => `For less, ${b.name}${b.price ? ` (${b.price})` : ""}; for more comfort, ${l.name}${l.stars ? ` (${l.stars} stars)` : ""}.`,
    star3: (hs) => { const x = hs.filter((h) => h.stars === 3); return x.length ? `${x.map((h) => `${h.name} (${h.lab})`).join(" and ")} ${x.length > 1 ? "are 3-star hotels" : "is a 3-star hotel"} among our picks.` : `None of our 3 picks is a 3-star hotel.`; },
    desc: (ph, b, v, l, n, d) => `${ph}: ${b.name}${b.price ? ` from ${b.price}` : ""}, ${v.name}${v.score ? ` (${v.score}/10)` : ""} and ${l.name}${l.stars ? ` (${l.stars}★)` : ""}. ${n > 3 ? `From ${n} hotels compared, p` : "P"}rices checked ${d}.`,
    descS: (ph, b, v, l, n, d) => `${ph}: Budget${b.price ? ` from ${b.price}` : ""}, Best Value${v.score ? ` rated ${v.score}/10` : ""}, ${l.stars ? `${l.stars}-star ` : ""}${l.lab}. ${n > 3 ? `${n} hotels compared on Booking.com, ` : ""}checked ${d}.`,
    q: { best: (c) => `What are the best hotels in ${c}?`, near: (c) => `Which hotels are near ${c}?`, star3: (c) => `Is there a good 3-star hotel in ${c}?`, value: (c) => `What is the best value accommodation in ${c}?`, plain: (c) => `Which hotel should I book in ${c}?` },
  },
  es: {
    s1: (v) => `nuestra elección es ${v.name} (${v.lab}${v.score ? `, ${v.score}/10${v.reviews ? ` con ${v.reviews} opiniones` : ""}` : ""}${v.price ? `, unos ${v.price} la noche` : ""}).`,
    s2: (b, l) => `Por menos, ${b.name}${b.price ? ` (${b.price})` : ""}; con más comodidad, ${l.name}${l.stars ? ` (${l.stars} estrellas)` : ""}.`,
    star3: () => "",
    desc: (ph, b, v, l, n, d) => `${ph}: ${b.name}${b.price ? ` desde ${b.price}` : ""}, ${v.name}${v.score ? ` (${v.score}/10)` : ""} y ${l.name}${l.stars ? ` (${l.stars}★)` : ""}. ${n > 3 ? `Entre ${n} hoteles comparados, p` : "P"}recios del ${d}.`,
    descS: (ph, b, v, l, n, d) => `${ph}: económico${b.price ? ` desde ${b.price}` : ""}, calidad-precio${v.score ? ` con ${v.score}/10` : ""} y ${l.stars ? `${l.stars} estrellas` : l.lab.toLowerCase()}. ${n > 3 ? `${n} hoteles comparados en Booking.com, ` : ""}precios del ${d}.`,
    q: { best: (c) => `¿Cuáles son los mejores hoteles de ${c}?`, stay: (c) => `¿Dónde alojarse en ${c}?`, plain: (c) => `¿Qué hotel reservar en ${c}?` },
  },
  fr: {
    s1: (v) => `notre choix est ${v.name} (${v.lab}${v.score ? `, ${v.score}/10${v.reviews ? ` sur ${v.reviews} avis` : ""}` : ""}${v.price ? `, environ ${v.price} la nuit` : ""}).`,
    s2: (b, l) => `Pour moins cher, ${b.name}${b.price ? ` (${b.price})` : ""} ; pour plus de confort, ${l.name}${l.stars ? ` (${l.stars} étoiles)` : ""}.`,
    star3: () => "",
    desc: (ph, b, v, l, n, d) => `${ph} : ${b.name}${b.price ? ` dès ${b.price}` : ""}, ${v.name}${v.score ? ` (${v.score}/10)` : ""} et ${l.name}${l.stars ? ` (${l.stars}★)` : ""}. Prix relevés le ${d}.`,
    descS: (ph, b, v, l, n, d) => `${ph} : petit budget${b.price ? ` dès ${b.price}` : ""}, rapport qualité-prix${v.score ? ` noté ${v.score}/10` : ""} et luxe. ${n > 3 ? `${n} hôtels comparés sur Booking.com, ` : ""}prix du ${d}.`,
    q: { plain: (c) => `Quel hôtel choisir à ${c} ?` },
  },
  de: {
    s1: (v) => `unsere Wahl ist ${v.name} (${v.lab}${v.score ? `, ${v.score}/10${v.reviews ? ` aus ${v.reviews} Bewertungen` : ""}` : ""}${v.price ? `, etwa ${v.price} pro Nacht` : ""}).`,
    s2: (b, l) => `Günstiger: ${b.name}${b.price ? ` (${b.price})` : ""}; mehr Komfort: ${l.name}${l.stars ? ` (${l.stars} Sterne)` : ""}.`,
    star3: () => "",
    desc: (ph, b, v, l, n, d) => `${ph}: ${b.name}${b.price ? ` ab ${b.price}` : ""}, ${v.name}${v.score ? ` (${v.score}/10)` : ""} und ${l.name}${l.stars ? ` (${l.stars}★)` : ""}. Preise vom ${d}.`,
    descS: (ph, b, v, l, n, d) => `${ph}: günstig${b.price ? ` ab ${b.price}` : ""}, Preis-Leistung${v.score ? ` mit ${v.score}/10` : ""} und Luxus. ${n > 3 ? `${n} Hotels auf Booking.com verglichen, ` : ""}Preise vom ${d}.`,
    q: { cheap: (c) => `Welches günstige Hotel in ${c}?`, plain: (c) => `Welches Hotel in ${c} buchen?`, wellness: (c) => `Welches Hotel in ${c} buchen?` },
  },
  da: {
    s1: (v) => `vores valg er ${v.name} (${v.lab}${v.score ? `, ${v.score}/10${v.reviews ? ` fra ${v.reviews} anmeldelser` : ""}` : ""}${v.price ? `, ca. ${v.price} pr. nat` : ""}).`,
    s2: (b, l) => `Billigere: ${b.name}${b.price ? ` (${b.price})` : ""}; mere komfort: ${l.name}${l.stars ? ` (${l.stars} stjerner)` : ""}.`,
    star3: () => "",
    desc: (ph, b, v, l, n, d) => `${ph}: ${b.name}${b.price ? ` fra ${b.price}` : ""}, ${v.name}${v.score ? ` (${v.score}/10)` : ""} og ${l.name}${l.stars ? ` (${l.stars}★)` : ""}. Priser tjekket ${d}.`,
    descS: (ph, b, v, l, n, d) => `${ph}: billigt${b.price ? ` fra ${b.price}` : ""}, mest for pengene${v.score ? ` med ${v.score}/10` : ""} og luksus. ${n > 3 ? `${n} hoteller sammenlignet på Booking.com, ` : ""}priser fra ${d}.`,
    q: { stay: (c) => `Hvor skal man bo i ${c}?`, plain: (c) => `Hvilket hotel skal man vælge i ${c}?` },
  },
};
/** T22.3: the searcher's phrase and a two-sentence answer (which hotel and why). */
export function heroAnswer22(ph: string, intent: Intent, L: Lang, hs: P22[]) {
  const w = WW[L];
  if (!w) return null;
  const [b, v, l] = hs as [P22, P22, P22];
  const first = intent === "star3" && L === "en" ? `${w.star3(hs)} Overall, ${w.s1(v)}` : w.s1(v);
  const text = `${first.trim()} ${w.s2(b, l)}`.replace(/\s+/g, " ");
  return { text, html: `<strong>${esc22(ph)}</strong>${L === "fr" ? " :" : ":"} ${esc22(text)}` };
}
/** T22.14: meta description with the phrase and a differentiator (price, score, stars), names when they fit. */
export function heroDesc22(ph: string, L: Lang, hs: P22[], n: number, date: string) {
  const w = WW[L];
  if (!w) return null;
  const [b, v, l] = hs as [P22, P22, P22];
  const a = w.desc(ph, b, v, l, n, date);
  if (a.length <= 160) return a;
  const s = w.descS(ph, b, v, l, n, date);
  return s.length <= 160 ? s : null;
}
/** T22.10: one FAQ question in the searcher's words, answered with the same two sentences. */
export function heroFaq22(intent: Intent, L: Lang, city: string, answer: string): [string, string] | null {
  const q = WW[L]?.q;
  if (!q) return null;
  const f = q[intent] ?? q["plain"];
  return f ? [f(city), answer.charAt(0).toUpperCase() + answer.slice(1)] : null;
}

/* T22.19: small static map of the 3 picks around the city centre (coordinates already on the page), no script needed. */
const COL: Record<string, string> = { budget: "#1f7a5a", value: "#d83b51", lux: "#b8860b" };
const KMT: Record<string, [string, string]> = { en: ["City centre", "Where the 3 picks are"], es: ["Centro", "Dónde están los 3 hoteles"], de: ["Zentrum", "Wo die 3 Hotels liegen"], fr: ["Centre", "Où sont les 3 hôtels"], it: ["Centro", "Dove sono i 3 hotel"], pt: ["Centro", "Onde ficam os 3 hotéis"], da: ["Centrum", "Hvor de 3 hoteller ligger"] };
export function heroMap22(hs: P22[], c: { lat?: number; lng?: number }, L: Lang, city: string) {
  if (!c.lat || !c.lng || hs.some((h) => h.lat == null || h.lng == null)) return "";
  const k = Math.cos((c.lat * Math.PI) / 180);
  const pts = hs.map((h) => ({ h, x: (h.lng! - c.lng!) * 111.32 * k, y: (h.lat! - c.lat!) * 110.57 }));
  const ext = Math.max(0.6, ...pts.map((p) => Math.max(Math.abs(p.x), Math.abs(p.y)))) * 1.25;
  if (ext > 40) return ""; // a pick far outside the city: the interactive map below is the better view
  const W = 320, H = 200, s = Math.min(W, H) / 2 / ext;
  const X = (x: number) => (W / 2 + x * s).toFixed(1), Y = (y: number) => (H / 2 - y * s).toFixed(1);
  const bar = [0.5, 1, 2, 5, 10, 20].find((b) => b * s >= 50) ?? 20;
  const [cen, cap] = KMT[L] ?? KMT["en"]!;
  const lab = `${cap}: ${city}`;
  return `<figure class="m22"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc22(lab)}"><title>${esc22(lab)}</title><rect width="${W}" height="${H}" rx="12" fill="var(--soft,#f4f1ea)"/><circle cx="${W / 2}" cy="${H / 2}" r="${(Math.min(W, H) / 2) * 0.8}" fill="none" stroke="#c9c2b4" stroke-dasharray="3 4"/><path d="M${W / 2 - 6} ${H / 2}h12M${W / 2} ${H / 2 - 6}v12" stroke="#46566a" stroke-width="2"/><text x="${W / 2 - 8}" y="${H / 2 + 18}" font-size="11" text-anchor="end" fill="#46566a">${esc22(cen)}</text>${pts.map((p, i) => `<a href="#${p.h.k}"><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="9" fill="${COL[p.h.k] ?? "#333"}" stroke="#fff" stroke-width="2"><title>${esc22(`${p.h.lab}: ${p.h.name}`)}</title></circle><text x="${X(p.x)}" y="${(+Y(p.y) + 4).toFixed(1)}" font-size="11" font-weight="700" text-anchor="middle" fill="#fff">${i + 1}</text></a>`).join("")}<path d="M12 ${H - 14}h${(bar * s).toFixed(1)}" stroke="#46566a" stroke-width="3"/><text x="12" y="${H - 20}" font-size="11" fill="#46566a">${bar} km</text></svg><figcaption>${hs.map((h, i) => `<span><i style="background:${COL[h.k] ?? "#333"}">${i + 1}</i>${esc22(h.name)}</span>`).join("")}</figcaption></figure>`;
}
export const CSS22 = `.hero .in p.lead.answer.q22{display:block!important;-webkit-line-clamp:unset!important;overflow:visible!important;opacity:.95;font-size:15px!important}.qa22h{margin:18px 0 6px;font-weight:700}.m22{margin:12px 0 16px;max-width:340px}.m22 svg{width:100%;height:auto;display:block}.m22 figcaption{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:13px;margin-top:6px}.m22 figcaption i{display:inline-block;width:18px;height:18px;border-radius:50%;color:#fff;font-style:normal;font-size:11px;text-align:center;line-height:18px;margin-right:4px}.nb22{margin:10px 0;font-size:15px}`;

/* T22.23: link to the most searched neighbour (another hero city among the page's nearby cities). */
const NB: Record<string, string> = { en: "Also searched nearby", es: "También buscado cerca", de: "In der Nähe auch gesucht", fr: "Aussi recherché à proximité", it: "Cercato anche nei dintorni", pt: "Também procurado perto", da: "Også søgt i nærheden" };
export function heroNeighbour22(near: { slug: string; name: string; href: string; km?: number }[], L: Lang) {
  // only real neighbours (within 250 km): "nearby" lists of remote cities can point to another continent
  const n = near.filter((c) => HSET.has(c.slug) && c.km != null && c.km <= 250).sort((a, b) => heroRank22(a.slug) - heroRank22(b.slug))[0];
  return n ? `<p class="nb22">${esc22(NB[L] ?? NB["en"]!)}: <a href="${n.href}">${esc22(n.name)}</a></p>` : "";
}
/* T22.13: links from the country page to its cities that already have impressions. */
const MS: Record<string, (c: string) => string> = { en: (c) => `Most searched cities in ${c}`, es: (c) => `Ciudades más buscadas de ${c}`, de: (c) => `Meistgesuchte Städte in ${c}`, fr: (c) => `Villes les plus recherchées : ${c}`, it: (c) => `Città più cercate: ${c}`, pt: (c) => `Cidades mais procuradas: ${c}`, da: (c) => `Mest søgte byer i ${c}` };
export function countryHeroes22(cities: { slug: string; name: string; href: string }[], cname: string, L: Lang) {
  const xs = cities.filter((c) => HSET.has(c.slug)).sort((a, b) => heroRank22(a.slug) - heroRank22(b.slug)).slice(0, 8);
  return xs.length ? `<section class="ms22"><h2>${esc22((MS[L] ?? MS["en"]!)(cname))}</h2><ul class="grid">${xs.map((c) => `<li><a href="${c.href}">${esc22(c.name)}</a></li>`).join("")}</ul></section>` : "";
}
const QA: Record<string, string> = { en: "Quick answer", es: "Respuesta rápida", de: "Kurze Antwort", fr: "Réponse rapide", it: "Risposta rapida", pt: "Resposta rápida", da: "Kort svar" };
export const quickH22 = (L: Lang) => QA[L] ?? QA["en"]!;
function esc22(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
