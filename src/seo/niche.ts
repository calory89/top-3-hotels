/**
 * Niche pages (1-Jan-2027): /<theme> and /<theme>/<city>, in English and Spanish.
 * Themes: sauna, hot tub, rooftop pool, indoor pool, yoga, adults only and hot springs.
 * Data: src/generated/niche.json, built by tools/niche (see its README): hotels that list the facility AND whose own guests mention it
 * in their latest reviews. Each city has one 5-star, one 4-star and one 3-star-or-less pick; a city without the three has no page.
 */
import NI from "../generated/niche.json";
import BKD from "../generated/booking-dest.json";
import { BK_NEAR_TX, CJ_BOOKING, data, esc, fbAttr, noPhotoBox, P, page, SITE } from "./site";
import { bkCityUrl } from "./bk";
import { cityName } from "./organic";
import { CSS_GYM } from "./pools";
import { hasSpaPage, spaHref } from "./filters";
import type { Lang } from "./i18n";

type Tier = "luxury" | "standard" | "budget";
type Pick = { n: string; s: number; r: number; c: number; k: number; g: [number, number] | null; a: string; p: string[]; m: number; o: number; v: [number, number]; t: string[]; f: string[]; b?: string };
type More = [string, number, number, number, number, number, number, [number, number] | null, string | null];
type NCity = { p: Record<Tier, Pick>; x: More[] };
type Theme = "sauna" | "tub" | "roof" | "indoor" | "yoga" | "adults" | "thermal";
const DATA = NI as unknown as Record<Theme, Record<string, NCity>>;
const TIERS: Tier[] = ["standard", "luxury", "budget"];
const CHECKED = "2027-01-01";
type LL = "en" | "es";

const TH: Record<Theme, { slug: string; fac: number; en: [string, string, string, string]; es: [string, string, string, string] }> = {
  // [what the hotels have (title), the thing guests mention, index heading, short name]
  sauna: { slug: "sauna-hotels", fac: 10, en: ["with a sauna", "the sauna", "Hotels with a sauna", "Sauna"], es: ["con sauna", "la sauna", "Hoteles con sauna", "Sauna"] },
  tub: { slug: "hot-tub-hotels", fac: 63, en: ["with a hot tub", "the hot tub", "Hotels with a hot tub or jacuzzi", "Hot tub"], es: ["con jacuzzi", "el jacuzzi", "Hoteles con jacuzzi", "Jacuzzi"] },
  roof: { slug: "rooftop-pool-hotels", fac: 192, en: ["with a rooftop pool", "the pool", "Hotels with a rooftop pool", "Rooftop pool"], es: ["con piscina en la azotea", "la piscina", "Hoteles con piscina en la azotea", "Piscina en la azotea"] },
  indoor: { slug: "indoor-pool-hotels", fac: 103, en: ["with an indoor pool", "the pool", "Hotels with an indoor pool", "Indoor pool"], es: ["con piscina interior", "la piscina", "Hoteles con piscina interior", "Piscina interior"] },
  yoga: { slug: "yoga-hotels", fac: 254, en: ["with yoga classes", "the yoga", "Hotels with yoga classes", "Yoga"], es: ["con clases de yoga", "el yoga", "Hoteles con clases de yoga", "Yoga"] },
  adults: { slug: "adults-only-hotels", fac: 149, en: ["for adults only", "that it is adults only", "Adults-only hotels", "Adults only"], es: ["solo para adultos", "que es solo para adultos", "Hoteles solo para adultos", "Solo adultos"] },
  thermal: { slug: "hot-spring-hotels", fac: 138, en: ["with hot spring baths", "the thermal baths", "Hotels with hot spring baths", "Hot springs"], es: ["con aguas termales", "las aguas termales", "Hoteles con aguas termales", "Aguas termales"] },
};
const BY_SLUG = Object.fromEntries((Object.keys(TH) as Theme[]).map((k) => [TH[k].slug, k])) as Record<string, Theme>;
export const NICHE_RE = new RegExp(`^(?:/(es|de|fr|it|pt|da))?/(${Object.values(TH).map((t) => t.slug).join("|")})(?:/([a-z0-9-]+))?/?$`);

