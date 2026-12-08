/**
 * T36 (ronda 2, "Guías editoriales con datos reales"), 8-dic-2026.
 * /data-guides and /<lang>/data-guides/<slug>: hotel guides built only from data we already store:
 *  - the picks (Booking.com score, reviews, stars, reference price per night, check date, facility tags),
 *  - NASA POWER climate normals (src/generated/climate.json), GeoNames elevation and Natural Earth coast distance (geo12.json),
 *  - railway stations (Wikidata, stations.json), airports (city4.json),
 *  - events with official dates (events.ts) and New Year's Eve pages read on 8-dic-2026 (NYE36 below, official sources only).
 * Nothing is invented: when a value is missing the row is left out. The [A] guides exist in 7 languages, the rest in EN and ES.
 * City pages link to the guides they appear in through src/generated/guides36.json (tools/t36/members.mjs, run after a build).
 * Template and editorial rules: docs/guias-plantilla.md. */
import { SITE, P, esc, page, data, cityData, type Hotel } from "./site";
import { cityName } from "./organic";
import type { Lang } from "./i18n";
import { EVENTS, nextEd } from "./events";
import REG from "../generated/regions.json";
import CLIMJ from "../generated/climate.json";
import G12J from "../generated/geo12.json";
import STJ from "../generated/stations.json";
import C4J from "../generated/city4.json";
import MEMB from "../generated/guides36.json";

export const T36_UPDATED = "2026-12-08";
const ALL: Lang[] = ["en", "es", "de", "fr", "it", "pt", "da"];
const ENES: Lang[] = ["en", "es"];
const NLOC: Record<Lang, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
const CLIM = CLIMJ as unknown as Record<string, { hi: number[]; lo: number[]; mm: number[] }>;
const GEO = (G12J as unknown as { c: Record<string, [number | null, number | null, number | null]> }).c;
const STA = STJ as unknown as Record<string, [string, number, number][]>;
const AIR = (C4J as unknown as { airports: Record<string, { i: string; n: string; la: number; lo: number }> }).airports;
const CONT = (REG as unknown as { k: Record<string, string> }).k;
const DAY = 86400000;

