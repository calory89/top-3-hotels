/* Tanda 23 (ronda 2), adelantado en T22 (7-dic-2026): context blocks for every city page, built only from data
   already on the site: reference prices of the picks (Booking.com, dated), nearby cities and the city's official
   website (Wikidata P856, CC0, checked by tools/t23/official23.py). */
import OFF from "../generated/city-official.json";

type Lang = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
const OFFICIAL = OFF as Record<string, string>;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const TX: Record<Lang, {
  h: (c: string) => string;
  vs: (avg: string, med: string, n: number, cn: string, up: boolean) => string;
  same: (avg: string, med: string, n: number, cn: string) => string;
  cheap: (name: string, km: string, price: string) => string;
  off: (c: string) => string;
  note: string;
}> = {
  en: { h: (c) => `${c} in context`, vs: (a, m, n, cn, up) => `The 3 picks here average ${a} a night, ${up ? "above" : "below"} the median of ${m} for the picks of ${n} cities in ${cn}.`, same: (a, m, n, cn) => `The 3 picks here average ${a} a night, close to the median of ${m} for the picks of ${n} cities in ${cn}.`, cheap: (nm, k, p) => `Cheaper nearby: ${nm} (${k} km), Budget pick from ${p} a night.`, off: (c) => `Official website of ${c}`, note: "Booking.com reference prices per night for 2 adults, from the same checks as the cards." },
  es: { h: (c) => `${c} en contexto`, vs: (a, m, n, cn, up) => `Las 3 elecciones cuestan de media ${a} la noche, ${up ? "por encima" : "por debajo"} de la mediana de ${m} de las elecciones de ${n} ciudades de ${cn}.`, same: (a, m, n, cn) => `Las 3 elecciones cuestan de media ${a} la noche, cerca de la mediana de ${m} de las elecciones de ${n} ciudades de ${cn}.`, cheap: (nm, k, p) => `Más barato cerca: ${nm} (${k} km), opción económica desde ${p} la noche.`, off: (c) => `Web oficial de ${c}`, note: "Precios de referencia de Booking.com por noche para 2 adultos, de las mismas comprobaciones que las tarjetas." },
  de: { h: (c) => `${c} im Vergleich`, vs: (a, m, n, cn, up) => `Die 3 Hotels kosten hier im Schnitt ${a} pro Nacht, ${up ? "über" : "unter"} dem Median von ${m} der Auswahl in ${n} Städten in ${cn}.`, same: (a, m, n, cn) => `Die 3 Hotels kosten hier im Schnitt ${a} pro Nacht, nahe am Median von ${m} der Auswahl in ${n} Städten in ${cn}.`, cheap: (nm, k, p) => `Günstiger in der Nähe: ${nm} (${k} km), günstige Wahl ab ${p} pro Nacht.`, off: (c) => `Offizielle Website von ${c}`, note: "Booking.com-Referenzpreise pro Nacht für 2 Erwachsene, aus denselben Prüfungen wie die Karten." },
  fr: { h: (c) => `${c} en perspective`, vs: (a, m, n, cn, up) => `Les 3 hôtels coûtent ici en moyenne ${a} la nuit, ${up ? "au-dessus" : "en dessous"} de la médiane de ${m} des sélections de ${n} villes (${cn}).`, same: (a, m, n, cn) => `Les 3 hôtels coûtent ici en moyenne ${a} la nuit, proche de la médiane de ${m} des sélections de ${n} villes (${cn}).`, cheap: (nm, k, p) => `Moins cher à proximité : ${nm} (${k} km), petit budget dès ${p} la nuit.`, off: (c) => `Site officiel de ${c}`, note: "Prix de référence Booking.com par nuit pour 2 adultes, issus des mêmes relevés que les cartes." },
  it: { h: (c) => `${c} a confronto`, vs: (a, m, n, cn, up) => `I 3 hotel costano qui in media ${a} a notte, ${up ? "sopra" : "sotto"} la mediana di ${m} delle scelte di ${n} città (${cn}).`, same: (a, m, n, cn) => `I 3 hotel costano qui in media ${a} a notte, vicino alla mediana di ${m} delle scelte di ${n} città (${cn}).`, cheap: (nm, k, p) => `Più economico nei dintorni: ${nm} (${k} km), scelta economica da ${p} a notte.`, off: (c) => `Sito ufficiale di ${c}`, note: "Prezzi di riferimento Booking.com a notte per 2 adulti, dagli stessi controlli delle schede." },
  pt: { h: (c) => `${c} em contexto`, vs: (a, m, n, cn, up) => `Os 3 hotéis custam aqui em média ${a} por noite, ${up ? "acima" : "abaixo"} da mediana de ${m} das escolhas de ${n} cidades (${cn}).`, same: (a, m, n, cn) => `Os 3 hotéis custam aqui em média ${a} por noite, perto da mediana de ${m} das escolhas de ${n} cidades (${cn}).`, cheap: (nm, k, p) => `Mais barato perto: ${nm} (${k} km), opção económica desde ${p} por noite.`, off: (c) => `Site oficial de ${c}`, note: "Preços de referência do Booking.com por noite para 2 adultos, das mesmas verificações dos cartões." },
  da: { h: (c) => `${c} i sammenhæng`, vs: (a, m, n, cn, up) => `De 3 hoteller koster her i snit ${a} pr. nat, ${up ? "over" : "under"} medianen på ${m} for udvalget i ${n} byer i ${cn}.`, same: (a, m, n, cn) => `De 3 hoteller koster her i snit ${a} pr. nat, tæt på medianen på ${m} for udvalget i ${n} byer i ${cn}.`, cheap: (nm, k, p) => `Billigere i nærheden: ${nm} (${k} km), billigt valg fra ${p} pr. nat.`, off: (c) => `Officiel hjemmeside for ${c}`, note: "Booking.com-referencepriser pr. nat for 2 voksne, fra de samme tjek som kortene." },
};

