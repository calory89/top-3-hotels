/* Tanda 23 (ronda 2, 7-dic-2026): more city blocks built only from data already on the site.
   - summary23: 3 bullets at the top (cheapest, best guest score, closest to the centre), only when one pick clearly wins.
   - more23: best-rated location (Booking.com location score), what guests mention most (topics of the Booking.com
     review summaries, translated), pets (listed facility), closest pick for a work trip, official travel advice
     (UK government, FCDO, checked by tools/t23/fcdo23.py), a general booking tip (no scarcity), glossary and method links.
   - sources23: list of the sources used on the page. */
import FCDO from "../generated/fcdo.json";

type Lang = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
const ADV = FCDO as Record<string, string>;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Topics of the Booking.com review summaries ("Location: ...", "Staff: ...") grouped and translated. */
const TOPIC: Record<string, string> = {
  location: "location", position: "location", proximity: "location", neighborhood: "location", setting: "location", surroundings: "location",
  staff: "staff", team: "staff", reception: "staff", host: "host", hosts: "host",
  breakfast: "breakfast", buffet: "breakfast",
  cleanliness: "clean", "room cleanliness": "clean",
  views: "views", "city views": "views", scenery: "views",
  "swimming pool": "pool", pool: "pool", pools: "pool", "rooftop pool": "pool",
  room: "rooms", rooms: "rooms", "room size": "rooms", beds: "beds", apartment: "rooms", kitchen: "kitchen",
  value: "value", "value for money": "value", price: "value", rates: "value",
  parking: "parking", beach: "beach", "beach access": "beach",
  "public transport": "transport", transport: "transport", "airport access": "transport", "connection to the airport": "transport", "airport transfer": "transport", "shuttle service": "transport",
  "spa facilities": "spa", sauna: "spa", restaurant: "restaurant",
};
const TN: Record<Lang, Record<string, string>> = {
  en: { location: "location", staff: "staff", host: "host", breakfast: "breakfast", clean: "cleanliness", views: "views", pool: "pool", rooms: "rooms", beds: "beds", kitchen: "kitchen", value: "value for money", parking: "parking", beach: "beach", transport: "transport links", spa: "spa", restaurant: "restaurant" },
  es: { location: "ubicación", staff: "personal", host: "anfitrión", breakfast: "desayuno", clean: "limpieza", views: "vistas", pool: "piscina", rooms: "habitaciones", beds: "camas", kitchen: "cocina", value: "relación calidad-precio", parking: "aparcamiento", beach: "playa", transport: "transporte", spa: "spa", restaurant: "restaurante" },
  de: { location: "Lage", staff: "Personal", host: "Gastgeber", breakfast: "Frühstück", clean: "Sauberkeit", views: "Aussicht", pool: "Pool", rooms: "Zimmer", beds: "Betten", kitchen: "Küche", value: "Preis-Leistung", parking: "Parken", beach: "Strand", transport: "Verkehrsanbindung", spa: "Spa", restaurant: "Restaurant" },
  fr: { location: "emplacement", staff: "personnel", host: "hôte", breakfast: "petit-déjeuner", clean: "propreté", views: "vue", pool: "piscine", rooms: "chambres", beds: "literie", kitchen: "cuisine", value: "rapport qualité-prix", parking: "parking", beach: "plage", transport: "transports", spa: "spa", restaurant: "restaurant" },
  it: { location: "posizione", staff: "personale", host: "host", breakfast: "colazione", clean: "pulizia", views: "vista", pool: "piscina", rooms: "camere", beds: "letti", kitchen: "cucina", value: "rapporto qualità-prezzo", parking: "parcheggio", beach: "spiaggia", transport: "trasporti", spa: "spa", restaurant: "ristorante" },
  pt: { location: "localização", staff: "funcionários", host: "anfitrião", breakfast: "pequeno-almoço", clean: "limpeza", views: "vista", pool: "piscina", rooms: "quartos", beds: "camas", kitchen: "cozinha", value: "qualidade-preço", parking: "estacionamento", beach: "praia", transport: "transportes", spa: "spa", restaurant: "restaurante" },
  da: { location: "beliggenhed", staff: "personale", host: "vært", breakfast: "morgenmad", clean: "rengøring", views: "udsigt", pool: "pool", rooms: "værelser", beds: "senge", kitchen: "køkken", value: "pris og kvalitet", parking: "parkering", beach: "strand", transport: "transport", spa: "spa", restaurant: "restaurant" },
};