const TIER: Record<LL, Record<Tier, [string, string]>> = {
  en: { luxury: ["Luxury", "5 stars"], standard: ["Best value", "4 stars"], budget: ["Budget", "3 stars or less"] },
  es: { luxury: ["Lujo", "5 estrellas"], standard: ["Calidad-precio", "4 estrellas"], budget: ["Económico", "3 estrellas o menos"] },
};
const FAC: Record<string, [string, string]> = { sauna: ["Sauna", "Sauna"], steam: ["Steam room", "Baño de vapor"], hammam: ["Hammam", "Hammam"], tub: ["Hot tub", "Jacuzzi"], indoor: ["Indoor pool", "Piscina interior"], roof: ["Rooftop pool", "Piscina en la azotea"], outdoor: ["Outdoor pool", "Piscina exterior"], spa: ["Spa", "Spa"], gym: ["Gym", "Gimnasio"], massage: ["Massage", "Masajes"], hot: ["Hot spring bath", "Baño termal"], yoga: ["Yoga classes", "Clases de yoga"], adults: ["Adults only", "Solo adultos"] };
const tagText = (k: string, th: Theme, L: LL): string => {
  const it = { sauna: ["sauna", "sauna"], tub: ["hot tub", "jacuzzi"] }[th as string] ?? ["pool", "piscina"];
  const m: Record<string, [string, string]> = {
    room: [`Some rooms have their own ${it[0]}: pick that room type when you book`, `Algunas habitaciones tienen ${it[1]} dentro: elige ese tipo de habitación al reservar`],
    priv: [`The ${it[0]} can be booked for private use`, `${th === "sauna" ? "La sauna" : "El jacuzzi"} se puede reservar en privado`],
    fee: ["Extra charge, according to guests: ask before you book", "Se paga aparte, según los huéspedes: pregunta antes de reservar"],
    free: ["Guests say it is free or included", "Los huéspedes dicen que es gratis o está incluido"],
    book: ["Guests mention booking a time slot", "Los huéspedes hablan de reservar turno"],
    view: ["Good views, according to guests", "Buenas vistas, según los huéspedes"],
    small: ["Small, according to several guests", th === "tub" ? "Pequeño, según varios huéspedes" : "Pequeña, según varios huéspedes"],
    warm: ["Warm water or heat praised by guests", "Los huéspedes destacan que está caliente"],
    cold: ["Several guests mention cold water", "Varios huéspedes hablan de agua fría"],
    clean: ["Guests call it clean", th === "tub" ? "Los huéspedes lo describen como limpio" : "Los huéspedes la describen como limpia"],
    busy: ["Can get busy", "Puede llenarse"],
  };
  return m[k]?.[L === "en" ? 0 : 1] ?? "";
};
const okTag = (k: string, th: Theme) => (k === "room" || k === "priv" ? th === "sauna" || th === "tub" : th === "adults" ? false : th === "yoga" ? k === "free" : k === "warm" || k === "cold" ? th !== "sauna" : true);

/** Booking search at the exact location, any property type (bkNear only returns type "hotel": ryokans, resorts and aparthotels were missing). */
export const bkAt = (g: [number, number], sid: string) => CJ_BOOKING(`https://www.booking.com/searchresults.html?dest_type=latlong&latitude=${g[0]}&longitude=${g[1]}&radius=1&order=distance_from_search&group_adults=2&no_rooms=1&group_children=0&selected_currency=EUR`, sid);
export const num = (n: number, L: LL) => n.toLocaleString(L === "es" ? "es-ES" : "en-US");
export const dec = (n: number, L: LL) => (L === "es" ? n.toFixed(1).replace(".", ",") : n.toFixed(1));
export const stars = (n: number) => (n ? "★".repeat(Math.round(n)) : "");
const de = (c: string) => `de ${c}`;

