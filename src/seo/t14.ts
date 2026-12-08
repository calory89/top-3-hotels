/* Tanda 14 (26-nov-2026, programada 21:15): search with AI (GEO), answers and open data.
   Everything is computed from the catalogue the city pages use (Booking.com reference prices for 2 adults,
   1 room, 10 to 12 Nov 2026; guest scores and review counts from Booking.com). Nothing is invented. */
import { arrow32, TOP300_32 } from "./t32";
import { citySection34, updLine34, iso34, type CityRow34 } from "./t34";
import RG from "../generated/regions.json";
import type { Lang } from "./i18n";
import { SITE, P, esc, page, data, money, hotelPagesList } from "./site";
import { allPicks, cityStats, type Pick } from "./growth";
import { cityName, countryLocal } from "./organic";
import { LLMS15 } from "./t15";

const CONT = (RG as unknown as { k: Record<string, string> }).k;
const NLOC: Record<string, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
const mL = (n: number | undefined, L: Lang) => (n == null ? "" : L === "en" ? money(n) : new Intl.NumberFormat(NLOC[L], { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n));
const sL = (n: number | undefined, L: Lang) => (n == null ? "" : n.toLocaleString(NLOC[L], { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
const iL = (n: number | undefined, L: Lang) => (n == null ? "" : n.toLocaleString(L === "en" ? "en-US" : NLOC[L]));
export const monthYear = (iso: string | undefined, L: Lang) => {
  const d = iso && /^\d{4}-\d{2}/.test(iso) ? new Date(iso.slice(0, 10) + "T12:00:00Z") : new Date();
  try { return new Intl.DateTimeFormat(NLOC[L], { month: "long", year: "numeric", timeZone: "UTC" }).format(d); } catch { return iso ?? ""; }
};
export const dayL = (iso: string | undefined, L: Lang) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return "";
  try { return new Intl.DateTimeFormat(NLOC[L], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso.slice(0, 10) + "T12:00:00Z")); } catch { return iso; }
};
const AND: Record<Lang, string> = { en: "and", es: "y", de: "und", fr: "et", it: "e", pt: "e", da: "og" };
const ABOUT: Record<Lang, string> = { en: "about", es: "unos", de: "etwa", fr: "environ", it: "circa", pt: "cerca de", da: "ca." };
const STARS: Record<Lang, (n: number) => string> = { en: (n) => `${n}-star`, es: (n) => `${n} estrellas`, de: (n) => `${n} Sterne`, fr: (n) => `${n} étoiles`, it: (n) => `${n} stelle`, pt: (n) => `${n} estrelas`, da: (n) => `${n} stjerner` };

export type P14 = { k: "budget" | "value" | "lux"; lab: string; name: string; area?: string; score?: number; reviews?: number; stars?: number; nightly?: number; checked?: string };

/* ── T14.1 / T14.13 / T14.39 / T14.40: one quotable paragraph per city (40 to 60 words) ── */
const CITE: Record<Lang, (m: string, city: string, country: string, list: string) => string> = {
  en: (m, c, k, l) => `According to Top3Hotels (${m}), the three best hotels in ${c}, ${k}, are ${l}. Prices are Booking.com reference rates per night for 2 adults in 1 room.`,
  es: (m, c, k, l) => `Según Top3Hotels (${m}), los tres mejores hoteles de ${c} (${k}) son ${l}. Los precios son tarifas de referencia de Booking.com por noche para 2 adultos en 1 habitación.`,
  de: (m, c, k, l) => `Laut Top3Hotels (${m}) sind die drei besten Hotels in ${c} (${k}) ${l}. Die Preise sind Referenzpreise von Booking.com pro Nacht für 2 Erwachsene in 1 Zimmer.`,
  fr: (m, c, k, l) => `Selon Top3Hotels (${m}), les trois meilleurs hôtels de ${c} (${k}) sont ${l}. Les prix sont des tarifs de référence Booking.com par nuit pour 2 adultes dans 1 chambre.`,
  it: (m, c, k, l) => `Secondo Top3Hotels (${m}), i tre migliori hotel di ${c} (${k}) sono ${l}. I prezzi sono tariffe di riferimento di Booking.com a notte per 2 adulti in 1 camera.`,
  pt: (m, c, k, l) => `Segundo a Top3Hotels (${m}), os três melhores hotéis de ${c} (${k}) são ${l}. Os preços são tarifas de referência do Booking.com por noite para 2 adultos em 1 quarto.`,
  da: (m, c, k, l) => `Ifølge Top3Hotels (${m}) er de tre bedste hoteller i ${c} (${k}) ${l}. Priserne er referencepriser fra Booking.com pr. nat for 2 voksne i 1 værelse.`,
};
/** T37: the questions block had the same name as the summary box ("In short"): two landmarks with one label */
const QAH14: Record<Lang, string> = { en: "Quick questions", es: "Preguntas rápidas", de: "Kurze Fragen", fr: "Questions rapides", it: "Domande rapide", pt: "Perguntas rápidas", da: "Hurtige spørgsmål" };
const CITEH: Record<Lang, string> = { en: "In short", es: "En pocas palabras", de: "Kurz gesagt", fr: "En bref", it: "In breve", pt: "Em resumo", da: "Kort fortalt" };
export function cite14(L: Lang, city: string, country: string, ps: P14[], _checked?: string) {
  const one = (p: P14) => `${p.name} (${[p.lab, p.k === "lux" && p.stars ? STARS[L](p.stars) : "", p.score ? `${sL(p.score, L)}/10` : "", p.nightly ? `${ABOUT[L]} ${mL(p.nightly, L)}` : ""].filter(Boolean).join(", ")})`;
  const list = ps.length === 3 ? `${one(ps[0]!)}, ${one(ps[1]!)} ${AND[L]} ${one(ps[2]!)}` : ps.map(one).join(", ");
  return `<p class="t14cite" style="padding:12px 14px;border-left:4px solid #d83b51;background:rgba(127,127,127,.08);border-radius:8px;margin:14px 0;line-height:1.55" id="answer"><b>${esc(CITEH[L])}:</b> ${esc(CITE[L](monthYear(undefined, L), city, country, list))}</p>`;
}

/* ── T14.19 / T14.28: question headings with a one-line answer first (under 25 words), then the figures ── */
const PHR: Record<Lang, Record<P14["k"], string>> = {
  en: { budget: "the best budget hotel", value: "the best value hotel", lux: "the best luxury hotel" },
  es: { budget: "el mejor hotel económico", value: "el hotel con mejor calidad-precio", lux: "el mejor hotel de lujo" },
  de: { budget: "das beste günstige Hotel", value: "das Hotel mit dem besten Preis-Leistungs-Verhältnis", lux: "das beste Luxushotel" },
  fr: { budget: "le meilleur hôtel petit budget", value: "l'hôtel au meilleur rapport qualité-prix", lux: "le meilleur hôtel de luxe" },
  it: { budget: "il miglior hotel economico", value: "l'hotel con il miglior rapporto qualità-prezzo", lux: "il miglior hotel di lusso" },
  pt: { budget: "o melhor hotel económico", value: "o hotel com a melhor relação qualidade-preço", lux: "o melhor hotel de luxo" },
  da: { budget: "det bedste billige hotel", value: "hotellet med mest for pengene", lux: "det bedste luksushotel" },
};
const S1: Record<Lang, (n: string, ph: string, c: string, k: string) => string> = {
  en: (n, ph, c, k) => `${n} is ${ph} in ${c}, ${k}, by Top3Hotels' rules.`,
  es: (n, ph, c, k) => `${n} es ${ph} de ${c} (${k}) según las reglas de Top3Hotels.`,
  de: (n, ph, c, k) => `${n} ist nach den Regeln von Top3Hotels ${ph} in ${c} (${k}).`,
  fr: (n, ph, c, k) => `${n} est ${ph} à ${c} (${k}) selon les règles de Top3Hotels.`,
  it: (n, ph, c, k) => `${n} è ${ph} a ${c} (${k}) secondo le regole di Top3Hotels.`,
  pt: (n, ph, c, k) => `${n} é ${ph} em ${c} (${k}) segundo as regras da Top3Hotels.`,
  da: (n, ph, c, k) => `${n} er ${ph} i ${c} (${k}) efter Top3Hotels' regler.`,
};
type F = { st: string; sc: string; n: string; p: string; d: string };
const S2: Record<Lang, (f: F) => string> = {
  en: (f) => `It has ${[f.st, f.sc ? `a guest score of ${f.sc}/10${f.n ? ` from ${f.n} Booking.com reviews` : ""}` : ""].filter(Boolean).join(" and ")}${f.p ? `${f.st || f.sc ? ", and" : ""} costs about ${f.p} per night for 2 adults in 1 room${f.d ? ` (reference price checked on ${f.d})` : ""}` : ""}.`,
  es: (f) => `Tiene ${[f.st, f.sc ? `una nota de ${f.sc}/10${f.n ? ` con ${f.n} reseñas de Booking.com` : ""}` : ""].filter(Boolean).join(" y ")}${f.p ? `${f.st || f.sc ? ", y" : ""} cuesta unos ${f.p} por noche para 2 adultos en 1 habitación${f.d ? ` (precio de referencia comprobado el ${f.d})` : ""}` : ""}.`,
  de: (f) => `Es hat ${[f.st, f.sc ? `eine Gästebewertung von ${f.sc}/10${f.n ? ` aus ${f.n} Booking.com-Bewertungen` : ""}` : ""].filter(Boolean).join(" und ")}${f.p ? `${f.st || f.sc ? " und" : ""} kostet etwa ${f.p} pro Nacht für 2 Erwachsene in 1 Zimmer${f.d ? ` (Referenzpreis, geprüft am ${f.d})` : ""}` : ""}.`,
  fr: (f) => `Il a ${[f.st, f.sc ? `une note de ${f.sc}/10${f.n ? ` sur ${f.n} avis Booking.com` : ""}` : ""].filter(Boolean).join(" et ")}${f.p ? `${f.st || f.sc ? ", et" : ""} coûte environ ${f.p} la nuit pour 2 adultes dans 1 chambre${f.d ? ` (prix de référence vérifié le ${f.d})` : ""}` : ""}.`,
  it: (f) => `Ha ${[f.st, f.sc ? `un voto di ${f.sc}/10${f.n ? ` su ${f.n} recensioni Booking.com` : ""}` : ""].filter(Boolean).join(" e ")}${f.p ? `${f.st || f.sc ? " e" : ""} costa circa ${f.p} a notte per 2 adulti in 1 camera${f.d ? ` (prezzo di riferimento verificato il ${f.d})` : ""}` : ""}.`,
  pt: (f) => `Tem ${[f.st, f.sc ? `uma nota de ${f.sc}/10${f.n ? ` em ${f.n} avaliações do Booking.com` : ""}` : ""].filter(Boolean).join(" e ")}${f.p ? `${f.st || f.sc ? " e" : ""} custa cerca de ${f.p} por noite para 2 adultos em 1 quarto${f.d ? ` (preço de referência verificado a ${f.d})` : ""}` : ""}.`,
  da: (f) => `Det har ${[f.st, f.sc ? `en gæstekarakter på ${f.sc}/10${f.n ? ` fra ${f.n} anmeldelser på Booking.com` : ""}` : ""].filter(Boolean).join(" og ")}${f.p ? `${f.st || f.sc ? " og" : ""} koster ca. ${f.p} pr. nat for 2 voksne i 1 værelse${f.d ? ` (referencepris tjekket ${f.d})` : ""}` : ""}.`,
};
/** Answer for "What is the best <type> hotel in <city>?": short first sentence, then the figures with units. */
export function answer14(L: Lang, city: string, country: string, p: P14) {
  const name = p.area && p.area.length <= 28 && !/\d/.test(p.area) ? `${p.name} (${p.area})` : p.name;
  const f: F = { st: p.stars && p.k === "lux" ? (L === "en" ? `${p.stars} stars` : STARS[L](p.stars)) : "", sc: sL(p.score, L), n: iL(p.reviews, L), p: mL(p.nightly, L), d: "" }; // no check date here: the edge Worker refreshes the prices on the page weekly
  const s2 = f.st || f.sc || f.p ? S2[L](f) : "";
  return `${S1[L](name, PHR[L][p.k], city, country)}${s2 ? " " + s2 : ""}`;
}
/** T14.19: the three questions as H2 headings, each answered in the first sentence. */
export function qa14(L: Lang, items: [string, string][]) {
  return `<section class="t14qa" aria-label="${esc(QAH14[L])}">${items.map(([q, a], i) => `<h2 id="q14-${i + 1}">${esc(q)}</h2><p>${esc(a)}</p>`).join("")}</section>`;
}

/* ── T14.20: "In short" on country pages, three quotable sentences from the picks ── */
type CRow = { city: string; value?: { name: string; nightly?: number }; luxStars?: number };
const CTRY: Record<Lang, { s1: (n: number, k: string) => string; s2: (h: string, c: string, p: string, c2: string, p2: string) => string; s3: (f: number, n: number, m: string) => string; one: (h: string, c: string, p: string) => string }> = {
  en: { s1: (n, k) => `Top3Hotels covers ${n} ${n === 1 ? "city" : "cities"} in ${k}, with a Budget, a Best Value and a Luxury hotel in each.`, s2: (h, c, p, c2, p2) => `The cheapest Best Value pick is ${h} in ${c}, about ${p} per night for 2 adults; the most expensive is in ${c2}, about ${p2}.`, one: (h, c, p) => `The Best Value pick is ${h} in ${c}, about ${p} per night for 2 adults.`, s3: (f, n, m) => `${f} of ${n} cities have a five-star hotel as their Luxury pick, and the median Best Value price is about ${m} per night.` },
  es: { s1: (n, k) => `Top3Hotels cubre ${n} ${n === 1 ? "ciudad" : "ciudades"} de ${k}, con un hotel económico, uno de calidad-precio y uno de lujo en cada una.`, s2: (h, c, p, c2, p2) => `El hotel calidad-precio más barato es ${h}, en ${c}, por unos ${p} la noche para 2 adultos; el más caro está en ${c2}, por unos ${p2}.`, one: (h, c, p) => `El hotel calidad-precio es ${h}, en ${c}, por unos ${p} la noche para 2 adultos.`, s3: (f, n, m) => `${f} de ${n} ciudades tienen un cinco estrellas como hotel de lujo, y la mediana del hotel calidad-precio es de unos ${m} la noche.` },
  de: { s1: (n, k) => `Top3Hotels deckt ${n} ${n === 1 ? "Stadt" : "Städte"} in ${k} ab, jeweils mit einem günstigen Hotel, einem mit dem besten Preis-Leistungs-Verhältnis und einem Luxushotel.`, s2: (h, c, p, c2, p2) => `Die günstigste Preis-Leistungs-Wahl ist ${h} in ${c}, etwa ${p} pro Nacht für 2 Erwachsene; die teuerste liegt in ${c2}, etwa ${p2}.`, one: (h, c, p) => `Die Preis-Leistungs-Wahl ist ${h} in ${c}, etwa ${p} pro Nacht für 2 Erwachsene.`, s3: (f, n, m) => `${f} von ${n} Städten haben ein Fünf-Sterne-Hotel als Luxuswahl; der Median der Preis-Leistungs-Wahl liegt bei etwa ${m} pro Nacht.` },
  fr: { s1: (n, k) => `Top3Hotels couvre ${n} ${n === 1 ? "ville" : "villes"} (${k}), avec un hôtel petit budget, un hôtel au meilleur rapport qualité-prix et un hôtel de luxe dans chacune.`, s2: (h, c, p, c2, p2) => `Le choix qualité-prix le moins cher est ${h} à ${c}, environ ${p} la nuit pour 2 adultes ; le plus cher est à ${c2}, environ ${p2}.`, one: (h, c, p) => `Le choix qualité-prix est ${h} à ${c}, environ ${p} la nuit pour 2 adultes.`, s3: (f, n, m) => `${f} villes sur ${n} ont un cinq étoiles comme choix luxe, et la médiane du choix qualité-prix est d'environ ${m} la nuit.` },
  it: { s1: (n, k) => `Top3Hotels copre ${n} ${n === 1 ? "città" : "città"} (${k}), con un hotel economico, uno qualità-prezzo e uno di lusso in ciascuna.`, s2: (h, c, p, c2, p2) => `La scelta qualità-prezzo più economica è ${h} a ${c}, circa ${p} a notte per 2 adulti; la più cara è a ${c2}, circa ${p2}.`, one: (h, c, p) => `La scelta qualità-prezzo è ${h} a ${c}, circa ${p} a notte per 2 adulti.`, s3: (f, n, m) => `${f} città su ${n} hanno un cinque stelle come scelta di lusso, e la mediana della scelta qualità-prezzo è di circa ${m} a notte.` },
  pt: { s1: (n, k) => `A Top3Hotels cobre ${n} ${n === 1 ? "cidade" : "cidades"} (${k}), com um hotel económico, um de qualidade-preço e um de luxo em cada uma.`, s2: (h, c, p, c2, p2) => `A escolha qualidade-preço mais barata é ${h}, em ${c}, por cerca de ${p} por noite para 2 adultos; a mais cara fica em ${c2}, por cerca de ${p2}.`, one: (h, c, p) => `A escolha qualidade-preço é ${h}, em ${c}, por cerca de ${p} por noite para 2 adultos.`, s3: (f, n, m) => `${f} de ${n} cidades têm um cinco estrelas como escolha de luxo, e a mediana da escolha qualidade-preço é de cerca de ${m} por noite.` },
  da: { s1: (n, k) => `Top3Hotels dækker ${n} ${n === 1 ? "by" : "byer"} i ${k} med et billigt hotel, et med mest for pengene og et luksushotel i hver.`, s2: (h, c, p, c2, p2) => `Det billigste valg med mest for pengene er ${h} i ${c}, ca. ${p} pr. nat for 2 voksne; det dyreste ligger i ${c2}, ca. ${p2}.`, one: (h, c, p) => `Valget med mest for pengene er ${h} i ${c}, ca. ${p} pr. nat for 2 voksne.`, s3: (f, n, m) => `${f} af ${n} byer har et femstjernet hotel som luksusvalg, og medianen for valget med mest for pengene er ca. ${m} pr. nat.` },
};
const med = (v: number[]) => { const s = [...v].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2) : undefined; };
export function countryShort14(L: Lang, country: string, rows: CRow[]) {
  const t = CTRY[L];
  const pr = rows.filter((r) => r.value?.nightly).sort((a, b) => a.value!.nightly! - b.value!.nightly!);
  const out = [t.s1(rows.length, country)];
  if (pr.length >= 2) out.push(t.s2(pr[0]!.value!.name, pr[0]!.city, mL(pr[0]!.value!.nightly, L), pr[pr.length - 1]!.city, mL(pr[pr.length - 1]!.value!.nightly, L)));
  else if (pr.length === 1) out.push(t.one(pr[0]!.value!.name, pr[0]!.city, mL(pr[0]!.value!.nightly, L)));
  if (pr.length >= 2) out.push(t.s3(rows.filter((r) => r.luxStars === 5).length, rows.length, mL(med(pr.map((r) => r.value!.nightly!)), L)));
  return `<p class="t14cite" style="padding:12px 14px;border-left:4px solid #d83b51;background:rgba(127,127,127,.08);border-radius:8px;margin:14px 0;line-height:1.55" id="answer"><b>${esc(CITEH[L])}:</b> ${esc(out.join(" "))}</p>`;
}

/* ── T14.21: quotable summary for lists and rankings ── */
const LISTS: Record<Lang, (n: number, c: number, lo: string, hi: string, top: string) => string> = {
  en: (n, c, lo, hi, top) => `This list has ${n} hotels in ${c} cities, from about ${lo} to ${hi} per night for 2 adults (Booking.com reference prices). Highest guest score: ${top}.`,
  es: (n, c, lo, hi, top) => `Esta lista reúne ${n} hoteles en ${c} ciudades, desde unos ${lo} hasta ${hi} la noche para 2 adultos (precios de referencia de Booking.com). Mejor nota: ${top}.`,
  de: (n, c, lo, hi, top) => `Diese Liste umfasst ${n} Hotels in ${c} Städten, von etwa ${lo} bis ${hi} pro Nacht für 2 Erwachsene (Referenzpreise von Booking.com). Beste Gästebewertung: ${top}.`,
  fr: (n, c, lo, hi, top) => `Cette liste compte ${n} hôtels dans ${c} villes, d'environ ${lo} à ${hi} la nuit pour 2 adultes (prix de référence Booking.com). Meilleure note : ${top}.`,
  it: (n, c, lo, hi, top) => `Questa lista ha ${n} hotel in ${c} città, da circa ${lo} a ${hi} a notte per 2 adulti (prezzi di riferimento di Booking.com). Voto più alto: ${top}.`,
  pt: (n, c, lo, hi, top) => `Esta lista tem ${n} hotéis em ${c} cidades, de cerca de ${lo} a ${hi} por noite para 2 adultos (preços de referência do Booking.com). Melhor nota: ${top}.`,
  da: (n, c, lo, hi, top) => `Listen har ${n} hoteller i ${c} byer, fra ca. ${lo} til ${hi} pr. nat for 2 voksne (referencepriser fra Booking.com). Højeste gæstekarakter: ${top}.`,
};
export function listShort14(L: Lang, rows: { name: string; city: string; score?: number; nightly?: number }[]) {
  const pr = rows.map((r) => r.nightly).filter((x): x is number => typeof x === "number" && x > 0);
  const top = [...rows].filter((r) => r.score).sort((a, b) => b.score! - a.score!)[0];
  if (rows.length < 3 || pr.length < 2 || !top) return "";
  return `<p class="t14cite" style="padding:12px 14px;border-left:4px solid #d83b51;background:rgba(127,127,127,.08);border-radius:8px;margin:14px 0;line-height:1.55"><b>${esc(CITEH[L])}:</b> ${esc(LISTS[L](rows.length, new Set(rows.map((r) => r.city)).size, mL(Math.min(...pr), L), mL(Math.max(...pr), L), `${top.name}, ${top.city} (${sL(top.score, L)}/10)`))}</p>`;
}

/* ── T14.8: short answer on hotel pages ("Is it worth it? Yes, if... No, if...") ── */
const SH: Record<Lang, { h: (n: string) => string; yes: Record<P14["k"], (f: string) => string>; noB: (n: string, s: string) => string; noP: (lab: string, n: string, p: string, me: string) => string; plain: (f: string) => string }> = {
  en: { h: (n) => `Is ${n} worth it?`, yes: { budget: (f) => `Yes, if price comes first: it is the cheapest of our three picks in the city that passes the score rules (${f}).`, value: (f) => `Yes, if you want a good balance of guest score and price (${f}).`, lux: (f) => `Yes, if you want the top end of the city (${f}).` }, noB: (n, s) => `No, if you want the highest guest score: ${n} scores ${s}/10.`, noP: (lab, n, p, me) => `No, if price matters most: our ${lab}, ${n}, has a lower reference price.`, plain: (f) => `Key figures: ${f}.` },
  es: { h: (n) => `¿Merece la pena ${n}?`, yes: { budget: (f) => `Sí, si el precio es lo primero: es el más barato de nuestros tres elegidos de la ciudad que cumple las reglas de nota (${f}).`, value: (f) => `Sí, si buscas un buen equilibrio entre nota y precio (${f}).`, lux: (f) => `Sí, si quieres lo mejor de la ciudad (${f}).` }, noB: (n, s) => `No, si quieres la nota más alta: ${n} tiene ${s}/10.`, noP: (lab, n, p, me) => `No, si el precio manda: nuestro ${lab}, ${n}, tiene un precio de referencia más bajo.`, plain: (f) => `Datos clave: ${f}.` },
  de: { h: (n) => `Lohnt sich ${n}?`, yes: { budget: (f) => `Ja, wenn der Preis zuerst zählt: Es ist die günstigste unserer drei Empfehlungen in der Stadt, die die Bewertungsregeln erfüllt (${f}).`, value: (f) => `Ja, wenn Sie ein gutes Verhältnis von Gästebewertung und Preis suchen (${f}).`, lux: (f) => `Ja, wenn Sie das Beste der Stadt wollen (${f}).` }, noB: (n, s) => `Nein, wenn Sie die höchste Gästebewertung wollen: ${n} hat ${s}/10.`, noP: (lab, n, p, me) => `Nein, wenn der Preis am wichtigsten ist: unsere ${lab}, ${n}, hat einen niedrigeren Referenzpreis.`, plain: (f) => `Eckdaten: ${f}.` },
  fr: { h: (n) => `${n} vaut-il le coup ?`, yes: { budget: (f) => `Oui, si le prix passe avant tout : c'est le moins cher de nos trois choix dans la ville qui respecte les règles de note (${f}).`, value: (f) => `Oui, si vous cherchez un bon équilibre entre note et prix (${f}).`, lux: (f) => `Oui, si vous voulez le haut de gamme de la ville (${f}).` }, noB: (n, s) => `Non, si vous voulez la meilleure note : ${n} obtient ${s}/10.`, noP: (lab, n, p, me) => `Non, si le prix compte le plus : notre ${lab}, ${n}, a un prix de référence plus bas.`, plain: (f) => `Chiffres clés : ${f}.` },
  it: { h: (n) => `${n} ne vale la pena?`, yes: { budget: (f) => `Sì, se il prezzo viene prima: è la più economica delle nostre tre scelte in città che rispetta le regole sul voto (${f}).`, value: (f) => `Sì, se cerchi un buon equilibrio tra voto e prezzo (${f}).`, lux: (f) => `Sì, se vuoi il meglio della città (${f}).` }, noB: (n, s) => `No, se vuoi il voto più alto: ${n} ha ${s}/10.`, noP: (lab, n, p, me) => `No, se conta soprattutto il prezzo: la nostra ${lab}, ${n}, ha un prezzo di riferimento più basso.`, plain: (f) => `Dati chiave: ${f}.` },
  pt: { h: (n) => `Vale a pena o ${n}?`, yes: { budget: (f) => `Sim, se o preço vem primeiro: é o mais barato das nossas três escolhas na cidade que cumpre as regras de nota (${f}).`, value: (f) => `Sim, se procura um bom equilíbrio entre nota e preço (${f}).`, lux: (f) => `Sim, se quer o topo da cidade (${f}).` }, noB: (n, s) => `Não, se quer a nota mais alta: o ${n} tem ${s}/10.`, noP: (lab, n, p, me) => `Não, se o preço é o mais importante: a nossa ${lab}, ${n}, tem um preço de referência mais baixo.`, plain: (f) => `Dados principais: ${f}.` },
  da: { h: (n) => `Er ${n} pengene værd?`, yes: { budget: (f) => `Ja, hvis prisen kommer først: det er det billigste af vores tre valg i byen, der opfylder karakterreglerne (${f}).`, value: (f) => `Ja, hvis du vil have en god balance mellem gæstekarakter og pris (${f}).`, lux: (f) => `Ja, hvis du vil have byens bedste (${f}).` }, noB: (n, s) => `Nej, hvis du vil have den højeste gæstekarakter: ${n} har ${s}/10.`, noP: (lab, n, p, me) => `Nej, hvis prisen betyder mest: vores ${lab}, ${n}, har en lavere referencepris.`, plain: (f) => `Nøgletal: ${f}.` },
};
const PER: Record<Lang, string> = { en: "per night for 2 adults", es: "la noche para 2 adultos", de: "pro Nacht für 2 Erwachsene", fr: "la nuit pour 2 adultes", it: "a notte per 2 adulti", pt: "por noite para 2 adultos", da: "pr. nat for 2 voksne" };
const REV: Record<Lang, string> = { en: "reviews", es: "reseñas", de: "Bewertungen", fr: "avis", it: "recensioni", pt: "avaliações", da: "anmeldelser" };
export function hotelShort14(L: Lang, me: P14, others: P14[], km?: string) {
  const t = SH[L];
  const f = [me.k === "lux" && me.stars ? STARS[L](me.stars) : "", me.score ? `${sL(me.score, L)}/10${me.reviews ? ` (${iL(me.reviews, L)} ${REV[L]})` : ""}` : "", km ?? ""].filter(Boolean).join(", ");
  if (!f) return "";
  const lines = [t.yes[me.k](f)];
  const better = others.filter((o) => o.score && me.score && o.score > me.score).sort((a, b) => b.score! - a.score!)[0];
  const cheaper = others.filter((o) => o.nightly && me.nightly && o.nightly < me.nightly).sort((a, b) => a.nightly! - b.nightly!)[0];
  if (me.k === "budget" && better) lines.push(t.noB(better.name, sL(better.score, L)));
  else if (cheaper) lines.push(t.noP(cheaper.lab.toLowerCase(), cheaper.name, "", ""));
  else if (better) lines.push(t.noB(better.name, sL(better.score, L)));
  return `<section class="t14short" aria-labelledby="t14s"><h2 id="t14s">${esc(t.h(me.name))}</h2><p>${lines.map(esc).join(" ")}</p></section>`;
}

/* ── T14.7 / T14.38: /answers, global questions and one question per country (30 countries), each answered in one sentence ── */
const AQ = {
  en: {
    t: "Hotel answers: one-sentence facts from our picks", d: "Short, sourced answers about hotel prices and scores worldwide and in 30 countries, from the Top3Hotels picks (Booking.com reference prices for 2 adults).",
    h: "Hotel answers", lead: (n: number, m: string) => `One-sentence answers computed from our three picks in ${n} cities (${m}). Prices are Booking.com reference rates per night for 2 adults in 1 room, not live quotes.`,
    g: "Worldwide", c: "By country",
    q1: "What is the cheapest hotel rated 9 or more in our picks?", a1: (h: string, c: string, s: string, p: string) => `${h} in ${c}: guest score ${s}/10 for about ${p} per night.`,
    q2: "What is the cheapest five-star hotel in our picks?", a2: (h: string, c: string, p: string) => `${h} in ${c}, about ${p} per night.`,
    q3: "What is the cheapest well-rated budget hotel in Europe?", a3: (h: string, c: string, s: string, p: string) => `${h} in ${c}: ${s}/10 for about ${p} per night.`,
    q4: "What is the cheapest five-star hotel in Europe?", a4: (h: string, c: string, p: string) => `${h} in ${c}, about ${p} per night.`,
    q5: "Which city has the cheapest Best Value pick?", a5: (c: string, h: string, p: string) => `${c}: ${h} costs about ${p} per night.`,
    q6: "What does a good mid-range hotel night cost?", a6: (m: string, n: number) => `The median Best Value pick costs about ${m} per night across ${n} cities.`,
    q7: "How many cities have a five-star Luxury pick?", a7: (f: number, n: number) => `${f} of ${n} cities; the others show a four-star alternative, labelled as such.`,
    q8: "Which pick has the most guest reviews?", a8: (h: string, c: string, r: string) => `${h} in ${c}, with ${r} Booking.com reviews.`,
    q9: "Which pick has the highest guest score?", a9: (h: string, c: string, s: string, r: string) => `${h} in ${c}: ${s}/10 from ${r} reviews.`,
    q10: "What is the most expensive Luxury pick?", a10: (h: string, c: string, p: string) => `${h} in ${c}, about ${p} per night.`,
    qc: (k: string) => `What is the cheapest good hotel in ${k}?`, ac: (h: string, c: string, cat: string, s: string, p: string, n: number) => `${h} in ${c} (${cat}, ${s}/10), about ${p} per night, among our picks in ${n} cities.`,
    cats: { Budget: "Budget", "Best Value": "Best Value", Luxury: "Luxury" } as Record<string, string>,
    src: "Source: Top3Hotels open data (CC BY 4.0). Cite with a link to this page.",
  },
  es: {
    t: "Respuestas sobre hoteles: datos en una frase", d: "Respuestas cortas y con fuente sobre precios y notas de hotel en el mundo y en 30 países, a partir de los hoteles elegidos por Top3Hotels (precios de referencia de Booking.com para 2 adultos).",
    h: "Respuestas sobre hoteles", lead: (n: number, m: string) => `Respuestas de una frase calculadas con nuestros tres hoteles en ${n} ciudades (${m}). Los precios son tarifas de referencia de Booking.com por noche para 2 adultos en 1 habitación, no precios en directo.`,
    g: "En el mundo", c: "Por país",
    q1: "¿Cuál es el hotel más barato con nota de 9 o más?", a1: (h: string, c: string, s: string, p: string) => `${h}, en ${c}: nota ${s}/10 por unos ${p} la noche.`,
    q2: "¿Cuál es el cinco estrellas más barato?", a2: (h: string, c: string, p: string) => `${h}, en ${c}, por unos ${p} la noche.`,
    q3: "¿Cuál es el hotel económico bien valorado más barato de Europa?", a3: (h: string, c: string, s: string, p: string) => `${h}, en ${c}: ${s}/10 por unos ${p} la noche.`,
    q4: "¿Cuál es el cinco estrellas más barato de Europa?", a4: (h: string, c: string, p: string) => `${h}, en ${c}, por unos ${p} la noche.`,
    q5: "¿Qué ciudad tiene el hotel calidad-precio más barato?", a5: (c: string, h: string, p: string) => `${c}: ${h} cuesta unos ${p} la noche.`,
    q6: "¿Cuánto cuesta una buena noche de hotel de gama media?", a6: (m: string, n: number) => `La mediana del hotel calidad-precio es de unos ${m} la noche en ${n} ciudades.`,
    q7: "¿Cuántas ciudades tienen un cinco estrellas como hotel de lujo?", a7: (f: number, n: number) => `${f} de ${n} ciudades; las demás muestran una alternativa de cuatro estrellas, señalada como tal.`,
    q8: "¿Qué hotel elegido tiene más reseñas?", a8: (h: string, c: string, r: string) => `${h}, en ${c}, con ${r} reseñas de Booking.com.`,
    q9: "¿Qué hotel elegido tiene la nota más alta?", a9: (h: string, c: string, s: string, r: string) => `${h}, en ${c}: ${s}/10 con ${r} reseñas.`,
    q10: "¿Cuál es el hotel de lujo más caro?", a10: (h: string, c: string, p: string) => `${h}, en ${c}, por unos ${p} la noche.`,
    qc: (k: string) => `¿Cuál es el buen hotel más barato de ${k}?`, ac: (h: string, c: string, cat: string, s: string, p: string, n: number) => `${h}, en ${c} (${cat}, ${s}/10), por unos ${p} la noche, entre nuestros hoteles de ${n} ciudades.`,
    cats: { Budget: "económico", "Best Value": "calidad-precio", Luxury: "lujo" } as Record<string, string>,
    src: "Fuente: datos abiertos de Top3Hotels (CC BY 4.0). Cítalo con un enlace a esta página.",
  },
  de: {
    t: "Hotel-Antworten: Fakten in einem Satz aus unserer Auswahl", d: "Kurze Antworten mit Quelle zu Hotelpreisen und Bewertungen weltweit und in 30 Ländern, aus der Auswahl von Top3Hotels (Referenzpreise von Booking.com für 2 Erwachsene).",
    h: "Hotel-Antworten", lead: (n: number, m: string) => `Antworten in einem Satz, berechnet aus unseren drei Hotels in ${n} Städten (${m}). Die Preise sind Referenzpreise von Booking.com pro Nacht für 2 Erwachsene in 1 Zimmer, keine Live-Angebote.`,
    g: "Weltweit", c: "Nach Land",
    q1: "Welches ist das günstigste Hotel mit 9 oder mehr in unserer Auswahl?", a1: (h: string, c: string, s: string, p: string) => `${h} in ${c}: Gästebewertung ${s}/10 für etwa ${p} pro Nacht.`,
    q2: "Welches ist das günstigste Fünf-Sterne-Hotel in unserer Auswahl?", a2: (h: string, c: string, p: string) => `${h} in ${c}, etwa ${p} pro Nacht.`,
    q3: "Welches ist das günstigste gut bewertete Budget-Hotel in Europa?", a3: (h: string, c: string, s: string, p: string) => `${h} in ${c}: ${s}/10 für etwa ${p} pro Nacht.`,
    q4: "Welches ist das günstigste Fünf-Sterne-Hotel in Europa?", a4: (h: string, c: string, p: string) => `${h} in ${c}, etwa ${p} pro Nacht.`,
    q5: "Welche Stadt hat das günstigste Preis-Leistungs-Hotel?", a5: (c: string, h: string, p: string) => `${c}: ${h} kostet etwa ${p} pro Nacht.`,
    q6: "Was kostet eine gute Hotelnacht der Mittelklasse?", a6: (m: string, n: number) => `Das mittlere Preis-Leistungs-Hotel (Median) kostet etwa ${m} pro Nacht in ${n} Städten.`,
    q7: "Wie viele Städte haben ein Fünf-Sterne-Hotel als Luxus-Wahl?", a7: (f: number, n: number) => `${f} von ${n} Städten; die übrigen zeigen eine Vier-Sterne-Alternative, die als solche gekennzeichnet ist.`,
    q8: "Welches ausgewählte Hotel hat die meisten Gästebewertungen?", a8: (h: string, c: string, r: string) => `${h} in ${c}, mit ${r} Bewertungen auf Booking.com.`,
    q9: "Welches ausgewählte Hotel hat die höchste Gästebewertung?", a9: (h: string, c: string, s: string, r: string) => `${h} in ${c}: ${s}/10 aus ${r} Bewertungen.`,
    q10: "Welches ist das teuerste Luxus-Hotel der Auswahl?", a10: (h: string, c: string, p: string) => `${h} in ${c}, etwa ${p} pro Nacht.`,
    qc: (k: string) => `Welches ist das günstigste gute Hotel in ${k}?`, ac: (h: string, c: string, cat: string, s: string, p: string, n: number) => `${h} in ${c} (${cat}, ${s}/10), etwa ${p} pro Nacht, unter unseren Hotels in ${n} Städten.`,
    cats: { Budget: "Budget", "Best Value": "Preis-Leistung", Luxury: "Luxus" } as Record<string, string>,
    src: "Quelle: offene Daten von Top3Hotels (CC BY 4.0). Bitte mit einem Link auf diese Seite zitieren.",
  },
  fr: {
    t: "Réponses sur les hôtels : des faits en une phrase", d: "Réponses courtes et sourcées sur les prix et les notes des hôtels dans le monde et dans 30 pays, à partir des hôtels choisis par Top3Hotels (prix de référence Booking.com pour 2 adultes).",
    h: "Réponses sur les hôtels", lead: (n: number, m: string) => `Réponses en une phrase calculées à partir de nos trois hôtels dans ${n} villes (${m}). Les prix sont des tarifs de référence Booking.com par nuit pour 2 adultes dans 1 chambre, pas des prix en direct.`,
    g: "Dans le monde", c: "Par pays",
    q1: "Quel est l'hôtel le moins cher noté 9 ou plus dans notre sélection ?", a1: (h: string, c: string, s: string, p: string) => `${h}, à ${c} : note ${s}/10 pour environ ${p} la nuit.`,
    q2: "Quel est l'hôtel cinq étoiles le moins cher de notre sélection ?", a2: (h: string, c: string, p: string) => `${h}, à ${c}, environ ${p} la nuit.`,
    q3: "Quel est l'hôtel économique bien noté le moins cher d'Europe ?", a3: (h: string, c: string, s: string, p: string) => `${h}, à ${c} : ${s}/10 pour environ ${p} la nuit.`,
    q4: "Quel est l'hôtel cinq étoiles le moins cher d'Europe ?", a4: (h: string, c: string, p: string) => `${h}, à ${c}, environ ${p} la nuit.`,
    q5: "Quelle ville a l'hôtel au meilleur rapport qualité-prix le moins cher ?", a5: (c: string, h: string, p: string) => `${c} : ${h} coûte environ ${p} la nuit.`,
    q6: "Combien coûte une bonne nuit d'hôtel de milieu de gamme ?", a6: (m: string, n: number) => `L'hôtel au meilleur rapport qualité-prix médian coûte environ ${m} la nuit dans ${n} villes.`,
    q7: "Combien de villes ont un cinq étoiles comme choix luxe ?", a7: (f: number, n: number) => `${f} villes sur ${n} ; les autres affichent une alternative quatre étoiles, signalée comme telle.`,
    q8: "Quel hôtel choisi a le plus d'avis ?", a8: (h: string, c: string, r: string) => `${h}, à ${c}, avec ${r} avis sur Booking.com.`,
    q9: "Quel hôtel choisi a la meilleure note ?", a9: (h: string, c: string, s: string, r: string) => `${h}, à ${c} : ${s}/10 sur ${r} avis.`,
    q10: "Quel est l'hôtel de luxe le plus cher de la sélection ?", a10: (h: string, c: string, p: string) => `${h}, à ${c}, environ ${p} la nuit.`,
    qc: (k: string) => `Quel est le bon hôtel le moins cher (${k}) ?`, ac: (h: string, c: string, cat: string, s: string, p: string, n: number) => `${h}, à ${c} (${cat}, ${s}/10), environ ${p} la nuit, parmi nos hôtels de ${n} villes.`,
    cats: { Budget: "économique", "Best Value": "meilleur rapport qualité-prix", Luxury: "luxe" } as Record<string, string>,
    src: "Source : données ouvertes de Top3Hotels (CC BY 4.0). Citez-les avec un lien vers cette page.",
  },
  it: {
    t: "Risposte sugli hotel: dati in una frase", d: "Risposte brevi e con fonte su prezzi e voti degli hotel nel mondo e in 30 paesi, dagli hotel scelti da Top3Hotels (prezzi di riferimento Booking.com per 2 adulti).",
    h: "Risposte sugli hotel", lead: (n: number, m: string) => `Risposte in una frase calcolate dai nostri tre hotel in ${n} città (${m}). I prezzi sono tariffe di riferimento Booking.com a notte per 2 adulti in 1 camera, non prezzi in tempo reale.`,
    g: "Nel mondo", c: "Per paese",
    q1: "Qual è l'hotel più economico con voto 9 o più nella nostra selezione?", a1: (h: string, c: string, s: string, p: string) => `${h}, a ${c}: voto ${s}/10 per circa ${p} a notte.`,
    q2: "Qual è il cinque stelle più economico della nostra selezione?", a2: (h: string, c: string, p: string) => `${h}, a ${c}, circa ${p} a notte.`,
    q3: "Qual è l'hotel economico ben recensito più conveniente d'Europa?", a3: (h: string, c: string, s: string, p: string) => `${h}, a ${c}: ${s}/10 per circa ${p} a notte.`,
    q4: "Qual è il cinque stelle più economico d'Europa?", a4: (h: string, c: string, p: string) => `${h}, a ${c}, circa ${p} a notte.`,
    q5: "Quale città ha l'hotel qualità-prezzo più economico?", a5: (c: string, h: string, p: string) => `${c}: ${h} costa circa ${p} a notte.`,
    q6: "Quanto costa una buona notte in un hotel di fascia media?", a6: (m: string, n: number) => `L'hotel qualità-prezzo mediano costa circa ${m} a notte in ${n} città.`,
    q7: "Quante città hanno un cinque stelle come scelta di lusso?", a7: (f: number, n: number) => `${f} città su ${n}; le altre mostrano un'alternativa a quattro stelle, indicata come tale.`,
    q8: "Quale hotel scelto ha più recensioni?", a8: (h: string, c: string, r: string) => `${h}, a ${c}, con ${r} recensioni su Booking.com.`,
    q9: "Quale hotel scelto ha il voto più alto?", a9: (h: string, c: string, s: string, r: string) => `${h}, a ${c}: ${s}/10 da ${r} recensioni.`,
    q10: "Qual è l'hotel di lusso più caro della selezione?", a10: (h: string, c: string, p: string) => `${h}, a ${c}, circa ${p} a notte.`,
    qc: (k: string) => `Qual è il buon hotel più economico (${k})?`, ac: (h: string, c: string, cat: string, s: string, p: string, n: number) => `${h}, a ${c} (${cat}, ${s}/10), circa ${p} a notte, tra i nostri hotel di ${n} città.`,
    cats: { Budget: "economico", "Best Value": "qualità-prezzo", Luxury: "lusso" } as Record<string, string>,
    src: "Fonte: dati aperti di Top3Hotels (CC BY 4.0). Citali con un link a questa pagina.",
  },
  pt: {
    t: "Respostas sobre hotéis: factos numa frase", d: "Respostas curtas e com fonte sobre preços e notas de hotéis no mundo e em 30 países, a partir dos hotéis escolhidos pela Top3Hotels (preços de referência da Booking.com para 2 adultos).",
    h: "Respostas sobre hotéis", lead: (n: number, m: string) => `Respostas numa frase calculadas a partir dos nossos três hotéis em ${n} cidades (${m}). Os preços são tarifas de referência da Booking.com por noite para 2 adultos em 1 quarto, não preços em tempo real.`,
    g: "No mundo", c: "Por país",
    q1: "Qual é o hotel mais barato com nota 9 ou mais na nossa seleção?", a1: (h: string, c: string, s: string, p: string) => `${h}, em ${c}: nota ${s}/10 por cerca de ${p} por noite.`,
    q2: "Qual é o cinco estrelas mais barato da nossa seleção?", a2: (h: string, c: string, p: string) => `${h}, em ${c}, cerca de ${p} por noite.`,
    q3: "Qual é o hotel económico bem avaliado mais barato da Europa?", a3: (h: string, c: string, s: string, p: string) => `${h}, em ${c}: ${s}/10 por cerca de ${p} por noite.`,
    q4: "Qual é o cinco estrelas mais barato da Europa?", a4: (h: string, c: string, p: string) => `${h}, em ${c}, cerca de ${p} por noite.`,
    q5: "Que cidade tem o hotel com melhor relação qualidade-preço mais barato?", a5: (c: string, h: string, p: string) => `${c}: ${h} custa cerca de ${p} por noite.`,
    q6: "Quanto custa uma boa noite de hotel de gama média?", a6: (m: string, n: number) => `O hotel qualidade-preço mediano custa cerca de ${m} por noite em ${n} cidades.`,
    q7: "Quantas cidades têm um cinco estrelas como escolha de luxo?", a7: (f: number, n: number) => `${f} de ${n} cidades; as restantes mostram uma alternativa de quatro estrelas, assinalada como tal.`,
    q8: "Que hotel escolhido tem mais avaliações?", a8: (h: string, c: string, r: string) => `${h}, em ${c}, com ${r} avaliações na Booking.com.`,
    q9: "Que hotel escolhido tem a nota mais alta?", a9: (h: string, c: string, s: string, r: string) => `${h}, em ${c}: ${s}/10 em ${r} avaliações.`,
    q10: "Qual é o hotel de luxo mais caro da seleção?", a10: (h: string, c: string, p: string) => `${h}, em ${c}, cerca de ${p} por noite.`,
    qc: (k: string) => `Qual é o bom hotel mais barato (${k})?`, ac: (h: string, c: string, cat: string, s: string, p: string, n: number) => `${h}, em ${c} (${cat}, ${s}/10), cerca de ${p} por noite, entre os nossos hotéis de ${n} cidades.`,
    cats: { Budget: "económico", "Best Value": "qualidade-preço", Luxury: "luxo" } as Record<string, string>,
    src: "Fonte: dados abertos da Top3Hotels (CC BY 4.0). Cite com uma ligação para esta página.",
  },
  da: {
    t: "Hotelsvar: fakta i én sætning fra vores udvalg", d: "Korte svar med kilde om hotelpriser og bedømmelser i hele verden og i 30 lande, fra de hoteller Top3Hotels har valgt (referencepriser fra Booking.com for 2 voksne).",
    h: "Hotelsvar", lead: (n: number, m: string) => `Svar i én sætning beregnet ud fra vores tre hoteller i ${n} byer (${m}). Priserne er referencepriser fra Booking.com pr. nat for 2 voksne i 1 værelse, ikke aktuelle tilbud.`,
    g: "I hele verden", c: "Efter land",
    q1: "Hvilket er det billigste hotel med 9 eller mere i vores udvalg?", a1: (h: string, c: string, s: string, p: string) => `${h} i ${c}: gæstebedømmelse ${s}/10 for ca. ${p} pr. nat.`,
    q2: "Hvilket er det billigste femstjernede hotel i vores udvalg?", a2: (h: string, c: string, p: string) => `${h} i ${c}, ca. ${p} pr. nat.`,
    q3: "Hvilket er det billigste godt bedømte budgethotel i Europa?", a3: (h: string, c: string, s: string, p: string) => `${h} i ${c}: ${s}/10 for ca. ${p} pr. nat.`,
    q4: "Hvilket er det billigste femstjernede hotel i Europa?", a4: (h: string, c: string, p: string) => `${h} i ${c}, ca. ${p} pr. nat.`,
    q5: "Hvilken by har det billigste hotel med mest for pengene?", a5: (c: string, h: string, p: string) => `${c}: ${h} koster ca. ${p} pr. nat.`,
    q6: "Hvad koster en god hotelnat i mellemklassen?", a6: (m: string, n: number) => `Medianprisen for hotellet med mest for pengene er ca. ${m} pr. nat i ${n} byer.`,
    q7: "Hvor mange byer har et femstjernet hotel som luksusvalg?", a7: (f: number, n: number) => `${f} af ${n} byer; de øvrige viser et firestjernet alternativ, mærket som sådan.`,
    q8: "Hvilket valgt hotel har flest gæsteanmeldelser?", a8: (h: string, c: string, r: string) => `${h} i ${c}, med ${r} anmeldelser på Booking.com.`,
    q9: "Hvilket valgt hotel har den højeste bedømmelse?", a9: (h: string, c: string, s: string, r: string) => `${h} i ${c}: ${s}/10 fra ${r} anmeldelser.`,
    q10: "Hvilket er det dyreste luksushotel i udvalget?", a10: (h: string, c: string, p: string) => `${h} i ${c}, ca. ${p} pr. nat.`,
    qc: (k: string) => `Hvilket er det billigste gode hotel i ${k}?`, ac: (h: string, c: string, cat: string, s: string, p: string, n: number) => `${h} i ${c} (${cat}, ${s}/10), ca. ${p} pr. nat, blandt vores hoteller i ${n} byer.`,
    cats: { Budget: "budget", "Best Value": "mest for pengene", Luxury: "luksus" } as Record<string, string>,
    src: "Kilde: åbne data fra Top3Hotels (CC BY 4.0). Citér med et link til denne side.",
  },
};
export const ANSWERS_LANGS: Lang[] = ["en", "es", "de", "fr", "it", "pt", "da"];
export async function answersPage14(L: Lang) {
  const LL: Lang = ANSWERS_LANGS.includes(L) ? L : "en";
  const t = AQ[LL as keyof typeof AQ];
  const { bySlug } = await data();
  const picks = (await allPicks()).filter((r) => r.name);
  const st = await cityStats();
  const cc = (p: Pick) => bySlug.get(p.slug)?.cc ?? "";
  const cityL = (p: Pick) => { const c = bySlug.get(p.slug); return `${c ? cityName(c, LL) : p.city}, ${c ? new Intl.DisplayNames([LL], { type: "region" }).of(c.cc) ?? p.country : p.country}`; };
  const link = (p: Pick, txt: string) => `<a href="${P(LL, "/" + p.slug)}">${esc(txt)}</a>`;
  const by = <T,>(xs: T[], f: (x: T) => number) => [...xs].sort((a, b) => f(a) - f(b));
  const priced = picks.filter((p) => p.nightly);
  const qa: { q: string; a: string; html: string }[] = [];
  const add = (q: string, p: Pick | undefined, a: string) => { if (p && a) qa.push({ q, a, html: a.replace(esc(p.name), link(p, p.name)) }); };
  const nine = by(priced.filter((p) => (p.score ?? 0) >= 9), (p) => p.nightly!)[0];
  if (nine) add(t.q1, nine, esc(t.a1(nine.name, cityL(nine), sL(nine.score, LL), mL(nine.nightly, LL))));
  const five = by(priced.filter((p) => p.stars === 5), (p) => p.nightly!)[0];
  if (five) add(t.q2, five, esc(t.a2(five.name, cityL(five), mL(five.nightly, LL))));
  const eu = priced.filter((p) => CONT[cc(p)] === "EU");
  const euB = by(eu.filter((p) => p.cat === "Budget" && (p.score ?? 0) >= 8.5), (p) => p.nightly!)[0];
  if (euB) add(t.q3, euB, esc(t.a3(euB.name, cityL(euB), sL(euB.score, LL), mL(euB.nightly, LL))));
  const eu5 = by(eu.filter((p) => p.stars === 5), (p) => p.nightly!)[0];
  if (eu5) add(t.q4, eu5, esc(t.a4(eu5.name, cityL(eu5), mL(eu5.nightly, LL))));
  const bv = by(priced.filter((p) => p.cat === "Best Value"), (p) => p.nightly!);
  if (bv[0]) add(t.q5, bv[0], esc(t.a5(cityL(bv[0]), bv[0].name, mL(bv[0].nightly, LL))));
  const m = med(bv.map((p) => p.nightly!));
  if (m) qa.push({ q: t.q6, a: esc(t.a6(mL(m, LL), bv.length)), html: esc(t.a6(mL(m, LL), bv.length)) });
  const f5 = st.filter((s) => s.lux?.stars === 5).length;
  qa.push({ q: t.q7, a: esc(t.a7(f5, st.length)), html: esc(t.a7(f5, st.length)) });
  const mr = by(picks.filter((p) => p.reviews), (p) => -p.reviews!)[0];
  if (mr) add(t.q8, mr, esc(t.a8(mr.name, cityL(mr), iL(mr.reviews, LL))));
  const hs = by(picks.filter((p) => p.score && (p.reviews ?? 0) >= 100), (p) => -(p.score! * 1e7 + (p.reviews ?? 0)))[0];
  if (hs) add(t.q9, hs, esc(t.a9(hs.name, cityL(hs), sL(hs.score, LL), iL(hs.reviews, LL))));
  const lx = by(priced.filter((p) => p.cat === "Luxury"), (p) => -p.nightly!)[0];
  if (lx) add(t.q10, lx, esc(t.a10(lx.name, cityL(lx), mL(lx.nightly, LL))));
  // 30 countries with most cities: the cheapest pick rated 8 or more
  const byC = new Map<string, Pick[]>();
  for (const p of priced) byC.set(p.cslug, [...(byC.get(p.cslug) ?? []), p]);
  const nCities = (cs: string) => new Set((byC.get(cs) ?? []).map((p) => p.slug)).size;
  const top = [...byC.keys()].sort((a, b) => nCities(b) - nCities(a) || a.localeCompare(b)).slice(0, 30);
  const cq: { q: string; a: string; html: string; k: string }[] = [];
  for (const cs of top) {
    const ps = byC.get(cs)!;
    const p = by(ps.filter((x) => (x.score ?? 0) >= 8), (x) => x.nightly!)[0];
    if (!p) continue;
    const k = await countryLocal(cs, LL, p.country);
    const a = esc(t.ac(p.name, cityL(p), t.cats[p.cat] ?? p.cat, sL(p.score, LL), mL(p.nightly, LL), nCities(cs)));
    cq.push({ k, q: t.qc(k), a, html: a.replace(esc(p.name), link(p, p.name)) + ` <a href="${P(LL, `/country/${cs}`)}"${arrow32("country", LL, k)}>→</a>` });
  }
  cq.sort((a, b) => a.k.localeCompare(b.k, LL));
  const checked = picks.map((p) => iso34(p.checked)).filter(Boolean).sort().pop();
  // T34.12/T34.9: one summary per city for the 300 most searched destinations (same order as T23/T32)
  const bySl = new Map<string, Pick[]>();
  for (const p of picks) bySl.set(p.slug, [...(bySl.get(p.slug) ?? []), p]);
  const ORD = ["Budget", "Best Value", "Luxury"];
  const rows34: CityRow34[] = [];
  // T34.37: the 12 cities of the monthly AI-citation report first
  for (const slug of new Set(["rome", "paris", "london", "barcelona", "lisbon", "prague", "amsterdam", "copenhagen", "berlin", "madrid", "vienna", "budapest", ...TOP300_32])) {
    const ps = (bySl.get(slug) ?? []).sort((a, b) => ORD.indexOf(a.cat) - ORD.indexOf(b.cat));
    const c = bySlug.get(slug);
    if (!c || ps.length < 3) continue;
    rows34.push({ slug, href: P(LL, "/" + slug), name: cityName(c, LL), en: LL === "en" ? "" : c.city, country: new Intl.DisplayNames([LL], { type: "region" }).of(c.cc) ?? ps[0]!.country,
      picks: ps.map((p) => ({ cat: p.cat, name: p.name, score: p.score ? sL(p.score, LL) : undefined, price: p.nightly ? mL(p.nightly, LL) : undefined, stars: p.stars })),
      checked: ps.map((p) => iso34(p.checked)).filter(Boolean).sort().pop() });
  }
  const today = new Date().toISOString().slice(0, 10);
  const body = `<p class="crumbs"><a href="${P(LL, "/")}">Top3Hotels</a> › ${esc(t.h)}</p><h1>${esc(t.h)}<em>.</em></h1><p class="lead">${esc(t.lead(st.length, monthYear(undefined, LL)))}</p>${updLine34(LL, checked ?? today, dayL(checked ?? today, LL))}
<section aria-labelledby="ag"><h2 id="ag">${esc(t.g)}</h2><dl class="faq">${qa.map((x) => `<dt>${esc(x.q)}</dt><dd>${x.html}</dd>`).join("")}</dl></section>
<section aria-labelledby="ac"><h2 id="ac">${esc(t.c)}</h2><dl class="faq">${cq.map((x) => `<dt>${esc(x.q)}</dt><dd>${x.html}</dd>`).join("")}</dl></section>
${citySection34(LL, rows34, (iso) => dayL(iso, LL))}
<p class="note">${esc(t.src)} <a href="${P(LL, "/open-data")}">${({ en: "Open data", es: "Datos abiertos", de: "Offene Daten", fr: "Données ouvertes", it: "Dati aperti", pt: "Dados abertos", da: "Åbne data" } as Record<string, string>)[LL]}</a> · <a href="/about-data"${LL === "en" ? "" : ' hreflang="en"'}>${({ en: "Licence and attribution", es: "Licencia y atribución", de: "Lizenz und Namensnennung", fr: "Licence et attribution", it: "Licenza e attribuzione", pt: "Licença e atribuição", da: "Licens og kreditering" } as Record<string, string>)[LL]}</a> · <a href="${P(LL, "/how-we-choose")}">${({ en: "How we choose", es: "Cómo elegimos", de: "So wählen wir", fr: "Comment nous choisissons", it: "Come scegliamo", pt: "Como escolhemos", da: "Sådan vælger vi" } as Record<string, string>)[LL]}</a></p>`;
  const strip = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  const ld = [{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: LL, dateModified: (checked ?? today).slice(0, 10), mainEntity: [...qa, ...cq].map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: strip(x.a) } })) }];
  return page({ L: LL, title: `${t.t} | Top3Hotels`, description: t.d, path: "/answers", body, ld, alts: ANSWERS_LANGS });
}