const T: Record<Lang, {
  sumH: string; cheap: (n: string, p: string) => string; top: (n: string, s: string) => string; central: (n: string, k: string) => string;
  h: (c: string) => string; data: string;
  zone: (a: string, n: string, s: string) => string; zoneN: (n: string, s: string) => string;
  guestsH: string; guests: string;
  pets: (l: string) => string; work: (n: string, k: string) => string;
  adv: (c: string) => string; tip: string; gloss: string; method: string;
  srcH: string; sBk: string; sWd: string; sCommons: string; sFcdo: string; sMap: string;
  faqLoc: (c: string) => string; faqLocA: (n: string, s: string, a: string) => string;
}> = {
  en: { sumH: "In short", cheap: (n, p) => `Lowest price: ${n}, ${p} a night`, top: (n, s) => `Best guest score: ${n}, ${s}/10`, central: (n, k) => `Closest to the centre: ${n}, ${k} km`, h: (c) => `Practical notes for ${c}`, data: "Data", zone: (a, n, s) => `Best-rated location: ${a}, where ${n} has a location score of ${s}/10 from Booking.com guests.`, zoneN: (n, s) => `Best-rated location: ${n}, with a location score of ${s}/10 from Booking.com guests.`, guestsH: "What guests mention most", guests: "Topics from the Booking.com summaries of guest reviews, not our own opinion.", pets: (l) => `Pets allowed according to Booking.com: ${l}. Check the conditions with the hotel.`, work: (n, k) => `On a work trip: ${n} is the closest of the three to the city centre (${k} km in a straight line).`, adv: (c) => `Official travel advice for ${c} (UK government)`, tip: "Prices change with the dates and the demand. The prices here are reference prices from a past check: look up your own dates before you decide.", gloss: "Hotel terms explained", method: "How we read these data", srcH: "Sources of this page", sBk: "Booking.com: prices, guest scores, review summaries and listed facilities", sWd: "Wikidata: official website of the city", sCommons: "Wikimedia Commons: city photo", sFcdo: "GOV.UK (FCDO): travel advice", sMap: "OpenStreetMap: map", faqLoc: (c) => `Which hotel in ${c} has the best location score?`, faqLocA: (n, s, a) => `${n}${a ? ` (${a})` : ""}, with a location score of ${s}/10 from Booking.com guests.` },
  es: { sumH: "En resumen", cheap: (n, p) => `Precio más bajo: ${n}, ${p} la noche`, top: (n, s) => `Mejor nota de huéspedes: ${n}, ${s}/10`, central: (n, k) => `Más cerca del centro: ${n}, ${k} km`, h: (c) => `Notas prácticas para ${c}`, data: "Datos", zone: (a, n, s) => `Ubicación mejor valorada: ${a}, donde ${n} tiene una nota de ubicación de ${s}/10 de los huéspedes de Booking.com.`, zoneN: (n, s) => `Ubicación mejor valorada: ${n}, con una nota de ubicación de ${s}/10 de los huéspedes de Booking.com.`, guestsH: "Lo que más mencionan los huéspedes", guests: "Temas de los resúmenes de opiniones de Booking.com, no es nuestra opinión.", pets: (l) => `Se admiten mascotas según Booking.com: ${l}. Consulta las condiciones con el hotel.`, work: (n, k) => `En viaje de trabajo: ${n} es la opción más cercana al centro (${k} km en línea recta).`, adv: (c) => `Recomendaciones oficiales de viaje para ${c} (Gobierno del Reino Unido)`, tip: "Los precios cambian con las fechas y la demanda. Los de esta página son precios de referencia de una comprobación pasada: mira tus fechas antes de decidir.", gloss: "Glosario de términos de hotel", method: "Cómo leemos estos datos", srcH: "Fuentes de esta página", sBk: "Booking.com: precios, notas de huéspedes, resúmenes de opiniones y servicios", sWd: "Wikidata: web oficial de la ciudad", sCommons: "Wikimedia Commons: foto de la ciudad", sFcdo: "GOV.UK (FCDO): recomendaciones de viaje", sMap: "OpenStreetMap: mapa", faqLoc: (c) => `¿Qué hotel de ${c} tiene la mejor nota de ubicación?`, faqLocA: (n, s, a) => `${n}${a ? ` (${a})` : ""}, con una nota de ubicación de ${s}/10 de los huéspedes de Booking.com.` },
  de: { sumH: "Kurz gesagt", cheap: (n, p) => `Niedrigster Preis: ${n}, ${p} pro Nacht`, top: (n, s) => `Beste Gästebewertung: ${n}, ${s}/10`, central: (n, k) => `Am nächsten zum Zentrum: ${n}, ${k} km`, h: (c) => `Praktische Hinweise für ${c}`, data: "Daten", zone: (a, n, s) => `Am besten bewertete Lage: ${a}, wo ${n} von Booking.com-Gästen ${s}/10 für die Lage erhält.`, zoneN: (n, s) => `Am besten bewertete Lage: ${n}, mit ${s}/10 für die Lage von Booking.com-Gästen.`, guestsH: "Was Gäste am häufigsten nennen", guests: "Themen der Zusammenfassungen der Booking.com-Bewertungen, nicht unsere Meinung.", pets: (l) => `Haustiere erlaubt laut Booking.com: ${l}. Bedingungen beim Hotel prüfen.`, work: (n, k) => `Auf Geschäftsreise: ${n} liegt von den dreien am nächsten am Zentrum (${k} km Luftlinie).`, adv: (c) => `Offizielle Reisehinweise für ${c} (britische Regierung)`, tip: "Preise ändern sich mit Datum und Nachfrage. Die Preise hier sind Referenzpreise einer früheren Prüfung: Prüfen Sie Ihre eigenen Daten, bevor Sie entscheiden.", gloss: "Hotelbegriffe erklärt", method: "Wie wir diese Daten lesen", srcH: "Quellen dieser Seite", sBk: "Booking.com: Preise, Gästebewertungen, Bewertungszusammenfassungen und Ausstattung", sWd: "Wikidata: offizielle Website der Stadt", sCommons: "Wikimedia Commons: Foto der Stadt", sFcdo: "GOV.UK (FCDO): Reisehinweise", sMap: "OpenStreetMap: Karte", faqLoc: (c) => `Welches Hotel in ${c} hat die beste Lagebewertung?`, faqLocA: (n, s, a) => `${n}${a ? ` (${a})` : ""}, mit ${s}/10 für die Lage von Booking.com-Gästen.` },
  fr: { sumH: "En bref", cheap: (n, p) => `Prix le plus bas : ${n}, ${p} la nuit`, top: (n, s) => `Meilleure note des clients : ${n}, ${s}/10`, central: (n, k) => `Le plus proche du centre : ${n}, ${k} km`, h: (c) => `Notes pratiques pour ${c}`, data: "Données", zone: (a, n, s) => `Emplacement le mieux noté : ${a}, où ${n} obtient ${s}/10 pour l'emplacement auprès des clients de Booking.com.`, zoneN: (n, s) => `Emplacement le mieux noté : ${n}, avec ${s}/10 pour l'emplacement auprès des clients de Booking.com.`, guestsH: "Ce que les clients citent le plus", guests: "Thèmes des résumés d'avis Booking.com, pas notre avis.", pets: (l) => `Animaux admis selon Booking.com : ${l}. Vérifiez les conditions auprès de l'hôtel.`, work: (n, k) => `En voyage d'affaires : ${n} est le plus proche du centre des trois (${k} km à vol d'oiseau).`, adv: (c) => `Conseils officiels aux voyageurs pour ${c} (gouvernement britannique)`, tip: "Les prix changent selon les dates et la demande. Les prix ici sont des prix de référence d'un relevé passé : vérifiez vos dates avant de décider.", gloss: "Glossaire des termes hôteliers", method: "Comment nous lisons ces données", srcH: "Sources de cette page", sBk: "Booking.com : prix, notes des clients, résumés d'avis et équipements", sWd: "Wikidata : site officiel de la ville", sCommons: "Wikimedia Commons : photo de la ville", sFcdo: "GOV.UK (FCDO) : conseils aux voyageurs", sMap: "OpenStreetMap : carte", faqLoc: (c) => `Quel hôtel de ${c} a la meilleure note d'emplacement ?`, faqLocA: (n, s, a) => `${n}${a ? ` (${a})` : ""}, avec ${s}/10 pour l'emplacement auprès des clients de Booking.com.` },
  it: { sumH: "In breve", cheap: (n, p) => `Prezzo più basso: ${n}, ${p} a notte`, top: (n, s) => `Voto degli ospiti più alto: ${n}, ${s}/10`, central: (n, k) => `Più vicino al centro: ${n}, ${k} km`, h: (c) => `Note pratiche per ${c}`, data: "Dati", zone: (a, n, s) => `Posizione più apprezzata: ${a}, dove ${n} ha un voto di ${s}/10 per la posizione dagli ospiti di Booking.com.`, zoneN: (n, s) => `Posizione più apprezzata: ${n}, con un voto di ${s}/10 per la posizione dagli ospiti di Booking.com.`, guestsH: "Cosa citano di più gli ospiti", guests: "Temi dei riassunti delle recensioni di Booking.com, non la nostra opinione.", pets: (l) => `Animali ammessi secondo Booking.com: ${l}. Verifica le condizioni con l'hotel.`, work: (n, k) => `In viaggio di lavoro: ${n} è il più vicino al centro dei tre (${k} km in linea d'aria).`, adv: (c) => `Avvisi ufficiali di viaggio per ${c} (governo britannico)`, tip: "I prezzi cambiano con le date e la domanda. Quelli di questa pagina sono prezzi di riferimento di un controllo passato: verifica le tue date prima di decidere.", gloss: "Glossario dei termini alberghieri", method: "Come leggiamo questi dati", srcH: "Fonti di questa pagina", sBk: "Booking.com: prezzi, voti degli ospiti, riassunti delle recensioni e servizi", sWd: "Wikidata: sito ufficiale della città", sCommons: "Wikimedia Commons: foto della città", sFcdo: "GOV.UK (FCDO): avvisi di viaggio", sMap: "OpenStreetMap: mappa", faqLoc: (c) => `Quale hotel di ${c} ha il voto migliore per la posizione?`, faqLocA: (n, s, a) => `${n}${a ? ` (${a})` : ""}, con un voto di ${s}/10 per la posizione dagli ospiti di Booking.com.` },
  pt: { sumH: "Em resumo", cheap: (n, p) => `Preço mais baixo: ${n}, ${p} por noite`, top: (n, s) => `Melhor nota dos hóspedes: ${n}, ${s}/10`, central: (n, k) => `Mais perto do centro: ${n}, ${k} km`, h: (c) => `Notas práticas para ${c}`, data: "Dados", zone: (a, n, s) => `Localização mais bem avaliada: ${a}, onde ${n} tem uma nota de localização de ${s}/10 dos hóspedes do Booking.com.`, zoneN: (n, s) => `Localização mais bem avaliada: ${n}, com uma nota de localização de ${s}/10 dos hóspedes do Booking.com.`, guestsH: "O que os hóspedes mais referem", guests: "Temas dos resumos de avaliações do Booking.com, não a nossa opinião.", pets: (l) => `Animais aceites segundo o Booking.com: ${l}. Confirme as condições com o hotel.`, work: (n, k) => `Em viagem de trabalho: ${n} é o mais perto do centro dos três (${k} km em linha reta).`, adv: (c) => `Conselhos oficiais de viagem para ${c} (governo britânico)`, tip: "Os preços mudam com as datas e a procura. Os desta página são preços de referência de uma verificação anterior: veja as suas datas antes de decidir.", gloss: "Glossário de termos de hotel", method: "Como lemos estes dados", srcH: "Fontes desta página", sBk: "Booking.com: preços, notas dos hóspedes, resumos de avaliações e serviços", sWd: "Wikidata: site oficial da cidade", sCommons: "Wikimedia Commons: foto da cidade", sFcdo: "GOV.UK (FCDO): conselhos de viagem", sMap: "OpenStreetMap: mapa", faqLoc: (c) => `Que hotel de ${c} tem a melhor nota de localização?`, faqLocA: (n, s, a) => `${n}${a ? ` (${a})` : ""}, com uma nota de localização de ${s}/10 dos hóspedes do Booking.com.` },
  da: { sumH: "Kort fortalt", cheap: (n, p) => `Laveste pris: ${n}, ${p} pr. nat`, top: (n, s) => `Bedste gæstekarakter: ${n}, ${s}/10`, central: (n, k) => `Tættest på centrum: ${n}, ${k} km`, h: (c) => `Praktiske noter om ${c}`, data: "Data", zone: (a, n, s) => `Bedst bedømte beliggenhed: ${a}, hvor ${n} får ${s}/10 for beliggenheden af Booking.com-gæster.`, zoneN: (n, s) => `Bedst bedømte beliggenhed: ${n}, med ${s}/10 for beliggenheden af Booking.com-gæster.`, guestsH: "Det gæsterne nævner mest", guests: "Emner fra Booking.coms sammendrag af anmeldelser, ikke vores egen mening.", pets: (l) => `Kæledyr tilladt ifølge Booking.com: ${l}. Tjek betingelserne med hotellet.`, work: (n, k) => `På forretningsrejse: ${n} ligger tættest på centrum af de tre (${k} km i luftlinje).`, adv: (c) => `Officielle rejseråd for ${c} (den britiske regering)`, tip: "Priserne ændrer sig med datoer og efterspørgsel. Priserne her er referencepriser fra et tidligere tjek: se dine egne datoer, før du beslutter dig.", gloss: "Ordliste over hotelbegreber", method: "Sådan læser vi disse data", srcH: "Kilder til denne side", sBk: "Booking.com: priser, gæstekarakterer, sammendrag af anmeldelser og faciliteter", sWd: "Wikidata: byens officielle hjemmeside", sCommons: "Wikimedia Commons: foto af byen", sFcdo: "GOV.UK (FCDO): rejseråd", sMap: "OpenStreetMap: kort", faqLoc: (c) => `Hvilket hotel i ${c} har den bedste karakter for beliggenhed?`, faqLocA: (n, s, a) => `${n}${a ? ` (${a})` : ""}, med ${s}/10 for beliggenheden af Booking.com-gæster.` },
};
const tt = (L: string) => T[L as Lang] ?? T.en;