/** What guests say, only from counts: how many of the latest reviews mention it, and how many of the newest mentions are not in the complaints part. */
function said(x: Pick, th: Theme, L: LL) {
  if (!x.m) return L === "en" ? "The hotel sells itself as adults only." : "El propio hotel se anuncia como solo para adultos.";
  const w = TH[th][L][1], [s, g] = x.v;
  const one = x.m === 1;
  const head = L === "en" ? `${num(x.m, L)} of the last ${num(x.o, L)} guest reviews ${one ? "mentions" : "mention"} ${w}` : `${num(x.m, L)} de las últimas ${num(x.o, L)} reseñas ${one ? "habla" : "hablan"} ${w.startsWith("el ") ? `del ${w.slice(3)}` : `de ${w}`}`;
  if (th === "adults" || s < 4) return `${head}.`;
  return L === "en" ? `${head}; of the ${s} newest, ${g === s ? "none is" : g === s - 1 ? "one is" : `${s - g} are`} ${s - g > 1 ? "complaints" : "a complaint"}.` : `${head}; de las ${s} más nuevas, ${g === s ? "ninguna es" : g === s - 1 ? "una es" : `${s - g} son`} una queja.`.replace("son una queja", "son quejas");
}

const bkFilter = (id: string, slug: string, th: Theme, L: LL) => {
  const B = BKD as unknown as Record<string, number>;
  const u0 = bkCityUrl(B[id] ?? B[slug], L);
  if (!u0) return null;
  const u = new URL(u0);
  u.searchParams.set("nflt", `hotelfacility=${TH[th].fac}`);
  return CJ_BOOKING(u.toString(), `t3ni-${th}-all`);
};
function cta(x: Pick, th: Theme, t: Tier, slug: string, all: string | null, L: LL) {
  const at = `rel="sponsored nofollow noopener" target="_blank" data-city="${esc(slug)}" data-cat="${t}" data-p="booking"`;
  const sid = `t3ni-${th}-${t[0]}`;
  if (x.b) { const l = L === "en" ? "Check price & availability" : "Ver precio y disponibilidad"; return `<div class="ctas"><a class="btn" href="${esc(CJ_BOOKING(x.b, sid))}" ${at} data-t="check_availability" aria-label="${esc(`${l}: ${x.n}`)}">${esc(l)} ↗</a></div>`; }
  if (x.g) { const [l, nt] = BK_NEAR_TX[L]!; return `<div class="ctas"><a class="btn" href="${esc(bkAt(x.g, sid))}" ${at} data-t="check_availability" aria-label="${esc(`${l}: ${x.n}`)}">${esc(l)} ↗</a></div><p class="note" style="margin:0;font-size:12.5px">${esc(nt)}</p>`; }
  return all ? `<div class="ctas"><a class="btn" href="${esc(all)}" ${at} data-t="check_availability">${L === "en" ? "See it on Booking.com" : "Verlo en Booking.com"} ↗</a></div>` : "";
}

export const CSS = `.ni .ans{border-left:3px solid #d83b51;background:rgba(127,127,127,.07);padding:13px 16px;border-radius:8px;margin:12px 0 16px;font-size:16.5px;line-height:1.55}.ni .say{font-size:14.5px;background:rgba(31,122,90,.09);border-radius:10px;padding:9px 11px}.ni .tg{list-style:none;margin:0;padding:0;display:grid;gap:5px;font-size:14px}.ni .tg li{padding-left:18px;position:relative}.ni .tg li:before{content:"•";position:absolute;left:4px}.ni .tg li.key{font-weight:700}.ni .tw{overflow-x:auto;margin:6px 0 24px}.ni table{border-collapse:collapse;width:100%;min-width:560px;font-size:14.5px}.ni th,.ni td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line)}.ni h2.s{font-size:24px;margin:28px 0 8px}.ni .pill{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:8px 0 20px}.ni .pill a{display:inline-flex;align-items:center;min-height:40px;padding:6px 14px;border:1px solid var(--line);border-radius:99px;text-decoration:none;color:inherit;font-size:14.5px}.ni details{border-bottom:1px solid var(--line);padding:10px 0}.ni summary{cursor:pointer;font-weight:650;min-height:28px}.ni .allb{margin:4px 0 22px}`;

export async function names() {
  const { byId, bySlug } = await data();
  return { byId, bySlug };
}

