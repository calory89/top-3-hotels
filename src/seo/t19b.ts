// Tanda 19 (27-nov-2026, programada 02:15): interactive tools for travellers.
// Every number comes from the stored catalogue (reference prices for 2 nights, 2 adults, 10 to 12 Nov 2026; Booking.com scores and review counts).
// Pages: /compare-hotels, /trip-cost, /cities-by-budget, /getaway, /which-hotel, /distance, /itinerary, /currency, /offline (7 languages, noindex: tools, not landing pages).
// Data for the client tools: /api/tools19.json, /api/map.json (with filter columns) and /api/near-ip (approximate location from the connection, never stored).
import type { Lang } from "./i18n";
import { crumb31 } from "./t31";
import { T } from "./i18n";
import { SITE, P, esc, page, html, data, cityData, money, moneyL, hotelSlug, hotelPagesList, CJ_BOOKING, type Hotel } from "./site";
import { cityName } from "./organic";
import { T12 } from "./t12";
import SPA from "../generated/spa-cities.json";
import POOLS from "../generated/pools-index.json";
import JS19_SRC from "./t19-client.js?raw";
import JS27_SRC from "./t27-client.js?raw";
import JS28_SRC from "./t28-client.js?raw";
import JS30_SRC from "./t30-client.js?raw";
import { handleT27 } from "./t27";
import { handleT38 } from "./t38";
import { status39 } from "./t39";
import { JS38 } from "./t38-client";

export const JS19: string = (JS19_SRC as unknown as string) + "\n" + (JS27_SRC as unknown as string) + "\n" + (JS28_SRC as unknown as string) + "\n" + (JS30_SRC as unknown as string) + "\n" + JS38;
export const L7: Lang[] = ["en", "es", "de", "fr", "it", "pt", "da"];
export const LOC: Record<Lang, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
export const CK = { b: "Budget", v: "Best Value", l: "Luxury" } as const;
export type CatK = keyof typeof CK;
const CATK: Record<string, CatK> = { Budget: "b", "Best Value": "v", Luxury: "l" };
const ANCH: Record<CatK, string> = { b: "budget", v: "value", l: "lux" };