export type H23 = { k: string; name: string; area?: string; price?: string; score?: string; km?: string; loc?: number; locS?: string; pros?: string[]; tags?: string[] };

/** T23.37: three bullets at the top, only for clear winners (indexes are -1 when there is a tie or data is missing). */
export function summary23(L: string, hs: H23[], iCheap: number, iTop: number, iCentral: number) {
  const t = tt(L);
  const li: string[] = [];
  // a winner must also be unique once rounded for display (no "0.4 km" against "0.4 km")
  const uq = (i: number, f: "price" | "score" | "km") => i >= 0 && hs[i]?.[f] != null && hs.filter((h) => h[f] === hs[i]![f]).length === 1;
  if (!uq(iCheap, "price")) iCheap = -1;
  if (!uq(iTop, "score")) iTop = -1;
  if (!uq(iCentral, "km")) iCentral = -1;
  if (iCheap >= 0 && hs[iCheap]?.price) li.push(t.cheap(`§${iCheap}`, hs[iCheap]!.price!));
  if (iTop >= 0 && hs[iTop]?.score) li.push(t.top(`§${iTop}`, hs[iTop]!.score!));
  if (iCentral >= 0 && hs[iCentral]?.km) li.push(t.central(`§${iCentral}`, hs[iCentral]!.km!));
  if (li.length < 2) return "";
  const link = (s: string) => esc(s).replace(/§(\d)/, (_, i) => `<a href="#${hs[+i]!.k}">${esc(hs[+i]!.name)}</a>`);
  return `<section class="s23" aria-label="${esc(t.sumH)}"><p class="s23h">${esc(t.sumH)}</p><ul>${li.map((x) => `<li>${link(x)}</li>`).join("")}</ul></section>`;
}

