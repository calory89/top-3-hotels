// T26 (ronda 2, 7-dic 23:15): hotel page v2, origin side only (the Worker is out of scope while W is en_curso).
// T26.2 summary in three lines, T26.9 "where it appears", T26.10/T26.44 data titles of 60 characters at most,
// T26.12 noindex below 300 words of own text, T26.18 best time from NASA POWER, T26.23 sources footer,
// T26.27 no-photo state, T26.29 score explained, T26.30 type label with colour and icon, T26.36 print,
// T26.39 no "honest review" wording, T26.45 meta of 160 characters at most. Data only: nothing invented.
import CLIM from "../generated/climate.json";

type L7 = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
const pick = <T>(m: Record<L7, T>, L: string): T => m[(L in m ? L : "en") as L7];
const NL: Record<string, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
const CL = CLIM as unknown as Record<string, { hi: number[]; lo: number[]; mm: number[] }> & { _fetched?: string };

type S26 = {
  in3: string; who: string; why: (cat: string, n: string, sc: string, rv: string) => string; px: (p: string, d: string) => string;
  whoCat: Record<string, string>; appears: string; top3: (c: string) => string; country: (c: string) => string;
  bestH: string; bestMonths: (m: string) => string; bestNone: string; hi: string; rain: string; clSrc: (d: string) => string; cityClimate: string;
  srcH: string; src: string[]; srcAll: string; scoreNote: (n: string) => string; noPhoto: string;
};
const TX: Record<L7, S26> = {
  en: {
    in3: "In three lines", who: "Who it suits", why: (cat, n, sc, rv) => `${cat} chosen from ${n} hotels compared${sc ? `; guest score ${sc}/10${rv ? ` from ${rv} reviews` : ""}` : ""}.`, px: (p, d) => `Reference price ${p} per night, data of ${d}; check your own dates on Booking.com.`,
    whoCat: { budget: "travellers who want a low price with a good guest score", value: "travellers who want the best balance of score and price", lux: "travellers who want the top category in the city" },
    appears: "Where this hotel appears on Top3Hotels", top3: (c) => `Top 3 hotels in ${c}`, country: (c) => `Hotels in ${c}`,
    bestH: "Best time to go", bestMonths: (m) => `Mildest months (average high 18 to 28 °C, little rain): ${m}.`, bestNone: "No month has an average high of 18 to 28 °C with little rain; the table shows the full year.", hi: "Avg high", rain: "Rain", clSrc: (d) => `NASA POWER monthly averages for the city, downloaded on ${d}.`, cityClimate: "More on the city page",
    srcH: "Sources for this page", src: ["Booking.com: guest score, number of reviews, stars, facilities, photos and reference price.", "Map coordinates of the hotel; distances are straight lines.", "Wikidata (stations), OurAirports (airports), Wikipedia (sights), NASA POWER (climate)."], srcAll: "All sources and licences",
    scoreNote: (n) => `Guest score: average of guest reviews on Booking.com, on a scale of 0 to 10${n ? ` (${n} reviews)` : ""}.`, noPhoto: "No photo yet",
  },
  es: {
    in3: "En tres líneas", who: "Para quién", why: (cat, n, sc, rv) => `${cat} entre ${n} hoteles comparados${sc ? `; nota de huéspedes ${sc}/10${rv ? ` con ${rv} reseñas` : ""}` : ""}.`, px: (p, d) => `Precio de referencia ${p} por noche, dato del ${d}; consulta tus fechas en Booking.com.`,
    whoCat: { budget: "quien busca precio bajo con buena nota", value: "quien quiere el mejor equilibrio entre nota y precio", lux: "quien busca la categoría más alta de la ciudad" },
    appears: "Dónde aparece este hotel en Top3Hotels", top3: (c) => `Los 3 mejores hoteles de ${c}`, country: (c) => `Hoteles en ${c}`,
    bestH: "Mejor época", bestMonths: (m) => `Meses más templados (máxima media de 18 a 28 °C y poca lluvia): ${m}.`, bestNone: "Ningún mes tiene una máxima media de 18 a 28 °C con poca lluvia; la tabla muestra el año entero.", hi: "Máx. media", rain: "Lluvia", clSrc: (d) => `Medias mensuales de NASA POWER para la ciudad, descargadas el ${d}.`, cityClimate: "Más en la página de la ciudad",
    srcH: "Fuentes de esta página", src: ["Booking.com: nota de huéspedes, número de reseñas, estrellas, servicios, fotos y precio de referencia.", "Coordenadas del hotel; las distancias son en línea recta.", "Wikidata (estaciones), OurAirports (aeropuertos), Wikipedia (lugares), NASA POWER (clima)."], srcAll: "Todas las fuentes y licencias",
    scoreNote: (n) => `Nota de huéspedes: media de las reseñas en Booking.com, en una escala de 0 a 10${n ? ` (${n} reseñas)` : ""}.`, noPhoto: "Sin foto por ahora",
  },
  de: {
    in3: "In drei Zeilen", who: "Für wen", why: (cat, n, sc, rv) => `${cat}, ausgewählt aus ${n} verglichenen Hotels${sc ? `; Gästenote ${sc}/10${rv ? ` aus ${rv} Bewertungen` : ""}` : ""}.`, px: (p, d) => `Referenzpreis ${p} pro Nacht, Stand ${d}; prüfen Sie Ihre Daten auf Booking.com.`,
    whoCat: { budget: "Reisende, die einen niedrigen Preis mit guter Note wollen", value: "Reisende, die das beste Verhältnis von Note und Preis suchen", lux: "Reisende, die die höchste Kategorie der Stadt wollen" },
    appears: "Wo dieses Hotel auf Top3Hotels erscheint", top3: (c) => `Die 3 besten Hotels in ${c}`, country: (c) => `Hotels in ${c}`,
    bestH: "Beste Reisezeit", bestMonths: (m) => `Mildeste Monate (mittlere Höchstwerte 18 bis 28 °C, wenig Regen): ${m}.`, bestNone: "Kein Monat hat mittlere Höchstwerte von 18 bis 28 °C bei wenig Regen; die Tabelle zeigt das ganze Jahr.", hi: "Mittl. Max.", rain: "Regen", clSrc: (d) => `Monatsmittel von NASA POWER für die Stadt, abgerufen am ${d}.`, cityClimate: "Mehr auf der Stadtseite",
    srcH: "Quellen dieser Seite", src: ["Booking.com: Gästenote, Zahl der Bewertungen, Sterne, Ausstattung, Fotos und Referenzpreis.", "Kartenkoordinaten des Hotels; Entfernungen in Luftlinie.", "Wikidata (Bahnhöfe), OurAirports (Flughäfen), Wikipedia (Sehenswürdigkeiten), NASA POWER (Klima)."], srcAll: "Alle Quellen und Lizenzen",
    scoreNote: (n) => `Gästenote: Durchschnitt der Gästebewertungen auf Booking.com, auf einer Skala von 0 bis 10${n ? ` (${n} Bewertungen)` : ""}.`, noPhoto: "Noch kein Foto",
  },
  fr: {
    in3: "En trois lignes", who: "Pour qui", why: (cat, n, sc, rv) => `${cat} parmi ${n} hôtels comparés${sc ? ` ; note des clients ${sc}/10${rv ? ` sur ${rv} avis` : ""}` : ""}.`, px: (p, d) => `Prix de référence ${p} par nuit, donnée du ${d} ; vérifiez vos dates sur Booking.com.`,
    whoCat: { budget: "ceux qui veulent un prix bas avec une bonne note", value: "ceux qui cherchent le meilleur équilibre entre note et prix", lux: "ceux qui veulent la meilleure catégorie de la ville" },
    appears: "Où cet hôtel apparaît sur Top3Hotels", top3: (c) => `Les 3 meilleurs hôtels à ${c}`, country: (c) => `Hôtels : ${c}`,
    bestH: "Meilleure période", bestMonths: (m) => `Mois les plus doux (maximale moyenne de 18 à 28 °C, peu de pluie) : ${m}.`, bestNone: "Aucun mois n'a une maximale moyenne de 18 à 28 °C avec peu de pluie ; le tableau montre toute l'année.", hi: "Max. moy.", rain: "Pluie", clSrc: (d) => `Moyennes mensuelles NASA POWER pour la ville, téléchargées le ${d}.`, cityClimate: "Plus sur la page de la ville",
    srcH: "Sources de cette page", src: ["Booking.com : note des clients, nombre d'avis, étoiles, équipements, photos et prix de référence.", "Coordonnées de l'hôtel ; distances à vol d'oiseau.", "Wikidata (gares), OurAirports (aéroports), Wikipédia (lieux), NASA POWER (climat)."], srcAll: "Toutes les sources et licences",
    scoreNote: (n) => `Note des clients : moyenne des avis sur Booking.com, sur une échelle de 0 à 10${n ? ` (${n} avis)` : ""}.`, noPhoto: "Pas encore de photo",
  },
  it: {
    in3: "In tre righe", who: "Per chi", why: (cat, n, sc, rv) => `${cat} tra ${n} hotel confrontati${sc ? `; voto degli ospiti ${sc}/10${rv ? ` su ${rv} recensioni` : ""}` : ""}.`, px: (p, d) => `Prezzo di riferimento ${p} a notte, dato del ${d}; controlla le tue date su Booking.com.`,
    whoCat: { budget: "chi cerca un prezzo basso con un buon voto", value: "chi vuole il miglior equilibrio tra voto e prezzo", lux: "chi cerca la categoria più alta della città" },
    appears: "Dove compare questo hotel su Top3Hotels", top3: (c) => `I 3 migliori hotel a ${c}`, country: (c) => `Hotel: ${c}`,
    bestH: "Periodo migliore", bestMonths: (m) => `Mesi più miti (massima media da 18 a 28 °C, poca pioggia): ${m}.`, bestNone: "Nessun mese ha una massima media da 18 a 28 °C con poca pioggia; la tabella mostra tutto l'anno.", hi: "Max. media", rain: "Pioggia", clSrc: (d) => `Medie mensili NASA POWER per la città, scaricate il ${d}.`, cityClimate: "Di più nella pagina della città",
    srcH: "Fonti di questa pagina", src: ["Booking.com: voto degli ospiti, numero di recensioni, stelle, servizi, foto e prezzo di riferimento.", "Coordinate dell'hotel; distanze in linea d'aria.", "Wikidata (stazioni), OurAirports (aeroporti), Wikipedia (luoghi), NASA POWER (clima)."], srcAll: "Tutte le fonti e licenze",
    scoreNote: (n) => `Voto degli ospiti: media delle recensioni su Booking.com, su una scala da 0 a 10${n ? ` (${n} recensioni)` : ""}.`, noPhoto: "Nessuna foto per ora",
  },
  pt: {
    in3: "Em três linhas", who: "Para quem", why: (cat, n, sc, rv) => `${cat} entre ${n} hotéis comparados${sc ? `; nota dos hóspedes ${sc}/10${rv ? ` com ${rv} comentários` : ""}` : ""}.`, px: (p, d) => `Preço de referência ${p} por noite, dado de ${d}; confirme as suas datas no Booking.com.`,
    whoCat: { budget: "quem procura preço baixo com boa nota", value: "quem quer o melhor equilíbrio entre nota e preço", lux: "quem procura a categoria mais alta da cidade" },
    appears: "Onde este hotel aparece no Top3Hotels", top3: (c) => `Os 3 melhores hotéis em ${c}`, country: (c) => `Hotéis: ${c}`,
    bestH: "Melhor época", bestMonths: (m) => `Meses mais amenos (máxima média de 18 a 28 °C, pouca chuva): ${m}.`, bestNone: "Nenhum mês tem máxima média de 18 a 28 °C com pouca chuva; a tabela mostra o ano inteiro.", hi: "Máx. média", rain: "Chuva", clSrc: (d) => `Médias mensais da NASA POWER para a cidade, descarregadas em ${d}.`, cityClimate: "Mais na página da cidade",
    srcH: "Fontes desta página", src: ["Booking.com: nota dos hóspedes, número de comentários, estrelas, serviços, fotos e preço de referência.", "Coordenadas do hotel; distâncias em linha reta.", "Wikidata (estações), OurAirports (aeroportos), Wikipédia (locais), NASA POWER (clima)."], srcAll: "Todas as fontes e licenças",
    scoreNote: (n) => `Nota dos hóspedes: média dos comentários no Booking.com, numa escala de 0 a 10${n ? ` (${n} comentários)` : ""}.`, noPhoto: "Ainda sem foto",
  },
  da: {
    in3: "På tre linjer", who: "For hvem", why: (cat, n, sc, rv) => `${cat} valgt blandt ${n} sammenlignede hoteller${sc ? `; gæstekarakter ${sc}/10${rv ? ` ud fra ${rv} anmeldelser` : ""}` : ""}.`, px: (p, d) => `Referencepris ${p} pr. nat, data fra ${d}; tjek dine egne datoer på Booking.com.`,
    whoCat: { budget: "rejsende, der vil have lav pris og god karakter", value: "rejsende, der vil have den bedste balance mellem karakter og pris", lux: "rejsende, der vil have byens højeste kategori" },
    appears: "Hvor hotellet vises på Top3Hotels", top3: (c) => `De 3 bedste hoteller i ${c}`, country: (c) => `Hoteller i ${c}`,
    bestH: "Bedste rejsetid", bestMonths: (m) => `Mildeste måneder (gennemsnitlig maks. 18 til 28 °C, lidt regn): ${m}.`, bestNone: "Ingen måned har en gennemsnitlig maks. på 18 til 28 °C med lidt regn; tabellen viser hele året.", hi: "Gns. maks.", rain: "Regn", clSrc: (d) => `Månedlige gennemsnit fra NASA POWER for byen, hentet ${d}.`, cityClimate: "Mere på bysiden",
    srcH: "Kilder til denne side", src: ["Booking.com: gæstekarakter, antal anmeldelser, stjerner, faciliteter, fotos og referencepris.", "Hotellets koordinater; afstande er i fugleflugt.", "Wikidata (stationer), OurAirports (lufthavne), Wikipedia (seværdigheder), NASA POWER (klima)."], srcAll: "Alle kilder og licenser",
    scoreNote: (n) => `Gæstekarakter: gennemsnit af gæsteanmeldelser på Booking.com, på en skala fra 0 til 10${n ? ` (${n} anmeldelser)` : ""}.`, noPhoto: "Intet foto endnu",
  },
};
export const tx26 = (L: string) => pick(TX, L);

