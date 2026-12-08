/**
 * T6 (26-nov): blocks shared by the gym and pool city pages, all built from the stored data only:
 * breadcrumb with country (T6.39), comparison table (T6.27), data FAQ (T6.15), duplicate check against the
 * city's top 3 (T6.11) and the "also wins" label (T6.22). Nothing here invents a fact: a row or an answer
 * is left out when the data is missing.
 */
import type { Lang } from "./i18n";
import { crumb31 } from "./t31";
import { FX5, LOC } from "./filter-i18n";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const P = (L: Lang, p: string) => (L === "en" ? p : `/${L}${p === "/" ? "" : p}`);
const SITE = "https://www.top3hotels.com";

export type FxPick = {
  tier: string; // translated tier label
  hotel: string;
  stars?: number | null;
  nightly?: number;
  checked?: string; // ISO day
  top?: string; // "Rome · Best Value" when also in the main top 3
  detail: string; // short data line (size/hours or pool type/heated)
  km?: number; // distance to the centre (only for hotels that are in our city data)
};
type K = "gym" | "pool";
const W: Record<"en" | "es", Record<K, { what: string; whatPl: string }>> = {
  en: { gym: { what: "a gym", whatPl: "hotel gyms" }, pool: { what: "a pool", whatPl: "hotel pools" } },
  es: { gym: { what: "gimnasio", whatPl: "gimnasios de hotel" }, pool: { what: "piscina", whatPl: "piscinas de hotel" } },
};
const TX = {
  en: {
    home: "Top3Hotels",
    cmpH: (c: string, k: K) => `The ${W.en[k].whatPl} in ${c} compared`,
    cols: (k: K) => ["Budget", "Hotel", "Stars", "Reference price", k === "gym" ? "Gym" : "Pool", "To the centre", "In our top 3"],
    yes: "Yes", no: "No",
    faqH: (c: string) => `Questions about ${c}`,
    cheapQ: (c: string, k: K) => `What is the cheapest hotel with ${W.en[k].what} in our picks for ${c}?`,
    cheapA: (h: string, p: string, d: string) => `${h}, from ${p} per night (reference price for 2 adults, checked ${d}). Prices change by date: check yours on Booking.com.`,
    topQ: (c: string, k: K) => `Is any hotel of our top 3 in ${c} also one of the best for ${k === "gym" ? "its gym" : "its pool"}?`,
    topYes: (l: string[]) => `Yes: ${l.join("; ")}.`,
    topNo: (c: string, n: string) => `No. None of our three main picks in ${c} is among them; the winners here are ${n}.`,
    bestQ: (c: string, k: K) => `Which hotel has the best ${k === "gym" ? "gym" : "pool"} in ${c}?`,
    nearQ: (c: string) => `Which of these hotels is closest to the centre of ${c}?`,
    nearA: (h: string, km: string) => `${h}, about ${km} km from the centre in a straight line.`,
    priceNote: "Reference price per night for 2 adults on Booking.com, with the date it was checked; empty when the hotel is not in our price data.",
  },
  es: {
    home: "Top3Hotels",
    cmpH: (c: string, k: K) => (k === "gym" ? `Los gimnasios de hotel de ${c}, comparados` : `Las piscinas de hotel de ${c}, comparadas`),
    cols: (k: K) => ["Presupuesto", "Hotel", "Estrellas", "Precio de referencia", k === "gym" ? "Gimnasio" : "Piscina", "Al centro", "En nuestro top 3"],
    yes: "Sí", no: "No",
    faqH: (c: string) => `Preguntas sobre ${c}`,
    cheapQ: (c: string, k: K) => `¿Cuál es el hotel más barato con ${W.es[k].what} entre los elegidos en ${c}?`,
    cheapA: (h: string, p: string, d: string) => `${h}, desde ${p} la noche (precio de referencia para 2 adultos, revisado el ${d}). Los precios cambian según la fecha: consulta los tuyos en Booking.com.`,
    topQ: (c: string, k: K) => `¿Algún hotel de nuestro top 3 de ${c} está también entre los mejores por ${k === "gym" ? "su gimnasio" : "su piscina"}?`,
    topYes: (l: string[]) => `Sí: ${l.join("; ")}.`,
    topNo: (c: string, n: string) => `No. Ninguno de nuestros tres hoteles principales de ${c} está entre ellos; aquí ganan ${n}.`,
    bestQ: (c: string, k: K) => `¿Qué hotel tiene ${k === "gym" ? "el mejor gimnasio" : "la mejor piscina"} de ${c}?`,
    nearQ: (c: string) => `¿Cuál de estos hoteles está más cerca del centro de ${c}?`,
    nearA: (h: string, km: string) => `${h}, a unos ${km} km del centro en línea recta.`,
    priceNote: "Precio de referencia por noche para 2 adultos en Booking.com, con la fecha en que se revisó; vacío cuando el hotel no está en nuestros datos de precios.",
  },
};
const TXA = { ...TX, ...FX5 } as unknown as Record<Lang, (typeof TX)["en"]>;
const fmtDay = (iso: string | undefined, L: Lang) => {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat(LOC[L], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
};
const eur = (n: number, L: Lang) => new Intl.NumberFormat(LOC[L], { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
const km1 = (n: number, L: Lang) => n.toLocaleString(LOC[L], { maximumFractionDigits: 1, minimumFractionDigits: 1 });

export const FX_CSS = `.fxt{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0 4px}.fxt th,.fxt td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line,#ddd);vertical-align:top}.fxt th{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}.fxwrap{overflow-x:auto;-webkit-overflow-scrolling:touch}.gym .faq dt{font-weight:700;margin:14px 0 4px}.gym .faq dd{margin:0;line-height:1.55}.gym .also{font-size:13px;font-weight:600;margin:0;color:#1f5f8a}.gym .pdate{font-size:12px}.gym h2.fxh{font-size:24px;margin:28px 0 8px}@media(prefers-color-scheme:dark){.gym .also{color:#8cc4ee}}`;

/** Breadcrumb: Top3Hotels › Country › City › <filter>. */
export function fxCrumbs(o: { L: Lang; country?: { name: string; slug: string }; city: { name: string; slug: string; inCatalogue: boolean }; filter: { name: string; path: string }; path: string }) {
  const { L } = o;
  const parts = [`<a href="${P(L, "/")}">Top3Hotels</a>`];
  const ld: { name: string; item: string }[] = [{ name: "Top3Hotels", item: SITE + P(L, "/") }];
  if (o.country) {
    parts.push(`<a href="${P(L, `/country/${o.country.slug}`)}">${esc(o.country.name)}</a>`);
    ld.push({ name: o.country.name, item: SITE + P(L, `/country/${o.country.slug}`) });
  }
  if (o.city.inCatalogue) {
    parts.push(`<a href="${P(L, `/${o.city.slug}`)}">${esc(o.city.name)}</a>`);
    ld.push({ name: o.city.name, item: SITE + P(L, `/${o.city.slug}`) });
  }
  parts.push(`<a href="${P(L, o.filter.path)}">${esc(o.filter.name)}</a>`);
  ld.push({ name: o.filter.name, item: SITE + P(L, o.filter.path) });
  parts.push(`<span aria-current="page">${esc(o.city.name)}</span>`);
  ld.push({ name: o.city.name, item: SITE + P(L, o.path) });
  return {
    html: `<nav class="crumbs" aria-label="${crumb31(L)}">${parts.join(" › ")}</nav>`,
    ld: { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: ld.map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })) },
  };
}