const shortArea = (a?: string) => (a && a.length <= 28 && !/\d/.test(a) && !/top-rated area/i.test(a) ? a : "");

/** Best location score among the 3 (unique winner, from Booking.com guests). */
export function bestLoc23(hs: H23[]) {
  const v = hs.map((h) => h.loc ?? 0);
  const m = Math.max(...v);
  if (!(m > 0) || v.filter((x) => x === m).length !== 1) return -1;
  return v.indexOf(m);
}

export function faqLoc23(L: string, city: string, hs: H23[]): [string, string] | null {
  const i = bestLoc23(hs);
  if (i < 0) return null;
  const t = tt(L);
  return [t.faqLoc(city), t.faqLocA(hs[i]!.name, hs[i]!.locS!, shortArea(hs[i]!.area))];
}

export function more23(o: { L: string; city: string; cname: string; ckey: string; hs: H23[]; iCentral: number; glossary: string; method: string }) {
  const t = tt(o.L);
  const TNL = TN[o.L as Lang] ?? TN.en;
  const a = (h: H23) => `<a href="#${h.k}">${esc(h.name)}</a>`;
  const ps: string[] = [];
  const iL = bestLoc23(o.hs);
  if (iL >= 0) {
    const h = o.hs[iL]!, ar = shortArea(h.area);
    ps.push(ar ? esc(t.zone(ar, "§", h.locS!)).replace("§", a(h)) : esc(t.zoneN("§", h.locS!)).replace("§", a(h)));
  }
  const pets = o.hs.filter((h) => h.tags?.includes("pets"));
  if (pets.length) ps.push(esc(t.pets("§")).replace("§", pets.map(a).join("; ")));
  const iC = o.iCentral >= 0 && o.hs[o.iCentral]?.km && o.hs.filter((h) => h.km === o.hs[o.iCentral]!.km).length === 1 ? o.iCentral : -1;
  if (iC >= 0) ps.push(esc(t.work("§", o.hs[iC]!.km!)).replace("§", a(o.hs[iC]!)));
  // what guests mention most: topics of the review summaries, translated
  const gl = o.hs
    .map((h) => ({ h, tp: [...new Set((h.pros ?? []).map((p) => TOPIC[p.split(":")[0]!.trim().toLowerCase()]).filter((x): x is string => Boolean(x)))].map((x) => TNL[x]!) }))
    .filter((x) => x.tp.length);
  const guests = gl.length >= 2 ? `<h3>${esc(t.guestsH)}</h3><ul>${gl.map((x) => `<li>${a(x.h)}: ${esc(x.tp.join(", "))}</li>`).join("")}</ul><p class="note">${esc(t.guests)}</p>` : "";
  const adv = ADV[o.ckey] ? `<p class="note"><a href="${esc(ADV[o.ckey]!)}" target="_blank" rel="noopener">${esc(t.adv(o.cname))}<span aria-hidden="true"> ↗</span></a></p>` : "";
  if (!ps.length && !guests && !adv) return "";
  return `<section class="m23" aria-labelledby="m23"><h2 id="m23">${esc(t.h(o.city))} <small class="d23">${esc(t.data)}</small></h2>${ps.map((p) => `<p>${p}</p>`).join("")}${guests}<p class="note">${esc(t.tip)}</p>${adv}<p class="note"><a href="${o.method}">${esc(t.method)} →</a> · <a href="${o.glossary}">${esc(t.gloss)} →</a></p></section>`;
}