/* ---------- data ---------- */
export type H19 = { k: CatK; n: string; st: number; sc: number; rv: number; p: number; bk: string; hp: string; la: number | null; lo: number | null; park: boolean; loc: number | null; tg?: string[]; ar?: string };
export type C19 = { id: string; s: string; c: string; k: string; cc: string; la: number; lo: number; ct: string; spa: boolean; pool: boolean; pop: number; h: H19[] };
let ROWS: Promise<C19[]> | null = null;
let ROWS_AT = 0;
const SPA_SET = new Set(SPA as unknown as string[]);
const POOL_SET = new Set(Object.keys((POOLS as unknown as { ids: Record<string, string> }).ids ?? {}));
const bkPath19 = (u?: string | null) => (String(u ?? "").match(/\/hotel\/([a-z]{2}\/[^.?#/]+)/) || [])[1] ?? "";
export function rows19(): Promise<C19[]> {
  // the hotel-page list comes from Supabase and can change: rebuild at most every 30 minutes
  if (ROWS && Date.now() - ROWS_AT < 30 * 60e3) return ROWS;
  ROWS_AT = Date.now();
  ROWS = (async () => {
    const { index } = await data();
    const hp = new Set((await hotelPagesList().catch(() => [])).map((x) => x.slug));
    const out: C19[] = [];
    for (const c of index) {
      const d = await cityData(c.id).catch(() => null);
      if (!d) continue;
      const hs: H19[] = [];
      for (const h of (d.hotels ?? []) as Hotel[]) {
        const k = CATK[h.category];
        if (!k || !h.name || !h.offer?.nightly) continue;
        const ex = (h as unknown as { extras?: { tags?: string[]; loc?: number } }).extras;
        const attrs = ((h as unknown as { attributes?: string[] }).attributes ?? []).join(" ") + " " + (ex?.tags ?? []).join(" ");
        const s = hotelSlug(h.name, c.slug);
        hs.push({ k, n: h.name, st: h.booking?.stars ?? 0, sc: h.booking?.score ?? 0, rv: h.booking?.count ?? 0, p: Math.round(h.offer.nightly * 100) / 100, bk: bkPath19(h.booking?.url), hp: hp.has(s) ? s : "", la: h.coordinates?.latitude ?? null, lo: h.coordinates?.longitude ?? null, park: /parking/i.test(attrs), loc: typeof ex?.loc === "number" ? ex.loc : null, tg: ex?.tags ?? [], ar: h.area ?? "" }); // T38: tags and area for /hotels-with and /which-area
      }
      if (!hs.length) continue;
      out.push({ id: c.id, s: c.slug, c: c.city, k: c.country, cc: c.cc ?? "", la: c.lat, lo: c.lng, ct: (T12.R.k as Record<string, string>)[c.cc ?? ""] ?? "", spa: SPA_SET.has(c.slug), pool: POOL_SET.has(c.id), pop: c.pop ?? 0, h: hs });
    }
    return out;
  })();
  return ROWS;
}
const jsonRes = (o: unknown, cache = "public, max-age=3600, s-maxage=86400") => new Response(JSON.stringify(o), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache, "access-control-allow-origin": "*" } });
async function toolsJson() {
  const rs = await rows19();
  return jsonRes({ v: 1, notes: "Reference prices per night (2 nights, 2 adults, 10 to 12 Nov 2026), not live quotes. Scores and review counts: Booking.com snapshots.", r: rs.map((c) => [c.s, c.c, c.k, c.cc, c.la, c.lo, c.ct, c.spa ? 1 : 0, c.pool ? 1 : 0, c.h.map((h) => [h.k, h.n, h.st, h.sc, h.rv, h.p, h.bk, h.hp])]) });
}
/** /api/map.json: the 7 old columns plus best score, any 5-star pick, pool, spa and the Best Value price (T19.9). */
async function mapJson19() {
  const rs = await rows19();
  return jsonRes(rs.map((c) => [c.s, c.c, c.k, c.la, c.lo, Math.min(...c.h.map((h) => h.p)), 1, Math.max(...c.h.map((h) => h.sc)), c.h.some((h) => h.st === 5) ? 1 : 0, c.pool ? 1 : 0, c.spa ? 1 : 0, c.h.find((h) => h.k === "v")?.p ?? null]), "public, max-age=86400");
}
export const km = (a: { la: number; lo: number }, b: { la: number; lo: number }) => {
  const R = 6371, dLa = ((b.la - a.la) * Math.PI) / 180, dLo = ((b.lo - a.lo) * Math.PI) / 180;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos((a.la * Math.PI) / 180) * Math.cos((b.la * Math.PI) / 180) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
/** T19.6: nearest covered cities from Cloudflare's approximate location of the connection. Nothing is stored or logged. */
async function nearIp(request: Request) {
  const cf = (request as unknown as { cf?: { latitude?: string; longitude?: string; city?: string } }).cf;
  const la = Number(cf?.latitude), lo = Number(cf?.longitude);
  if (!cf || !Number.isFinite(la) || !Number.isFinite(lo) || (la === 0 && lo === 0)) return jsonRes({ ok: false, cities: [] }, "private, no-store");
  const rs = await rows19();
  const near = rs.map((c) => ({ c, d: km({ la, lo }, c) })).sort((a, b) => a.d - b.d).slice(0, 6);
  return jsonRes({ ok: true, approx: cf.city ?? null, cities: near.map(({ c, d }) => ({ s: c.s, c: c.c, k: c.k, km: Math.round(d), from: Math.min(...c.h.map((h) => h.p)) })) }, "private, no-store");
}

/* ---------- words ---------- */
type W = {
  tools: string; city: string; cityPh: string; go: string; night: string; nights: string; total: string; ref: string; notFound: (q: string) => string; open: (c: string) => string; score: string; stars: string; reviews: string; country: string; any: string; max: string; noJs: string;
  cmpT: string; cmpD: string; cmpAdd: string; cmpCat: string; cmpShare: string; cmpEmpty: string; cmpRm: string; cmpCity: string;
  costT: string; costD: string; costDiff: (a: string, b: string) => string; costChart: string; costChartAlt: string;
  budT: string; budD: string; budCat: string; budV: string; budL5: string; budFound: (n: number, m: string) => string; budNone: string;
  getT: string; getD: string; getFrom: string; getKm: string; getFound: (n: number, c: string, k: number) => string; getNone: string; dist: string;
  whT: string; whD: string; whMax: string; whPrio: string; prPrice: string; prScore: string; prLoc: string; whCar: string; yes: string; no: string; rules: string; r1: (m: string) => string; r2p: string; r2s: string; r2l: string; r3: string; r3none: string; r0: string; pick: (n: string) => string; why: string;
  diT: string; diD: string; diSight: string; walk: (m: number) => string; line: string;
  itT: string; itD: string; day: (n: number) => string; base: (h: string) => string; noTimes: string; noSights: string;
  cuT: string; cuD: string; cuAmt: string; cuDate: (d: string) => string; cuSrc: string; cuFb: string;
  offT: string; offD: string; offEmpty: string;
};
const WD: Record<Lang, W> = {
  en: {
    tools: "Tools", city: "City", cityPh: "Rome, Lisboa, München...", go: "Show", night: "per night", nights: "Nights", total: "Total", ref: "Reference prices per night for a 2-night stay for 2 adults (10 to 12 Nov 2026), not live quotes. Guest scores and review counts are Booking.com snapshots. Check the price for your dates on Booking.com.", notFound: (q) => `We do not cover "${q}". Try another spelling or a nearby city.`, open: (c) => `See the 3 picks in ${c}`, score: "Guest score", stars: "Stars", reviews: "Reviews", country: "Country", any: "Any", max: "Max per night (€)", noJs: "This tool works without JavaScript: fill in the form and press the button.",
    cmpT: "Compare hotels from any city", cmpD: "Pick two or three of our hotels, from the same city or different ones, and see them side by side. The address of the page keeps your choice, so you can share it.", cmpAdd: "Add a hotel", cmpCat: "Which pick", cmpShare: "Link to this comparison", cmpEmpty: "Choose a city and a pick to start. Example:", cmpRm: "Remove", cmpCity: "City",
    costT: "Trip cost calculator", costD: "Nights times the reference price of each of the three picks in a city, and how much more each one costs than the budget pick.", costDiff: (a, b) => `${a} more than the budget pick (${b} a night more)`, costChart: "Total by number of nights", costChartAlt: "Line chart of the total price from 1 to 7 nights for the three picks",
    budT: "Cities by budget", budD: "Set the most you want to pay a night and, if you like, a country. We list the cities whose Best Value pick costs less, from the cheapest.", budCat: "Pick", budV: "Best Value pick", budL5: "5-star pick", budFound: (n, m) => `${n} ${n === 1 ? "city" : "cities"} under ${m} a night`, budNone: "No city matches. Raise the budget or choose another country.",
    getT: "Weekend getaway planner", getD: "Choose where you start and how far you are happy to travel. We list the covered cities inside that distance, closest first, with their three picks.", getFrom: "Starting from", getKm: "Max distance (km, straight line)", getFound: (n, c, k) => `${n} covered cities within ${k} km of ${c}`, getNone: "No covered city inside that distance. Try a larger one.", dist: "Distance",
    whT: "Which hotel suits me?", whD: "Three questions and fixed rules pick one of our three hotels in a city for you. The rules are written under the answer.", whMax: "Most you want to pay a night (€)", whPrio: "What matters most", prPrice: "Lowest price", prScore: "Highest guest score", prLoc: "Best location", whCar: "Coming by car?", yes: "Yes", no: "No", rules: "The rules we used", r1: (m) => `1. Leave out the picks above ${m} a night. If none fits, keep the cheapest one.`, r2p: "2. Lowest price: keep the cheapest of the rest.", r2s: "2. Highest guest score: keep the best-rated of the rest (more reviews breaks a tie).", r2l: "2. Best location: keep the one with the highest Booking.com location score; without one, the closest to the first listed sight.", r3: "3. By car: when one of the remaining picks lists parking among its stored facilities, it goes first.", r3none: "3. By car: none of the remaining picks lists parking in our stored data, so this answer did not change. Ask the hotel.", r0: "None of the picks is under your budget: this is the cheapest one.", pick: (n) => `Our suggestion: ${n}`, why: "Why",
    diT: "Distance to a sight", diD: "Choose a sight of the city and see our three hotels ordered by distance to it.", diSight: "Sight", walk: (m) => `about ${m} min on foot`, line: "Straight-line distance from map coordinates; walking time is an estimate.",
    itT: "Two-day plan from the Best Value pick", itD: "The sights we store for the city, split into two days by distance from the Best Value hotel: the closer ones on day one. No opening hours or times are given: check them before you go.", day: (n) => `Day ${n}`, base: (h) => `Base: ${h}`, noTimes: "Distances are straight lines from map coordinates. We do not give times or opening hours.", noSights: "We do not store sights for this city yet.",
    cuT: "Currency converter", cuD: "Converts a price in euros with the reference rates of the European Central Bank. The date of the rates is shown.", cuAmt: "Amount in euros", cuDate: (d) => `ECB reference rates of ${d}`, cuSrc: "Source: European Central Bank via Frankfurter (frankfurter.dev).", cuFb: "The rates service did not answer: these are fixed fallback rates, not today's.",
    offT: "You are offline", offD: "This page needs a connection. Your saved hotels are kept on this device:", offEmpty: "You have not saved any hotel yet.",
  },
  es: {
    tools: "Herramientas", city: "Ciudad", cityPh: "Roma, Lisboa, Múnich...", go: "Mostrar", night: "por noche", nights: "Noches", total: "Total", ref: "Precios de referencia por noche para 2 noches y 2 adultos (10 a 12 de noviembre de 2026), no son precios en directo. Notas y número de reseñas: datos guardados de Booking.com. Comprueba el precio de tus fechas en Booking.com.", notFound: (q) => `No cubrimos "${q}". Prueba otra grafía o una ciudad cercana.`, open: (c) => `Ver las 3 picks en ${c}`, score: "Nota", stars: "Estrellas", reviews: "Reseñas", country: "País", any: "Cualquiera", max: "Máximo por noche (€)", noJs: "Esta herramienta funciona sin JavaScript: rellena el formulario y pulsa el botón.",
    cmpT: "Comparar hoteles de cualquier ciudad", cmpD: "Elige dos o tres de nuestros hoteles, de la misma ciudad o de ciudades distintas, y míralos lado a lado. La dirección de la página guarda tu elección, así que puedes compartirla.", cmpAdd: "Añadir un hotel", cmpCat: "Qué pick", cmpShare: "Enlace a esta comparación", cmpEmpty: "Elige una ciudad y una pick para empezar. Ejemplo:", cmpRm: "Quitar", cmpCity: "Ciudad",
    costT: "Calculadora del coste del viaje", costD: "Noches por el precio de referencia de cada una de las tres picks de una ciudad, y cuánto más cuesta cada una que la económica.", costDiff: (a, b) => `${a} más que la económica (${b} más por noche)`, costChart: "Total según el número de noches", costChartAlt: "Gráfico de líneas del precio total de 1 a 7 noches para las tres picks",
    budT: "Ciudades por presupuesto", budD: "Indica lo máximo que quieres pagar por noche y, si quieres, un país. Te damos las ciudades cuya pick calidad-precio cuesta menos, de la más barata a la más cara.", budCat: "Pick", budV: "Pick calidad-precio", budL5: "Pick de 5 estrellas", budFound: (n, m) => `${n} ciudades por menos de ${m} la noche`, budNone: "Ninguna ciudad cumple. Sube el presupuesto o elige otro país.",
    getT: "Planificador de escapada", getD: "Elige desde dónde sales y cuánto quieres desplazarte. Te damos las ciudades cubiertas dentro de esa distancia, de la más cercana a la más lejana, con sus tres picks.", getFrom: "Salgo de", getKm: "Distancia máxima (km en línea recta)", getFound: (n, c, k) => `${n} ciudades cubiertas a menos de ${k} km de ${c}`, getNone: "No hay ciudades cubiertas en esa distancia. Prueba con más.", dist: "Distancia",
    whT: "¿Qué hotel me conviene?", whD: "Tres preguntas y unas reglas fijas eligen por ti uno de nuestros tres hoteles en una ciudad. Las reglas aparecen debajo de la respuesta.", whMax: "Lo máximo que quieres pagar por noche (€)", whPrio: "Lo que más te importa", prPrice: "El precio más bajo", prScore: "La mejor nota", prLoc: "La mejor ubicación", whCar: "¿Vas en coche?", yes: "Sí", no: "No", rules: "Las reglas que usamos", r1: (m) => `1. Quitamos las picks de más de ${m} la noche. Si no queda ninguna, nos quedamos con la más barata.`, r2p: "2. Precio más bajo: nos quedamos con la más barata de las que quedan.", r2s: "2. Mejor nota: nos quedamos con la mejor valorada de las que quedan (desempata el número de reseñas).", r2l: "2. Mejor ubicación: la que tiene la nota de ubicación de Booking.com más alta; si no la hay, la más cercana al primer lugar de interés de la lista.", r3: "3. En coche: si una de las picks que quedan tiene parking entre sus servicios guardados, va primero.", r3none: "3. En coche: ninguna de las picks que quedan tiene parking en nuestros datos, así que la respuesta no cambia. Pregunta al hotel.", r0: "Ninguna pick entra en tu presupuesto: esta es la más barata.", pick: (n) => `Nuestra sugerencia: ${n}`, why: "Por qué",
    diT: "Distancia a un lugar de interés", diD: "Elige un lugar de interés de la ciudad y mira nuestros tres hoteles ordenados por distancia a él.", diSight: "Lugar", walk: (m) => `unos ${m} min a pie`, line: "Distancia en línea recta según las coordenadas del mapa; el tiempo a pie es una estimación.",
    itT: "Plan de dos días desde la pick calidad-precio", itD: "Los lugares de interés que tenemos de la ciudad, repartidos en dos días según la distancia al hotel calidad-precio: los más cercanos el primer día. No damos horarios: compruébalos antes de ir.", day: (n) => `Día ${n}`, base: (h) => `Base: ${h}`, noTimes: "Distancias en línea recta según las coordenadas del mapa. No damos horas ni horarios de apertura.", noSights: "Todavía no tenemos lugares de interés de esta ciudad.",
    cuT: "Conversor de moneda", cuD: "Convierte un precio en euros con los tipos de referencia del Banco Central Europeo. Se muestra la fecha de los tipos.", cuAmt: "Importe en euros", cuDate: (d) => `Tipos de referencia del BCE del ${d}`, cuSrc: "Fuente: Banco Central Europeo a través de Frankfurter (frankfurter.dev).", cuFb: "El servicio de tipos no respondió: son tipos fijos de reserva, no los de hoy.",
    offT: "Estás sin conexión", offD: "Esta página necesita conexión. Tus hoteles guardados siguen en este dispositivo:", offEmpty: "Todavía no has guardado ningún hotel.",
  },
  de: {
    tools: "Tools", city: "Stadt", cityPh: "Rom, Lisboa, München...", go: "Anzeigen", night: "pro Nacht", nights: "Nächte", total: "Gesamt", ref: "Referenzpreise pro Nacht für 2 Nächte und 2 Erwachsene (10. bis 12. Nov. 2026), keine Live-Preise. Bewertungen und Anzahl der Bewertungen: gespeicherte Booking.com-Daten. Prüfen Sie den Preis für Ihre Daten auf Booking.com.", notFound: (q) => `„${q}“ decken wir nicht ab. Versuchen Sie eine andere Schreibweise oder eine Stadt in der Nähe.`, open: (c) => `Die 3 Hotels in ${c} ansehen`, score: "Gästebewertung", stars: "Sterne", reviews: "Bewertungen", country: "Land", any: "Alle", max: "Höchstens pro Nacht (€)", noJs: "Dieses Tool funktioniert ohne JavaScript: Formular ausfüllen und auf den Knopf drücken.",
    cmpT: "Hotels aus beliebigen Städten vergleichen", cmpD: "Wählen Sie zwei oder drei unserer Hotels aus derselben oder aus verschiedenen Städten und sehen Sie sie nebeneinander. Die Adresse der Seite speichert Ihre Auswahl, Sie können sie teilen.", cmpAdd: "Hotel hinzufügen", cmpCat: "Welche Auswahl", cmpShare: "Link zu diesem Vergleich", cmpEmpty: "Wählen Sie eine Stadt und eine Auswahl. Beispiel:", cmpRm: "Entfernen", cmpCity: "Stadt",
    costT: "Reisekostenrechner", costD: "Nächte mal Referenzpreis für jedes der drei Hotels einer Stadt, und wie viel mehr jedes als das günstige kostet.", costDiff: (a, b) => `${a} mehr als das günstige Hotel (${b} mehr pro Nacht)`, costChart: "Gesamtpreis nach Anzahl der Nächte", costChartAlt: "Liniendiagramm des Gesamtpreises für 1 bis 7 Nächte für die drei Hotels",
    budT: "Städte nach Budget", budD: "Geben Sie an, wie viel Sie höchstens pro Nacht zahlen möchten, und auf Wunsch ein Land. Wir zeigen die Städte, deren Preis-Leistungs-Hotel weniger kostet, vom günstigsten an.", budCat: "Auswahl", budV: "Preis-Leistungs-Hotel", budL5: "5-Sterne-Hotel", budFound: (n, m) => `${n} Städte unter ${m} pro Nacht`, budNone: "Keine Stadt passt. Erhöhen Sie das Budget oder wählen Sie ein anderes Land.",
    getT: "Kurztrip-Planer", getD: "Wählen Sie, wo Sie starten und wie weit Sie fahren möchten. Wir zeigen die abgedeckten Städte innerhalb dieser Entfernung, die nächsten zuerst, mit ihren drei Hotels.", getFrom: "Start in", getKm: "Höchstentfernung (km Luftlinie)", getFound: (n, c, k) => `${n} abgedeckte Städte im Umkreis von ${k} km um ${c}`, getNone: "Keine abgedeckte Stadt in dieser Entfernung. Versuchen Sie eine größere.", dist: "Entfernung",
    whT: "Welches Hotel passt zu mir?", whD: "Drei Fragen und feste Regeln wählen eines unserer drei Hotels in einer Stadt für Sie. Die Regeln stehen unter der Antwort.", whMax: "Höchstens pro Nacht (€)", whPrio: "Was Ihnen am wichtigsten ist", prPrice: "Niedrigster Preis", prScore: "Beste Gästebewertung", prLoc: "Beste Lage", whCar: "Mit dem Auto?", yes: "Ja", no: "Nein", rules: "Die verwendeten Regeln", r1: (m) => `1. Hotels über ${m} pro Nacht fallen weg. Passt keines, bleibt das günstigste.`, r2p: "2. Niedrigster Preis: das günstigste der übrigen.", r2s: "2. Beste Bewertung: das am besten bewertete der übrigen (bei Gleichstand zählen mehr Bewertungen).", r2l: "2. Beste Lage: das mit der höchsten Lagebewertung von Booking.com; ohne diese das nächste zur ersten Sehenswürdigkeit der Liste.", r3: "3. Mit dem Auto: Nennt eines der übrigen Hotels in unseren gespeicherten Daten einen Parkplatz, kommt es zuerst.", r3none: "3. Mit dem Auto: Keines der übrigen Hotels nennt in unseren Daten einen Parkplatz, die Antwort ändert sich nicht. Fragen Sie das Hotel.", r0: "Kein Hotel liegt in Ihrem Budget: das ist das günstigste.", pick: (n) => `Unser Vorschlag: ${n}`, why: "Warum",
    diT: "Entfernung zu einer Sehenswürdigkeit", diD: "Wählen Sie eine Sehenswürdigkeit der Stadt und sehen Sie unsere drei Hotels nach Entfernung geordnet.", diSight: "Sehenswürdigkeit", walk: (m) => `etwa ${m} Min. zu Fuß`, line: "Luftlinie nach Kartenkoordinaten; die Gehzeit ist eine Schätzung.",
    itT: "Zwei-Tage-Plan ab dem Preis-Leistungs-Hotel", itD: "Die gespeicherten Sehenswürdigkeiten der Stadt, nach Entfernung vom Preis-Leistungs-Hotel auf zwei Tage verteilt: die näheren am ersten Tag. Keine Öffnungszeiten oder Uhrzeiten: prüfen Sie sie vorher.", day: (n) => `Tag ${n}`, base: (h) => `Unterkunft: ${h}`, noTimes: "Entfernungen sind Luftlinien nach Kartenkoordinaten. Wir geben keine Uhrzeiten oder Öffnungszeiten an.", noSights: "Für diese Stadt haben wir noch keine Sehenswürdigkeiten gespeichert.",
    cuT: "Währungsrechner", cuD: "Rechnet einen Preis in Euro mit den Referenzkursen der Europäischen Zentralbank um. Das Datum der Kurse wird angezeigt.", cuAmt: "Betrag in Euro", cuDate: (d) => `EZB-Referenzkurse vom ${d}`, cuSrc: "Quelle: Europäische Zentralbank über Frankfurter (frankfurter.dev).", cuFb: "Der Kursdienst hat nicht geantwortet: das sind feste Ersatzkurse, nicht die von heute.",
    offT: "Sie sind offline", offD: "Diese Seite braucht eine Verbindung. Ihre gespeicherten Hotels bleiben auf diesem Gerät:", offEmpty: "Sie haben noch kein Hotel gespeichert.",
  },
  fr: {
    tools: "Outils", city: "Ville", cityPh: "Rome, Lisboa, München...", go: "Afficher", night: "par nuit", nights: "Nuits", total: "Total", ref: "Prix de référence par nuit pour 2 nuits et 2 adultes (10 au 12 nov. 2026), pas des prix en direct. Notes et nombre d'avis : données enregistrées de Booking.com. Vérifiez le prix pour vos dates sur Booking.com.", notFound: (q) => `Nous ne couvrons pas « ${q} ». Essayez une autre orthographe ou une ville proche.`, open: (c) => `Voir les 3 choix à ${c}`, score: "Note", stars: "Étoiles", reviews: "Avis", country: "Pays", any: "Tous", max: "Maximum par nuit (€)", noJs: "Cet outil fonctionne sans JavaScript : remplissez le formulaire et appuyez sur le bouton.",
    cmpT: "Comparer des hôtels de toutes les villes", cmpD: "Choisissez deux ou trois de nos hôtels, de la même ville ou de villes différentes, et voyez-les côte à côte. L'adresse de la page garde votre choix : vous pouvez la partager.", cmpAdd: "Ajouter un hôtel", cmpCat: "Quel choix", cmpShare: "Lien vers cette comparaison", cmpEmpty: "Choisissez une ville et un choix pour commencer. Exemple :", cmpRm: "Retirer", cmpCity: "Ville",
    costT: "Calculateur du coût du séjour", costD: "Nuits multipliées par le prix de référence de chacun des trois choix d'une ville, et combien chacun coûte de plus que le choix petit budget.", costDiff: (a, b) => `${a} de plus que le choix petit budget (${b} de plus par nuit)`, costChart: "Total selon le nombre de nuits", costChartAlt: "Graphique en lignes du prix total de 1 à 7 nuits pour les trois choix",
    budT: "Villes par budget", budD: "Indiquez le maximum par nuit et, si vous voulez, un pays. Nous listons les villes dont le choix meilleur rapport qualité-prix coûte moins, du moins cher au plus cher.", budCat: "Choix", budV: "Choix qualité-prix", budL5: "Choix 5 étoiles", budFound: (n, m) => `${n} villes à moins de ${m} la nuit`, budNone: "Aucune ville ne correspond. Augmentez le budget ou choisissez un autre pays.",
    getT: "Planificateur d'escapade", getD: "Choisissez votre point de départ et la distance que vous acceptez. Nous listons les villes couvertes dans ce rayon, les plus proches d'abord, avec leurs trois choix.", getFrom: "Départ de", getKm: "Distance maximale (km à vol d'oiseau)", getFound: (n, c, k) => `${n} villes couvertes à moins de ${k} km de ${c}`, getNone: "Aucune ville couverte dans ce rayon. Essayez plus loin.", dist: "Distance",
    whT: "Quel hôtel me convient ?", whD: "Trois questions et des règles fixes choisissent pour vous l'un de nos trois hôtels dans une ville. Les règles sont écrites sous la réponse.", whMax: "Maximum par nuit (€)", whPrio: "Ce qui compte le plus", prPrice: "Le prix le plus bas", prScore: "La meilleure note", prLoc: "Le meilleur emplacement", whCar: "En voiture ?", yes: "Oui", no: "Non", rules: "Les règles utilisées", r1: (m) => `1. On écarte les choix à plus de ${m} la nuit. S'il n'en reste aucun, on garde le moins cher.`, r2p: "2. Prix le plus bas : on garde le moins cher des restants.", r2s: "2. Meilleure note : on garde le mieux noté des restants (le nombre d'avis départage).", r2l: "2. Meilleur emplacement : celui qui a la meilleure note d'emplacement Booking.com ; sinon le plus proche du premier lieu de la liste.", r3: "3. En voiture : si l'un des choix restants indique un parking dans nos données, il passe en premier.", r3none: "3. En voiture : aucun des choix restants n'indique de parking dans nos données, la réponse ne change pas. Demandez à l'hôtel.", r0: "Aucun choix n'entre dans votre budget : voici le moins cher.", pick: (n) => `Notre suggestion : ${n}`, why: "Pourquoi",
    diT: "Distance à un lieu", diD: "Choisissez un lieu de la ville et voyez nos trois hôtels classés par distance.", diSight: "Lieu", walk: (m) => `environ ${m} min à pied`, line: "Distance à vol d'oiseau selon les coordonnées de la carte ; le temps à pied est une estimation.",
    itT: "Programme de deux jours depuis le choix qualité-prix", itD: "Les lieux enregistrés pour la ville, répartis sur deux jours selon la distance à l'hôtel qualité-prix : les plus proches le premier jour. Pas d'horaires : vérifiez-les avant d'y aller.", day: (n) => `Jour ${n}`, base: (h) => `Hébergement : ${h}`, noTimes: "Distances à vol d'oiseau selon les coordonnées de la carte. Nous ne donnons ni heures ni horaires d'ouverture.", noSights: "Nous n'avons pas encore de lieux pour cette ville.",
    cuT: "Convertisseur de devises", cuD: "Convertit un prix en euros avec les taux de référence de la Banque centrale européenne. La date des taux est affichée.", cuAmt: "Montant en euros", cuDate: (d) => `Taux de référence de la BCE du ${d}`, cuSrc: "Source : Banque centrale européenne via Frankfurter (frankfurter.dev).", cuFb: "Le service des taux n'a pas répondu : ce sont des taux fixes de secours, pas ceux du jour.",
    offT: "Vous êtes hors ligne", offD: "Cette page a besoin d'une connexion. Vos hôtels enregistrés restent sur cet appareil :", offEmpty: "Vous n'avez encore enregistré aucun hôtel.",
  },
  it: {
    tools: "Strumenti", city: "Città", cityPh: "Roma, Lisboa, München...", go: "Mostra", night: "a notte", nights: "Notti", total: "Totale", ref: "Prezzi di riferimento a notte per 2 notti e 2 adulti (10-12 nov 2026), non prezzi in tempo reale. Voti e numero di recensioni: dati salvati di Booking.com. Controlla il prezzo per le tue date su Booking.com.", notFound: (q) => `Non copriamo "${q}". Prova un'altra grafia o una città vicina.`, open: (c) => `Vedi le 3 scelte a ${c}`, score: "Voto", stars: "Stelle", reviews: "Recensioni", country: "Paese", any: "Qualsiasi", max: "Massimo a notte (€)", noJs: "Questo strumento funziona senza JavaScript: compila il modulo e premi il pulsante.",
    cmpT: "Confronta hotel di qualsiasi città", cmpD: "Scegli due o tre dei nostri hotel, della stessa città o di città diverse, e guardali uno accanto all'altro. L'indirizzo della pagina conserva la scelta, così puoi condividerla.", cmpAdd: "Aggiungi un hotel", cmpCat: "Quale scelta", cmpShare: "Link a questo confronto", cmpEmpty: "Scegli una città e una scelta per iniziare. Esempio:", cmpRm: "Rimuovi", cmpCity: "Città",
    costT: "Calcolatore del costo del viaggio", costD: "Notti per il prezzo di riferimento di ciascuna delle tre scelte di una città, e quanto costa ognuna in più di quella economica.", costDiff: (a, b) => `${a} in più della scelta economica (${b} in più a notte)`, costChart: "Totale per numero di notti", costChartAlt: "Grafico a linee del prezzo totale da 1 a 7 notti per le tre scelte",
    budT: "Città per budget", budD: "Indica quanto vuoi spendere al massimo a notte e, se vuoi, un paese. Elenchiamo le città la cui scelta qualità-prezzo costa meno, dalla più economica.", budCat: "Scelta", budV: "Scelta qualità-prezzo", budL5: "Scelta 5 stelle", budFound: (n, m) => `${n} città sotto ${m} a notte`, budNone: "Nessuna città corrisponde. Alza il budget o scegli un altro paese.",
    getT: "Pianificatore di fuga", getD: "Scegli da dove parti e quanto vuoi spostarti. Elenchiamo le città coperte entro quella distanza, dalla più vicina, con le loro tre scelte.", getFrom: "Parto da", getKm: "Distanza massima (km in linea d'aria)", getFound: (n, c, k) => `${n} città coperte entro ${k} km da ${c}`, getNone: "Nessuna città coperta entro quella distanza. Prova più lontano.", dist: "Distanza",
    whT: "Quale hotel fa per me?", whD: "Tre domande e regole fisse scelgono per te uno dei nostri tre hotel in una città. Le regole sono scritte sotto la risposta.", whMax: "Massimo a notte (€)", whPrio: "Cosa conta di più", prPrice: "Il prezzo più basso", prScore: "Il voto più alto", prLoc: "La posizione migliore", whCar: "Arrivi in auto?", yes: "Sì", no: "No", rules: "Le regole usate", r1: (m) => `1. Escludiamo le scelte sopra ${m} a notte. Se non ne resta nessuna, teniamo la più economica.`, r2p: "2. Prezzo più basso: teniamo la più economica tra le rimanenti.", r2s: "2. Voto più alto: teniamo la meglio votata tra le rimanenti (a parità contano più recensioni).", r2l: "2. Posizione migliore: quella con il voto di posizione Booking.com più alto; altrimenti la più vicina al primo luogo dell'elenco.", r3: "3. In auto: se una delle scelte rimanenti indica il parcheggio nei dati salvati, passa prima.", r3none: "3. In auto: nessuna delle scelte rimanenti indica il parcheggio nei nostri dati, la risposta non cambia. Chiedi all'hotel.", r0: "Nessuna scelta rientra nel budget: questa è la più economica.", pick: (n) => `Il nostro suggerimento: ${n}`, why: "Perché",
    diT: "Distanza da un luogo", diD: "Scegli un luogo della città e vedi i nostri tre hotel ordinati per distanza.", diSight: "Luogo", walk: (m) => `circa ${m} min a piedi`, line: "Distanza in linea d'aria dalle coordinate della mappa; il tempo a piedi è una stima.",
    itT: "Piano di due giorni dalla scelta qualità-prezzo", itD: "I luoghi salvati della città, divisi in due giorni per distanza dall'hotel qualità-prezzo: i più vicini il primo giorno. Nessun orario: controllali prima di andare.", day: (n) => `Giorno ${n}`, base: (h) => `Base: ${h}`, noTimes: "Distanze in linea d'aria dalle coordinate della mappa. Non indichiamo orari né orari di apertura.", noSights: "Non abbiamo ancora luoghi salvati per questa città.",
    cuT: "Convertitore di valuta", cuD: "Converte un prezzo in euro con i tassi di riferimento della Banca centrale europea. È indicata la data dei tassi.", cuAmt: "Importo in euro", cuDate: (d) => `Tassi di riferimento BCE del ${d}`, cuSrc: "Fonte: Banca centrale europea tramite Frankfurter (frankfurter.dev).", cuFb: "Il servizio dei tassi non ha risposto: sono tassi fissi di riserva, non quelli di oggi.",
    offT: "Sei offline", offD: "Questa pagina richiede una connessione. I tuoi hotel salvati restano su questo dispositivo:", offEmpty: "Non hai ancora salvato nessun hotel.",
  },
  pt: {
    tools: "Ferramentas", city: "Cidade", cityPh: "Roma, Lisboa, München...", go: "Mostrar", night: "por noite", nights: "Noites", total: "Total", ref: "Preços de referência por noite para 2 noites e 2 adultos (10 a 12 nov. 2026), não são preços em tempo real. Notas e número de avaliações: dados guardados da Booking.com. Confirme o preço das suas datas na Booking.com.", notFound: (q) => `Não cobrimos "${q}". Tente outra grafia ou uma cidade próxima.`, open: (c) => `Ver as 3 escolhas em ${c}`, score: "Nota", stars: "Estrelas", reviews: "Avaliações", country: "País", any: "Qualquer", max: "Máximo por noite (€)", noJs: "Esta ferramenta funciona sem JavaScript: preencha o formulário e prima o botão.",
    cmpT: "Comparar hotéis de qualquer cidade", cmpD: "Escolha dois ou três dos nossos hotéis, da mesma cidade ou de cidades diferentes, e veja-os lado a lado. O endereço da página guarda a escolha, para a poder partilhar.", cmpAdd: "Adicionar um hotel", cmpCat: "Que escolha", cmpShare: "Ligação para esta comparação", cmpEmpty: "Escolha uma cidade e uma escolha para começar. Exemplo:", cmpRm: "Remover", cmpCity: "Cidade",
    costT: "Calculadora do custo da viagem", costD: "Noites vezes o preço de referência de cada uma das três escolhas de uma cidade, e quanto mais custa cada uma do que a económica.", costDiff: (a, b) => `${a} a mais do que a económica (${b} a mais por noite)`, costChart: "Total por número de noites", costChartAlt: "Gráfico de linhas do preço total de 1 a 7 noites para as três escolhas",
    budT: "Cidades por orçamento", budD: "Indique o máximo que quer pagar por noite e, se quiser, um país. Listamos as cidades cuja escolha qualidade-preço custa menos, da mais barata para a mais cara.", budCat: "Escolha", budV: "Escolha qualidade-preço", budL5: "Escolha de 5 estrelas", budFound: (n, m) => `${n} cidades abaixo de ${m} por noite`, budNone: "Nenhuma cidade corresponde. Suba o orçamento ou escolha outro país.",
    getT: "Planeador de escapadinha", getD: "Escolha de onde parte e a distância que aceita. Listamos as cidades cobertas dentro dessa distância, a mais próxima primeiro, com as três escolhas.", getFrom: "Parto de", getKm: "Distância máxima (km em linha reta)", getFound: (n, c, k) => `${n} cidades cobertas a menos de ${k} km de ${c}`, getNone: "Nenhuma cidade coberta nessa distância. Tente uma maior.", dist: "Distância",
    whT: "Que hotel me convém?", whD: "Três perguntas e regras fixas escolhem por si um dos nossos três hotéis numa cidade. As regras estão escritas por baixo da resposta.", whMax: "Máximo por noite (€)", whPrio: "O que mais importa", prPrice: "O preço mais baixo", prScore: "A melhor nota", prLoc: "A melhor localização", whCar: "Vai de carro?", yes: "Sim", no: "Não", rules: "As regras usadas", r1: (m) => `1. Retiramos as escolhas acima de ${m} por noite. Se não sobrar nenhuma, ficamos com a mais barata.`, r2p: "2. Preço mais baixo: ficamos com a mais barata das restantes.", r2s: "2. Melhor nota: ficamos com a mais bem avaliada das restantes (o número de avaliações desempata).", r2l: "2. Melhor localização: a que tem a nota de localização da Booking.com mais alta; sem ela, a mais próxima do primeiro ponto de interesse da lista.", r3: "3. De carro: se uma das escolhas restantes indica estacionamento nos dados guardados, passa à frente.", r3none: "3. De carro: nenhuma das escolhas restantes indica estacionamento nos nossos dados, a resposta não muda. Pergunte ao hotel.", r0: "Nenhuma escolha cabe no orçamento: esta é a mais barata.", pick: (n) => `A nossa sugestão: ${n}`, why: "Porquê",
    diT: "Distância a um ponto de interesse", diD: "Escolha um ponto de interesse da cidade e veja os nossos três hotéis ordenados pela distância.", diSight: "Ponto de interesse", walk: (m) => `cerca de ${m} min a pé`, line: "Distância em linha reta pelas coordenadas do mapa; o tempo a pé é uma estimativa.",
    itT: "Plano de dois dias a partir da escolha qualidade-preço", itD: "Os pontos de interesse guardados da cidade, divididos em dois dias pela distância ao hotel qualidade-preço: os mais próximos no primeiro dia. Sem horários: confirme-os antes de ir.", day: (n) => `Dia ${n}`, base: (h) => `Base: ${h}`, noTimes: "Distâncias em linha reta pelas coordenadas do mapa. Não indicamos horas nem horários de abertura.", noSights: "Ainda não temos pontos de interesse guardados para esta cidade.",
    cuT: "Conversor de moeda", cuD: "Converte um preço em euros com as taxas de referência do Banco Central Europeu. A data das taxas é indicada.", cuAmt: "Montante em euros", cuDate: (d) => `Taxas de referência do BCE de ${d}`, cuSrc: "Fonte: Banco Central Europeu através do Frankfurter (frankfurter.dev).", cuFb: "O serviço de taxas não respondeu: estas são taxas fixas de reserva, não as de hoje.",
    offT: "Está sem ligação", offD: "Esta página precisa de ligação. Os seus hotéis guardados continuam neste dispositivo:", offEmpty: "Ainda não guardou nenhum hotel.",
  },
  da: {
    tools: "Værktøjer", city: "By", cityPh: "Rom, Lisboa, München...", go: "Vis", night: "pr. nat", nights: "Nætter", total: "I alt", ref: "Referencepriser pr. nat for 2 nætter og 2 voksne (10. til 12. nov. 2026), ikke livepriser. Karakterer og antal anmeldelser: gemte data fra Booking.com. Tjek prisen for dine datoer på Booking.com.", notFound: (q) => `Vi dækker ikke "${q}". Prøv en anden stavemåde eller en by i nærheden.`, open: (c) => `Se de 3 valg i ${c}`, score: "Gæstekarakter", stars: "Stjerner", reviews: "Anmeldelser", country: "Land", any: "Alle", max: "Højst pr. nat (€)", noJs: "Dette værktøj virker uden JavaScript: udfyld formularen og tryk på knappen.",
    cmpT: "Sammenlign hoteller fra alle byer", cmpD: "Vælg to eller tre af vores hoteller, fra samme by eller forskellige byer, og se dem side om side. Sidens adresse gemmer dit valg, så du kan dele den.", cmpAdd: "Tilføj et hotel", cmpCat: "Hvilket valg", cmpShare: "Link til denne sammenligning", cmpEmpty: "Vælg en by og et valg for at starte. Eksempel:", cmpRm: "Fjern", cmpCity: "By",
    costT: "Rejseomkostningsberegner", costD: "Nætter gange referenceprisen for hvert af de tre valg i en by, og hvor meget mere hvert koster end budgetvalget.", costDiff: (a, b) => `${a} mere end budgetvalget (${b} mere pr. nat)`, costChart: "I alt efter antal nætter", costChartAlt: "Linjediagram over den samlede pris for 1 til 7 nætter for de tre valg",
    budT: "Byer efter budget", budD: "Angiv det højeste, du vil betale pr. nat, og eventuelt et land. Vi viser de byer, hvor valget med mest for pengene koster mindre, billigste først.", budCat: "Valg", budV: "Mest for pengene", budL5: "5-stjernet valg", budFound: (n, m) => `${n} byer under ${m} pr. nat`, budNone: "Ingen by passer. Hæv budgettet eller vælg et andet land.",
    getT: "Weekendtur-planlægger", getD: "Vælg hvor du starter, og hvor langt du vil rejse. Vi viser de dækkede byer inden for den afstand, nærmeste først, med deres tre valg.", getFrom: "Start fra", getKm: "Største afstand (km i luftlinje)", getFound: (n, c, k) => `${n} dækkede byer inden for ${k} km fra ${c}`, getNone: "Ingen dækket by inden for den afstand. Prøv en større.", dist: "Afstand",
    whT: "Hvilket hotel passer til mig?", whD: "Tre spørgsmål og faste regler vælger et af vores tre hoteller i en by til dig. Reglerne står under svaret.", whMax: "Højst pr. nat (€)", whPrio: "Det vigtigste for dig", prPrice: "Laveste pris", prScore: "Bedste gæstekarakter", prLoc: "Bedste beliggenhed", whCar: "Kommer du i bil?", yes: "Ja", no: "Nej", rules: "Reglerne vi brugte", r1: (m) => `1. Valg over ${m} pr. nat udelades. Passer ingen, beholder vi det billigste.`, r2p: "2. Laveste pris: det billigste af de resterende.", r2s: "2. Bedste karakter: det bedst bedømte af de resterende (flere anmeldelser afgør ved lighed).", r2l: "2. Bedste beliggenhed: det med den højeste beliggenhedskarakter fra Booking.com; uden den det nærmeste til det første sted på listen.", r3: "3. I bil: hvis et af de resterende valg nævner parkering i vores gemte data, kommer det først.", r3none: "3. I bil: ingen af de resterende valg nævner parkering i vores data, så svaret ændres ikke. Spørg hotellet.", r0: "Intet valg passer til dit budget: dette er det billigste.", pick: (n) => `Vores forslag: ${n}`, why: "Hvorfor",
    diT: "Afstand til en seværdighed", diD: "Vælg en seværdighed i byen og se vores tre hoteller sorteret efter afstand.", diSight: "Seværdighed", walk: (m) => `ca. ${m} min. til fods`, line: "Afstand i luftlinje ud fra kortkoordinater; gåtiden er et skøn.",
    itT: "To-dages plan fra valget med mest for pengene", itD: "Byens gemte seværdigheder fordelt på to dage efter afstand fra hotellet med mest for pengene: de nærmeste på dag ét. Ingen åbningstider eller klokkeslæt: tjek dem inden.", day: (n) => `Dag ${n}`, base: (h) => `Base: ${h}`, noTimes: "Afstande i luftlinje ud fra kortkoordinater. Vi angiver ikke klokkeslæt eller åbningstider.", noSights: "Vi har endnu ingen seværdigheder gemt for denne by.",
    cuT: "Valutaomregner", cuD: "Omregner en pris i euro med Den Europæiske Centralbanks referencekurser. Kursernes dato vises.", cuAmt: "Beløb i euro", cuDate: (d) => `ECB-referencekurser fra ${d}`, cuSrc: "Kilde: Den Europæiske Centralbank via Frankfurter (frankfurter.dev).", cuFb: "Kurstjenesten svarede ikke: dette er faste reservekurser, ikke dagens.",
    offT: "Du er offline", offD: "Denne side kræver forbindelse. Dine gemte hoteller er stadig på denne enhed:", offEmpty: "Du har ikke gemt nogen hoteller endnu.",
  },
};
export const w = (L: Lang) => WD[L] ?? WD.en;

/* ---------- helpers ---------- */
const norm = (s: string) => s.toLowerCase().replace(/ø/g, "o").replace(/æ/g, "ae").replace(/ß/g, "ss").replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
export const norm19 = (s: string) => norm(s);
export async function findCity(q: string | null): Promise<C19 | null | undefined> {
  if (!q || !q.trim()) return undefined;
  const rs = await rows19();
  const s = q.trim().toLowerCase();
  const n = norm(q);
  const bySlug = rs.find((c) => c.s === s);
  if (bySlug) return bySlug;
  const top = (xs: C19[]) => xs.sort((a, b) => b.pop - a.pop)[0] ?? null;
  const loc = (c: C19) => L7.map((l) => norm(cityName({ id: c.id, city: c.c }, l)));
  return top(rs.filter((c) => loc(c).includes(n))) ?? top(rs.filter((c) => loc(c).some((x) => x.startsWith(n)))) ?? null;
}
export const cname = (c: C19, L: Lang) => cityName({ id: c.id, city: c.c }, L);
export const ctry = (c: C19, L: Lang) => { try { return (c.cc && new Intl.DisplayNames([L], { type: "region" }).of(c.cc)) || c.k; } catch { return c.k; } };
export const catL = (L: Lang, h: H19) => (h.k === "l" && h.st && h.st < 5 ? T[L].cat.Upscale : T[L].cat[CK[h.k]]);
export const eur = (n: number, L: string = "en") => `<span data-eur="${n}"><span class="v">${moneyL(n, L)}</span></span>`;
export const num = (n: number, L: Lang, d = 1) => n.toLocaleString(LOC[L], { minimumFractionDigits: d, maximumFractionDigits: d });
const bkUrl = (h: H19, sid: string) => (h.bk ? CJ_BOOKING(`https://www.booking.com/hotel/${h.bk}.html`, sid) : "");
const bkA = (h: H19, sid: string) => (h.bk ? `<a class="btn ghost" href="${esc(bkUrl(h, sid))}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-p="booking-${sid}">Booking.com ↗</a>` : "");
const hotelLink = (L: Lang, c: C19, h: H19) => (h.hp ? P(L, `/hotel/${h.hp}`) : P(L, `/${c.s}#${ANCH[h.k]}`));
const crumbs = (L: Lang, t: string) => `<nav class="crumbs" aria-label="${crumb31(L)}"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, "/tools")}">${esc(w(L).tools)}</a> › <span aria-current="page">${esc(t)}</span></nav>`;
const popular = async (n = 120) => (await rows19()).slice().sort((a, b) => b.pop - a.pop).slice(0, n);
const datalist = async (L: Lang) => `<datalist id="c19">${(await popular()).map((c) => `<option value="${esc(cname(c, L))}">`).join("")}</datalist>`;
export const cityInput = (L: Lang, name: string, label: string, val: string) => `<label>${esc(label)}<br><input name="${name}" list="c19" value="${esc(val)}" placeholder="${esc(w(L).cityPh)}" autocomplete="off" required></label>`;
const CSS19 = `<style>.t19f{display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin:16px 0 8px}.t19f input,.t19f select{min-height:44px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;font:inherit;background:var(--card,transparent);color:inherit;max-width:100%}.t19f button{min-height:44px}.t19 .tablewrap{overflow-x:auto}.t19 table{width:100%;border-collapse:collapse}.t19 th,.t19 td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}.t19 .ans{border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin:16px 0}.t19 .help{color:var(--muted);margin:4px 0 0}.t19 .num{font-variant-numeric:tabular-nums;white-space:nowrap}.t19 svg text{fill:currentColor}</style>`;
/** T38.29 (adelantado en T37): OG image per tool and language (tools/t38/og38.cjs -> public/og/t38/<lang>/<tool>.jpg) */
const OG38 = new Set(["/compare-cities", "/best-month", "/compare-hotels", "/trip-cost", "/cities-by-budget", "/getaway", "/which-hotel", "/distance", "/itinerary", "/currency"]);
export const shell = async (L: Lang, path: string, title: string, desc: string, body: string, noindex = true) =>
  page({ L, title: `${title} | Top3Hotels`, description: desc, path, body: `${CSS19}<div class="t19">${crumbs(L, title)}<h1>${esc(title)}<em>.</em></h1><p class="lead">${esc(desc)}</p>${body}<p class="note">${esc(w(L).ref)}</p><noscript><p class="note">${esc(w(L).noJs)}</p></noscript>${await datalist(L)}</div>`, langs: true, noindex, ...(OG38.has(path) ? { image: `${SITE}/og/t38/${L}${path}.jpg` } : {}), ld: [{ "@context": "https://schema.org", "@type": "WebApplication", "@id": SITE + P(L, path) + "#app", name: title, description: desc, url: SITE + P(L, path), applicationCategory: "TravelApplication", operatingSystem: "Any (web browser)", browserRequirements: "Works without JavaScript (forms); JavaScript adds instant results", isAccessibleForFree: true, inLanguage: L, offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" }, publisher: { "@id": SITE + "/#organization" } }] }); // T27.31 (adelantado en T26)
export const notFound = (L: Lang, q: string) => `<p class="ans" role="alert">${esc(w(L).notFound(q))}</p>`;

/* ---------- T19.3 compare any hotels ---------- */
async function comparePage19(L: Lang, q: URLSearchParams) {
  const t = w(L);
  const rs = await rows19();
  const toks = (q.get("h") ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  const add = await findCity(q.get("city"));
  const ak = (q.get("cat") ?? "v") as CatK;
  if (add && add.h.some((h) => h.k === ak)) toks.push(`${add.s}.${ak}`);
  const picks: { c: C19; h: H19; tok: string }[] = [];
  for (const tok of toks) {
    const i = tok.lastIndexOf(".");
    const c = rs.find((x) => x.s === tok.slice(0, i));
    const h = c?.h.find((x) => x.k === tok.slice(i + 1));
    if (c && h && !picks.some((p) => p.tok === tok)) picks.push({ c, h, tok });
  }
  const sel = picks.slice(-3);
  const hval = sel.map((p) => p.tok).join(",");
  const url = (h: string) => `${P(L, "/compare-hotels")}${h ? `?h=${h}` : ""}`;
  const form = `<form class="t19f" method="get" action="${P(L, "/compare-hotels")}"><input type="hidden" name="h" value="${esc(hval)}">${cityInput(L, "city", t.cmpCity, "")}<label>${esc(t.cmpCat)}<br><select name="cat">${(["b", "v", "l"] as CatK[]).map((k) => `<option value="${k}"${k === "v" ? " selected" : ""}>${esc(T[L].cat[CK[k]])}</option>`).join("")}</select></label><button class="btn" type="submit">${esc(t.cmpAdd)}</button></form><p class="help">${esc(t.cmpEmpty)} <a href="${url("rome.v,paris.v,lisbon.v")}">Rome · Paris · Lisbon</a></p>`;
  let table = "";
  if (sel.length) {
    const rows: [string, (x: (typeof sel)[number]) => string][] = [
      [t.cmpCity, (x) => `<a href="${P(L, "/" + x.c.s)}">${esc(cname(x.c, L))}</a><br><small>${esc(ctry(x.c, L))}</small>`],
      [t.cmpCat, (x) => esc(catL(L, x.h))],
      [t.night, (x) => `<b class="num">${eur(x.h.p, L)}</b>`],
      [t.score, (x) => (x.h.sc ? `<span class="num">${num(x.h.sc, L)}/10</span>` : "–")],
      [t.reviews, (x) => (x.h.rv ? `<span class="num">${x.h.rv.toLocaleString(LOC[L])}</span>` : "–")],
      [t.stars, (x) => (x.h.st ? `<span role="img" aria-label="${x.h.st}">${"★".repeat(x.h.st)}</span>` : "–")],
      ["", (x) => `${bkA(x.h, "t3cmp19")}<br><a class="t19rm" style="display:inline-block;min-height:24px;min-width:24px;padding:4px 0" href="${url(sel.filter((y) => y !== x).map((y) => y.tok).join(","))}" rel="nofollow">${esc(t.cmpRm)}</a>`],
    ];
    table = `<div class="tablewrap"><table><caption class="vh16">${esc(t.cmpT)}</caption><thead><tr><th scope="col"></th>${sel.map((x) => `<th scope="col"><a href="${hotelLink(L, x.c, x.h)}">${esc(x.h.n)}</a></th>`).join("")}</tr></thead><tbody>${rows.map(([k, f]) => `<tr><th scope="row">${esc(k)}</th>${sel.map((x) => `<td>${f(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p>${esc(t.cmpShare)}: <a href="${url(hval)}">${esc(SITE + url(hval))}</a></p>`;
  }
  return shell(L, "/compare-hotels", t.cmpT, t.cmpD, `${form}${add === null ? notFound(L, q.get("city") ?? "") : ""}${table}`);
}

/* ---------- T19.4 + T19.23 trip cost ---------- */
const COLORS: Record<CatK, string> = { b: "#1f7a5a", v: "#d83b51", l: "#9a6b00" };
function costChart(L: Lang, c: C19) {
  const t = w(L);
  const W = 560, H = 220, pl = 64, pr = 12, pt = 12, pb = 34;
  const max = Math.max(...c.h.map((h) => h.p * 7));
  const x = (n: number) => pl + ((n - 1) / 6) * (W - pl - pr);
  const y = (v: number) => pt + (1 - v / max) * (H - pt - pb);
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => `<line x1="${pl}" x2="${W - pr}" y1="${y(max * f).toFixed(1)}" y2="${y(max * f).toFixed(1)}" stroke="currentColor" stroke-opacity=".15"/><text x="${pl - 6}" y="${(y(max * f) + 4).toFixed(1)}" text-anchor="end" font-size="11">${Math.round(max * f).toLocaleString(LOC[L])} €</text>`).join("");
  const xs = [1, 2, 3, 4, 5, 6, 7].map((n) => `<text x="${x(n).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="11">${n}</text>`).join("");
  const lines = c.h.map((h) => `<polyline fill="none" stroke="${COLORS[h.k]}" stroke-width="2.5" points="${[1, 2, 3, 4, 5, 6, 7].map((n) => `${x(n).toFixed(1)},${y(h.p * n).toFixed(1)}`).join(" ")}"/>`).join("");
  const legend = c.h.map((h) => `<span style="display:inline-flex;align-items:center;gap:6px;margin-right:14px"><i aria-hidden="true" style="width:14px;height:3px;background:${COLORS[h.k]};display:inline-block"></i>${esc(catL(L, h))}</span>`).join("");
  const tbl = `<div class="vh16"><table><caption>${esc(t.costChart)}</caption><thead><tr><th scope="col">${esc(t.nights)}</th>${c.h.map((h) => `<th scope="col">${esc(catL(L, h))}</th>`).join("")}</tr></thead><tbody>${[1, 2, 3, 4, 5, 6, 7].map((n) => `<tr><th scope="row">${n}</th>${c.h.map((h) => `<td>${moneyL(h.p * n, L)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  return `<figure style="margin:18px 0"><figcaption><b>${esc(t.costChart)}</b></figcaption><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(t.costChartAlt)}" style="max-width:${W}px">${grid}${xs}${lines}</svg><p>${legend}</p>${tbl}</figure>`;
}
async function tripCostPage(L: Lang, q: URLSearchParams) {
  const t = w(L);
  const n = Math.max(1, Math.min(30, Math.round(Number(q.get("n")) || 3)));
  const c0 = await findCity(q.get("city"));
  const c = c0 ?? (await findCity("rome"))!;
  const form = `<form class="t19f" method="get" action="${P(L, "/trip-cost")}">${cityInput(L, "city", t.city, c0 === null ? q.get("city") ?? "" : cname(c, L))}<label>${esc(t.nights)}<br><input name="n" type="number" min="1" max="30" value="${n}" style="width:90px"></label><button class="btn" type="submit">${esc(t.go)}</button></form>`;
  const b = c.h.find((h) => h.k === "b");
  const rows = c.h.map((h) => `<tr><th scope="row"><a href="${hotelLink(L, c, h)}">${esc(h.n)}</a><br><small>${esc(catL(L, h))}</small></th><td class="num">${eur(h.p, L)}</td><td class="num"><b>${eur(Math.round(h.p * n * 100) / 100, L)}</b></td><td>${b && h !== b ? esc(t.costDiff(moneyL((h.p - b.p) * n, L), moneyL(h.p - b.p, L))) : ""}</td></tr>`).join("");
  const body = `${form}${c0 === null ? notFound(L, q.get("city") ?? "") : ""}<h2>${esc(cname(c, L))} · ${n} ${esc(L === "de" ? t.nights : t.nights.toLowerCase())}</h2><div class="tablewrap"><table><thead><tr><th scope="col">Hotel</th><th scope="col">${esc(t.night)}</th><th scope="col">${esc(t.total)}</th><th scope="col"></th></tr></thead><tbody>${rows}</tbody></table></div>${costChart(L, c)}<p><a class="btn ghost" href="${P(L, "/" + c.s)}">${esc(t.open(cname(c, L)))} →</a></p>`;
  return shell(L, "/trip-cost", t.costT, t.costD, body);
}

/* ---------- T19.5 + T19.33 cities by budget ---------- */
async function budgetCities(L: Lang, q: URLSearchParams) {
  const t = w(L);
  const max = Math.max(10, Math.min(2000, Math.round(Number(q.get("max")) || 80)));
  const cc = (q.get("cc") ?? "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
  const five = q.get("cat") === "l5";
  const rs = await rows19();
  const ccs = [...new Set(rs.map((c) => c.cc).filter(Boolean))].map((x) => [x, (() => { try { return new Intl.DisplayNames([L], { type: "region" }).of(x) ?? x; } catch { return x; } })()] as const).sort((a, b) => a[1].localeCompare(b[1], L));
  const hit = rs.map((c) => ({ c, h: c.h.find((h) => (five ? h.k === "l" && h.st === 5 : h.k === "v")) })).filter((x): x is { c: C19; h: H19 } => !!x.h && x.h.p <= max && (!cc || x.c.cc === cc)).sort((a, b) => a.h.p - b.h.p);
  const form = `<form class="t19f" method="get" action="${P(L, "/cities-by-budget")}"><label>${esc(t.max)}<br><input name="max" type="number" min="10" max="2000" step="5" value="${max}" style="width:110px"></label><label>${esc(t.country)}<br><select name="cc"><option value="">${esc(t.any)}</option>${ccs.map(([k, n]) => `<option value="${k}"${k === cc ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label><label>${esc(t.budCat)}<br><select name="cat"><option value="v">${esc(t.budV)}</option><option value="l5"${five ? " selected" : ""}>${esc(t.budL5)}</option></select></label><button class="btn" type="submit">${esc(t.go)}</button></form>`;
  const list = hit.length ? `<p><b>${esc(t.budFound(hit.length, moneyL(max, L)))}</b></p><div class="tablewrap"><table><thead><tr><th scope="col">#</th><th scope="col">${esc(t.city)}</th><th scope="col">Hotel</th><th scope="col">${esc(t.score)}</th><th scope="col">${esc(t.night)}</th></tr></thead><tbody>${hit.slice(0, 200).map(({ c, h }, i) => `<tr><td class="num">${i + 1}</td><td><a href="${P(L, "/" + c.s)}">${esc(cname(c, L))}</a><br><small>${esc(ctry(c, L))}</small></td><td><a href="${hotelLink(L, c, h)}">${esc(h.n)}</a>${h.st ? ` <small>${"★".repeat(h.st)}</small>` : ""}</td><td class="num">${h.sc ? num(h.sc, L) : "–"}</td><td class="num"><b>${eur(h.p, L)}</b></td></tr>`).join("")}</tbody></table></div>` : `<p class="ans">${esc(t.budNone)}</p>`;
  return shell(L, "/cities-by-budget", t.budT, t.budD, form + list);
}

/* ---------- T19.13 getaway planner ---------- */
async function getawayPage(L: Lang, q: URLSearchParams) {
  const t = w(L);
  const k = Math.max(20, Math.min(2000, Math.round(Number(q.get("km")) || 300)));
  const f0 = await findCity(q.get("from"));
  const f = f0 ?? (await findCity("madrid"))!;
  const near = (await rows19()).filter((c) => c !== f).map((c) => ({ c, d: km(f, c) })).filter((x) => x.d <= k).sort((a, b) => a.d - b.d).slice(0, 60);
  const form = `<form class="t19f" method="get" action="${P(L, "/getaway")}">${cityInput(L, "from", t.getFrom, f0 === null ? q.get("from") ?? "" : cname(f, L))}<label>${esc(t.getKm)}<br><input name="km" type="number" min="20" max="2000" step="10" value="${k}" style="width:110px"></label><button class="btn" type="submit">${esc(t.go)}</button></form>`;
  const list = near.length ? `<p><b>${esc(t.getFound(near.length, cname(f, L), k))}</b></p><div class="tablewrap"><table><thead><tr><th scope="col">${esc(t.city)}</th><th scope="col">${esc(t.dist)}</th>${(["b", "v", "l"] as CatK[]).map((x) => `<th scope="col">${esc(T[L].cat[CK[x]])}</th>`).join("")}</tr></thead><tbody>${near.map(({ c, d }) => `<tr><td><a href="${P(L, "/" + c.s)}">${esc(cname(c, L))}</a><br><small>${esc(ctry(c, L))}</small></td><td class="num">${Math.round(d).toLocaleString(LOC[L])} km</td>${(["b", "v", "l"] as CatK[]).map((x) => { const h = c.h.find((y) => y.k === x); return `<td>${h ? `${esc(h.n)}<br><small class="num">${eur(h.p, L)}</small>` : "–"}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>` : `<p class="ans">${esc(t.getNone)}</p>`;
  return shell(L, "/getaway", t.getT, t.getD, `${form}${f0 === null ? notFound(L, q.get("from") ?? "") : ""}${list}`);
}

/* ---------- T19.22 which hotel suits me ---------- */
async function whichPage(L: Lang, q: URLSearchParams) {
  const t = w(L);
  const c0 = await findCity(q.get("city"));
  const c = c0 ?? (await findCity("rome"))!;
  const max = Math.max(10, Math.min(3000, Math.round(Number(q.get("max")) || 150)));
  const prio = (["price", "score", "loc"].includes(q.get("prio") ?? "") ? q.get("prio") : "score") as "price" | "score" | "loc";
  const car = q.get("car") === "1";
  const form = `<form class="t19f" method="get" action="${P(L, "/which-hotel")}">${cityInput(L, "city", t.city, c0 === null ? q.get("city") ?? "" : cname(c, L))}<label>${esc(t.whMax)}<br><input name="max" type="number" min="10" max="3000" step="5" value="${max}" style="width:110px"></label><label>${esc(t.whPrio)}<br><select name="prio">${([["price", t.prPrice], ["score", t.prScore], ["loc", t.prLoc]] as const).map(([v, n]) => `<option value="${v}"${v === prio ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label><label>${esc(t.whCar)}<br><select name="car"><option value="0">${esc(t.no)}</option><option value="1"${car ? " selected" : ""}>${esc(t.yes)}</option></select></label><button class="btn" type="submit">${esc(t.go)}</button></form>`;
  const cd = await cityData(c.id).catch(() => null);
  const s0 = ((cd?.extras as { sights?: { lat: number; lng: number }[] } | undefined)?.sights ?? [])[0];
  let pool = c.h.filter((h) => h.p <= max);
  const over = !pool.length;
  if (over) pool = [c.h.slice().sort((a, b) => a.p - b.p)[0]!];
  const d0 = (h: H19) => (s0 && h.la != null && h.lo != null ? km({ la: s0.lat, lo: s0.lng }, { la: h.la, lo: h.lo! }) : 99);
  const sorted = pool.slice().sort((a, b) => (prio === "price" ? a.p - b.p : prio === "score" ? b.sc - a.sc || b.rv - a.rv : (b.loc ?? -1) - (a.loc ?? -1) || d0(a) - d0(b)));
  const parked = car ? sorted.filter((h) => h.park) : [];
  const pick = parked[0] ?? sorted[0]!;
  const rules = [t.r1(moneyL(max, L)), prio === "price" ? t.r2p : prio === "score" ? t.r2s : t.r2l, ...(car ? [parked.length ? t.r3 : t.r3none] : [])];
  const facts = [`${esc(catL(L, pick))}`, `${t.night}: <b class="num">${eur(pick.p, L)}</b>`, pick.sc ? `${esc(t.score)}: <span class="num">${num(pick.sc, L)}/10</span>` : "", pick.loc ? `Booking.com: ${num(pick.loc, L)}/10 (${esc(t.prLoc.toLowerCase())})` : "", pick.st ? "★".repeat(pick.st) : ""].filter(Boolean).join(" · ");
  const ans = `<section class="ans" aria-live="polite"><h2>${esc(t.pick(pick.n))}</h2>${over ? `<p>${esc(t.r0)}</p>` : ""}<p>${facts}</p><p><a class="btn" href="${hotelLink(L, c, pick)}">${esc(pick.n)} →</a> ${bkA(pick, "t3which19")}</p><h3>${esc(t.rules)}</h3><ol style="list-style:none;padding:0">${rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ol></section>`;
  return shell(L, "/which-hotel", t.whT, t.whD, `${form}${c0 === null ? notFound(L, q.get("city") ?? "") : ""}<p class="help">${esc(cname(c, L))}</p>${ans}`);
}

/* ---------- T19.27 distance to a sight, T19.21 two-day plan ---------- */
const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
async function sightsFor(c: C19) {
  const cd = await cityData(c.id).catch(() => null);
  const seen = new Set<string>();
  return (((cd?.extras as { sights?: { name: string; lat: number; lng: number }[] } | undefined)?.sights) ?? []).filter((x) => { const k = slug(x.name); if (!k || seen.has(k) || typeof x.lat !== "number") return false; seen.add(k); return true; });
}
const walkMin = (d: number) => Math.round((d * 1.3 * 60) / 4.8);
const dist = (d: number, L: Lang) => (d < 1 ? `${Math.round(d * 1000)} m` : `${num(d, L)} km`);
async function distancePage(L: Lang, q: URLSearchParams) {
  const t = w(L);
  const c0 = await findCity(q.get("city"));
  const c = c0 ?? (await findCity("rome"))!;
  const ss = await sightsFor(c);
  const s = ss.find((x) => slug(x.name) === q.get("sight")) ?? ss[0];
  const form = `<form class="t19f" method="get" action="${P(L, "/distance")}">${cityInput(L, "city", t.city, c0 === null ? q.get("city") ?? "" : cname(c, L))}${ss.length ? `<label>${esc(t.diSight)}<br><select name="sight">${ss.map((x) => `<option value="${slug(x.name)}"${x === s ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>` : ""}<button class="btn" type="submit">${esc(t.go)}</button></form>`;
  const rows = s ? c.h.filter((h) => h.la != null).map((h) => ({ h, d: km({ la: s.lat, lo: s.lng }, { la: h.la!, lo: h.lo! }) })).sort((a, b) => a.d - b.d) : [];
  const body = `${form}${c0 === null ? notFound(L, q.get("city") ?? "") : ""}${s ? `<h2>${esc(s.name)} · ${esc(cname(c, L))}</h2><ol>${rows.map(({ h, d }) => `<li><a href="${hotelLink(L, c, h)}"><b>${esc(h.n)}</b></a> <small>${esc(catL(L, h))}</small>: <span class="num">${dist(d, L)}</span>${d <= 3.5 ? `, ${esc(t.walk(walkMin(d)))}` : ""} · <span class="num">${eur(h.p, L)}</span> ${esc(t.night)}</li>`).join("")}</ol><p class="help">${esc(t.line)}</p>` : `<p class="ans">${esc(t.noSights)}</p>`}`;
  return shell(L, "/distance", t.diT, t.diD, body);
}
async function itineraryPage(L: Lang, q: URLSearchParams) {
  const t = w(L);
  const c0 = await findCity(q.get("city"));
  const c = c0 ?? (await findCity("rome"))!;
  const v = c.h.find((h) => h.k === "v") ?? c.h[0]!;
  const ss = v.la != null ? (await sightsFor(c)).map((s) => ({ s, d: km({ la: v.la!, lo: v.lo! }, { la: s.lat, lo: s.lng }) })).filter((x) => x.d <= 40).sort((a, b) => a.d - b.d).slice(0, 10) : [];
  const half = Math.ceil(ss.length / 2);
  const days = ss.length >= 2 ? [ss.slice(0, half), ss.slice(half)] : [ss];
  const form = `<form class="t19f" method="get" action="${P(L, "/itinerary")}">${cityInput(L, "city", t.city, c0 === null ? q.get("city") ?? "" : cname(c, L))}<button class="btn" type="submit">${esc(t.go)}</button></form>`;
  const body = `${form}${c0 === null ? notFound(L, q.get("city") ?? "") : ""}<h2>${esc(cname(c, L))}</h2><p>${esc(t.base(v.n))} · <a href="${hotelLink(L, c, v)}">${esc(catL(L, v))}</a> · <span class="num">${eur(v.p, L)}</span> ${esc(t.night)}</p>${ss.length ? days.map((d, i) => `<h3>${esc(t.day(i + 1))}</h3><ol>${d.map(({ s, d: x }) => `<li>${esc(s.name)}: <span class="num">${dist(x, L)}</span>${x <= 3.5 ? `, ${esc(t.walk(walkMin(x)))}` : ""}</li>`).join("")}</ol>`).join("") + `<p class="help">${esc(t.noTimes)}</p>` : `<p class="ans">${esc(t.noSights)}</p>`}`;
  return shell(L, "/itinerary", t.itT, t.itD, body);
}

/* ---------- T19.14 currency with dated ECB rates ---------- */
export const CUR10 = ["GBP", "USD", "DKK", "SEK", "NOK", "CHF", "PLN", "CZK", "JPY"];
const FB10: Record<string, number> = { GBP: 0.86, USD: 1.08, DKK: 7.46, SEK: 11.4, NOK: 11.6, CHF: 0.94, PLN: 4.3, CZK: 25.2, JPY: 165 };
export async function rates10(): Promise<{ rates: Record<string, number>; date: string | null }> {
  try {
    // T40.33 (adelantado en T39): stop waiting after 4 s; the dated fallback rates are used instead
    const r = await fetch(`https://api.frankfurter.dev/v1/latest?base=EUR&symbols=${CUR10.join(",")}`, { cf: { cacheEverything: true, cacheTtl: 43200 }, signal: typeof AbortSignal !== "undefined" && "timeout" in AbortSignal ? AbortSignal.timeout(4000) : undefined } as RequestInit);
    if (r.ok) { const j = (await r.json()) as { rates?: Record<string, number>; date?: string }; if (j.rates) return { rates: { ...FB10, ...j.rates }, date: j.date ?? null }; }
  } catch { /* fallback */ }
  return { rates: FB10, date: null };
}
async function currencyPage(L: Lang, q: URLSearchParams) {
  const t = w(L);
  const a = Math.max(0, Math.min(1e6, Number(q.get("eur")) || 100));
  const { rates, date } = await rates10();
  const dd = date ? new Date(date + "T12:00:00Z").toLocaleDateString(LOC[L], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";
  const form = `<form class="t19f" method="get" action="${P(L, "/currency")}"><label>${esc(t.cuAmt)}<br><input name="eur" type="number" min="0" step="1" value="${a}" style="width:140px"></label><button class="btn" type="submit">${esc(t.go)}</button></form>`;
  const rows = ["EUR", ...CUR10].map((k) => { const v = k === "EUR" ? a : a * rates[k]!; let s = ""; try { s = new Intl.NumberFormat(LOC[L], { style: "currency", currency: k, maximumFractionDigits: k === "JPY" ? 0 : 2 }).format(v); } catch { s = v.toFixed(2) + " " + k; } return `<tr><th scope="row">${k}</th><td class="num">${esc(s)}</td><td class="num">${k === "EUR" ? "1" : rates[k]!.toLocaleString(LOC[L], { maximumFractionDigits: 4 })}</td></tr>`; }).join("");
  const body = `${form}<p><b>${date ? esc(t.cuDate(dd)) : esc(t.cuFb)}</b></p><div class="tablewrap"><table><thead><tr><th scope="col"></th><th scope="col">${esc(t.total)}</th><th scope="col">1 € =</th></tr></thead><tbody>${rows}</tbody></table></div><p class="help">${esc(t.cuSrc)}</p>`;
  return shell(L, "/currency", t.cuT, t.cuD, body);
}

/* ---------- T19.19 offline page (served by the service worker when there is no connection) ---------- */
function offlinePage(L: Lang) {
  const t = w(L);
  return page({ L, title: `${t.offT} | Top3Hotels`, description: t.offD, path: "/offline", noindex: true, body: `<h1>${esc(t.offT)}<em>.</em></h1><p class="lead">${esc(t.offD)}</p><div data-offline19 data-empty="${esc(t.offEmpty)}"></div><noscript><p class="note">${esc(t.offEmpty)}</p></noscript>` });
}

/* ---------- T19.10 random city with filters ---------- */
const CONT_SLUG: Record<string, string> = { europe: "EU", asia: "AS", "north-america": "NA", "south-america": "SA", africa: "AF", oceania: "OC" };
async function random19(q: URLSearchParams) {
  const ct = CONT_SLUG[q.get("continent") ?? ""];
  const max = Number(q.get("max")) || 0;
  const pool = (await rows19()).filter((c) => (!ct || c.ct === ct) && (!max || (c.h.find((h) => h.k === "v")?.p ?? Infinity) <= max)).sort((a, b) => b.pop - a.pop).slice(0, 400);
  const L = (["es", "de", "fr", "it", "pt", "da"] as Lang[]).find((l) => l === q.get("lang")) ?? "en";
  const c = pool[Math.floor(Math.random() * pool.length)];
  return new Response(null, { status: 302, headers: { location: c ? P(L, "/" + c.s) : P(L, "/tools") + "#random", "cache-control": "no-store" } });
}

/* ---------- router ---------- */
export const PATHS19 = ["/compare-hotels", "/trip-cost", "/cities-by-budget", "/getaway", "/which-hotel", "/distance", "/itinerary", "/currency"];
export async function handleT19(p: string, L: Lang, url: URL, request: Request): Promise<Response | null> {
  const q = url.searchParams;
  const out = (s: string, cache = q.toString() ? "public, max-age=300, s-maxage=3600" : "public, max-age=3600, s-maxage=86400") => html(s, 200, cache);
  if (L === "en") {
    if (p === "/api/tools19.json") return toolsJson();
    if (p === "/api/map.json") return mapJson19();
    if (p === "/api/near-ip") return nearIp(request);
    if (p === "/random" && (q.has("continent") || q.has("max"))) return random19(q);
    if (p === "/internal/status" || p === "/internal-status") return status39(); // T39.24 (8-dic): internal panel, noindex; /internal-status is an alias
  }
  { const r27 = await handleT27(p, L, q); if (r27) return out(r27); }
  { const r38 = await handleT38(p, L, q); if (r38) return r38; } // T38 (8-dic 12:15): src/seo/t38.ts
  if (p === "/compare-hotels") return out(await comparePage19(L, q));
  if (p === "/trip-cost") return out(await tripCostPage(L, q));
  if (p === "/cities-by-budget") return out(await budgetCities(L, q));
  if (p === "/getaway") return out(await getawayPage(L, q));
  if (p === "/which-hotel") return out(await whichPage(L, q));
  if (p === "/distance") return out(await distancePage(L, q));
  if (p === "/itinerary") return out(await itineraryPage(L, q));
  if (p === "/currency") return out(await currencyPage(L, q), "public, max-age=3600, s-maxage=21600");
  if (p === "/offline") return out(offlinePage(L), "public, max-age=86400");
  return null;
}