/** Comparison table and data FAQ. */
export function fxBlocks(o: { kind: K; L: Lang; city: string; picks: FxPick[]; best?: { hotel: string; reason?: string | null } | null }) {
  const { kind, L, city, picks } = o;
  const x = TXA[L];
  const anyKm = picks.some((p) => p.km != null);
  const cols = x.cols(kind).filter((_, i) => i !== 5 || anyKm);
  const table = picks.length >= 2
    ? `<h2 class="fxh" id="compare">${esc(x.cmpH(city, kind))}</h2><div class="fxwrap"><table class="fxt"><thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${picks
        .map((p) => `<tr><td>${esc(p.tier)}</td><td><b>${esc(p.hotel)}</b></td><td>${p.stars ? `${p.stars} ★` : "–"}</td><td>${p.nightly ? `${esc(eur(p.nightly, L))}${p.checked ? `<br><small>${esc(fmtDay(p.checked, L))}</small>` : ""}` : "–"}</td><td>${esc(p.detail || "–")}</td>${anyKm ? `<td>${p.km != null ? `${esc(km1(p.km, L))} km` : "–"}</td>` : ""}<td>${p.top ? esc(x.yes) : esc(x.no)}</td></tr>`)
        .join("")}</tbody></table></div><p class="note" style="font-size:13px">${esc(x.priceNote)}</p>`
    : "";
  const faq: [string, string][] = [];
  const priced = picks.filter((p) => p.nightly).sort((a, b) => a.nightly! - b.nightly!);
  if (priced.length) faq.push([x.cheapQ(city, kind), x.cheapA(priced[0]!.hotel, eur(priced[0]!.nightly!, L), fmtDay(priced[0]!.checked, L) || "2026")]);
  const tops = picks.filter((p) => p.top);
  if (picks.length) faq.push([x.topQ(city, kind), tops.length ? x.topYes(tops.map((p) => `${p.hotel} (${p.top})`)) : x.topNo(city, picks.map((p) => p.hotel).join(", "))]);
  if (o.best?.hotel && o.best.reason) faq.push([x.bestQ(city, kind), `${o.best.hotel}. ${o.best.reason}`]);
  const withKm = picks.filter((p) => p.km != null);
  if (withKm.length === picks.length && picks.length >= 2) {
    const n = [...withKm].sort((a, b) => a.km! - b.km!)[0]!;
    faq.push([x.nearQ(city), x.nearA(n.hotel, km1(n.km!, L))]);
  }
  const faqHtml = faq.length >= 2 ? `<h2 class="fxh" id="faq">${esc(x.faqH(city))}</h2><dl class="faq">${faq.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join("")}</dl>` : "";
  const faqLd = faq.length >= 2 ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) } : null;
  return { html: `<style>${FX_CSS}</style>${table}${faqHtml}`, faqLd };
}

/** T6.11: the filter only repeats the city page when every pick is one of the three main hotels. */
export const fxIsDuplicate = (picks: FxPick[], top3Count: number) => picks.length >= top3Count && top3Count > 0 && picks.every((p) => p.top);

/** Straight-line distance in km. */
export const kmBetween = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