/** T23.23 / T23.24 / T23.10: "<city> in context" (price against the country, cheaper city nearby, official website). */
export function context23(o: {
  meth?: string; chref?: string; L: Lang; slug: string; city: string; cname: string; money: (n: number) => string;
  avg?: number; countryAvgs: number[]; cheaper?: { name: string; href: string; km: number; price: number } | null;
}) {
  const t = TX[o.L] ?? TX.en;
  const lines: string[] = [];
  const xs = o.countryAvgs.filter((x) => x > 0).sort((a, b) => a - b);
  if (o.avg && xs.length >= 5) {
    const med = xs.length % 2 ? xs[(xs.length - 1) / 2]! : (xs[xs.length / 2 - 1]! + xs[xs.length / 2]!) / 2;
    const diff = (o.avg - med) / med;
    const l0 = esc(Math.abs(diff) < 0.1 ? t.same(o.money(o.avg), o.money(med), xs.length, o.cname) : t.vs(o.money(o.avg), o.money(med), xs.length, o.cname, diff > 0));
    // T32.22: contextual link to the country page inside the text (last mention of the country)
    const ce = esc(o.cname), ci = l0.lastIndexOf(ce);
    lines.push(o.chref && ci >= 0 ? l0.slice(0, ci) + `<a href="${o.chref}">${ce}</a>` + l0.slice(ci + ce.length) : l0);
  }
  if (o.cheaper) lines.push(esc(t.cheap("§", String(Math.round(o.cheaper.km)), o.money(o.cheaper.price))).replace("§", `<a href="${o.cheaper.href}">${esc(o.cheaper.name)}</a>`));
  const off = OFFICIAL[o.slug];
  const offL = off ? `<p class="note"><a href="${esc(off)}" target="_blank" rel="noopener">${esc(t.off(o.city))}: ${esc(off.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}<span aria-hidden="true"> ↗</span></a> <small>(Wikidata)</small></p>` : "";
  if (!lines.length && !offL) return "";
  return `<section aria-labelledby="c23"><h2 id="c23">${esc(t.h(o.city))}</h2>${lines.map((l) => `<p>${l}</p>`).join("")}${lines.length ? `<p class="note">${esc(t.note)}${o.meth ?? ""}</p>` : ""}${offL}</section>`;
}