/** T23.35: list of the sources the page uses. */
export function sources23(L: string, ckey: string, has: { wd: boolean; photo: boolean; map: boolean }) {
  const t = tt(L);
  const li = [t.sBk, ...(has.wd ? [t.sWd] : []), ...(has.photo ? [t.sCommons] : []), ...(ADV[ckey] ? [t.sFcdo] : []), ...(has.map ? [t.sMap] : [])];
  return `<h3 class="src23">${esc(t.srcH)}</h3><ul class="src23">${li.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
}

export const CSS23 = `.s23{margin:14px 0;padding:12px 16px;border:1px solid var(--line,#e5e2dc);border-radius:14px;background:var(--card,#fff)}.s23h{margin:0 0 6px;font-weight:700;font-size:15px}.s23 ul{margin:0;padding-left:20px}.s23 li{margin:2px 0}.m23 h3{font-size:17px;margin:14px 0 6px}.d23{font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;padding:2px 8px;border-radius:999px;border:1px solid currentColor;vertical-align:middle;margin-left:6px;opacity:.75}ul.src23{margin:6px 0 0;padding-left:20px;font-size:14px}h3.src23{font-size:16px;margin:14px 0 0}
.cards,.in1,table,.c4fac,.qbk .m,[data-eur]{font-variant-numeric:tabular-nums}
a:focus-visible,button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}
.top23{display:inline-block;margin:18px 0 0;font-size:14px}
@media print{.sticky,.sticky3,.sharebar,form.plan,.forhotels,[data-recent],.top23,.c4ref,iframe{display:none!important}a[href^="http"]:after{content:""}}`;