const fmtDate = (iso: string, L: string) => (iso ? new Date(iso.slice(0, 10) + "T12:00:00Z").toLocaleDateString(NL[L] ?? "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "");

/** T26.2: who it suits, why it is in the top 3, reference price with the date of the data. */
export function in3Block(L: string, o: { best: string[]; cat: string; catLabel: string; compared: number; score: string; reviews: string; price: string; date: string }, esc: (s: string) => string) {
  const t = tx26(L);
  const who = o.best.length ? o.best.join(", ").toLowerCase() : t.whoCat[o.cat] ?? "";
  const rows = [
    who ? `<li><b>${esc(t.who)}:</b> ${esc(who)}.</li>` : "",
    o.compared > 1 ? `<li><b>Top 3:</b> ${esc(t.why(o.catLabel, o.compared.toLocaleString(NL[L] ?? "en-GB"), o.score, o.reviews))}</li>` : "",
    o.price && o.date ? `<li>${esc(t.px(o.price, fmtDate(o.date, L)))}</li>` : "",
  ].filter(Boolean);
  return rows.length >= 2 ? `<section class="hp26-in3" aria-labelledby="hp-in3"><h2 id="hp-in3">${esc(t.in3)}</h2><ul>${rows.join("")}</ul></section>` : "";
}

/** T26.9: the pages of this site where the hotel is listed. */
export function appearsBlock(L: string, links: [string, string][], esc: (s: string) => string) {
  if (!links.length) return "";
  return `<nav class="hp26-in" aria-label="${esc(tx26(L).appears)}"><b>${esc(tx26(L).appears)}:</b> ${links.map(([h, x]) => `<a href="${esc(h)}">${esc(x)}</a>`).join(" · ")}</nav>`;
}

/** T26.18: best time to go from the city's NASA POWER normals (same data as the climate lists). */
export function climate26(L: string, keys: string[], cityHref: string, esc: (s: string) => string) {
  const v = keys.map((k) => CL[k]).find((x) => x && Array.isArray(x.hi) && x.hi.length === 12);
  if (!v) return "";
  const t = tx26(L);
  const nl = NL[L] ?? "en-GB";
  const mon = (i: number) => new Date(Date.UTC(2026, i, 15)).toLocaleDateString(nl, { month: "short", timeZone: "UTC" }).replace(/\.$/, "");
  const monL = (i: number) => new Date(Date.UTC(2026, i, 15)).toLocaleDateString(nl, { month: "long", timeZone: "UTC" });
  const good = v.hi.map((h, i) => ({ h, m: v.mm[i] ?? 0, i })).filter((x) => x.h >= 18 && x.h <= 28 && x.m <= 90).map((x) => x.i);
  const n1 = (x: number) => Math.round(x).toLocaleString(nl);
  const row = (lab: string, f: (i: number) => string) => `<tr><th scope="row">${esc(lab)}</th>${v.hi.map((_, i) => `<td${good.includes(i) ? ' class="g"' : ""}>${f(i)}</td>`).join("")}</tr>`;
  return `<h2 id="hp-best">${esc(t.bestH)}</h2><p>${esc(good.length ? t.bestMonths(good.map(monL).join(", ")) : t.bestNone)}</p><div class="hp26-cl" tabindex="0" role="region" aria-label="${esc(t.bestH)}"><table><thead><tr><td></td>${v.hi.map((_, i) => `<th scope="col">${esc(mon(i))}</th>`).join("")}</tr></thead><tbody>${row(t.hi + " °C", (i) => n1(v.hi[i]!))}${row(t.rain + " mm", (i) => n1(v.mm[i] ?? 0))}</tbody></table></div><p class="hp-small" style="text-align:left">${esc(t.clSrc(CL._fetched ?? ""))} <a href="${esc(cityHref)}">${esc(t.cityClimate)} →</a></p>`;
}

/** T26.23: what each fact on the page comes from. */
export function sources26(L: string, esc: (s: string) => string) {
  const t = tx26(L);
  return `<section class="hp26-src" aria-labelledby="hp-src"><h2 id="hp-src">${esc(t.srcH)}</h2><ul>${t.src.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p><a href="/sources">${esc(t.srcAll)} →</a></p></section>`;
}

/** T26.27: dignified empty state when a hotel has no photo and the city has no fallback image. */
export function noPhoto26(L: string, name: string, cat: string, esc: (s: string) => string) {
  const ini = (name.match(/[\p{L}\p{N}]/u)?.[0] ?? "H").toUpperCase();
  return `<div class="hp26-np hp26-${esc(cat)}" role="img" aria-label="${esc(tx26(L).noPhoto)}: ${esc(name)}"><span aria-hidden="true">${esc(ini)}</span><small>${esc(tx26(L).noPhoto)}</small></div>`;
}

/** T26.30: pick type label, colour plus icon plus text (never colour alone). */
export const CAT_ICON26: Record<string, string> = { budget: "€", value: "★", lux: "◆" };

/** T26.10/T26.44: data title of 60 characters at most, city not repeated when the hotel name already has it. */
export function title26(o: { name: string; city: string; cat: string; score: string; L: string }) {
  const hasCity = o.name.toLowerCase().includes(o.city.toLowerCase());
  const head = hasCity ? o.name : `${o.name}, ${o.city}`;
  const cat = o.L === "de" ? o.cat : o.cat.toLowerCase();
  const c = [
    o.score ? `${head}: ${cat}, ${o.score}/10 | Top3Hotels` : "",
    o.score ? `${head}: ${cat}, ${o.score}/10` : "",
    `${head}: ${cat} | Top3Hotels`,
    `${head}: ${cat}`,
    o.score ? `${o.name}: ${cat}, ${o.score}/10` : "",
    `${o.name}: ${cat}`,
  ].filter(Boolean);
  const max = o.L === "fr" ? 58 : 60; // French typography adds a space before the colon and the bar
  const ok = c.find((x) => x.length <= max);
  if (ok) return ok;
  // long names: shorten the name at a word and keep the city (chains share the start of the name) and the pick type
  // (so every language keeps its own title); without room for the type, name and city only
  const cutName = (room: number) => {
    const cut = o.name.slice(0, Math.max(12, room));
    return (cut.lastIndexOf(" ") > 8 ? cut.slice(0, cut.lastIndexOf(" ")) : cut).replace(/[,&\s-]+$/, "");
  };
  const tail = `, ${o.city}: ${cat}`;
  if (max - tail.length - 1 >= 12) return `${cutName(max - tail.length - 1)}…${tail}`;
  return `${cutName(max - o.city.length - 3)}…, ${o.city}`.slice(0, max);
}

/** T26.45: description of 160 characters at most, cut at a sentence or word boundary. */
export function meta26(s: string) {
  const x = s.replace(/\s+/g, " ").trim();
  if (x.length <= 160) return x;
  const cut = x.slice(0, 160);
  const dot = cut.lastIndexOf(". ");
  if (dot >= 90) return cut.slice(0, dot + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "") + "…";
}

/** T26.39: no "honest review" wording in any language (titles and descriptions written by the daily agent). */
export function noHonest26(s: string) {
  return (s ?? "")
    .replace(/\s*[:,]?\s*(?:an?\s+)?honest review(?: and who it suits)?/gi, "")
    .replace(/\s*[:,]?\s*opini[oó]n sincera(?: y para qui[eé]n es)?/gi, "")
    .replace(/\s*[:,]?\s*ehrlich(?:e|er|en)? (?:Test|Bewertung|Kritik)(?: und für wen es passt)?/gi, "")
    .replace(/\s*[:,]?\s*avis honnête(?: et pour qui)?/gi, "")
    .replace(/\s*[:,]?\s*recensione onesta(?: e per chi è adatto)?/gi, "")
    .replace(/\s*[:,]?\s*an[aá]lise honesta(?: e para quem serve)?/gi, "")
    .replace(/\s*[:,]?\s*ærlig anmeldelse(?:,? og (?:for )?hvem(?: det passer til)?)?/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** T26.12: words of own text (verdict, sections and questions written for this hotel). */
export const ownWords26 = (c: { verdict?: string; sections?: { h: string; p: string[] }[]; faq?: { q: string; a: string }[] }) =>
  [c.verdict ?? "", ...(c.sections ?? []).flatMap((s) => [s.h, ...(s.p ?? [])]), ...(c.faq ?? []).flatMap((q) => [q.q, q.a])].join(" ").split(/\s+/).filter(Boolean).length;

export const CSS26 = `.hp26-in3{margin:18px 0 20px;padding:14px 16px;border:1px solid rgba(127,127,127,.28);border-radius:14px;background:rgba(11,59,140,.04)}.hp26-in3 h2{font-size:17px;margin:0 0 6px}.hp26-in3 ul{margin:0;padding-left:20px;line-height:1.55}.hp26-in3 li{margin:2px 0}
.hp26-in{font-size:14px;line-height:1.9;margin:14px 0;overflow-wrap:anywhere}.hp-copy{min-height:32px;padding:4px 10px;margin:4px 8px 4px 0;display:inline-flex;align-items:center}.hp-alt{padding:8px 0;min-height:24px}
.hp26-cl{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:6px 0}.hp26-cl table{border-collapse:collapse;font-size:13px;min-width:560px;width:100%}.hp26-cl th,.hp26-cl td{padding:6px 4px;text-align:center;border-bottom:1px solid rgba(127,127,127,.22)}.hp26-cl th[scope=row]{text-align:left;white-space:nowrap;padding-right:8px}.hp26-cl td.g{background:rgba(47,111,79,.14);font-weight:700}
.hp26-src{margin:26px 0 0;font-size:14px}.hp26-src h2{font-size:18px}.hp26-src ul{padding-left:20px;line-height:1.55}
.hp26-np{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;aspect-ratio:16/9;border-radius:14px;margin:6px 0 18px;background:linear-gradient(135deg,#e8eef7,#f6efe3);color:#203a5c}.hp26-np span{font:700 64px/1 Georgia,serif;opacity:.55}.hp26-np small{font-size:14px;font-weight:600}
.hp-badge.hp26-budget{background:#e3f1e8;color:#1d5a37}.hp-badge.hp26-value{background:#e4ecf8;color:#163f7a}.hp-badge.hp26-lux{background:#f6ecd6;color:#6b4a0c}.hp-badge i{font-style:normal;margin-right:5px}
.hp26-sn{font-size:13px;color:var(--muted);margin:-10px 0 14px}
@media(prefers-color-scheme:dark){.hp26-in3{background:rgba(255,255,255,.04)}.hp-badge.hp26-budget{background:#1d3a28;color:#bfe6cc}.hp-badge.hp26-value{background:#1c2c48;color:#c4d6f5}.hp-badge.hp26-lux{background:#3e3216;color:#f0dcae}.hp26-np{background:linear-gradient(135deg,#1b2433,#2a2418);color:#d9e2ef}}
@media print{.hp26-tail,.t14short,[data-copybk19],.hp5-chips,.hp5-chips+*,.hp5-sum,.hp26-sn,.hp5-toc,.hp25,.hp5-th,.hp-alt,.hp-cta,.hp-small,.hp5-box,.hp-badgebox,.hp26-in,.hp5-near,.hp5-map,#hp-map,.hp-others,.crumbs,.hp-copy,.t25bar,header,footer,.hp26-cl,#hp-best,#hp-best+p,.hp-faq,#hp-faq,.hp-cmp,.hp26-src,#hp-sim,#hp-fac,#hp-fac~ul,.hp5-fac,.hp5-kpa,#hp-kpa,#hp-how,#hp-how+ul,.hp16-side,.hp16-a,[data-hppx]{display:none!important}.hp-hero,.hp26-np{max-height:150px;aspect-ratio:auto;object-fit:cover}.post h1{font-size:20pt;margin:0 0 4px}.post h2{break-after:avoid;font-size:13pt;margin:10px 0 3px}.post p,.post li,.post td,.post th{font-size:9.5pt;line-height:1.3;margin:0 0 4px}.hp-key th,.hp-key td{padding:2px 6px!important}.hp-verdict{font-size:11pt;padding:2px 0 2px 10px;margin:6px 0}.hp26-in3{padding:6px 10px;margin:8px 0}table{break-inside:avoid}h2+table,h2+div{break-before:avoid}}`;

/** T26.33: varied link text from the city cards to the hotel page (one wording per pick type; "(English)" only when the page is in English). */
const ANCHOR26: Record<L7, [string, string, string, string]> = {
  en: ["Full guide to %", "%: location, facilities and guest score", "What to know before booking %", " (English)"],
  es: ["Ficha completa de %", "%: ubicación, servicios y nota", "Qué saber antes de reservar %", " (en inglés)"],
  de: ["Alles über %", "%: Lage, Ausstattung und Gästenote", "Was Sie vor der Buchung von % wissen sollten", " (auf Englisch)"],
  fr: ["Tout sur %", "% : emplacement, équipements et note", "À savoir avant de réserver %", " (en anglais)"],
  it: ["Scheda completa di %", "%: posizione, servizi e voto", "Cosa sapere prima di prenotare %", " (in inglese)"],
  pt: ["Ficha completa de %", "%: localização, serviços e nota", "O que saber antes de reservar %", " (em inglês)"],
  da: ["Alt om %", "%: beliggenhed, faciliteter og karakter", "Det skal du vide, før du booker %", " (på engelsk)"],
};
export function anchor26(L: string, k: string, name: string, sameLang: boolean) {
  const a = pick(ANCHOR26, L);
  const i = k === "value" ? 1 : k === "lux" ? 2 : 0;
  return a[i].replace("%", name) + (sameLang ? "" : a[3]);
}

/** T27.11 / T27.45 (adelantados en T26): CSV export and undo after removing a saved hotel (all in the browser). */
export const JS27S = (L: string) => {
  const t = pick(
    {
      en: ["Download CSV", "Removed", "Undo", "Hotel,City,Type,Score and price,Link"],
      es: ["Descargar CSV", "Eliminado", "Deshacer", "Hotel,Ciudad,Tipo,Nota y precio,Enlace"],
      de: ["CSV herunterladen", "Entfernt", "Rückgängig", "Hotel,Stadt,Typ,Note und Preis,Link"],
      fr: ["Télécharger en CSV", "Supprimé", "Annuler", "Hôtel,Ville,Type,Note et prix,Lien"],
      it: ["Scarica CSV", "Rimosso", "Annulla", "Hotel,Città,Tipo,Voto e prezzo,Link"],
      pt: ["Descarregar CSV", "Removido", "Anular", "Hotel,Cidade,Tipo,Nota e preço,Link"],
      da: ["Hent CSV", "Fjernet", "Fortryd", "Hotel,By,Type,Karakter og pris,Link"],
    },
    L,
  );
  return `<script>(function(){var T=${JSON.stringify(t)},K='t3-fav';function get(){try{return JSON.parse(localStorage.getItem(K)||'[]')||[]}catch(_){return[]}}function put(v){try{localStorage.setItem(K,JSON.stringify(v))}catch(_){}}
var pre=location.pathname.replace(/\\/saved\\/?$/,'');var sv=document.querySelector('[data-savedpage]');if(!sv)return;
function q(s){s=String(s==null?'':s);return /[",\\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
function addCsv(){var bar=document.querySelector('.t19bar');if(!bar||bar.querySelector('[data-csv27]'))return;var b=document.createElement('button');b.type='button';b.className='btn ghost';b.setAttribute('data-csv27','');b.textContent='⤓ '+T[0];b.addEventListener('click',function(){var f=get();if(!f.length)return;var rows=[T[3]].concat(f.map(function(x){return [x.n,x.c,x.lbl||x.cat,x.p||'',location.origin+pre+'/'+x.s+'#'+x.cat].map(q).join(',')}));var bl=new Blob(['\\ufeff'+rows.join('\\r\\n')+'\\r\\n'],{type:'text/csv;charset=utf-8'});var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='top3hotels-saved.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)});bar.appendChild(b)}
addCsv();new MutationObserver(addCsv).observe(document.body,{childList:true,subtree:true});
var st=document.createElement('div');st.className='u27';st.setAttribute('role','status');st.setAttribute('aria-live','polite');sv.parentNode.insertBefore(st,sv);
sv.addEventListener('click',function(e){var b=e.target.closest('[data-rm]');if(!b)return;var i=+b.getAttribute('data-rm'),f=get(),x=f[i];if(!x)return;setTimeout(function(){st.innerHTML='';var p=document.createElement('span');p.textContent=T[1]+': '+x.n+' ';var u=document.createElement('button');u.type='button';u.className='btn ghost';u.textContent='↶ '+T[2];u.addEventListener('click',function(){var g=get();if(!g.some(function(y){return y.k===x.k})){g.splice(Math.min(i,g.length),0,x);put(g)}location.reload()});st.appendChild(p);st.appendChild(u);u.focus()},0)},true)})();</script><style>.u27{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0}.u27:empty{display:none}.u27 .btn{min-height:44px}</style>`;
};