/* ── one pass over the catalogue ── */
type Pk = { name: string; score?: number; reviews?: number; stars?: number; price?: number; checked: string; tags: string[]; lat?: number; lng?: number };
export type R36 = { id: string; slug: string; city: string; country: string; cslug: string; cc?: string; lat: number; lng: number; pop: number; picks: Partial<Record<Hotel["category"], Pk>> };
const iso = (v?: string) => { if (!v) return ""; if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10); const t = Date.parse(v + " 12:00 UTC"); return Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10); };
let ROWS: Promise<R36[]> | undefined;
export function rows36(): Promise<R36[]> {
  if (!ROWS)
    ROWS = (async () => {
      const { index } = await data();
      const out: R36[] = [];
      for (const c of index) {
        const cd = await cityData(c.id);
        if (!cd) continue;
        const r: R36 = { id: c.id, slug: c.slug, city: c.city, country: c.country, cslug: c.cslug, cc: (c as { cc?: string }).cc, lat: c.lat, lng: c.lng, pop: c.pop ?? 0, picks: {} };
        for (const h of (cd.hotels as Hotel[]).filter((h) => h.name))
          r.picks[h.category] = { name: h.name, score: h.booking?.score, reviews: h.booking?.count, stars: h.booking?.stars, price: h.offer?.nightly, checked: iso(h.booking?.checked), tags: ((h as unknown as { extras?: { tags?: string[] } }).extras?.tags ?? []).slice(), lat: h.coordinates?.latitude, lng: h.coordinates?.longitude };
        out.push(r);
      }
      return out;
    })();
  return ROWS;
}
const cont = (r: R36) => (r.cc ? CONT[r.cc] : undefined);
const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => { const R = 6371, x = ((b.lat - a.lat) * Math.PI) / 180, y = ((b.lng - a.lng) * Math.PI) / 180; const s = Math.sin(x / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const median = (xs: number[]) => { if (!xs.length) return NaN; const s = xs.slice().sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; };
const CATS: Hotel["category"][] = ["Budget", "Best Value", "Luxury"];
const avgScore = (r: R36) => { const s = CATS.map((k) => r.picks[k]?.score).filter((x): x is number => !!x); return s.length === 3 ? mean(s) : undefined; };
const minPrice = (r: R36) => { const s = CATS.map((k) => r.picks[k]?.price).filter((x): x is number => !!x); return s.length ? Math.min(...s) : undefined; };

/* ── words ── */
type U = { home: string; guides: string; reviewed: string; contents: string; src: string; srcText: (f: string, l: string) => string; city: string; country: string; budget: string; value: string; luxury: string; score: string; price: string; checked: string; avg3: string; dist: string; hiDJF: string; rainDJF: string; hiAM: string; rainAM: string; hiJul: string; hiJan: string; elev: string; coast: string; station: string; airport: string; event: string; dates: string; official: string; from: string; picks: string; cities: string; read: (n: number) => string; share: string; copied: string; print: string; sortHint: string; chart: string; ended: string; usual: string; appears: string; free: string; ticket: string; freeTicket: string; notStated: string; tk: string; time: string; place: string; outOf: (n: string) => string; idxLead: string; topics: Record<string, string>; straight: string; noteScore: string; perNight: string };
const U36: Record<Lang, U> = {
  en: { home: "Top3Hotels", guides: "Data guides", reviewed: "Last reviewed", contents: "Contents", src: "Sources and method", srcText: (f, l) => `Our stored picks: Booking.com guest scores, review counts, star ratings, facility tags and reference prices per night (2 adults, 1 room, 2 nights), checked between ${f} and ${l}. Picks follow <a href="/how-we-choose">How we choose</a>; prices are references, not quotes (<a href="/how-we-check-prices">How we check prices</a>). Open data: <a href="/about-data">CC BY 4.0</a>.`, city: "City", country: "Country", budget: "Budget", value: "Best Value", luxury: "Luxury", score: "Guest score", price: "Price per night", checked: "Checked", avg3: "Average of the 3 picks", dist: "Distance (straight line)", hiDJF: "Average high Dec to Feb", rainDJF: "Rain Dec to Feb", hiAM: "Average high Apr and May", rainAM: "Rain Apr and May", hiJul: "Average high in July", hiJan: "Average high in January", elev: "Altitude", coast: "To the coast", station: "Nearest station", airport: "Airport", event: "Event", dates: "Dates", official: "Official page", from: "From", picks: "Our picks", cities: "cities", read: (n) => `${n} min read`, share: "Share", copied: "Link copied", print: "Print", sortHint: "Tap a column heading to sort.", chart: "Chart", ended: "This edition has ended. The guide will be updated when the next official dates are published.", usual: "Usual season", appears: "This city appears in our data guides", free: "Free", ticket: "Ticket needed", freeTicket: "Free, ticket needed", notStated: "not stated", tk: "Tickets", time: "Time", place: "Where", outOf: (n) => `Out of ${n} cities that meet the rule.`, idxLead: "Guides built only from our stored picks, climate normals and official event pages, each with its date range and sources.", topics: { price: "Price and value", quality: "Guest scores", season: "Seasons and climate", events: "Events", country: "By country", travel: "Travel style" }, straight: "Distances are straight lines between city centres, not travel times.", noteScore: "Guest scores are out of 10.", perNight: "per night" },
  es: { home: "Top3Hotels", guides: "Guías con datos", reviewed: "Revisada el", contents: "Contenido", src: "Fuentes y método", srcText: (f, l) => `Nuestras selecciones guardadas: nota de los clientes de Booking.com, número de opiniones, estrellas, servicios y precio de referencia por noche (2 adultos, 1 habitación, 2 noches), comprobados entre el ${f} y el ${l}. Las selecciones siguen <a href="/how-we-choose">Cómo elegimos</a>; los precios son de referencia, no ofertas (<a href="/how-we-check-prices">Cómo comprobamos los precios</a>). Datos abiertos: <a href="/about-data">CC BY 4.0</a>.`, city: "Ciudad", country: "País", budget: "Económico", value: "Mejor calidad-precio", luxury: "Lujo", score: "Nota", price: "Precio por noche", checked: "Comprobado", avg3: "Media de las 3 selecciones", dist: "Distancia (en línea recta)", hiDJF: "Máxima media dic. a feb.", rainDJF: "Lluvia dic. a feb.", hiAM: "Máxima media abr. y may.", rainAM: "Lluvia abr. y may.", hiJul: "Máxima media en julio", hiJan: "Máxima media en enero", elev: "Altitud", coast: "A la costa", station: "Estación más cercana", airport: "Aeropuerto", event: "Evento", dates: "Fechas", official: "Página oficial", from: "Desde", picks: "Nuestras selecciones", cities: "ciudades", read: (n) => `${n} min de lectura`, share: "Compartir", copied: "Enlace copiado", print: "Imprimir", sortHint: "Toca el título de una columna para ordenar.", chart: "Gráfico", ended: "Esta edición ha terminado. La guía se actualizará cuando se publiquen las próximas fechas oficiales.", usual: "Temporada habitual", appears: "Esta ciudad aparece en nuestras guías con datos", free: "Gratis", ticket: "Con entrada", freeTicket: "Gratis, con entrada", notStated: "no indicado", tk: "Entradas", time: "Hora", place: "Dónde", outOf: (n) => `De ${n} ciudades que cumplen la regla.`, idxLead: "Guías hechas solo con nuestras selecciones guardadas, normales climáticas y páginas oficiales de eventos, cada una con sus fechas y fuentes.", topics: { price: "Precio y calidad-precio", quality: "Notas de los clientes", season: "Estaciones y clima", events: "Eventos", country: "Por país", travel: "Tipo de viaje" }, straight: "Las distancias son en línea recta entre centros urbanos, no tiempos de viaje.", noteScore: "Notas sobre 10.", perNight: "por noche" },
  de: { home: "Top3Hotels", guides: "Datenratgeber", reviewed: "Zuletzt geprüft", contents: "Inhalt", src: "Quellen und Methode", srcText: (f, l) => `Unsere gespeicherten Empfehlungen: Booking.com-Gästebewertungen, Anzahl der Bewertungen, Sterne, Ausstattung und Referenzpreise pro Nacht (2 Erwachsene, 1 Zimmer, 2 Nächte), geprüft zwischen ${f} und ${l}. Auswahl nach <a href="/how-we-choose">So wählen wir aus</a>; Preise sind Richtwerte, keine Angebote (<a href="/how-we-check-prices">So prüfen wir Preise</a>). Offene Daten: <a href="/about-data">CC BY 4.0</a>.`, city: "Stadt", country: "Land", budget: "Günstig", value: "Preis-Leistung", luxury: "Luxus", score: "Bewertung", price: "Preis pro Nacht", checked: "Geprüft", avg3: "Durchschnitt der 3 Hotels", dist: "Entfernung (Luftlinie)", hiDJF: "Mittl. Höchstwert Dez. bis Feb.", rainDJF: "Regen Dez. bis Feb.", hiAM: "Mittl. Höchstwert Apr. und Mai", rainAM: "Regen Apr. und Mai", hiJul: "Mittl. Höchstwert im Juli", hiJan: "Mittl. Höchstwert im Januar", elev: "Höhe", coast: "Zur Küste", station: "Nächster Bahnhof", airport: "Flughafen", event: "Veranstaltung", dates: "Termine", official: "Offizielle Seite", from: "Ab", picks: "Unsere Hotels", cities: "Städte", read: (n) => `${n} Min. Lesezeit`, share: "Teilen", copied: "Link kopiert", print: "Drucken", sortHint: "Zum Sortieren auf eine Spaltenüberschrift tippen.", chart: "Diagramm", ended: "Diese Ausgabe ist vorbei. Der Ratgeber wird aktualisiert, sobald die nächsten offiziellen Termine veröffentlicht sind.", usual: "Übliche Saison", appears: "Diese Stadt erscheint in unseren Datenratgebern", free: "Kostenlos", ticket: "Ticket nötig", freeTicket: "Kostenlos, Ticket nötig", notStated: "nicht angegeben", tk: "Tickets", time: "Uhrzeit", place: "Wo", outOf: (n) => `Von ${n} Städten, die die Regel erfüllen.`, idxLead: "Ratgeber nur aus unseren gespeicherten Empfehlungen, Klimanormalen und offiziellen Veranstaltungsseiten, jeweils mit Zeitraum und Quellen.", topics: { price: "Preis und Preis-Leistung", quality: "Gästebewertungen", season: "Jahreszeiten und Klima", events: "Veranstaltungen", country: "Nach Land", travel: "Reiseart" }, straight: "Entfernungen sind Luftlinien zwischen Stadtzentren, keine Reisezeiten.", noteScore: "Bewertungen von 10.", perNight: "pro Nacht" },
  fr: { home: "Top3Hotels", guides: "Guides chiffrés", reviewed: "Dernière vérification", contents: "Sommaire", src: "Sources et méthode", srcText: (f, l) => `Nos sélections enregistrées : notes des clients Booking.com, nombre d'avis, étoiles, équipements et prix de référence par nuit (2 adultes, 1 chambre, 2 nuits), vérifiés entre le ${f} et le ${l}. Sélections selon <a href="/how-we-choose">Comment nous choisissons</a> ; les prix sont des références, pas des offres (<a href="/how-we-check-prices">Comment nous vérifions les prix</a>). Données ouvertes : <a href="/about-data">CC BY 4.0</a>.`, city: "Ville", country: "Pays", budget: "Petit budget", value: "Meilleur rapport qualité-prix", luxury: "Luxe", score: "Note", price: "Prix par nuit", checked: "Vérifié", avg3: "Moyenne des 3 sélections", dist: "Distance (à vol d'oiseau)", hiDJF: "Max. moyenne déc. à fév.", rainDJF: "Pluie déc. à fév.", hiAM: "Max. moyenne avr. et mai", rainAM: "Pluie avr. et mai", hiJul: "Max. moyenne en juillet", hiJan: "Max. moyenne en janvier", elev: "Altitude", coast: "Jusqu'à la côte", station: "Gare la plus proche", airport: "Aéroport", event: "Événement", dates: "Dates", official: "Page officielle", from: "Dès", picks: "Nos sélections", cities: "villes", read: (n) => `${n} min de lecture`, share: "Partager", copied: "Lien copié", print: "Imprimer", sortHint: "Touchez un titre de colonne pour trier.", chart: "Graphique", ended: "Cette édition est terminée. Le guide sera mis à jour dès la publication des prochaines dates officielles.", usual: "Saison habituelle", appears: "Cette ville figure dans nos guides chiffrés", free: "Gratuit", ticket: "Billet requis", freeTicket: "Gratuit, billet requis", notStated: "non indiqué", tk: "Billets", time: "Heure", place: "Où", outOf: (n) => `Sur ${n} villes qui remplissent la règle.`, idxLead: "Guides faits uniquement à partir de nos sélections enregistrées, des normales climatiques et des pages officielles d'événements, chacun avec ses dates et ses sources.", topics: { price: "Prix et rapport qualité-prix", quality: "Notes des clients", season: "Saisons et climat", events: "Événements", country: "Par pays", travel: "Type de voyage" }, straight: "Les distances sont à vol d'oiseau entre centres-villes, pas des temps de trajet.", noteScore: "Notes sur 10.", perNight: "par nuit" },
  it: { home: "Top3Hotels", guides: "Guide con dati", reviewed: "Ultima verifica", contents: "Indice", src: "Fonti e metodo", srcText: (f, l) => `Le nostre scelte salvate: punteggi degli ospiti di Booking.com, numero di recensioni, stelle, servizi e prezzi di riferimento per notte (2 adulti, 1 camera, 2 notti), verificati tra il ${f} e il ${l}. Scelte secondo <a href="/how-we-choose">Come scegliamo</a>; i prezzi sono di riferimento, non offerte (<a href="/how-we-check-prices">Come verifichiamo i prezzi</a>). Dati aperti: <a href="/about-data">CC BY 4.0</a>.`, city: "Città", country: "Paese", budget: "Economico", value: "Miglior rapporto qualità-prezzo", luxury: "Lusso", score: "Punteggio", price: "Prezzo per notte", checked: "Verificato", avg3: "Media delle 3 scelte", dist: "Distanza (in linea d'aria)", hiDJF: "Massima media dic.-feb.", rainDJF: "Pioggia dic.-feb.", hiAM: "Massima media apr. e mag.", rainAM: "Pioggia apr. e mag.", hiJul: "Massima media a luglio", hiJan: "Massima media a gennaio", elev: "Altitudine", coast: "Alla costa", station: "Stazione più vicina", airport: "Aeroporto", event: "Evento", dates: "Date", official: "Pagina ufficiale", from: "Da", picks: "Le nostre scelte", cities: "città", read: (n) => `${n} min di lettura`, share: "Condividi", copied: "Link copiato", print: "Stampa", sortHint: "Tocca il titolo di una colonna per ordinare.", chart: "Grafico", ended: "Questa edizione è terminata. La guida sarà aggiornata quando saranno pubblicate le prossime date ufficiali.", usual: "Stagione abituale", appears: "Questa città compare nelle nostre guide con dati", free: "Gratis", ticket: "Biglietto necessario", freeTicket: "Gratis, con biglietto", notStated: "non indicato", tk: "Biglietti", time: "Ora", place: "Dove", outOf: (n) => `Su ${n} città che rispettano la regola.`, idxLead: "Guide fatte solo con le nostre scelte salvate, le normali climatiche e le pagine ufficiali degli eventi, ognuna con date e fonti.", topics: { price: "Prezzo e qualità-prezzo", quality: "Punteggi degli ospiti", season: "Stagioni e clima", events: "Eventi", country: "Per paese", travel: "Tipo di viaggio" }, straight: "Le distanze sono in linea d'aria tra i centri, non tempi di viaggio.", noteScore: "Punteggi su 10.", perNight: "a notte" },
  pt: { home: "Top3Hotels", guides: "Guias com dados", reviewed: "Revisto em", contents: "Índice", src: "Fontes e método", srcText: (f, l) => `As nossas escolhas guardadas: pontuação dos hóspedes da Booking.com, número de avaliações, estrelas, comodidades e preços de referência por noite (2 adultos, 1 quarto, 2 noites), verificados entre ${f} e ${l}. Escolhas segundo <a href="/how-we-choose">Como escolhemos</a>; os preços são de referência, não ofertas (<a href="/how-we-check-prices">Como verificamos os preços</a>). Dados abertos: <a href="/about-data">CC BY 4.0</a>.`, city: "Cidade", country: "País", budget: "Económico", value: "Melhor relação qualidade-preço", luxury: "Luxo", score: "Pontuação", price: "Preço por noite", checked: "Verificado", avg3: "Média das 3 escolhas", dist: "Distância (em linha reta)", hiDJF: "Máxima média dez. a fev.", rainDJF: "Chuva dez. a fev.", hiAM: "Máxima média abr. e mai.", rainAM: "Chuva abr. e mai.", hiJul: "Máxima média em julho", hiJan: "Máxima média em janeiro", elev: "Altitude", coast: "Até à costa", station: "Estação mais próxima", airport: "Aeroporto", event: "Evento", dates: "Datas", official: "Página oficial", from: "Desde", picks: "As nossas escolhas", cities: "cidades", read: (n) => `${n} min de leitura`, share: "Partilhar", copied: "Link copiado", print: "Imprimir", sortHint: "Toque no título de uma coluna para ordenar.", chart: "Gráfico", ended: "Esta edição terminou. O guia será atualizado quando forem publicadas as próximas datas oficiais.", usual: "Época habitual", appears: "Esta cidade aparece nos nossos guias com dados", free: "Grátis", ticket: "Bilhete necessário", freeTicket: "Grátis, com bilhete", notStated: "não indicado", tk: "Bilhetes", time: "Hora", place: "Onde", outOf: (n) => `De ${n} cidades que cumprem a regra.`, idxLead: "Guias feitos só com as nossas escolhas guardadas, normais climáticas e páginas oficiais de eventos, cada um com datas e fontes.", topics: { price: "Preço e qualidade-preço", quality: "Pontuação dos hóspedes", season: "Estações e clima", events: "Eventos", country: "Por país", travel: "Tipo de viagem" }, straight: "As distâncias são em linha reta entre centros, não tempos de viagem.", noteScore: "Pontuações em 10.", perNight: "por noite" },
  da: { home: "Top3Hotels", guides: "Dataguider", reviewed: "Senest gennemgået", contents: "Indhold", src: "Kilder og metode", srcText: (f, l) => `Vores gemte valg: gæsteanmeldelser fra Booking.com, antal anmeldelser, stjerner, faciliteter og vejledende priser pr. nat (2 voksne, 1 værelse, 2 nætter), tjekket mellem ${f} og ${l}. Valgt efter <a href="/how-we-choose">Sådan vælger vi</a>; priser er vejledende, ikke tilbud (<a href="/how-we-check-prices">Sådan tjekker vi priser</a>). Åbne data: <a href="/about-data">CC BY 4.0</a>.`, city: "By", country: "Land", budget: "Budget", value: "Bedste værdi", luxury: "Luksus", score: "Gæstescore", price: "Pris pr. nat", checked: "Tjekket", avg3: "Gennemsnit af de 3 valg", dist: "Afstand (i luftlinje)", hiDJF: "Gns. maks. dec. til feb.", rainDJF: "Regn dec. til feb.", hiAM: "Gns. maks. apr. og maj", rainAM: "Regn apr. og maj", hiJul: "Gns. maks. i juli", hiJan: "Gns. maks. i januar", elev: "Højde", coast: "Til kysten", station: "Nærmeste station", airport: "Lufthavn", event: "Begivenhed", dates: "Datoer", official: "Officiel side", from: "Fra", picks: "Vores valg", cities: "byer", read: (n) => `${n} min. læsning`, share: "Del", copied: "Link kopieret", print: "Udskriv", sortHint: "Tryk på en kolonneoverskrift for at sortere.", chart: "Diagram", ended: "Denne udgave er slut. Guiden opdateres, når de næste officielle datoer offentliggøres.", usual: "Normal sæson", appears: "Denne by optræder i vores dataguider", free: "Gratis", ticket: "Billet påkrævet", freeTicket: "Gratis, billet påkrævet", notStated: "ikke oplyst", tk: "Billetter", time: "Tid", place: "Hvor", outOf: (n) => `Ud af ${n} byer, der opfylder reglen.`, idxLead: "Guider lavet kun ud fra vores gemte valg, klimanormaler og officielle begivenhedssider, hver med datoer og kilder.", topics: { price: "Pris og værdi", quality: "Gæstescorer", season: "Årstider og klima", events: "Begivenheder", country: "Efter land", travel: "Rejsetype" }, straight: "Afstande er i luftlinje mellem bycentre, ikke rejsetider.", noteScore: "Scorer ud af 10.", perNight: "pr. nat" },
};

/* ── formatting ── */
const nf = (L: Lang, x: number, d = 0) => x.toLocaleString(NLOC[L], { minimumFractionDigits: d, maximumFractionDigits: d });
const eur = (L: Lang, x?: number) => (x ? new Intl.NumberFormat(NLOC[L], { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Math.round(x)) : "");
const dt = (L: Lang, s: string) => (s ? new Date(s + "T12:00:00Z").toLocaleDateString(NLOC[L], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "");
const ctry = (L: Lang, r: R36) => { try { return (r.cc && new Intl.DisplayNames([NLOC[L]], { type: "region" }).of(r.cc)) || r.country; } catch { return r.country; } };
const cname = (L: Lang, r: R36) => cityName({ id: r.id, city: r.city }, L);
const cityA = (L: Lang, r: R36) => `<a href="${P(L, "/" + r.slug)}">${esc(cname(L, r))}</a>`;
type Cell = string | [string, number | string];
const td = (c: Cell) => (Array.isArray(c) ? `<td data-v="${esc(String(c[1]))}">${c[0]}</td>` : `<td>${c}</td>`);
const tbl = (head: string[], rows: Cell[][], cap?: string) => `<div class="tw" style="overflow-x:auto"><table class="t14t s36">${cap ? `<caption class="note">${esc(cap)}</caption>` : ""}<thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map(td).join("")}</tr>`).join("")}</tbody></table></div>`;
const sc = (L: Lang, x?: number): Cell => (x ? [nf(L, x, 1), x] : ["", 0]);
const pr = (L: Lang, x?: number): Cell => (x ? [eur(L, x), x] : ["", 0]);
const dd = (L: Lang, s: string): Cell => (s ? [`<time datetime="${s}">${esc(dt(L, s))}</time>`, s] : ["", ""]);
/** T36.27: horizontal bar chart (SVG, with a text alternative). */
function bars(L: Lang, title: string, xs: [string, number][], fmt: (x: number) => string) {
  if (xs.length < 3) return "";
  const max = Math.max(...xs.map((x) => x[1])), H = 22, W = 640, lw = 190;
  const g = xs.map(([n, v], i) => { const w = Math.max(2, ((W - lw - 70) * v) / max); return `<text x="${lw - 8}" y="${i * H + 15}" text-anchor="end" font-size="12" fill="currentColor">${esc(n.length > 26 ? n.slice(0, 25) + "…" : n)}</text><rect x="${lw}" y="${i * H + 4}" width="${w.toFixed(1)}" height="${H - 8}" rx="3" fill="#d83b51"/><text x="${lw + w + 6}" y="${i * H + 15}" font-size="12" fill="currentColor">${esc(fmt(v))}</text>`; }).join("");
  const alt = `${title}: ${xs.map(([n, v]) => `${n} ${fmt(v)}`).join(", ")}`;
  return `<figure class="c36"><svg viewBox="0 0 ${W} ${xs.length * H + 4}" width="100%" role="img" aria-label="${esc(alt)}"><title>${esc(alt)}</title>${g}</svg><figcaption class="note">${esc(U36[L].chart)}: ${esc(title)}</figcaption></figure>`;
}

/* ── guides ── */
type Built = { n: number; list: R36[]; secs: { id: string; h: string; html: string }[]; extraSrc?: string; checked?: string[] };
type G = { s: string; topic: "price" | "quality" | "season" | "events" | "country" | "travel"; langs: Lang[]; t: Partial<Record<Lang, string>>; d: Partial<Record<Lang, string>>; b: (L: Lang) => Promise<Built>; date?: string };
const pickRange = (list: R36[], cats: Hotel["category"][] = CATS) => { const all = list.flatMap((r) => cats.map((k) => r.picks[k]?.checked ?? "")).filter(Boolean).sort(); return all; };

function cheapEurope(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const eu = rows.filter((r) => cont(r) === "EU" && r.picks.Budget?.price && (r.picks.Budget.score ?? 0) >= 8);
    const top = eu.slice().sort((a, b) => a.picks.Budget!.price! - b.picks.Budget!.price!).slice(0, 30);
    return { n: eu.length, list: top, checked: pickRange(top, ["Budget"]), secs: [{ id: "list", h: "Top 30", html: `<p>${esc(u.outOf(nf(L, eu.length)))}</p>${tbl(["#", u.city, u.country, u.budget, u.score, u.price, u.checked], top.map((r, i) => { const b = r.picks.Budget!; return [[String(i + 1), i + 1], [cityA(L, r), cname(L, r)], esc(ctry(L, r)), esc(b.name), sc(L, b.score), pr(L, b.price), dd(L, b.checked)]; }))}${bars(L, `${u.budget}, ${u.price}`, top.slice(0, 10).map((r) => [cname(L, r), r.picks.Budget!.price!]), (x) => eur(L, x))}` }] };
  };
}
function bestRated(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const ok = rows.filter((r) => avgScore(r) !== undefined);
    const top = ok.slice().sort((a, b) => avgScore(b)! - avgScore(a)! || b.pop - a.pop).slice(0, 50);
    const byC = ["EU", "AS", "AF", "NA", "SA", "OC"].map((k) => [k, ok.filter((r) => cont(r) === k).sort((a, b) => avgScore(b)! - avgScore(a)!).slice(0, 5)] as const).filter(([, xs]) => xs.length);
    return { n: ok.length, list: top, checked: pickRange(top), secs: [
      { id: "top", h: "Top 50", html: `<p>${esc(u.outOf(nf(L, ok.length)))}</p>${tbl(["#", u.city, u.country, u.avg3, u.budget, u.value, u.luxury], top.map((r, i) => [[String(i + 1), i + 1], [cityA(L, r), cname(L, r)], esc(ctry(L, r)), [nf(L, avgScore(r)!, 2), avgScore(r)!], sc(L, r.picks.Budget?.score), sc(L, r.picks["Best Value"]?.score), sc(L, r.picks.Luxury?.score)]))}` },
      { id: "continent", h: "Top 5", html: byC.map(([k, xs]) => `<h3>${esc(CONTN[k]![L]!)}</h3><ol>${xs.map((r) => `<li>${cityA(L, r)}, ${esc(ctry(L, r))}: ${nf(L, avgScore(r)!, 2)}</li>`).join("")}</ol>`).join("") },
    ] };
  };
}
function affordableFive(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const five = rows.filter((r) => r.picks.Luxury?.stars === 5 && r.picks.Luxury.price);
    const ks = ["EU", "AS", "AF", "NA", "SA", "OC"];
    const byC = ks.map((k) => [k, five.filter((r) => cont(r) === k).sort((a, b) => a.picks.Luxury!.price! - b.picks.Luxury!.price!).slice(0, 10)] as const).filter(([, xs]) => xs.length);
    const all = byC.flatMap(([, xs]) => xs);
    return { n: five.length, list: all, checked: pickRange(all, ["Luxury"]), secs: byC.map(([k, xs]) => ({ id: k.toLowerCase(), h: k, html: tbl([u.city, u.country, u.luxury, u.score, u.price, u.checked], xs.map((r) => { const x = r.picks.Luxury!; return [[cityA(L, r), cname(L, r)], esc(ctry(L, r)), esc(x.name), sc(L, x.score), pr(L, x.price), dd(L, x.checked)]; })) })) };
  };
}
const CONTN: Record<string, Partial<Record<Lang, string>>> = {
  EU: { en: "Europe", es: "Europa", de: "Europa", fr: "Europe", it: "Europa", pt: "Europa", da: "Europa" }, AS: { en: "Asia", es: "Asia", de: "Asien", fr: "Asie", it: "Asia", pt: "Ásia", da: "Asien" }, AF: { en: "Africa", es: "África", de: "Afrika", fr: "Afrique", it: "Africa", pt: "África", da: "Afrika" },
  NA: { en: "North and Central America", es: "Norteamérica y Centroamérica", de: "Nord- und Mittelamerika", fr: "Amérique du Nord et centrale", it: "America settentrionale e centrale", pt: "América do Norte e Central", da: "Nord- og Mellemamerika" }, SA: { en: "South America", es: "Sudamérica", de: "Südamerika", fr: "Amérique du Sud", it: "America meridionale", pt: "América do Sul", da: "Sydamerika" }, OC: { en: "Oceania", es: "Oceanía", de: "Ozeanien", fr: "Océanie", it: "Oceania", pt: "Oceânia", da: "Oceanien" },
};
function weekendFrom(origin: string): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const o = rows.find((r) => r.slug === origin)!;
    const c = rows.filter((r) => r !== o && cont(r) === "EU" && r.picks["Best Value"]?.price && (r.picks["Best Value"].score ?? 0) >= 8).map((r) => ({ r, d: km(o, r) })).filter((x) => x.d >= 150 && x.d <= 800);
    const top = c.slice().sort((a, b) => a.r.picks["Best Value"]!.price! - b.r.picks["Best Value"]!.price!).slice(0, 25);
    return { n: c.length, list: top.map((x) => x.r), checked: pickRange(top.map((x) => x.r), ["Best Value"]), secs: [{ id: "list", h: "Top 25", html: `<p>${esc(u.outOf(nf(L, c.length)))} ${esc(u.straight)}</p>${tbl(["#", u.city, u.country, u.dist, u.value, u.score, u.price], top.map((x, i) => { const b = x.r.picks["Best Value"]!; return [[String(i + 1), i + 1], [cityA(L, x.r), cname(L, x.r)], esc(ctry(L, x.r)), [`${nf(L, x.d)} km`, Math.round(x.d)], esc(b.name), sc(L, b.score), pr(L, b.price)]; }))}${bars(L, `${u.value}, ${u.price}`, top.slice(0, 10).map((x) => [cname(L, x.r), x.r.picks["Best Value"]!.price!]), (x) => eur(L, x))}` }] };
  };
}
const hiAvg = (slug: string, ms: number[]) => { const c = CLIM[slug]; return c ? mean(ms.map((m) => c.hi[m]!)) : undefined; };
const rainSum = (slug: string, ms: number[]) => { const c = CLIM[slug]; return c ? ms.reduce((a, m) => a + c.mm[m]!, 0) : undefined; };
function climateGuide(ms: number[], ok: (hi: number, mm: number) => boolean, sort: "warm" | "price", hiL: keyof U, rainL: keyof U, max = 40): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const c = rows.filter((r) => cont(r) === "EU" && r.picks["Best Value"]?.price && hiAvg(r.slug, ms) !== undefined).map((r) => ({ r, hi: hiAvg(r.slug, ms)!, mm: rainSum(r.slug, ms)! })).filter((x) => ok(x.hi, x.mm));
    const top = c.slice().sort((a, b) => (sort === "warm" ? b.hi - a.hi : a.r.picks["Best Value"]!.price! - b.r.picks["Best Value"]!.price!)).slice(0, max);
    return { n: c.length, list: top.map((x) => x.r), checked: pickRange(top.map((x) => x.r), ["Best Value"]), extraSrc: "nasa", secs: [{ id: "list", h: `Top ${top.length}`, html: `<p>${esc(u.outOf(nf(L, c.length)))}</p>${tbl(["#", u.city, u.country, String(u[hiL]), String(u[rainL]), u.value, u.price], top.map((x, i) => [[String(i + 1), i + 1], [cityA(L, x.r), cname(L, x.r)], esc(ctry(L, x.r)), [`${nf(L, x.hi, 1)} °C`, x.hi], [`${nf(L, x.mm)} mm`, x.mm], esc(x.r.picks["Best Value"]!.name), pr(L, x.r.picks["Best Value"]!.price)]))}${bars(L, String(u[hiL]), top.slice(0, 10).map((x) => [cname(L, x.r), x.hi]), (v) => `${nf(L, v, 1)} °C`)}` }] };
  };
}
const today36 = () => new Date().toISOString().slice(0, 10);
function xmas(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const bySlug = new Map(rows.map((r) => [r.slug, r]));
    const ev = EVENTS.filter((e) => e.kind === "market").map((e) => ({ e, ed: nextEd(e, today36()), r: bySlug.get(e.city) })).filter((x) => x.ed && x.r && x.ed.start.startsWith("2026"));
    const body = ev.length ? tbl([u.event, u.city, u.dates, u.official, u.budget, u.value, u.luxury], ev.map((x) => [esc(x.e.name), [cityA(L, x.r!), cname(L, x.r!)], [`${esc(dt(L, x.ed!.start))} – ${esc(dt(L, x.ed!.end))}`, x.ed!.start], `<a href="${esc(x.ed!.src)}" rel="noopener" target="_blank">${esc(new URL(x.ed!.src).hostname.replace(/^www\./, ""))}</a>`, pr(L, x.r!.picks.Budget?.price), pr(L, x.r!.picks["Best Value"]?.price), pr(L, x.r!.picks.Luxury?.price)])) : `<p>${esc(u.ended)}</p>`;
    return { n: ev.length, list: ev.map((x) => x.r!), checked: pickRange(ev.map((x) => x.r!)), extraSrc: "events", secs: [{ id: "list", h: u.dates, html: body }] };
  };
}
/* T36.6: New Year's Eve 2026, only events with an official page, read on 8 Dec 2026 (organiser, city or official tourism board). */
type NYE = { city: string; name: string; url: string; place: string; time: string; ticket: "free" | "ticket" | "freeTicket" | "unknown" };
const NYE36: NYE[] = [
  { city: "sydney", name: "Sydney New Year's Eve", url: "https://transportnsw.info/events/2026/12/sydney-new-years-eve-2026", place: "Sydney Harbour", time: "21:00, 00:00", ticket: "free" },
  { city: "new-york", name: "Times Square Ball Drop", url: "https://www.timessquarenyc.org/nyc/nye-faq/index.aspx", place: "Times Square", time: "15:00, 23:59", ticket: "free" },
  { city: "edinburgh", name: "Edinburgh's Hogmanay Street Party", url: "https://edwinterfest.com/hogmanay/access-information", place: "Princes Street", time: "20:00", ticket: "unknown" },
  { city: "london", name: "London New Year's Eve fireworks", url: "https://www.london.gov.uk/events/london-new-years-eve-2026", place: "River Thames", time: "20:00 – 00:30", ticket: "ticket" },
  { city: "berlin", name: "Silvester am Brandenburger Tor", url: "https://www.berlin.de/en/events/3303144-2842498-silvester-am-brandenburger-tor-2026.en.html", place: "Brandenburger Tor", time: "20:00 – 01:00", ticket: "freeTicket" },
  { city: "madrid", name: "Campanadas en la Puerta del Sol", url: "https://www.esmadrid.com/en/node/76740", place: "Puerta del Sol", time: "21:30, 00:00", ticket: "free" },
  { city: "vienna", name: "Wiener Silvesterpfad", url: "https://www.wien.info/de/musik-buehne/silvester", place: "Stephansplatz, Graben, Rathausplatz, Prater", time: "14:00 – 02:00", ticket: "free" },
  { city: "rio-de-janeiro", name: "Réveillon de Copacabana (Palco Rio)", url: "https://riotur.rio/evento-calendario/rio-reveillon-2027-palco-rio/", place: "Copacabana", time: "", ticket: "free" },
];
function nye(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const bySlug = new Map(rows.map((r) => [r.slug, r]));
    const ev = NYE36.map((e) => ({ e, r: bySlug.get(e.city) })).filter((x) => x.r);
    const over = today36() > "2027-01-01";
    const tk = (t: NYE["ticket"]) => (t === "unknown" ? u.notStated : u[t]);
    return { n: ev.length, list: ev.map((x) => x.r!), checked: pickRange(ev.map((x) => x.r!)), extraSrc: "nye", secs: [{ id: "list", h: "31.12.2026", html: `${over ? `<p><strong>${esc(u.ended)}</strong></p>` : ""}${tbl([u.event, u.city, u.place, u.time, u.tk, u.official, u.value], ev.map((x) => [esc(x.e.name), [cityA(L, x.r!), cname(L, x.r!)], esc(x.e.place), esc(x.e.time || u.notStated), esc(tk(x.e.ticket)), `<a href="${esc(x.e.url)}" rel="noopener" target="_blank">${esc(new URL(x.e.url).hostname.replace(/^www\./, ""))}</a>`, pr(L, x.r!.picks["Best Value"]?.price)]))}` }] };
  };
}
function countryGuide(cc: string): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const c = rows.filter((r) => r.cc === cc && minPrice(r)).sort((a, b) => b.pop - a.pop);
    const med = (k: Hotel["category"]) => median(c.map((r) => r.picks[k]?.price).filter((x): x is number => !!x));
    const sum = `<p>${CATS.map((k) => `${esc(k === "Budget" ? u.budget : k === "Luxury" ? u.luxury : u.value)}: <b>${eur(L, med(k))}</b>`).join(" · ")} (median, ${nf(L, c.length)} ${esc(u.cities)})</p>`;
    const cheapest = c.filter((r) => r.picks["Best Value"]?.price).sort((a, b) => a.picks["Best Value"]!.price! - b.picks["Best Value"]!.price!).slice(0, 10);
    return { n: c.length, list: c, checked: pickRange(c), secs: [{ id: "all", h: `${nf(L, c.length)} ${u.cities}`, html: `${sum}${tbl([u.city, u.budget, u.value, u.luxury, u.avg3], c.map((r) => [[cityA(L, r), cname(L, r)], pr(L, r.picks.Budget?.price), pr(L, r.picks["Best Value"]?.price), pr(L, r.picks.Luxury?.price), avgScore(r) ? [nf(L, avgScore(r)!, 2), avgScore(r)!] : ["", 0]]))}${bars(L, `${u.value}, ${u.price}`, cheapest.map((r) => [cname(L, r), r.picks["Best Value"]!.price!]), (x) => eur(L, x))}` }] };
  };
}
function tagGuide(tag: string, all3: boolean, max: number, priceCap?: number): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const has = (r: R36) => CATS.filter((k) => r.picks[k]?.tags.includes(tag) && (!priceCap || (r.picks[k]!.price ?? 1e9) <= priceCap));
    const c = rows.filter((r) => (all3 ? has(r).length === 3 : has(r).length >= 1));
    const top = priceCap ? c.slice().sort((a, b) => Math.min(...has(a).map((k) => a.picks[k]!.price!)) - Math.min(...has(b).map((k) => b.picks[k]!.price!))).slice(0, max) : c.slice().sort((a, b) => b.pop - a.pop).slice(0, max);
    const nm = (r: R36) => has(r).map((k) => `${esc(r.picks[k]!.name)} (${eur(L, r.picks[k]!.price)})`).join("<br>");
    return { n: c.length, list: top, checked: pickRange(top), secs: [{ id: "list", h: `Top ${top.length}`, html: `<p>${esc(u.outOf(nf(L, c.length)))}</p>${tbl(["#", u.city, u.country, u.picks, priceCap ? u.from : u.avg3], top.map((r, i) => [[String(i + 1), i + 1], [cityA(L, r), cname(L, r)], esc(ctry(L, r)), nm(r), priceCap ? pr(L, Math.min(...has(r).map((k) => r.picks[k]!.price!))) : avgScore(r) ? [nf(L, avgScore(r)!, 2), avgScore(r)!] : ["", 0]]))}` }] };
  };
}
function stations(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const c = rows.filter((r) => cont(r) === "EU" && STA[r.id]?.length).flatMap((r) => {
      let best: { k: Hotel["category"]; d: number; s: string } | undefined;
      for (const k of CATS) { const p = r.picks[k]; if (!p?.lat || !p.lng) continue; for (const [s, la, lo] of STA[r.id]!) { const d = km({ lat: p.lat, lng: p.lng }, { lat: la, lng: lo }); if (!best || d < best.d) best = { k, d, s }; } }
      return best && best.d <= 0.4 ? [{ r, ...best }] : [];
    });
    const top = c.slice().sort((a, b) => b.r.pop - a.r.pop).slice(0, 60);
    return { n: c.length, list: top.map((x) => x.r), checked: pickRange(top.map((x) => x.r)), extraSrc: "stations", secs: [{ id: "list", h: `Top ${top.length}`, html: `<p>${esc(u.outOf(nf(L, c.length)))}</p>${tbl([u.city, u.country, u.picks, u.station, u.dist, u.price], top.map((x) => [[cityA(L, x.r), cname(L, x.r)], esc(ctry(L, x.r)), esc(x.r.picks[x.k]!.name), esc(x.s), [`${nf(L, Math.round(x.d * 1000))} m`, x.d], pr(L, x.r.picks[x.k]!.price)]))}` }] };
  };
}
function beach(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const c = rows.filter((r) => cont(r) === "EU" && (GEO[r.slug]?.[2] ?? 99) <= 2 && CATS.some((k) => r.picks[k]?.tags.includes("beach")) && CLIM[r.slug] && r.picks["Best Value"]?.price);
    const top = c.slice().sort((a, b) => CLIM[b.slug]!.hi[6]! - CLIM[a.slug]!.hi[6]!).slice(0, 50);
    return { n: c.length, list: top, checked: pickRange(top), extraSrc: "geo", secs: [{ id: "list", h: `Top ${top.length}`, html: `<p>${esc(u.outOf(nf(L, c.length)))}</p>${tbl([u.city, u.country, u.coast, u.hiJul, u.value, u.price], top.map((r) => [[cityA(L, r), cname(L, r)], esc(ctry(L, r)), [`${nf(L, GEO[r.slug]![2]!, 1)} km`, GEO[r.slug]![2]!], [`${nf(L, CLIM[r.slug]!.hi[6]!, 1)} °C`, CLIM[r.slug]!.hi[6]!], esc(r.picks["Best Value"]!.name), pr(L, r.picks["Best Value"]!.price)]))}` }] };
  };
}
function mountain(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const c = rows.filter((r) => (GEO[r.slug]?.[0] ?? 0) >= 1000 && r.picks["Best Value"]?.price);
    const top = c.slice().sort((a, b) => GEO[b.slug]![0]! - GEO[a.slug]![0]!).slice(0, 60);
    const t = (r: R36, m: number): Cell => (CLIM[r.slug] ? [`${nf(L, CLIM[r.slug]!.hi[m]!, 1)} °C`, CLIM[r.slug]!.hi[m]!] : ["", -99]);
    return { n: c.length, list: top, checked: pickRange(top), extraSrc: "geo", secs: [{ id: "list", h: `Top ${top.length}`, html: `<p>${esc(u.outOf(nf(L, c.length)))}</p>${tbl([u.city, u.country, u.elev, u.hiJan, u.hiJul, u.value, u.price], top.map((r) => [[cityA(L, r), cname(L, r)], esc(ctry(L, r)), [`${nf(L, GEO[r.slug]![0]!)} m`, GEO[r.slug]![0]!], t(r, 0), t(r, 6), esc(r.picks["Best Value"]!.name), pr(L, r.picks["Best Value"]!.price)]))}${bars(L, u.elev, top.slice(0, 10).map((r) => [cname(L, r), GEO[r.slug]![0]!]), (x) => `${nf(L, x)} m`)}` }] };
  };
}
function festivals(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const bySlug = new Map(rows.map((r) => [r.slug, r]));
    const ev = EVENTS.filter((e) => e.kind === "festival" && e.m.some((m) => m >= 6 && m <= 8)).map((e) => ({ e, ed: nextEd(e, today36()), r: bySlug.get(e.city) })).filter((x) => x.r);
    return { n: ev.length, list: ev.map((x) => x.r!), checked: pickRange(ev.map((x) => x.r!)), extraSrc: "events", secs: [{ id: "list", h: u.dates, html: tbl([u.event, u.city, u.dates, u.official, u.value], ev.map((x) => [esc(x.e.name), [cityA(L, x.r!), cname(L, x.r!)], x.ed ? [`${esc(dt(L, x.ed.start))} – ${esc(dt(L, x.ed.end))}`, x.ed.start] : [`${esc(u.usual)}: ${esc(x.e.when)}`, "9"], x.ed ? `<a href="${esc(x.ed.src)}" rel="noopener" target="_blank">${esc(new URL(x.ed.src).hostname.replace(/^www\./, ""))}</a>` : "", pr(L, x.r!.picks["Best Value"]?.price)])) }] };
  };
}
function business(): G["b"] {
  return async (L) => {
    const u = U36[L], rows = await rows36();
    const c = rows.filter((r) => { const a = AIR[r.id], b = r.picks["Best Value"]; return a && b && (b.score ?? 0) >= 8.5 && b.tags.includes("gym") && km(r, { lat: a.la, lng: a.lo }) <= 20; });
    const top = c.slice().sort((a, b) => b.pop - a.pop).slice(0, 50);
    return { n: c.length, list: top, checked: pickRange(top, ["Best Value"]), extraSrc: "air", secs: [{ id: "list", h: `Top ${top.length}`, html: `<p>${esc(u.outOf(nf(L, c.length)))} ${esc(u.straight)}</p>${tbl([u.city, u.country, u.airport, u.dist, u.value, u.score, u.price], top.map((r) => { const a = AIR[r.id]!, d = km(r, { lat: a.la, lng: a.lo }); return [[cityA(L, r), cname(L, r)], esc(ctry(L, r)), esc(`${a.n} (${a.i})`), [`${nf(L, d)} km`, d], esc(r.picks["Best Value"]!.name), sc(L, r.picks["Best Value"]!.score), pr(L, r.picks["Best Value"]!.price)]; }))}` }] };
  };
}
const W = (en: string, es: string, de: string, fr: string, it: string, pt: string, da: string) => ({ en, es, de, fr, it, pt, da });
const ctryNames: Record<string, ReturnType<typeof W>> = {
  IT: W("Italy", "Italia", "Italien", "Italie", "Italia", "Itália", "Italien"), ES: W("Spain", "España", "Spanien", "Espagne", "Spagna", "Espanha", "Spanien"), FR: W("France", "Francia", "Frankreich", "France", "Francia", "França", "Frankrig"),
  DE: W("Germany", "Alemania", "Deutschland", "Allemagne", "Germania", "Alemanha", "Tyskland"), GB: W("the United Kingdom", "Reino Unido", "Großbritannien", "Royaume-Uni", "Regno Unito", "Reino Unido", "Storbritannien"), US: W("the United States", "Estados Unidos", "die USA", "États-Unis", "Stati Uniti", "Estados Unidos", "USA"),
};
const FIXC: [RegExp, string][] = [[/en États-Unis/g, "aux États-Unis"], [/en Royaume-Uni/g, "au Royaume-Uni"], [/in die USA/g, "in den USA"], [/in Stati Uniti/g, "negli Stati Uniti"], [/in Regno Unito/g, "nel Regno Unito"], [/em Estados Unidos/g, "nos Estados Unidos"], [/em Reino Unido/g, "no Reino Unido"], [/em Alemanha/g, "na Alemanha"], [/in Germania/g, "in Germania"]];
const fixC = <T extends { t: Partial<Record<Lang, string>>; d: Partial<Record<Lang, string>> }>(g: T): T => { for (const k of ["t", "d"] as const) for (const L of Object.keys(g[k]) as Lang[]) g[k][L] = FIXC.reduce((s, [a, b]) => s.replace(a, b), g[k][L]!); return g; };
const ORIG: [string, ReturnType<typeof W>][] = [["london", W("London", "Londres", "London", "Londres", "Londra", "Londres", "London")], ["paris", W("Paris", "París", "Paris", "Paris", "Parigi", "Paris", "Paris")], ["berlin", W("Berlin", "Berlín", "Berlin", "Berlin", "Berlino", "Berlim", "Berlin")], ["madrid", W("Madrid", "Madrid", "Madrid", "Madrid", "Madrid", "Madrid", "Madrid")]];
export const GUIDES36: G[] = [
  { s: "cheapest-european-cities-to-sleep-well", topic: "price", langs: ALL, b: cheapEurope(), date: "2026-12-08",
    t: W("The cheapest European cities to sleep well", "Las ciudades europeas más baratas para dormir bien", "Die günstigsten Städte Europas für eine gute Nacht", "Les villes européennes les moins chères pour bien dormir", "Le città europee più economiche per dormire bene", "As cidades europeias mais baratas para dormir bem", "De billigste europæiske byer at sove godt i"),
    d: W("The 30 European cities where our Budget pick, rated 8 or more by guests, has the lowest reference price per night.", "Las 30 ciudades europeas donde nuestro hotel Económico, con nota de 8 o más, tiene el precio de referencia por noche más bajo.", "Die 30 Städte Europas, in denen unser günstiges Hotel mit Gästebewertung ab 8 den niedrigsten Richtpreis pro Nacht hat.", "Les 30 villes européennes où notre hôtel Petit budget, noté 8 ou plus, a le prix de référence par nuit le plus bas.", "Le 30 città europee in cui la nostra scelta Economica, con punteggio di almeno 8, ha il prezzo di riferimento per notte più basso.", "As 30 cidades europeias onde a nossa escolha Económica, com pontuação de 8 ou mais, tem o preço de referência por noite mais baixo.", "De 30 europæiske byer, hvor vores budgetvalg med gæstescore på 8 eller mere har den laveste vejledende pris pr. nat.") },
  { s: "cities-with-the-best-rated-hotels", topic: "quality", langs: ALL, b: bestRated(), date: "2026-12-08",
    t: W("Cities with the best-rated hotels", "Ciudades con los hoteles mejor valorados", "Städte mit den bestbewerteten Hotels", "Les villes aux hôtels les mieux notés", "Le città con gli hotel più apprezzati", "Cidades com os hotéis mais bem avaliados", "Byer med de bedst bedømte hoteller"),
    d: W("The 50 cities where our three picks have the highest average Booking.com guest score, and the best five per continent.", "Las 50 ciudades donde nuestras tres selecciones tienen la nota media más alta en Booking.com, y las cinco mejores por continente.", "Die 50 Städte, in denen unsere drei Hotels die höchste durchschnittliche Booking.com-Bewertung haben, und die besten fünf je Kontinent.", "Les 50 villes où nos trois hôtels ont la note moyenne Booking.com la plus élevée, et les cinq meilleures par continent.", "Le 50 città in cui le nostre tre scelte hanno il punteggio medio Booking.com più alto, e le migliori cinque per continente.", "As 50 cidades onde as nossas três escolhas têm a pontuação média mais alta na Booking.com, e as cinco melhores por continente.", "De 50 byer, hvor vores tre valg har den højeste gennemsnitlige gæstescore på Booking.com, og de fem bedste pr. kontinent.") },
  { s: "affordable-five-star-hotels", topic: "price", langs: ALL, b: affordableFive(), date: "2026-12-08",
    t: W("Affordable five-star hotels by continent", "Hoteles de cinco estrellas asequibles por continente", "Günstige Fünf-Sterne-Hotels nach Kontinent", "Hôtels cinq étoiles abordables par continent", "Hotel a cinque stelle convenienti per continente", "Hotéis de cinco estrelas acessíveis por continente", "Billige femstjernede hoteller pr. kontinent"),
    d: W("The ten five-star Luxury picks with the lowest reference price per night on each continent.", "Los diez hoteles de Lujo de cinco estrellas con el precio de referencia por noche más bajo de cada continente.", "Die zehn Fünf-Sterne-Luxushotels mit dem niedrigsten Richtpreis pro Nacht auf jedem Kontinent.", "Les dix hôtels de luxe cinq étoiles au prix de référence par nuit le plus bas sur chaque continent.", "I dieci hotel di Lusso a cinque stelle con il prezzo di riferimento per notte più basso in ogni continente.", "Os dez hotéis de Luxo de cinco estrelas com o preço de referência por noite mais baixo em cada continente.", "De ti femstjernede luksusvalg med den laveste vejledende pris pr. nat på hvert kontinent.") },
  ...ORIG.map(([o, n]) => ({ s: `weekend-from-${o}`, topic: "travel" as const, langs: ALL, b: weekendFrom(o),
    t: W(`Weekend breaks from ${n.en}`, `Escapadas de fin de semana desde ${n.es}`, `Wochenendtrips ab ${n.de}`, `Week-ends au départ de ${n.fr}`, `Weekend fuori porta da ${n.it}`, `Escapadinhas de fim de semana a partir de ${n.pt}`, `Weekendture fra ${n.da}`),
    d: W(`European cities 150 to 800 km from ${n.en} whose Best Value pick is rated 8+, the 25 cheapest per night.`, `Ciudades europeas a entre 150 y 800 km de ${n.es} con hotel de mejor calidad-precio con nota 8 o más: las 25 más baratas por noche.`, `Städte Europas 150 bis 800 km von ${n.de}, deren Preis-Leistungs-Hotel mit 8+ bewertet ist: die 25 günstigsten pro Nacht.`, `Villes européennes à 150 à 800 km de ${n.fr} dont l'hôtel qualité-prix est noté 8 ou plus : les 25 moins chères par nuit.`, `Città europee tra 150 e 800 km da ${n.it} con scelta qualità-prezzo da 8 in su: le 25 più economiche per notte.`, `Cidades europeias a 150 a 800 km de ${n.pt} com escolha qualidade-preço com 8 ou mais: as 25 mais baratas por noite.`, `Europæiske byer 150 til 800 km fra ${n.da}, hvor værdivalget har score 8+: de 25 billigste pr. nat.`) })),
  { s: "winter-in-europe", topic: "season", langs: ALL, b: climateGuide([11, 0, 1], (hi) => hi >= 14, "warm", "hiDJF", "rainDJF"), date: "2026-12-08",
    t: W("Where to sleep in Europe in winter", "Dónde dormir en Europa en invierno", "Wo man in Europa im Winter übernachtet", "Où dormir en Europe en hiver", "Dove dormire in Europa in inverno", "Onde dormir na Europa no inverno", "Hvor man skal sove i Europa om vinteren"),
    d: W("European cities with an average high of 14 °C or more from December to February (NASA POWER 1991 to 2020), with our Best Value price.", "Ciudades europeas con máxima media de 14 °C o más de diciembre a febrero (NASA POWER 1991 a 2020), con nuestro precio de mejor calidad-precio.", "Städte Europas mit mittleren Höchstwerten ab 14 °C von Dezember bis Februar (NASA POWER 1991 bis 2020), mit unserem Preis-Leistungs-Preis.", "Villes européennes avec une max. moyenne de 14 °C ou plus de décembre à février (NASA POWER 1991 à 2020), avec notre prix qualité-prix.", "Città europee con massima media di almeno 14 °C da dicembre a febbraio (NASA POWER 1991-2020), con il nostro prezzo qualità-prezzo.", "Cidades europeias com máxima média de 14 °C ou mais de dezembro a fevereiro (NASA POWER 1991 a 2020), com o nosso preço qualidade-preço.", "Europæiske byer med gennemsnitlig maks. på 14 °C eller mere fra december til februar (NASA POWER 1991 til 2020), med vores værdipris.") },
  { s: "christmas-markets-2026", topic: "events", langs: ALL, b: xmas(), date: "2026-12-08",
    t: W("Christmas markets 2026: where to sleep", "Mercados de Navidad 2026: dónde dormir", "Weihnachtsmärkte 2026: wo übernachten", "Marchés de Noël 2026 : où dormir", "Mercatini di Natale 2026: dove dormire", "Mercados de Natal 2026: onde dormir", "Julemarkeder 2026: hvor man skal sove"),
    d: W("Christmas markets with the 2026 dates published by the organiser or the city, and the price of our three picks.", "Mercados de Navidad con las fechas de 2026 que publica el organizador o la ciudad, y el precio de nuestras tres selecciones.", "Weihnachtsmärkte mit den Terminen 2026 laut Veranstalter oder Stadt und dem Preis unserer drei Hotels.", "Marchés de Noël avec les dates 2026 publiées par l'organisateur ou la ville, et le prix de nos trois hôtels.", "Mercatini di Natale con le date 2026 pubblicate dall'organizzatore o dalla città, e il prezzo delle nostre tre scelte.", "Mercados de Natal com as datas de 2026 publicadas pelo organizador ou pela cidade, e o preço das nossas três escolhas.", "Julemarkeder med datoerne for 2026 fra arrangøren eller byen og prisen på vores tre valg.") },
  { s: "new-years-eve-2026", topic: "events", langs: ALL, b: nye(), date: "2026-12-08",
    t: W("New Year's Eve 2026: official celebrations and where to sleep", "Nochevieja 2026: celebraciones oficiales y dónde dormir", "Silvester 2026: offizielle Feiern und Unterkünfte", "Réveillon 2026 : fêtes officielles et où dormir", "Capodanno 2026: feste ufficiali e dove dormire", "Passagem de ano 2026: festas oficiais e onde dormir", "Nytårsaften 2026: officielle fejringer og hvor man skal sove"),
    d: W("Public New Year's Eve events with an official page (organiser, city or tourism board), read on 8 December 2026.", "Celebraciones públicas de Nochevieja con página oficial (organizador, ciudad u oficina de turismo), consultadas el 8 de diciembre de 2026.", "Öffentliche Silvesterfeiern mit offizieller Seite (Veranstalter, Stadt oder Tourismusamt), gelesen am 8. Dezember 2026.", "Fêtes publiques du Nouvel An avec page officielle (organisateur, ville ou office de tourisme), consultées le 8 décembre 2026.", "Feste pubbliche di Capodanno con pagina ufficiale (organizzatore, città o ente del turismo), consultate l'8 dicembre 2026.", "Festas públicas de passagem de ano com página oficial (organizador, cidade ou turismo), consultadas a 8 de dezembro de 2026.", "Offentlige nytårsfejringer med officiel side (arrangør, by eller turistkontor), læst 8. december 2026.") },
  { s: "spring-2027", topic: "season", langs: ALL, b: climateGuide([3, 4], (hi, mm) => hi >= 17 && hi <= 24 && mm <= 110, "price", "hiAM", "rainAM"), date: "2026-12-08",
    t: W("Spring 2027 in Europe: mild cities and prices", "Primavera 2027 en Europa: ciudades templadas y precios", "Frühling 2027 in Europa: milde Städte und Preise", "Printemps 2027 en Europe : villes douces et prix", "Primavera 2027 in Europa: città miti e prezzi", "Primavera 2027 na Europa: cidades amenas e preços", "Forår 2027 i Europa: milde byer og priser"),
    d: W("European cities with an average high of 17 to 24 °C in April and May and at most 110 mm of rain, sorted by our Best Value price.", "Ciudades europeas con máxima media de 17 a 24 °C en abril y mayo y 110 mm de lluvia como mucho, ordenadas por nuestro precio de mejor calidad-precio.", "Städte Europas mit mittleren Höchstwerten von 17 bis 24 °C im April und Mai und höchstens 110 mm Regen, nach Preis-Leistungs-Preis sortiert.", "Villes européennes avec une max. moyenne de 17 à 24 °C en avril et mai et 110 mm de pluie au plus, triées par notre prix qualité-prix.", "Città europee con massima media tra 17 e 24 °C ad aprile e maggio e al massimo 110 mm di pioggia, ordinate per prezzo qualità-prezzo.", "Cidades europeias com máxima média de 17 a 24 °C em abril e maio e no máximo 110 mm de chuva, ordenadas pelo preço qualidade-preço.", "Europæiske byer med gns. maks. på 17 til 24 °C i april og maj og højst 110 mm regn, sorteret efter værdipris.") },
  ...(["IT", "ES", "FR", "DE", "GB", "US"] as const).map((cc) => { const n = ctryNames[cc]!; return fixC({ s: `hotels-in-${{ IT: "italy", ES: "spain", FR: "france", DE: "germany", GB: "united-kingdom", US: "united-states" }[cc]}`, topic: "country" as const, langs: ALL, b: countryGuide(cc), date: "2026-12-08",
    t: W(`Hotels in ${n.en}: every city we cover`, `Hoteles en ${n.es}: todas nuestras ciudades`, `Hotels in ${n.de}: alle unsere Städte`, `Hôtels en ${n.fr} : toutes nos villes`, `Hotel in ${n.it}: tutte le nostre città`, `Hotéis em ${n.pt}: todas as nossas cidades`, `Hoteller i ${n.da}: alle vores byer`),
    d: W(`Reference price per night of our three picks in every city of ${n.en} we cover, with the median and the cheapest Best Value cities.`, `Precio de referencia por noche de nuestras tres selecciones en cada ciudad de ${n.es}, con la mediana y las ciudades más baratas.`, `Richtpreis pro Nacht unserer drei Hotels in jeder Stadt in ${n.de}, mit Median und den günstigsten Städten.`, `Prix de référence par nuit de nos trois hôtels dans chaque ville (${n.fr}), avec la médiane et les villes les moins chères.`, `Prezzo di riferimento per notte delle nostre tre scelte in ogni città (${n.it}), con la mediana e le città più economiche.`, `Preço de referência por noite das nossas três escolhas em cada cidade (${n.pt}), com a mediana e as cidades mais baratas.`, `Vejledende pris pr. nat for vores tre valg i hver by i ${n.da}, med median og de billigste byer.`) }); }),
  { s: "spa-hotels-under-120-euros", topic: "price", langs: ALL, b: tagGuide("spa", false, 50, 120), date: "2026-12-08",
    t: W("Cities with a spa hotel under €120 a night", "Ciudades con hotel con spa por menos de 120 € la noche", "Städte mit Spa-Hotel unter 120 € pro Nacht", "Villes avec un hôtel spa à moins de 120 € la nuit", "Città con un hotel con spa sotto i 120 € a notte", "Cidades com hotel com spa abaixo de 120 € por noite", "Byer med spahotel under 120 € pr. nat"),
    d: W("Cities where one of our picks lists a spa on Booking.com and costs €120 or less per night, cheapest first.", "Ciudades donde una de nuestras selecciones tiene spa según Booking.com y cuesta 120 € o menos por noche, de más barata a más cara.", "Städte, in denen eines unserer Hotels laut Booking.com ein Spa hat und höchstens 120 € pro Nacht kostet, günstigste zuerst.", "Villes où l'un de nos hôtels a un spa selon Booking.com et coûte 120 € ou moins par nuit, de la moins chère à la plus chère.", "Città in cui una delle nostre scelte ha una spa secondo Booking.com e costa al massimo 120 € a notte, dalla più economica.", "Cidades onde uma das nossas escolhas tem spa segundo a Booking.com e custa 120 € ou menos por noite, da mais barata.", "Byer, hvor et af vores valg har spa ifølge Booking.com og koster højst 120 € pr. nat, billigste først.") },
  { s: "hotels-next-to-a-railway-station", topic: "travel", langs: ENES, b: stations(), date: "2026-12-08",
    t: { en: "Hotels next to a railway station in Europe", es: "Hoteles junto a una estación de tren en Europa" },
    d: { en: "European cities where one of our picks is 400 m or less from a railway station (Wikidata), most visited first.", es: "Ciudades europeas donde una de nuestras selecciones está a 400 m o menos de una estación de tren (Wikidata), las más visitadas primero." } },
  { s: "pet-friendly-cities", topic: "travel", langs: ENES, b: tagGuide("pets", true, 60), date: "2026-12-08",
    t: { en: "Travelling with a dog: all 3 picks accept pets", es: "Viajar con perro: los 3 hoteles aceptan mascotas" },
    d: { en: "Cities where Booking.com lists pets as allowed at our Budget, Best Value and Luxury picks, most visited first.", es: "Ciudades donde Booking.com indica que se admiten mascotas en nuestros tres hoteles, las más visitadas primero." } },
  { s: "family-friendly-cities", topic: "travel", langs: ENES, b: tagGuide("family", true, 60), date: "2026-12-08",
    t: { en: "Travelling with children: family rooms at all 3 picks", es: "Viajar con niños: habitaciones familiares en los 3 hoteles" },
    d: { en: "Cities where Booking.com lists family rooms at our Budget, Best Value and Luxury picks, most visited first.", es: "Ciudades donde Booking.com indica habitaciones familiares en nuestros tres hoteles, las más visitadas primero." } },
  { s: "beach-escapes-europe", topic: "season", langs: ENES, b: beach(), date: "2026-12-08",
    t: { en: "Beach escapes in Europe", es: "Escapadas de playa en Europa" },
    d: { en: "European cities 2 km or less from the coast where one of our picks lists beach access on Booking.com, warmest July first.", es: "Ciudades europeas a 2 km o menos de la costa donde una de nuestras selecciones tiene playa según Booking.com, las de julio más cálido primero." } },
  { s: "mountain-escapes", topic: "season", langs: ENES, b: mountain(), date: "2026-12-08",
    t: { en: "Mountain escapes: cities above 1,000 m", es: "Escapadas de montaña: ciudades a más de 1.000 m" },
    d: { en: "Cities we cover at 1,000 m or higher (GeoNames), with January and July highs and our Best Value price.", es: "Ciudades a 1.000 m o más (GeoNames), con las máximas de enero y julio y nuestro precio de mejor calidad-precio." } },
  { s: "summer-festivals-2027", topic: "events", langs: ENES, b: festivals(), date: "2026-12-08",
    t: { en: "Summer festivals 2027: where to sleep", es: "Festivales de verano 2027: dónde dormir" },
    d: { en: "Summer festivals in our events calendar, with the official 2027 dates when the organiser has published them.", es: "Festivales de verano de nuestro calendario, con las fechas oficiales de 2027 cuando el organizador las ha publicado." } },
  { s: "business-trips", topic: "travel", langs: ENES, b: business(), date: "2026-12-08",
    t: { en: "Business trips: cities with a gym hotel rated 8.5+ near the airport", es: "Viajes de negocios: gimnasio, nota 8,5+ y aeropuerto cerca" },
    d: { en: "Cities whose Best Value pick has a gym, a guest score of 8.5 or more, and an airport 20 km or less from the centre.", es: "Ciudades cuyo hotel de mejor calidad-precio tiene gimnasio, nota de 8,5 o más y un aeropuerto a 20 km o menos del centro." } },
];
const GBY = new Map(GUIDES36.map((g) => [g.s, g]));
const gPath = (g: G) => `/data-guides/${g.s}`;

const SRCX: Record<string, Partial<Record<Lang, string>>> = {
  nasa: { en: "Climate: NASA POWER climatology 1991 to 2020 (MERRA-2, grid of about 50 km): average daily high and monthly rain.", es: "Clima: climatología NASA POWER 1991 a 2020 (MERRA-2, malla de unos 50 km): máxima diaria media y lluvia mensual.", de: "Klima: NASA-POWER-Klimatologie 1991 bis 2020 (MERRA-2, Raster von etwa 50 km): mittlere Tageshöchstwerte und Monatsregen.", fr: "Climat : climatologie NASA POWER 1991 à 2020 (MERRA-2, maille d'environ 50 km) : max. quotidienne moyenne et pluie mensuelle.", it: "Clima: climatologia NASA POWER 1991-2020 (MERRA-2, griglia di circa 50 km): massima giornaliera media e pioggia mensile.", pt: "Clima: climatologia NASA POWER 1991 a 2020 (MERRA-2, grelha de cerca de 50 km): máxima diária média e chuva mensal.", da: "Klima: NASA POWER-klimatologi 1991 til 2020 (MERRA-2, gitter på ca. 50 km): gennemsnitlig dagsmaksimum og månedlig regn." },
  events: { en: "Event dates: only the dates published by the organiser, the city or the official tourism board (link in each row); see the events calendar.", es: "Fechas de eventos: solo las que publica el organizador, la ciudad o la oficina de turismo oficial (enlace en cada fila); ver el calendario de eventos.", de: "Termine: nur die von Veranstalter, Stadt oder offiziellem Tourismusamt veröffentlichten (Link in jeder Zeile).", fr: "Dates : uniquement celles publiées par l'organisateur, la ville ou l'office de tourisme officiel (lien dans chaque ligne).", it: "Date: solo quelle pubblicate dall'organizzatore, dalla città o dall'ente del turismo ufficiale (link in ogni riga).", pt: "Datas: só as publicadas pelo organizador, pela cidade ou pelo turismo oficial (link em cada linha).", da: "Datoer: kun dem, som arrangøren, byen eller det officielle turistkontor har offentliggjort (link i hver række)." },
  nye: { en: "Times and tickets as stated on each official page on 8 December 2026; check the page again before you travel. Cities without an official page for 2026 are left out.", es: "Horas y entradas según cada página oficial el 8 de diciembre de 2026; vuelve a mirarla antes de viajar. Las ciudades sin página oficial para 2026 no aparecen.", de: "Uhrzeiten und Tickets laut der jeweiligen offiziellen Seite am 8. Dezember 2026; vor der Reise erneut prüfen. Städte ohne offizielle Seite für 2026 fehlen.", fr: "Horaires et billets selon chaque page officielle au 8 décembre 2026 ; vérifiez-la avant de partir. Les villes sans page officielle pour 2026 ne figurent pas.", it: "Orari e biglietti secondo ogni pagina ufficiale all'8 dicembre 2026; ricontrollala prima di partire. Le città senza pagina ufficiale per il 2026 non compaiono.", pt: "Horários e bilhetes segundo cada página oficial a 8 de dezembro de 2026; confirme antes de viajar. As cidades sem página oficial para 2026 ficam de fora.", da: "Tider og billetter som angivet på hver officiel side 8. december 2026; tjek igen før rejsen. Byer uden officiel side for 2026 er udeladt." },
  geo: { en: "Altitude: GeoNames (CC BY 4.0). Distance to the coast: Natural Earth 1:10m coastline. Climate: NASA POWER 1991 to 2020. Facilities (beach) as listed on Booking.com.", es: "Altitud: GeoNames (CC BY 4.0). Distancia a la costa: línea de costa Natural Earth 1:10m. Clima: NASA POWER 1991 a 2020. Servicios (playa) según Booking.com." },
  stations: { en: "Railway stations: Wikidata (CC0). Distance from the hotel's coordinates on Booking.com.", es: "Estaciones de tren: Wikidata (CC0). Distancia desde las coordenadas del hotel en Booking.com." },
  air: { en: "Airports: Wikidata (CC0), nearest airport with scheduled flights to the city centre. Facilities (gym) as listed on Booking.com.", es: "Aeropuertos: Wikidata (CC0), el más cercano al centro con vuelos regulares. Servicios (gimnasio) según Booking.com." },
};

/* T36.42-44: reading time, share, print; T36.28: sortable tables */
const CSS36 = `.g36 .tools36{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 14px}.g36 .tools36 button{font:inherit;font-size:13px;padding:6px 12px;border-radius:999px;border:1px solid #cfc8bb;background:#fff;color:#10213a;cursor:pointer;min-height:36px}.g36 th{cursor:pointer;white-space:nowrap}.g36 th[aria-sort=ascending]::after{content:" ▲"}.g36 th[aria-sort=descending]::after{content:" ▼"}.g36 figure.c36{margin:18px 0;color:#10213a}.g36 caption{caption-side:bottom;text-align:left}@media print{header,footer,nav,.tools36,.sticky,.sticky3,#cookie,.cookie{display:none!important}.g36 a{color:#000;text-decoration:none}.g36 table{font-size:11px}}`;
const JS36 = `<script>(function(){document.querySelectorAll('table.s36').forEach(function(t){var hs=t.tHead.rows[0].cells;Array.prototype.forEach.call(hs,function(th,i){th.tabIndex=0;th.setAttribute('role','columnheader');function go(){var d=th.getAttribute('aria-sort')==='ascending'?-1:1;Array.prototype.forEach.call(hs,function(x){x.removeAttribute('aria-sort')});th.setAttribute('aria-sort',d>0?'ascending':'descending');var b=t.tBodies[0],rs=Array.prototype.slice.call(b.rows);rs.sort(function(a,c){var x=a.cells[i],y=c.cells[i];var p=x.dataset.v!==undefined?x.dataset.v:x.textContent,q=y.dataset.v!==undefined?y.dataset.v:y.textContent;var m=parseFloat(p),n=parseFloat(q);if(!isNaN(m)&&!isNaN(n)&&/^-?[0-9.]+$/.test(p)&&/^-?[0-9.]+$/.test(q))return(m-n)*d;return String(p).localeCompare(String(q))*d});rs.forEach(function(r){b.appendChild(r)})}th.addEventListener('click',go);th.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})})});var s=document.querySelector('[data-share36]');if(s)s.addEventListener('click',function(){var u=location.href;if(navigator.share){navigator.share({title:document.title,url:u}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){s.textContent=s.dataset.ok})}});var p=document.querySelector('[data-print36]');if(p)p.addEventListener('click',function(){window.print()})})();</script>`;
const ogFor = (g: G) => `${SITE}/og/g36/${g.s}.jpg`;
const ART = (L: Lang, g: G, path: string, list: R36[]) => [
  { "@context": "https://schema.org", "@type": "Article", headline: g.t[L], description: g.d[L], url: SITE + P(L, path), inLanguage: L, dateModified: g.date ?? T36_UPDATED, datePublished: g.date ?? T36_UPDATED, image: ogFor(g), author: { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels", url: SITE }, publisher: { "@type": "Organization", "@id": SITE + "/#organization", name: "Top3Hotels", url: SITE } },
  { "@context": "https://schema.org", "@type": "ItemList", name: g.t[L], url: SITE + P(L, path), numberOfItems: list.length, itemListElement: list.slice(0, 100).map((r, i) => ({ "@type": "ListItem", position: i + 1, name: cname(L, r), url: SITE + P(L, "/" + r.slug) })) },
];
const SECH: Record<string, Partial<Record<Lang, string>>> = { continent: { en: "Best five per continent", es: "Las cinco mejores por continente", de: "Die besten fünf je Kontinent", fr: "Les cinq meilleures par continent", it: "Le migliori cinque per continente", pt: "As cinco melhores por continente", da: "De fem bedste pr. kontinent" } };
async function guidePage(L: Lang, g: G) {
  const u = U36[L], path = gPath(g);
  const b = await g.b(L);
  const ck = (b.checked ?? []).filter(Boolean).sort();
  const [f, l] = [ck[0] ?? T36_UPDATED, ck[ck.length - 1] ?? T36_UPDATED];
  const secs = b.secs.map((s) => ({ ...s, h: CONTN[s.h]?.[L] ?? SECH[s.id]?.[L] ?? s.h }));
  const extra = b.extraSrc ? SRCX[b.extraSrc]?.[L] ?? SRCX[b.extraSrc]?.en ?? "" : "";
  const srcHtml = `<h2 id="sources">${esc(u.src)}</h2><p>${u.srcText(`<time datetime="${f}">${esc(dt(L, f))}</time>`, `<time datetime="${l}">${esc(dt(L, l))}</time>`)}</p>${extra ? `<p>${esc(extra)}${b.extraSrc === "events" ? ` <a href="${P(L, "/events")}">→</a>` : ""}</p>` : ""}<p class="note">${esc(u.noteScore)} <a href="${P(L, "/data-guides")}">${esc(u.guides)}</a></p>`;
  const core = `${secs.map((s) => `<h2 id="${s.id}">${esc(s.h)}</h2>${s.html}`).join("\n")}${srcHtml}`;
  const words = core.replace(/<(svg|script|style)[^>]*>[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w)).length;
  const rt = Math.max(1, Math.round(words / 220));
  const alts = g.langs.map((x) => [x, P(x, path)] as [Lang, string]);
  const body = `<style>${CSS36}</style><div class="g36"><p class="crumbs"><a href="${P(L, "/")}">${esc(u.home)}</a> › <a href="${P(L, "/data-guides")}">${esc(u.guides)}</a> › ${esc(g.t[L]!)}</p><h1>${esc(g.t[L]!)}<em>.</em></h1><p class="lead">${esc(g.d[L]!)}</p><p class="note">${esc(u.reviewed)} <time datetime="${g.date ?? T36_UPDATED}">${esc(dt(L, g.date ?? T36_UPDATED))}</time> · ${esc(u.read(rt))}</p>
<div class="tools36"><button type="button" data-share36 data-ok="${esc(u.copied)}">${esc(u.share)}</button><button type="button" data-print36>${esc(u.print)}</button></div>
<nav aria-label="${esc(u.contents)}" class="note"><b>${esc(u.contents)}:</b> ${[...secs.map((s) => [s.id, s.h]), ["sources", u.src]].map(([id, t]) => `<a href="#${id}">${esc(t!)}</a>`).join(" · ")}</nav>
<p class="note">${esc(u.sortHint)}</p><div class="prose">${core}</div></div>${JS36}`;
  return page({ L, title: `${g.t[L]} | Top3Hotels`, description: g.d[L]!, path, body, ld: ART(L, g, path, b.list), image: ogFor(g), altLinks: alts });
}
function indexPage(L: Lang) {
  const u = U36[L];
  const topics = ["price", "quality", "season", "events", "country", "travel"] as const;
  const extra = L === "en" ? `<li><a href="/reports/hotel-prices-by-country">Hotel prices by country, Q4 2026</a>: median price per night of the three picks in 40 countries.</li>` : "";
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(u.home)}</a> › ${esc(u.guides)}</p><h1>${esc(u.guides)}<em>.</em></h1><p class="lead">${esc(u.idxLead)}</p><p class="note">${esc(u.reviewed)} <time datetime="${T36_UPDATED}">${esc(dt(L, T36_UPDATED))}</time></p>
<nav aria-label="${esc(u.contents)}" class="note"><b>${esc(u.contents)}:</b> ${topics.filter((t) => GUIDES36.some((g) => g.topic === t && g.langs.includes(L))).map((t) => `<a href="#${t}">${esc(u.topics[t]!)}</a>`).join(" · ")}</nav>
<div class="prose">${topics.map((t) => { const gs = GUIDES36.filter((g) => g.topic === t && g.langs.includes(L)); return gs.length ? `<h2 id="${t}">${esc(u.topics[t]!)}</h2><ul>${gs.map((g) => `<li><a href="${P(L, gPath(g))}">${esc(g.t[L]!)}</a>: ${esc(g.d[L]!)}</li>`).join("")}${t === "price" ? extra : ""}</ul>` : ""; }).join("")}
${L === "en" ? `<p class="note">Travel guides by city: <a href="/guides">Guides</a>.</p>` : ""}</div>`;
  return page({ L, title: `${u.guides}: ${L === "en" ? "hotel lists from our own data" : [u.topics.price, u.topics.season, u.topics.events].join(", ").toLowerCase()} | Top3Hotels`, description: u.idxLead, path: "/data-guides", body, langs: true, ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", "@id": SITE + P(L, "/data-guides") + "#webpage", url: SITE + P(L, "/data-guides"), name: u.guides, inLanguage: L, isAccessibleForFree: true, dateModified: T36_UPDATED }] });
}
const RX = /^(?:\/(es|de|fr|it|pt|da))?\/data-guides(?:\/([a-z0-9-]+))?$/;
export async function handleT36(p: string): Promise<string | null> {
  const m = RX.exec(p);
  if (!m) return null;
  const L = (m[1] ?? "en") as Lang;
  if (!m[2]) return indexPage(L);
  const g = GBY.get(m[2]);
  if (!g || !g.langs.includes(L)) return null;
  return guidePage(L, g);
}
/** sitemap lines per language (EN index and the three T35 guides are already listed by T35_PATHS) */
export function sitemap36(L: Lang) {
  const old = new Set(["/data-guides", "/data-guides/cheapest-european-cities-to-sleep-well", "/data-guides/cities-with-the-best-rated-hotels", "/data-guides/affordable-five-star-hotels"]);
  const ps = ["/data-guides", ...GUIDES36.filter((g) => g.langs.includes(L)).map(gPath)].filter((x) => L !== "en" || !old.has(x));
  return ps.map((x) => `\n<url><loc>${SITE}${P(L, x)}</loc><lastmod>${T36_UPDATED}</lastmod></url>`).join("");
}
export const LLMS36 = GUIDES36.filter((g) => !["cheapest-european-cities-to-sleep-well", "cities-with-the-best-rated-hotels", "affordable-five-star-hotels"].includes(g.s)).map((g) => `[${g.t.en}](${SITE}${gPath(g)})`).join(", ");
/** T36.35: guide items for /feed.json */
export const FEED36 = () => GUIDES36.map((g) => ({ id: `${SITE}${gPath(g)}`, url: `${SITE}${gPath(g)}`, title: g.t.en!, content_text: g.d.en!, date_modified: `${g.date ?? T36_UPDATED}T00:00:00Z`, tags: ["data-guide", g.topic], image: ogFor(g) }));
/** T36.25: on city pages, the guides a city appears in (src/generated/guides36.json, made by tools/t36/members.mjs) */
const MB = MEMB as unknown as Record<string, string[]>;
export function guides36City(slug: string, L: Lang) {
  const gs = (MB[slug] ?? []).map((s) => GBY.get(s)).filter((g): g is G => !!g).map((g) => (g.langs.includes(L) ? [g, L] : [g, "en"]) as [G, Lang]);
  if (!gs.length) return "";
  const u = U36[L];
  return `<section aria-labelledby="g36"><h2 id="g36">${esc(u.appears)}</h2><ul class="grid">${gs.map(([g, l]) => `<li><a href="${P(l, gPath(g))}"${l !== L ? ` hreflang="${l}" lang="${l}"` : ""}>${esc(g.t[l]!)}</a></li>`).join("")}</ul></section>`;
}
export const T36_DAY = DAY;
