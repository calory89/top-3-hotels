/**
 * T34 (ronda 2, "Que la IA nos cite"): resúmenes por ciudad en /answers (7 idiomas),
 * fecha visible y en JSON-LD, /about-data (licencia, atribución, versiones), cambios de picks.
 * Solo datos que ya existen (picks de Booking.com con su fecha de comprobación): nada inventado.
 */
type L7 = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
const pick = <T,>(m: Record<L7, T>, L: string): T => m[(L in m ? L : "en") as L7];

export type CityRow34 = {
  slug: string; href: string; name: string; en: string; country: string;
  picks: { cat: string; name: string; score?: string | undefined; price?: string | undefined; stars?: number | undefined }[];
  checked?: string | undefined;
};

const C34: Record<L7, { h: string; lead: string; upd: string; cat: Record<string, string>; about: string; star: (n: number) => string; and: string; tail: (d: string) => string; link: string }> = {
  en: { h: "By city: the most searched destinations", lead: "One short summary per city with its three picks. Each line links to the full page.", upd: "Updated", cat: { Budget: "Budget", "Best Value": "Best Value", Luxury: "Luxury" }, about: "about", star: (n) => `${n}-star`, and: "and", tail: (d) => `Booking.com guest scores and reference prices per night for 2 adults${d ? `, checked ${d}` : ""}.`, link: "See the three hotels" },
  es: { h: "Por ciudad: los destinos más buscados", lead: "Un resumen corto por ciudad con sus tres hoteles. Cada línea enlaza a la página completa.", upd: "Actualizado", cat: { Budget: "económico", "Best Value": "calidad-precio", Luxury: "lujo" }, about: "unos", star: (n) => `${n} estrellas`, and: "y", tail: (d) => `Notas de huéspedes y precios de referencia de Booking.com por noche para 2 adultos${d ? `, comprobados el ${d}` : ""}.`, link: "Ver los tres hoteles" },
  de: { h: "Nach Stadt: die meistgesuchten Reiseziele", lead: "Eine kurze Zusammenfassung pro Stadt mit ihren drei Hotels. Jede Zeile verlinkt auf die vollständige Seite.", upd: "Aktualisiert", cat: { Budget: "Budget", "Best Value": "Preis-Leistung", Luxury: "Luxus" }, about: "etwa", star: (n) => `${n} Sterne`, and: "und", tail: (d) => `Gästebewertungen und Referenzpreise von Booking.com pro Nacht für 2 Erwachsene${d ? `, geprüft am ${d}` : ""}.`, link: "Die drei Hotels ansehen" },
  fr: { h: "Par ville : les destinations les plus recherchées", lead: "Un court résumé par ville avec ses trois hôtels. Chaque ligne renvoie à la page complète.", upd: "Mis à jour", cat: { Budget: "économique", "Best Value": "meilleur rapport qualité-prix", Luxury: "luxe" }, about: "environ", star: (n) => `${n} étoiles`, and: "et", tail: (d) => `Notes des clients et prix de référence Booking.com par nuit pour 2 adultes${d ? `, vérifiés le ${d}` : ""}.`, link: "Voir les trois hôtels" },
  it: { h: "Per città: le destinazioni più cercate", lead: "Un breve riassunto per città con i suoi tre hotel. Ogni riga porta alla pagina completa.", upd: "Aggiornato", cat: { Budget: "economico", "Best Value": "qualità-prezzo", Luxury: "lusso" }, about: "circa", star: (n) => `${n} stelle`, and: "e", tail: (d) => `Voti degli ospiti e prezzi di riferimento Booking.com a notte per 2 adulti${d ? `, controllati il ${d}` : ""}.`, link: "Vedi i tre hotel" },
  pt: { h: "Por cidade: os destinos mais procurados", lead: "Um resumo curto por cidade com os seus três hotéis. Cada linha leva à página completa.", upd: "Atualizado", cat: { Budget: "económico", "Best Value": "qualidade-preço", Luxury: "luxo" }, about: "cerca de", star: (n) => `${n} estrelas`, and: "e", tail: (d) => `Notas dos hóspedes e preços de referência da Booking.com por noite para 2 adultos${d ? `, verificados a ${d}` : ""}.`, link: "Ver os três hotéis" },
  da: { h: "Efter by: de mest søgte rejsemål", lead: "Et kort resumé pr. by med de tre hoteller. Hver linje linker til hele siden.", upd: "Opdateret", cat: { Budget: "budget", "Best Value": "mest for pengene", Luxury: "luksus" }, about: "ca.", star: (n) => `${n} stjerner`, and: "og", tail: (d) => `Gæstebedømmelser og referencepriser fra Booking.com pr. nat for 2 voksne${d ? `, kontrolleret ${d}` : ""}.`, link: "Se de tre hoteller" },
};
/** Booking "checked" values come as "8 Oct 2026" or ISO; return YYYY-MM-DD or "". */
export const iso34 = (v?: string) => { if (!v) return ""; if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10); const t = Date.parse(v + " 12:00 UTC"); return Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10); };
const e = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** T34.12 / T34.9 / T34.2: one summary per city (local name plus the English name when it differs). */
export function citySummary34(L: string, r: CityRow34, day: (iso?: string) => string): string {
  const t = pick(C34, L);
  const label = r.en && r.en !== r.name ? `${r.name} (${r.en})` : r.name;
  const parts = r.picks.map((p) => {
    const x = [p.cat === "Luxury" && p.stars ? t.star(p.stars) : "", p.score ? `${p.score}/10` : "", p.price ? `${t.about} ${p.price}` : ""].filter(Boolean).join(", ");
    return `${t.cat[p.cat] ?? p.cat} ${p.name}${x ? ` (${x})` : ""}`;
  });
  const list = parts.length > 1 ? parts.slice(0, -1).join(", ") + ` ${t.and} ` + parts[parts.length - 1] : parts[0] ?? "";
  return `${label}, ${r.country}: ${list}. ${t.tail(day(r.checked))}`;
}

export function citySection34(L: string, rows: CityRow34[], day: (iso?: string) => string): string {
  const t = pick(C34, L);
  if (!rows.length) return "";
  return `<section aria-labelledby="acity" data-t34="cities"><h2 id="acity">${e(t.h)}</h2><p class="note">${e(t.lead)}</p><dl class="faq t34c">${rows
    .map((r) => `<dt><a href="${r.href}">${e(r.en && r.en !== r.name ? `${r.name} (${r.en})` : r.name)}</a></dt><dd>${e(citySummary34(L, r, day))}</dd>`)
    .join("")}</dl></section>`;
}

/** T34.8: visible date line. */
export const updLine34 = (L: string, iso: string, txt: string) => `<p class="note" data-t34="upd">${e(pick(C34, L).upd)}: <time datetime="${iso}">${e(txt)}</time></p>`;