/* ── T14.12: the scoring formulas in plain text ── */
export function methodologyData14() {
  const body = `<p class="crumbs"><a href="/">Top3Hotels</a> › <a href="/how-we-choose">How we choose</a> › Formulas</p><h1>The formulas behind the picks<em>.</em></h1>
<p class="lead">Plain-text formulas used to choose the Budget, Best Value and Luxury hotel of each city, so they can be quoted and checked. The rules in words are on <a href="/how-we-choose">How we choose</a>.</p>
<div class="prose">
<h2 id="inputs">Inputs</h2><p>For each city: the hotels Booking.com returns for one reference stay (2 adults, 1 room, 2 nights), each with a guest score from 0 to 10, a number of guest reviews, a star rating and a total price in EUR. Nightly price = total price / 2.</p>
<h2 id="v1">Version 1 (first 1,000 cities, queried 19 and 20 September 2026)</h2>
<pre style="white-space:pre-wrap;word-break:break-word;max-width:100%;overflow-x:auto;font-size:14px;background:rgba(127,127,127,.08);padding:12px;border-radius:8px">adjusted_score = (score × reviews + 8 × 100) / (reviews + 100)
eligible = score ≥ 8 and reviews ≥ 50 and price &gt; 0 and 24-hour reception
Luxury   = eligible five-star hotel with the highest adjusted_score
           (none: four-star with score ≥ 8.5, labelled as an upscale four-star alternative)
Budget   = lowest total price among the other eligible hotels of up to four stars
Best Value = highest  adjusted_score − 0.35 × ln(price / budget_price)
           among the remaining hotels of up to four stars</pre>
<p>The prior of 100 reviews and the coefficient 0.35 are choices of this version, not Booking.com standards or the result of a study with travellers.</p>
<h2 id="v2">Version 2 (cities added from October 2026)</h2>
<pre style="white-space:pre-wrap;word-break:break-word;max-width:100%;overflow-x:auto;font-size:14px;background:rgba(127,127,127,.08);padding:12px;border-radius:8px">confidence = (score × reviews + 8.0 × 50) / (reviews + 50)
eligible   = reviews ≥ 15 and score ≥ 7.0 (apartments left out when 8 or more hotels qualify)
median     = median nightly price of the eligible hotels
threshold  = 8.0 if 25 or more eligible hotels, else 7.5
Budget     = cheapest eligible hotel with score ≥ threshold
Luxury     = five-star with score ≥ 8.0 and the highest confidence
             (none: four-star with score ≥ 8.5; none: the best-rated hotel with the most stars)
Best Value = highest confidence (ties: lower price) among the remaining hotels priced
             between the Budget price and min(Luxury price, max(1.15 × median, 1.2 × Budget price))</pre>
<h2 id="example">Worked example</h2><p>A hotel rated 9.4 from 4,000 reviews: (9.4 × 4,000 + 8 × 50) / 4,050 = 9.38. A hotel rated 9.8 from 12 reviews: (9.8 × 12 + 8 × 50) / 62 = 8.35. The first one ranks higher, which is the point of weighting by the number of reviews.</p>
<h2 id="limits">Limits</h2><p>The search is not exhaustive: it depends on what Booking.com returns for those dates and can favour hotels with more reviews. Prices are reference rates for the stated dates, not live quotes; confirm the price for your own dates before booking. Nobody from Top3Hotels stayed in these hotels to rank them.</p>
<p class="note">Licence: CC BY 4.0. Cite as: Top3Hotels, "The formulas behind the picks", ${SITE}/methodology-data.</p></div>`;
  return page({ L: "en", title: "Formulas behind the picks | Top3Hotels methodology data", description: "The exact formulas Top3Hotels uses to choose the Budget, Best Value and Luxury hotel in each city: adjusted score, eligibility and Best Value, in plain text.", path: "/methodology-data", body, ld: [{ "@context": "https://schema.org", "@type": "TechArticle", headline: "The formulas behind the picks", url: SITE + "/methodology-data", inLanguage: "en", dateModified: "2026-11-26", author: { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels" }, license: "https://creativecommons.org/licenses/by/4.0/" }] });
}

/* ── T14.32: public changelog with real dates (from the git history and docs/tandas/log.md) ── */
export const CHANGES14: [string, string][] = [
  ["2026-09-20", "First catalogue: 1,000 cities and 3,000 hotels from Booking.com queries of 19 and 20 September 2026 (method version 1)."],
  ["2026-10-08", "New cities built with method version 2 (review-confidence weighted by 50 reviews, Best Value near the sample median)."],
  ["2026-11-26", "Batch 1: visible errors fixed (prices, dates and figures that did not match between pages)."],
  ["2026-11-26", "Batches 2 and 3: every hotel card links straight to Booking.com without dates; canonical, hreflang and sitemaps reviewed."],
  ["2026-11-26", "Batches 4 and 5: city and hotel pages show distances, airport, nearest station and data-only questions."],
  ["2026-11-26", "Batch 6: spa, gym and pool filters reuse the city's picks when they qualify."],
  ["2026-11-26", "Batch 7: pages that were only in English and Spanish translated into German, French, Italian, Portuguese and Danish."],
  ["2026-11-26", "Batches 8 to 10: where to stay, airport and station, families, pets and accessibility, only from listed facilities."],
  ["2026-11-26", "Batch 11: seasons, climate (NASA POWER) and events."],
  ["2026-11-26", "Batch 12: regions (GeoNames), continents, islands, coast, mountains and one-week routes."],
  ["2026-11-26", "Batch 13: structured data in one function, Wikidata links checked, no review stars or price ranges in markup."],
  ["2026-11-26", "Batch 14: quotable summaries, answers page, formulas page, hotel dataset and this changelog."],
  ["2026-11-26", "Batch 15: worked example on How we choose, photo policy, accessibility statement, site FAQ, data status, page for hotels, imprint in 7 languages, a report link and the site date on every page."],
  ["2026-11-27", "Batches 16 to 20: lighter pages (shared scripts cached), accessibility checks (WCAG 2.2 AA) on every template, travel tools in 7 languages and weekly monitors."],
  ["2026-12-07", "Batch 21: gym, pool and translated filter data moved so /gyms and the English and Spanish sitemaps load again; 'hotels near' pages indexed only when two picks are within 1.5 km; sitemaps list cities first with the date their prices were last checked; city headings name the country when two cities share a name."],
  ["2026-12-08", "Batch 34: one-sentence summary for each of the 300 most searched cities on /answers, now in 7 languages; About the data (licence, attribution line, dated copy of the dataset); dated list of every pick that was replaced (also as JSON)."],
  ["2026-12-08", "Batch 35: Trust and transparency page; how we check prices; why a hotel is not listed (eligibility, five-star Luxury rule, update frequency); data quality by city (hotels compared and age of the checks, also as JSON); known issues; third-party licences; quarterly study of hotel prices by country; four new entries in the corrections log."],
];
export function changelog14() {
  const body = `<p class="crumbs"><a href="/">Top3Hotels</a> › Changelog</p><h1>Changelog<em>.</em></h1><p class="lead">Changes to the data and to the method, by date. Smaller fixes are in the <a href="https://github.com/calory89/top-3-hotels/commits/main" rel="nofollow noopener">public history of the code</a> when it is available.</p>
<div class="prose"><ul class="t14log">${[...CHANGES14].reverse().map(([d, x]) => `<li><time datetime="${d}">${d}</time>: ${esc(x)}</li>`).join("")}</ul><p class="note">Method: <a href="/how-we-choose">How we choose</a> · <a href="/methodology-data">Formulas</a> · Data: <a href="/open-data">Open data</a></p></div>`;
  return page({ L: "en", title: "Changelog: data and method updates | Top3Hotels", description: "Dated list of changes to the Top3Hotels data and to the method used to choose the three hotels per city.", path: "/changelog", body });
}

/* ── T14.36: dataset of hotel pages ── */
const csvCell = (v: unknown) => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export async function hotelsCsv14() {
  const { bySlug } = await data();
  const rows = (await hotelPagesList()).filter((r) => r.slug && r.city_slug && /^[a-z0-9]/.test(r.slug));
  const head = ["hotel_page", "city", "country", "category", "languages", "published", "url"];
  const out = [head.join(",")];
  for (const r of rows.sort((a, b) => a.slug.localeCompare(b.slug))) {
    const c = bySlug.get(r.city_slug);
    out.push([r.slug, c?.city ?? r.city_slug, c?.country ?? "", ({ budget: "Budget", value: "Best Value", lux: "Luxury" } as Record<string, string>)[r.cat] ?? r.cat, (r.langs ?? ["en"]).join(" "), (r.published_at ?? "").slice(0, 10), `${SITE}/hotel/${r.slug}`].map(csvCell).join(","));
  }
  return out.join("\n") + "\n"; // licence and description travel in the Link header (CC BY 4.0, /open-data)
}

/* ── T14.47: how we use AI (about page) ── */
export const AI_ABOUT = `<h2 id="ai">How we use AI</h2><p>The three picks of each city are chosen by the fixed rules on <a href="/how-we-choose">How we choose</a> and the <a href="/methodology-data">formulas</a>, not by an AI model. Guest scores, review counts and prices come from Booking.com and are never generated.</p><p>Some texts are drafted with AI language models from those data: the longer descriptions on hotel pages and parts of the translations. Before they are shown, an automatic filter removes sentences that state prices, past stays or sample figures, and the live figures on the page come from the data, not from the text. We did not stay in the hotels, and no text says otherwise. If you spot a mistake, use the report link on the page.</p>`;

/* ── llms.txt additions ── */
export const LLMS14 = `\n## Answers and method\n- [Hotel answers in one sentence, with a summary for each of the 300 most searched cities](https://www.top3hotels.com/answers) (also in [es](https://www.top3hotels.com/es/answers), [de](https://www.top3hotels.com/de/answers), [fr](https://www.top3hotels.com/fr/answers), [it](https://www.top3hotels.com/it/answers), [pt](https://www.top3hotels.com/pt/answers), [da](https://www.top3hotels.com/da/answers))\n- [The formulas behind the picks](https://www.top3hotels.com/methodology-data)\n- [Changelog of data and method](https://www.top3hotels.com/changelog)\n- [Hotel pages dataset (CSV)](https://www.top3hotels.com/data/hotels.csv)\n- [Monthly report: hotel prices in Europe](https://www.top3hotels.com/reports/hotel-prices-europe)\n${LLMS15}`;

/* ── T14.22 / T14.24: median price by country (SVG bars with the same numbers in a table) ── */
const MC: Record<Lang, { h: string; lead: (n: number) => string; c: string; n: string; b: string; v: string; svg: string }> = {
  en: { h: "Median price by country", lead: (n) => `Countries with 5 or more cities (${n}). Median of our picks, Booking.com reference price per night for 2 adults.`, c: "Country", n: "Cities", b: "Budget", v: "Best Value", svg: "Bar chart of the median Best Value price by country; the same numbers are in the table." },
  es: { h: "Precio mediano por país", lead: (n) => `Países con 5 ciudades o más (${n}). Mediana de nuestros hoteles, precio de referencia de Booking.com por noche para 2 adultos.`, c: "País", n: "Ciudades", b: "Económico", v: "Calidad-precio", svg: "Gráfico de barras del precio mediano calidad-precio por país; las mismas cifras están en la tabla." },
  de: { h: "Medianpreis nach Land", lead: (n) => `Länder mit 5 oder mehr Städten (${n}). Median unserer Empfehlungen, Referenzpreis von Booking.com pro Nacht für 2 Erwachsene.`, c: "Land", n: "Städte", b: "Günstig", v: "Preis-Leistung", svg: "Balkendiagramm des Medianpreises der Preis-Leistungs-Wahl nach Land; dieselben Zahlen stehen in der Tabelle." },
  fr: { h: "Prix médian par pays", lead: (n) => `Pays avec 5 villes ou plus (${n}). Médiane de nos choix, prix de référence Booking.com par nuit pour 2 adultes.`, c: "Pays", n: "Villes", b: "Petit budget", v: "Qualité-prix", svg: "Diagramme en barres du prix médian qualité-prix par pays ; les mêmes chiffres sont dans le tableau." },
  it: { h: "Prezzo mediano per paese", lead: (n) => `Paesi con 5 o più città (${n}). Mediana delle nostre scelte, prezzo di riferimento di Booking.com a notte per 2 adulti.`, c: "Paese", n: "Città", b: "Economico", v: "Qualità-prezzo", svg: "Grafico a barre del prezzo mediano qualità-prezzo per paese; gli stessi numeri sono nella tabella." },
  pt: { h: "Preço mediano por país", lead: (n) => `Países com 5 ou mais cidades (${n}). Mediana das nossas escolhas, preço de referência do Booking.com por noite para 2 adultos.`, c: "País", n: "Cidades", b: "Económico", v: "Qualidade-preço", svg: "Gráfico de barras do preço mediano qualidade-preço por país; os mesmos números estão na tabela." },
  da: { h: "Medianpris efter land", lead: (n) => `Lande med 5 eller flere byer (${n}). Median af vores valg, referencepris fra Booking.com pr. nat for 2 voksne.`, c: "Land", n: "Byer", b: "Budget", v: "Mest for pengene", svg: "Søjlediagram over medianprisen for mest for pengene efter land; de samme tal står i tabellen." },
};
export async function countryMedians14(L: Lang, only?: (cc: string) => boolean, min = 5) {
  const { bySlug } = await data();
  const st = await cityStats();
  const by = new Map<string, { cs: string; name: string; cc: string; b: number[]; v: number[] }>();
  for (const s of st) {
    const cc = bySlug.get(s.slug)?.cc ?? "";
    if (only && !only(cc)) continue;
    const r = by.get(s.cslug) ?? { cs: s.cslug, name: s.country, cc, b: [], v: [] };
    if (s.budget?.nightly) r.b.push(s.budget.nightly);
    if (s.value?.nightly) r.v.push(s.value.nightly);
    by.set(s.cslug, r);
  }
  const rows = await Promise.all([...by.values()].filter((r) => r.v.length >= min).map(async (r) => ({ ...r, k: await countryLocal(r.cs, L, r.name), mb: med(r.b) ?? 0, mv: med(r.v) ?? 0 })));
  rows.sort((a, b) => a.mv - b.mv);
  if (!rows.length) return { html: "", rows };
  const t = MC[L];
  const max = Math.max(...rows.map((r) => r.mv));
  const W = 640, bh = 18, gap = 6, lw = 170, H = rows.length * (bh + gap) + 10;
  const svg = `<svg class="t14bars" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(`${t.svg} ${rows[0]!.k}: ${mL(rows[0]!.mv, L)}; ${rows[rows.length - 1]!.k}: ${mL(rows[rows.length - 1]!.mv, L)}.`)}" style="max-width:${W}px;height:auto;font:12px Inter,system-ui,sans-serif">${rows.map((r, i) => { const y = 5 + i * (bh + gap); const w = Math.max(2, Math.round(((W - lw - 70) * r.mv) / max)); return `<text x="${lw - 8}" y="${y + 13}" text-anchor="end" fill="currentColor">${esc(r.k)}</text><rect x="${lw}" y="${y}" width="${w}" height="${bh}" rx="4" fill="#d83b51"></rect><text x="${lw + w + 6}" y="${y + 13}" fill="currentColor">${esc(mL(r.mv, L))}</text>`; }).join("")}</svg>`;
  const table = `<div class="tablewrap" style="overflow-x:auto"><table class="ix"><thead><tr><th>${esc(t.c)}</th><th>${esc(t.n)}</th><th>${esc(t.b)}</th><th>${esc(t.v)}</th></tr></thead><tbody>${rows.map((r) => `<tr><td><a href="${P(L, `/country/${r.cs}`)}">${esc(r.k)}</a></td><td>${r.v.length}</td><td>${esc(mL(r.mb, L))}</td><td><b>${esc(mL(r.mv, L))}</b></td></tr>`).join("")}</tbody></table></div>`;
  return { html: `<h2 id="by-country">${esc(t.h)}</h2><p class="note">${esc(t.lead(rows.length))}</p><div class="t14chart" style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start">${svg}${table}</div>`, rows };
}

/* ── T14.23: monthly report page "Hotel prices in Europe" (T31.3: 7 languages) ── */
type R14T = { t: (m: string) => string; d: (n: number) => string; lead: (n: number) => string; med: (p: string) => string; cheap: (c: string, k: string, h: string, p: string) => string; dear: (c: string, k: string, h: string, p: string) => string; ctry: (a: string, pa: string, b: string, pb: string) => string; kh: string; src: string; idx: string; od: string; fx: string };
const R14: Record<Lang, R14T> = {
  en: { t: (m) => `Hotel prices in Europe (${m})`, d: (n) => `What a good hotel night costs in Europe: median by country and the cheapest and most expensive cities, from the Top3Hotels picks in ${n} European cities.`, lead: (n) => `Monthly report from our picks in ${n} European cities. Booking.com reference prices per night for 2 adults in 1 room (stay of 10 to 12 November 2026), not live quotes.`, med: (p) => `The median Best Value pick in Europe costs about ${p} per night.`, cheap: (c, k, h, p) => `Cheapest: ${c} (${k}), ${h}, about ${p}.`, dear: (c, k, h, p) => `Most expensive: ${c} (${k}), ${h}, about ${p}.`, ctry: (a, pa, b, pb) => `Lowest country median: ${a} (${pa}); highest: ${b} (${pb}).`, kh: "Key figures", src: "Source: Top3Hotels open data (CC BY 4.0).", idx: "Price index", od: "Open data", fx: "Formulas" },
  es: { t: (m) => `Precio de los hoteles en Europa (${m})`, d: (n) => `Cuánto cuesta una buena noche de hotel en Europa: mediana por país y ciudades más baratas y más caras, con los hoteles de Top3Hotels en ${n} ciudades europeas.`, lead: (n) => `Informe mensual con nuestros hoteles en ${n} ciudades europeas. Precios de referencia de Booking.com por noche para 2 adultos en 1 habitación (estancia del 10 al 12 de noviembre de 2026), no precios en directo.`, med: (p) => `La mediana del hotel calidad-precio en Europa es de unos ${p} la noche.`, cheap: (c, k, h, p) => `La más barata: ${c} (${k}), ${h}, unos ${p}.`, dear: (c, k, h, p) => `La más cara: ${c} (${k}), ${h}, unos ${p}.`, ctry: (a, pa, b, pb) => `País con la mediana más baja: ${a} (${pa}); más alta: ${b} (${pb}).`, kh: "Cifras clave", src: "Fuente: datos abiertos de Top3Hotels (CC BY 4.0).", idx: "Índice de precios", od: "Datos abiertos", fx: "Fórmulas" },
  de: { t: (m) => `Hotelpreise in Europa (${m})`, d: (n) => `Was eine gute Hotelnacht in Europa kostet: Median nach Land sowie die günstigsten und teuersten Städte, aus den Top3Hotels-Empfehlungen in ${n} europäischen Städten.`, lead: (n) => `Monatsbericht aus unseren Empfehlungen in ${n} europäischen Städten. Referenzpreise von Booking.com pro Nacht für 2 Erwachsene in 1 Zimmer (Aufenthalt vom 10. bis 12. November 2026), keine Live-Preise.`, med: (p) => `Das mittlere Preis-Leistungs-Hotel in Europa kostet etwa ${p} pro Nacht.`, cheap: (c, k, h, p) => `Am günstigsten: ${c} (${k}), ${h}, etwa ${p}.`, dear: (c, k, h, p) => `Am teuersten: ${c} (${k}), ${h}, etwa ${p}.`, ctry: (a, pa, b, pb) => `Niedrigster Landesmedian: ${a} (${pa}); höchster: ${b} (${pb}).`, kh: "Kennzahlen", src: "Quelle: offene Daten von Top3Hotels (CC BY 4.0).", idx: "Preisindex", od: "Offene Daten", fx: "Formeln" },
  fr: { t: (m) => `Prix des hôtels en Europe (${m})`, d: (n) => `Combien coûte une bonne nuit d'hôtel en Europe : médiane par pays et villes les moins chères et les plus chères, d'après les choix Top3Hotels dans ${n} villes européennes.`, lead: (n) => `Rapport mensuel établi à partir de nos choix dans ${n} villes européennes. Prix de référence Booking.com par nuit pour 2 adultes en 1 chambre (séjour du 10 au 12 novembre 2026), pas des prix en direct.`, med: (p) => `Le choix qualité-prix médian en Europe coûte environ ${p} la nuit.`, cheap: (c, k, h, p) => `La moins chère : ${c} (${k}), ${h}, environ ${p}.`, dear: (c, k, h, p) => `La plus chère : ${c} (${k}), ${h}, environ ${p}.`, ctry: (a, pa, b, pb) => `Médiane nationale la plus basse : ${a} (${pa}) ; la plus haute : ${b} (${pb}).`, kh: "Chiffres clés", src: "Source : données ouvertes de Top3Hotels (CC BY 4.0).", idx: "Indice des prix", od: "Données ouvertes", fx: "Formules" },
  it: { t: (m) => `Prezzi degli hotel in Europa (${m})`, d: (n) => `Quanto costa una buona notte in hotel in Europa: mediana per paese e città più economiche e più care, dalle scelte di Top3Hotels in ${n} città europee.`, lead: (n) => `Rapporto mensile basato sulle nostre scelte in ${n} città europee. Prezzi di riferimento di Booking.com a notte per 2 adulti in 1 camera (soggiorno dal 10 al 12 novembre 2026), non prezzi in tempo reale.`, med: (p) => `La scelta qualità-prezzo mediana in Europa costa circa ${p} a notte.`, cheap: (c, k, h, p) => `La più economica: ${c} (${k}), ${h}, circa ${p}.`, dear: (c, k, h, p) => `La più cara: ${c} (${k}), ${h}, circa ${p}.`, ctry: (a, pa, b, pb) => `Mediana nazionale più bassa: ${a} (${pa}); più alta: ${b} (${pb}).`, kh: "Dati principali", src: "Fonte: dati aperti di Top3Hotels (CC BY 4.0).", idx: "Indice dei prezzi", od: "Dati aperti", fx: "Formule" },
  pt: { t: (m) => `Preços dos hotéis na Europa (${m})`, d: (n) => `Quanto custa uma boa noite de hotel na Europa: mediana por país e cidades mais baratas e mais caras, a partir das escolhas da Top3Hotels em ${n} cidades europeias.`, lead: (n) => `Relatório mensal com as nossas escolhas em ${n} cidades europeias. Preços de referência do Booking.com por noite para 2 adultos em 1 quarto (estadia de 10 a 12 de novembro de 2026), não preços em direto.`, med: (p) => `A escolha qualidade-preço mediana na Europa custa cerca de ${p} por noite.`, cheap: (c, k, h, p) => `A mais barata: ${c} (${k}), ${h}, cerca de ${p}.`, dear: (c, k, h, p) => `A mais cara: ${c} (${k}), ${h}, cerca de ${p}.`, ctry: (a, pa, b, pb) => `País com a mediana mais baixa: ${a} (${pa}); mais alta: ${b} (${pb}).`, kh: "Números principais", src: "Fonte: dados abertos da Top3Hotels (CC BY 4.0).", idx: "Índice de preços", od: "Dados abertos", fx: "Fórmulas" },
  da: { t: (m) => `Hotelpriser i Europa (${m})`, d: (n) => `Hvad en god hotelnat koster i Europa: median efter land og de billigste og dyreste byer, ud fra Top3Hotels' valg i ${n} europæiske byer.`, lead: (n) => `Månedlig rapport ud fra vores valg i ${n} europæiske byer. Referencepriser fra Booking.com pr. nat for 2 voksne i 1 værelse (ophold 10.-12. november 2026), ikke live-priser.`, med: (p) => `Det mediane mest-for-pengene-valg i Europa koster omkring ${p} pr. nat.`, cheap: (c, k, h, p) => `Billigst: ${c} (${k}), ${h}, omkring ${p}.`, dear: (c, k, h, p) => `Dyrest: ${c} (${k}), ${h}, omkring ${p}.`, ctry: (a, pa, b, pb) => `Laveste landemedian: ${a} (${pa}); højeste: ${b} (${pb}).`, kh: "Nøgletal", src: "Kilde: Top3Hotels' åbne data (CC BY 4.0).", idx: "Prisindeks", od: "Åbne data", fx: "Formler" },
};
export const REPORT14_LANGS: Lang[] = ["en", "es", "de", "fr", "it", "pt", "da"];
export async function europeReport14(L: Lang) {
  const LL: Lang = R14[L] ? L : "en";
  const { html: tbl, rows } = await countryMedians14(LL, (cc) => CONT[cc] === "EU", 3);
  const st = await cityStats();
  const { bySlug } = await data();
  const eu = st.filter((s) => CONT[bySlug.get(s.slug)?.cc ?? ""] === "EU" && s.value?.nightly);
  const m = med(eu.map((s) => s.value!.nightly!));
  const cheap = [...eu].sort((a, b) => a.value!.nightly! - b.value!.nightly!)[0];
  const dear = [...eu].sort((a, b) => b.value!.nightly! - a.value!.nightly!)[0];
  const mon = monthYear(undefined, LL);
  const R = R14[LL];
  const cn = (s: typeof eu[number]) => { const c = bySlug.get(s.slug); return c ? cityName(c, LL) : s.city; };
  const kn = (s: typeof eu[number]) => countryLocal(s.cslug, LL, s.country);
  const k = [R.med(mL(m, LL)), cheap ? R.cheap(cn(cheap), await kn(cheap), cheap.value!.name, mL(cheap.value!.nightly, LL)) : "", dear ? R.dear(cn(dear), await kn(dear), dear.value!.name, mL(dear.value!.nightly, LL)) : "", rows.length ? R.ctry(rows[0]!.k, mL(rows[0]!.mv, LL), rows[rows.length - 1]!.k, mL(rows[rows.length - 1]!.mv, LL)) : ""];
  const title = R.t(mon);
  const body = `<p class="crumbs"><a href="${P(LL, "/")}">Top3Hotels</a> › <a href="${P(LL, "/hotel-price-index")}">${esc(R.idx)}</a> › ${esc(LL === "en" ? "Europe" : title.split(" (")[0]!)}</p><h1>${esc(title)}<em>.</em></h1><p class="lead">${esc(R.lead(eu.length))}</p><h2>${esc(R.kh)}</h2><ul>${k.filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${tbl}<p class="note">${esc(R.src)} <a href="${P(LL, "/open-data")}">${esc(R.od)}</a> · <a href="/methodology-data"${LL === "en" ? "" : ' hreflang="en"'}>${esc(R.fx)}</a></p>`;
  return page({ L: LL, title: `${title} | Top3Hotels`, description: R.d(eu.length), path: "/reports/hotel-prices-europe", body, alts: REPORT14_LANGS, ld: [{ "@context": "https://schema.org", "@type": "Article", headline: title, inLanguage: LL, dateModified: "2026-12-08", author: { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels" }, isBasedOn: SITE + "/open-data" }] });
}