export async function nichePage(th: Theme, slug: string, L: LL) {
  const d = DATA[th][slug];
  const { bySlug } = await names();
  const ic = bySlug.get(slug);
  if (!d || !ic) return null;
  const T = TH[th], [what, , , short] = T[L], en = L === "en";
  const cn = cityName(ic, L);
  const path = `/${T.slug}/${slug}`;
  const all = bkFilter(ic.id, slug, th, L);
  const ps = TIERS.map((t) => [t, d.p[t]] as const);
  // quick answer: the best combination of guest rating and number of guests who talk about it
  const top = [...ps].sort((a, b) => b[1].r + Math.log1p(b[1].m) * 0.25 - (a[1].r + Math.log1p(a[1].m) * 0.25))[0]!;
  const h1 = en ? `The best hotels ${what} in ${cn}` : `Los mejores hoteles ${what} en ${cn}`;
  const room = ps.filter(([, x]) => x.t.includes("room"));
  const fee = ps.filter(([, x]) => x.t.includes("fee"));
  const card = ([t, x]: readonly [Tier, Pick]) => {
    const tg = x.t.filter((k) => okTag(k, th)).slice(0, 4);
    const fx = x.f.filter((k) => FAC[k] && (k !== "hot" || th === "thermal"));
    return `<article class="gcard ${t}" id="${t}"><div class="ph"><div class="gchips"><span>${esc(TIER[L][t][0])}</span>${t === top[0] ? `<span class="top">${en ? "Our pick" : "Nuestro elegido"}</span>` : ""}</div>${x.p[0] ? `<img src="${esc(x.p[0])}" srcset="${esc(x.p[0].replace("/hotels/", "/hotels/thumbnail/"))} 400w, ${esc(x.p[0])} 1000w" sizes="(max-width: 700px) 92vw, 400px" alt="${esc(`${x.n}, ${cn}`)}" width="640" height="480" loading="${t === "standard" ? "eager" : "lazy"}"${t === "standard" ? ' fetchpriority="high"' : ""} decoding="async" referrerpolicy="no-referrer"${fbAttr(x.p.slice(1))}>` : noPhotoBox(x.n, L)}<small>${en ? "Hotel photo via LiteAPI" : "Foto del hotel vía LiteAPI"}</small></div>
<div class="bd"><h2>${esc(x.n)}</h2><div class="meta">${stars(x.s)} · <b>${dec(x.r, L)}/10</b> (${num(x.c, L)} ${en ? "reviews" : "reseñas"}) · ${dec(x.k, L)} km ${en ? "from the centre" : "del centro"}</div>
<p class="say">${esc(said(x, th, L))}</p>${tg.length ? `<ul class="tg">${tg.map((k) => `<li${k === "room" || k === "fee" ? ' class="key"' : ""}>${esc(tagText(k, th, L))}</li>`).join("")}</ul>` : ""}
${fx.length ? `<dl><dt>${en ? "Also listed" : "También tiene"}</dt><dd>${esc(fx.map((k) => FAC[k]![en ? 0 : 1]).join(" · "))}</dd></dl>` : ""}${x.a ? `<div class="meta">${esc(x.a)}</div>` : ""}
${cta(x, th, t, slug, all, L)}</div></article>`;
  };
  const mc = en ? `Guests who mention ${th === "adults" ? "it" : T.en[1]}` : `Huéspedes que ${th === "adults" ? "lo mencionan" : `hablan ${T.es[1].startsWith("el ") ? `del ${T.es[1].slice(3)}` : `de ${T.es[1]}`}`}`;
  const row = (n: string, st: number, r: number, c: number, k: number, m: number, o: number, tier?: string) => `<tr><th scope="row">${esc(n)}</th><td>${tier ? esc(tier) : stars(st)}</td><td>${dec(r, L)}/10 <small>(${num(c, L)})</small></td><td>${num(m, L)} ${en ? "of" : "de"} ${num(o, L)}</td><td>${dec(k, L)} km</td></tr>`;
  const table = `<h2 class="s">${en ? "Side by side" : "Comparados"}</h2><div class="tw" tabindex="0" role="region" aria-label="${en ? "Comparison" : "Comparación"}"><table><thead><tr><th>Hotel</th><th>${en ? "Level" : "Nivel"}</th><th>${en ? "Guest rating" : "Nota"}</th><th>${esc(mc)}</th><th>${en ? "From the centre" : "Del centro"}</th></tr></thead><tbody>${ps.map(([t, x]) => row(x.n, x.s, x.r, x.c, x.k, x.m, x.o, TIER[L][t][0])).join("")}${d.x.map((m) => row(m[0], m[1], m[2], m[3], m[4], m[5], m[6])).join("")}</tbody></table></div>${d.x.length ? `<p class="note">${en ? `The rows below our three picks also passed the check; we left them out because another hotel of the same level scored higher.` : `Las filas debajo de nuestros tres elegidos también pasaron la comprobación; se quedaron fuera porque otro hotel de su nivel puntuó más.`}</p>` : ""}`;
  const list = (a: readonly (readonly [Tier, Pick])[]) => a.map(([, x]) => x.n).join(en ? " and " : " y ");
  const near = [...ps].sort((a, b) => a[1].k - b[1].k)[0]![1];
  const most = [...ps].sort((a, b) => b[1].m - a[1].m)[0]![1];
  const thing = en ? { sauna: "sauna", tub: "hot tub" }[th as string] : { sauna: "sauna", tub: "jacuzzi" }[th as string];
  const faq: [string, string][] = [
    [en ? `What is the best hotel ${what} in ${cn}?` : `¿Cuál es el mejor hotel ${what} en ${cn}?`, en ? `${top[1].n}, rated ${dec(top[1].r, L)}/10 from ${num(top[1].c, L)} reviews. ${said(top[1], th, L)}` : `${top[1].n}, con un ${dec(top[1].r, L)}/10 en ${num(top[1].c, L)} reseñas. ${said(top[1], th, L)}`],
    ...(thing ? [[en ? `Which hotels in ${cn} have a ${thing} in the room?` : `¿Qué hoteles de ${cn} tienen ${thing} en la habitación?`, room.length ? (en ? `Guests describe a ${thing} in their own room at ${list(room)}. Only some room types have it, so check the room description before you pay.` : `Los huéspedes cuentan que ${th === "sauna" ? "la" : "lo"} tuvieron en su propia habitación en ${list(room)}. Solo ${th === "sauna" ? "la" : "lo"} tienen algunos tipos de habitación: revisa la descripción antes de pagar.`) : en ? `We found no guest who describes one in the room at these three hotels: it is shared with other guests. Filter by room type on Booking.com if you need a private one.` : `En estos tres hoteles no encontramos huéspedes que ${th === "sauna" ? "la describan" : "lo describan"} dentro de la habitación: es ${th === "sauna" ? "compartida. Si la quieres privada" : "compartido. Si lo quieres privado"}, filtra por tipo de habitación en Booking.com.`] as [string, string]] : []),
    ...(fee.length ? [[en ? `Do you pay extra for it?` : `¿Se paga aparte?`, en ? `At ${list(fee)}, guests mention an extra charge. Ask the hotel for the current price.` : `En ${list(fee)} los huéspedes hablan de un cargo aparte. Pregunta al hotel el precio actual.`] as [string, string]] : []),
    [en ? `Which one is closest to the centre?` : `¿Cuál está más cerca del centro?`, en ? `${near.n}, ${dec(near.k, L)} km in a straight line.` : `${near.n}, a ${dec(near.k, L)} km en línea recta.`],
    ...(th !== "adults" && most.n !== top[1].n ? [[en ? `Which one do guests talk about most for this?` : `¿De cuál hablan más los huéspedes por esto?`, `${most.n}. ${said(most, th, L)}`] as [string, string]] : []),
  ];
  const others = (Object.keys(TH) as Theme[]).filter((k) => k !== th && DATA[k][slug]);
  const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180));
  const cities = Object.keys(DATA[th]).filter((s) => s !== slug && bySlug.get(s)).sort((a, b) => km(ic, bySlug.get(a)!) - km(ic, bySlug.get(b)!)).slice(0, 10);
  const nb = all ? `<p class="allb"><a class="bkb" style="white-space:normal;text-align:center;padding:10px 18px;max-width:100%" href="${esc(all)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(slug)}" data-p="niche-all">${en ? `See every hotel ${what} in ${esc(cn)} on Booking.com` : `Ver todos los hoteles ${what} en ${esc(cn)} en Booking.com`} ↗</a></p>` : "";
  const body = `<style>${CSS_GYM}${CSS}</style><div class="gym ni"><nav class="crumbs" aria-label="${en ? "Breadcrumb" : "Ruta"}"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, `/${T.slug}`)}">${esc(T[L][2])}</a> › ${esc(cn)}</nav>
<h1>${esc(h1)}<em>.</em></h1>
<p class="ans"><b>${en ? "Short answer:" : "Respuesta corta:"}</b> ${esc(top[1].n)} (${dec(top[1].r, L)}/10). ${esc(said(top[1], th, L))}${room.length && thing ? ` ${en ? `For a ${thing} in your own room, look at ${esc(list(room))}.` : `Si ${th === "sauna" ? "la" : "lo"} quieres dentro de la habitación, mira ${esc(list(room))}.`}` : ""}</p>
<p class="upd">${en ? "Checked on 1 January 2027" : "Comprobado el 1 de enero de 2027"}</p>
<div class="gcards">${ps.map(card).join("")}</div>
${nb}${table}
<h2 class="s">${en ? "Questions" : "Preguntas"}</h2>${faq.map(([q, a], i) => `<details${i < 2 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
<div class="method"><b>${en ? "How we chose." : "Cómo elegimos."}</b> ${en ? `We looked at hotels within 7 km of the centre that list this facility, and kept only those whose own guests mention it in their latest reviews (up to 500 per hotel). Then one hotel per level won (5 stars, 4 stars, and 3 stars or less), on its guest rating, how many people reviewed it and what they say about this. The rating shown is the average of its latest reviews, not a rounded score. We dropped hotels where guests say it is missing or closed. Facilities, ratings and reviews come from LiteAPI. Opening times and charges change: confirm them with the hotel. We earn a commission if you book, at no cost to you; no hotel pays to be here.` : `Miramos los hoteles a menos de 7 km del centro que anuncian este servicio y nos quedamos solo con aquellos cuyos huéspedes lo mencionan en sus últimas reseñas (hasta 500 por hotel). Después gana un hotel por nivel (5 estrellas, 4 estrellas y 3 o menos), según su nota, cuánta gente lo ha valorado y qué dicen de este servicio. La nota es la media de sus últimas reseñas, sin redondeos. Descartamos los hoteles donde los huéspedes dicen que no existe o está cerrado. Servicios, notas y reseñas vienen de LiteAPI. Los horarios y cargos cambian: confírmalos con el hotel. Ganamos una comisión si reservas, sin coste para ti; ningún hotel paga por salir aquí.`} <a href="${P(L, "/how-we-choose")}">${en ? "Our rules" : "Nuestras reglas"} →</a></div>
<h2 class="s">${en ? `More in ${esc(cn)}` : `Más en ${esc(cn)}`}</h2><ul class="pill"><li><a href="${P(L, `/${slug}`)}">${en ? `The 3 best hotels in ${esc(cn)}` : `Los 3 mejores hoteles ${esc(de(cn))}`}</a></li>${others.map((k) => `<li><a href="${P(L, `/${TH[k].slug}/${slug}`)}">${esc(TH[k][L][3])}</a></li>`).join("")}${hasSpaPage(slug) ? `<li><a href="${spaHref(slug, L)}">Spa</a></li>` : ""}</ul>
<h2 class="s">${en ? `${esc(T.en[2])} in other cities` : `${esc(T.es[2])} en otras ciudades`}</h2><ul class="pill">${cities.map((s) => `<li><a href="${P(L, `/${T.slug}/${s}`)}">${esc(cityName(bySlug.get(s)!, L))}</a></li>`).join("")}<li><a href="${P(L, `/${T.slug}`)}">${en ? "All" : "Todas"} →</a></li></ul></div>`;
  return page({
    L,
    title: en ? `${Object.keys(DATA[th]).length ? "3 " : ""}Best Hotels ${what.replace(/\b(a|an|for|only)\b/g, (m) => (m === "only" ? "Only" : m)).replace(/\b(sauna|hot|tub|rooftop|indoor|pool|yoga|classes|adults|spring|baths)\b/g, (m) => m[0]!.toUpperCase() + m.slice(1))} in ${cn} (2027)` : `Los 3 mejores hoteles ${what} en ${cn} (2027)`,
    description: (en ? `${ps.map(([, x]) => `${x.n} (${dec(x.r, L)})`).join(", ")}: checked against what guests say about ${th === "adults" ? "them" : T.en[1]} in recent reviews.` : `${ps.map(([, x]) => `${x.n} (${dec(x.r, L)})`).join(", ")}: comprobados con lo que dicen los huéspedes en sus últimas reseñas.`),
    path,
    body,
    alts: ["en", "es"] as Lang[],
    ...(top[1].p[0] ? { image: top[1].p[0] } : {}),
    ld: [
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") }, { "@type": "ListItem", position: 2, name: T[L][2], item: SITE + P(L, `/${T.slug}`) }, { "@type": "ListItem", position: 3, name: cn, item: SITE + P(L, path) }] },
      { "@context": "https://schema.org", "@type": "ItemList", name: h1, url: SITE + P(L, path), itemListElement: ps.map(([t, x], i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Hotel", name: x.n, ...(x.s ? { starRating: { "@type": "Rating", ratingValue: x.s } } : {}), address: { "@type": "PostalAddress", ...(x.a ? { streetAddress: x.a } : {}), addressLocality: cn, addressCountry: ic.cc?.toUpperCase() || ic.country }, ...(x.g ? { geo: { "@type": "GeoCoordinates", latitude: x.g[0], longitude: x.g[1] } } : {}), amenityFeature: [{ "@type": "LocationFeatureSpecification", name: short, value: true }], ...(x.p[0] ? { image: x.p[0] } : {}), description: said(x, th, L), additionalProperty: { "@type": "PropertyValue", name: "category", value: TIER[L][t][0] } } })) },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  });
}

/** Index of a theme: the hotels guests talk about most, then every city. */
export async function nicheIndex(th: Theme, L: LL) {
  const { bySlug } = await names();
  const T = TH[th], en = L === "en", D = DATA[th];
  const cs = Object.keys(D).filter((s) => bySlug.get(s));
  const nm = (s: string) => cityName(bySlug.get(s)!, L);
  const all = cs.flatMap((s) => TIERS.map((t) => ({ s, t, x: D[s]!.p[t] })));
  const seen = new Set<string>();
  const topL = all.sort((a, b) => b.x.m - a.x.m || b.x.r - a.x.r).filter((z) => !seen.has(z.x.n) && seen.add(z.x.n)).slice(0, 10);
  const room = all.filter((z) => z.x.t.includes("room")).sort((a, b) => b.x.r - a.x.r);
  const rs = new Set<string>();
  const roomL = room.filter((z) => !rs.has(z.x.n) && rs.add(z.x.n));
  const thing = { sauna: ["a sauna", "sauna"], tub: ["a hot tub", "jacuzzi"] }[th as string];
  const li = (z: (typeof all)[number]) => `<li><a href="${P(L, `/${T.slug}/${z.s}`)}#${z.t}"><b>${esc(z.x.n)}</b></a>, ${esc(nm(z.s))} · ${stars(z.x.s)} · ${dec(z.x.r, L)}/10</li>`;
  const body = `<style>${CSS_GYM}${CSS}</style><div class="gym ni"><nav class="crumbs"><a href="${P(L, "/")}">Top3Hotels</a> › ${esc(T[L][2])}</nav><h1>${esc(T[L][2])}<em>.</em></h1>
<p class="lead">${en ? `Three hotels per city, one per budget, and only where recent guests confirm it. ${cs.length} cities so far.` : `Tres hoteles por ciudad, uno por presupuesto, y solo donde los huéspedes recientes lo confirman. ${cs.length} ciudades por ahora.`}</p><p class="upd">${en ? "Checked on 1 January 2027" : "Comprobado el 1 de enero de 2027"}</p>
<h2 class="s">${en ? "Choose a city" : "Elige ciudad"}</h2><ul class="pill">${[...cs].sort((a, b) => nm(a).localeCompare(nm(b), L)).map((s) => `<li><a href="${P(L, `/${T.slug}/${s}`)}">${esc(nm(s))}</a></li>`).join("")}</ul>
${thing && roomL.length ? `<h2 class="s">${en ? `Hotels where guests had ${thing[0]} in their own room` : `Hoteles donde los huéspedes tuvieron ${thing[1]} en su habitación`}</h2><p class="note">${en ? "Only some room types have it: read the room description before you book." : "Solo lo tienen algunos tipos de habitación: lee la descripción antes de reservar."}</p><ul>${roomL.map(li).join("")}</ul>` : ""}
${th === "adults" ? "" : `<h2 class="s">${en ? `The 10 hotels guests talk about most for ${T.en[1]}` : `Los 10 hoteles de los que más se habla por ${T.es[1]}`}</h2><ol>${topL.map((z) => li(z).replace("</li>", `<br><small>${esc(said(z.x, th, L))}</small></li>`)).join("")}</ol>`}
<h2 class="s">${en ? "Other ideas" : "Otras ideas"}</h2><ul class="pill">${(Object.keys(TH) as Theme[]).filter((k) => k !== th).map((k) => `<li><a href="${P(L, `/${TH[k].slug}`)}">${esc(TH[k][L][2])}</a></li>`).join("")}</ul></div>`;
  return page({
    L,
    title: en ? `${T.en[2]}: the best 3 in ${cs.length} cities (2027)` : `${T.es[2]}: los 3 mejores en ${cs.length} ciudades (2027)`,
    description: en ? `${T.en[2]} in ${cs.length} cities: one Luxury, one Best Value and one Budget pick in each, checked against recent guest reviews.` : `${T.es[2]} en ${cs.length} ciudades: uno de lujo, uno de calidad-precio y uno económico en cada una, comprobados con reseñas recientes.`,
    path: `/${T.slug}`,
    body,
    alts: ["en", "es"] as Lang[],
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: T[L][2], url: SITE + P(L, `/${T.slug}`), dateModified: CHECKED }],
  });
}

/** Router: HTML, a redirect, or null. Other languages go to the English page. */
export async function handleNiche(p: string): Promise<string | Response | null> {
  const m = p.match(NICHE_RE);
  if (!m) return null;
  const th = BY_SLUG[m[2]!]!;
  if (m[1] && m[1] !== "es") return Response.redirect(`${SITE}/${m[2]}${m[3] ? `/${m[3]}` : ""}`, 301);
  const L: LL = m[1] === "es" ? "es" : "en";
  if (!m[3]) return nicheIndex(th, L);
  const out = await nichePage(th, m[3], L);
  if (out) return out;
  const { bySlug } = await names();
  // a real city without this page goes to its main page (302: we may add it later)
  return bySlug.get(m[3]) ? Response.redirect(`${SITE}${P(L, `/${m[3]}`)}`, 302) : null;
}

/** Links for the city page. */
export const nicheLinks = (slug: string, Lx: Lang) => {
  const L: LL = Lx === "es" ? "es" : "en";
  const k = (Object.keys(TH) as Theme[]).filter((t) => DATA[t][slug]);
  return k.length ? k.map((t) => `<li><a href="${P(L, `/${TH[t].slug}/${slug}`)}" data-t="filter_chip" data-p="${t}"${L !== Lx ? ` hreflang="${L}"` : ""}>${esc(TH[t][L][3])}</a></li>`).join("") : "";
};
export const nichePaths = () => (Object.keys(TH) as Theme[]).flatMap((t) => [`/${TH[t].slug}`, ...Object.keys(DATA[t]).map((s) => `/${TH[t].slug}/${s}`)]);
/** Links to the seven indexes, for /lists. */
export const nicheHubs = (L: LL) => `<ul class="grid">${(Object.keys(TH) as Theme[]).map((t) => `<li><a href="${P(L, `/${TH[t].slug}`)}">${esc(TH[t][L][2])}</a></li>`).join("")}</ul>`;
/** Lines for llms-full.txt. */
export const nicheLlms = (site: string) => (Object.keys(TH) as Theme[]).flatMap((t) => Object.entries(DATA[t]).map(([s, d]) => `- ${TH[t].en[3]}, ${s} (${site}/${TH[t].slug}/${s}): ${TIERS.map((k) => `${TIER.en[k][0]}: ${d.p[k].n} (${d.p[k].r}/10)`).join(" · ")}`));
