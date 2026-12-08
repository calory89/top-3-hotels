// Tanda 38 (8-dic-2026, programada 12:15): travel tools v2, all in 7 languages.
// /city-prices (T38.1), /price-map (T38.2), /route-planner + /route-planner.ics (T38.4, T38.8, T38.9, T38.10, T38.37, T38.44, T38.45),
// /city-distance (T38.5), /budget-finder (T38.6), /which-area (T38.16), /hotels-with (T38.18), /hotel-search (T38.19),
// /missing-cities (T38.20), /widget (T38.12). Client helpers (T38.17 location, T38.37 share, T38.41 shortcuts, T38.43 tooltips, T38.39 usage event): JS38 below.
// Every number comes from the stored catalogue (reference prices of 10 to 12 Nov 2026, Booking.com scores, facility tags and areas) or from
// src/generated/climate.json (NASA POWER). Nothing is invented: no live prices, no availability, no travel times.
// Indexing rule (T38.38): a tool page is indexable only when it carries its own text without a query (/city-prices, /price-map, /widget);
// every other tool, and every tool with a query, is noindex.
import type { Lang } from "./i18n";
import { T } from "./i18n";
import { SITE, P, esc, html, moneyL, CJ_BOOKING } from "./site";
import { rows19, findCity, cname, ctry, catL, eur, num, LOC, CK, shell, notFound, cityInput, km, norm19, type CatK, type C19, type H19 } from "./t19b";
import CLIM from "../generated/climate.json";

const CL = CLIM as unknown as Record<string, { hi: number[]; lo: number[]; mm: number[] }>;
const ANCH: Record<CatK, string> = { b: "budget", v: "value", l: "lux" };
const hotelLink = (L: Lang, c: C19, h: H19) => (h.hp ? P(L, `/hotel/${h.hp}`) : P(L, `/${c.s}#${ANCH[h.k]}`));
const bkA = (h: H19, sid: string) => (h.bk ? `<a class="btn ghost" href="${esc(CJ_BOOKING(`https://www.booking.com/hotel/${h.bk}.html`, sid))}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-p="booking-${sid}">Booking.com ↗</a>` : "");
const regionName = (cc: string, L: Lang) => { try { return new Intl.DisplayNames([L], { type: "region" }).of(cc) ?? cc; } catch { return cc; } };
const median = (xs: number[]) => { const s = xs.slice().sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; };
const cityA = (L: Lang, c: C19) => `<a href="${P(L, "/" + c.s)}">${esc(cname(c, L))}</a>`;
const monthName = (L: Lang, m: number) => new Intl.DateTimeFormat(LOC[L], { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, m, 15)));

/* ---------- words ---------- */
type W38 = {
  country: string; any: string; go: string; city: string; hotel: string; night: string; nights: string; total: string; sort: string; byPrice: string; byName: string; reset: string; help: string;
  cpT: string; cpD: string; cpN: (n: number, c: string) => string; cpCols: [string, string, string];
  pmT: string; pmD: string; pmAlt: string; pmLeg: string; pmCities: string; pmMed: string; pmTbl: string; pmNote: string;
  rpT: string; rpD: string; rpStop: (n: number) => string; rpStart: string; rpCat: string; rpDates: string; rpKm: string; rpTotal: (n: number, t: string) => string; rpIcs: string; rpPrint: string; rpShare: string; rpCopied: string; rpLink: string; rpNeedDate: string; rpHelpN: string; rpHelpD: string; rpNone: string;
  cdT: string; cdD: string; cdA: string; cdB: string; cdRes: (a: string, b: string, k: string, mi: string) => string; cdNear: (c: string) => string; cdLine: string; useLoc: string; locErr: string;
  bfT: string; bfD: string; bfMax: string; bfMonth: string; bfReg: string; bfMild: string; bfRule: string; bfHi: string; bfRain: string; bfFound: (n: number) => string; bfNone: string;
  waT: string; waD: string; waArea: string; waDist: string; waZone: [string, string, string]; waRule: string; waNoArea: string;
  hwT: string; hwD: string; hwTag: string; hwTags: Record<string, string>; hwFound: (n: number) => string; hwNone: string; hwSrc: string;
  hsT: string; hsD: string; hsQ: string; hsPh: string; hsFound: (n: number) => string; hsNone: string;
  mcT: string; mcD: string; mcQ: string; mcYes: (c: string) => string; mcNo: (c: string) => string; mcFew: string; mcHow: string;
  wgT: string; wgD: string; wgH1: string; wgP1: string; wgH2: string; wgP2: string; wgH3: string; wgP3: string; wgH4: string; wgP4: string; wgTry: string;
  cityTools: string;
};
const REG: Record<string, Record<Lang, string>> = {
  EU: { en: "Europe", es: "Europa", de: "Europa", fr: "Europe", it: "Europa", pt: "Europa", da: "Europa" },
  AS: { en: "Asia", es: "Asia", de: "Asien", fr: "Asie", it: "Asia", pt: "Ásia", da: "Asien" },
  NA: { en: "North and Central America", es: "Norteamérica y Centroamérica", de: "Nord- und Mittelamerika", fr: "Amérique du Nord et centrale", it: "America settentrionale e centrale", pt: "América do Norte e Central", da: "Nord- og Mellemamerika" },
  SA: { en: "South America", es: "Sudamérica", de: "Südamerika", fr: "Amérique du Sud", it: "America meridionale", pt: "América do Sul", da: "Sydamerika" },
  AF: { en: "Africa", es: "África", de: "Afrika", fr: "Afrique", it: "Africa", pt: "África", da: "Afrika" },
  OC: { en: "Oceania", es: "Oceanía", de: "Ozeanien", fr: "Océanie", it: "Oceania", pt: "Oceânia", da: "Oceanien" },
};
const TAGS = ["pool", "spa", "gym", "parking", "pets", "family", "beach", "breakfast", "ac"];
const WD: Record<Lang, W38> = {
  en: {
    country: "Country", any: "Any", go: "Show", city: "City", hotel: "Hotel", night: "per night", nights: "Nights", total: "Total", sort: "Order", byPrice: "Cheapest first", byName: "By name", reset: "Start again", help: "Help",
    cpT: "How much does a hotel night cost in each city?", cpD: "The stored reference price of our three picks in every covered city, from the cheapest. Filter by country.", cpN: (n, c) => `${n} cities${c ? ` in ${c}` : ""}.`, cpCols: ["Budget", "Best Value", "Luxury"],
    pmT: "Hotel price map by country", pmD: "Each dot is a country: its colour is the median price of the Best Value picks of its covered cities. The table under the map has the same figures.", pmAlt: "World map with one coloured dot per country, from cheaper (green) to dearer (red)", pmLeg: "Median Best Value price per night", pmCities: "Cities", pmMed: "Median Best Value price", pmTbl: "Prices by country", pmNote: "Dots sit at the average position of the country's covered cities, not at its capital.",
    rpT: "Multi-city route planner", rpD: "Up to six stops with nights at each. We put one of our picks at every stop and add up the reference prices. The address keeps your route so you can share it.", rpStop: (n) => `Stop ${n}`, rpStart: "First night (optional)", rpCat: "Pick at every stop", rpDates: "Dates", rpKm: "Straight-line km from the previous stop", rpTotal: (n, t) => `${n} nights in all: ${t} at reference prices.`, rpIcs: "Add to calendar (.ics)", rpPrint: "Print or save as PDF", rpShare: "Share", rpCopied: "Link copied", rpLink: "Link to this route", rpNeedDate: "Add a first night to download the calendar file.", rpHelpN: "Nights at this stop, from 1 to 30.", rpHelpD: "Only used to write dates in the plan and the calendar file. Nothing is booked.", rpNone: "Add at least one covered city.",
    cdT: "Distance between two cities", cdD: "Straight-line distance between two covered cities, and the covered cities closest to the first one.", cdA: "From", cdB: "To", cdRes: (a, b, k, mi) => `${a} to ${b}: ${k} km (${mi} miles) in a straight line.`, cdNear: (c) => `Covered cities closest to ${c}`, cdLine: "Straight-line distance; roads and flights are longer.", useLoc: "Use my location", locErr: "Your location is not available. Type a city instead.",
    bfT: "Best city for my budget", bfD: "Set the most you want to pay a night, the month and, if you like, a region. We list the cities whose Best Value pick fits, with the climate of that month.", bfMax: "Most per night (€)", bfMonth: "Month", bfReg: "Region", bfMild: "Only mild months", bfRule: "Mild: average high between 18 and 28 °C and 90 mm of rain or less (NASA POWER).", bfHi: "Average high", bfRain: "Rain", bfFound: (n) => `${n} cities fit.`, bfNone: "No city fits. Raise the budget or choose another month or region.",
    waT: "Which area should I stay in?", waD: "The areas of our three picks in a city and how far each is from the city centre, with the rule we use to name the zone.", waArea: "Area", waDist: "From the centre", waZone: ["central", "near the centre", "away from the centre"], waRule: "Rule: under 1.5 km from the city's centre point is central, 1.5 to 4 km is near the centre, more than 4 km is away from the centre (straight line).", waNoArea: "area not given",
    hwT: "Hotels with a facility, by country", hwD: "Our picks whose Booking.com facility list includes what you need, in one country or everywhere.", hwTag: "Facility", hwTags: { pool: "Pool", spa: "Spa", gym: "Gym", parking: "Parking", pets: "Pets allowed", family: "Family rooms", beach: "Beach nearby", breakfast: "Breakfast", ac: "Air conditioning" }, hwFound: (n) => `${n} hotels.`, hwNone: "None of our picks lists this facility here.", hwSrc: "Facilities come from the hotel's Booking.com listing; check before you book.",
    hsT: "Find a hotel by name", hsD: "Search the names of all our picks.", hsQ: "Hotel name", hsPh: "Hilton, Ibis, Palace...", hsFound: (n) => `${n} hotels match.`, hsNone: "No pick has that name.",
    mcT: "Is my city covered?", mcD: "Check whether we cover a city. If not, see the countries where we have fewest cities.", mcQ: "City", mcYes: (c) => `Yes: ${c} is covered.`, mcNo: (c) => `We do not cover "${c}" yet.`, mcFew: "Countries with the fewest covered cities", mcHow: "To suggest a city, use the contact form: the city name is enough, no personal data is needed.",
    wgT: "Widget: our top 3 on your site", wgD: "A free, light iframe with our three hotels in a city and a link back to the source.", wgH1: "Code", wgP1: "Paste this where the widget should appear and change rome to the city's address on our site.", wgH2: "What it shows", wgP2: "The three picks with category, guest score and reference price, a link to our city page and the date of the data. No cookies, no tracking, no ads.", wgH3: "Size", wgP3: "It adapts to the width; 360 to 420 px of height fits the three hotels.", wgH4: "Terms", wgP4: "Free for any site. Keep the link back to Top3Hotels. Prices are reference prices, not live quotes.", wgTry: "Preview",
    cityTools: "Tools for this city",
  },
  es: {
    country: "País", any: "Cualquiera", go: "Mostrar", city: "Ciudad", hotel: "Hotel", night: "por noche", nights: "Noches", total: "Total", sort: "Orden", byPrice: "Más baratas primero", byName: "Por nombre", reset: "Empezar de nuevo", help: "Ayuda",
    cpT: "¿Cuánto cuesta dormir en cada ciudad?", cpD: "El precio de referencia guardado de nuestras tres picks en cada ciudad cubierta, de la más barata a la más cara. Filtra por país.", cpN: (n, c) => `${n} ciudades${c ? ` en ${c}` : ""}.`, cpCols: ["Económico", "Calidad-precio", "Lujo"],
    pmT: "Mapa de precios de hotel por país", pmD: "Cada punto es un país: su color es el precio mediano de las picks calidad-precio de sus ciudades cubiertas. La tabla bajo el mapa tiene las mismas cifras.", pmAlt: "Mapa del mundo con un punto de color por país, de más barato (verde) a más caro (rojo)", pmLeg: "Precio mediano calidad-precio por noche", pmCities: "Ciudades", pmMed: "Precio mediano calidad-precio", pmTbl: "Precios por país", pmNote: "Los puntos están en la posición media de las ciudades cubiertas del país, no en su capital.",
    rpT: "Planificador de ruta por varias ciudades", rpD: "Hasta seis paradas con sus noches. Ponemos una de nuestras picks en cada parada y sumamos los precios de referencia. La dirección guarda tu ruta para compartirla.", rpStop: (n) => `Parada ${n}`, rpStart: "Primera noche (opcional)", rpCat: "Pick en cada parada", rpDates: "Fechas", rpKm: "Km en línea recta desde la parada anterior", rpTotal: (n, t) => `${n} noches en total: ${t} a precios de referencia.`, rpIcs: "Añadir al calendario (.ics)", rpPrint: "Imprimir o guardar en PDF", rpShare: "Compartir", rpCopied: "Enlace copiado", rpLink: "Enlace a esta ruta", rpNeedDate: "Pon una primera noche para descargar el archivo de calendario.", rpHelpN: "Noches en esta parada, de 1 a 30.", rpHelpD: "Solo sirve para escribir las fechas en el plan y en el calendario. No se reserva nada.", rpNone: "Añade al menos una ciudad cubierta.",
    cdT: "Distancia entre dos ciudades", cdD: "Distancia en línea recta entre dos ciudades cubiertas y las ciudades cubiertas más cercanas a la primera.", cdA: "Desde", cdB: "Hasta", cdRes: (a, b, k, mi) => `De ${a} a ${b}: ${k} km (${mi} millas) en línea recta.`, cdNear: (c) => `Ciudades cubiertas más cercanas a ${c}`, cdLine: "Distancia en línea recta; por carretera o en avión es más.", useLoc: "Usar mi ubicación", locErr: "Tu ubicación no está disponible. Escribe una ciudad.",
    bfT: "Mejor ciudad para mi presupuesto", bfD: "Pon lo máximo que quieres pagar por noche, el mes y, si quieres, una región. Te damos las ciudades cuya pick calidad-precio entra, con el clima de ese mes.", bfMax: "Máximo por noche (€)", bfMonth: "Mes", bfReg: "Región", bfMild: "Solo meses templados", bfRule: "Templado: máxima media entre 18 y 28 °C y 90 mm de lluvia o menos (NASA POWER).", bfHi: "Máxima media", bfRain: "Lluvia", bfFound: (n) => `${n} ciudades encajan.`, bfNone: "Ninguna ciudad encaja. Sube el presupuesto o cambia de mes o de región.",
    waT: "¿En qué zona me alojo?", waD: "Las zonas de nuestras tres picks en una ciudad y a qué distancia está cada una del centro, con la regla que usamos para nombrar la zona.", waArea: "Zona", waDist: "Desde el centro", waZone: ["céntrico", "cerca del centro", "lejos del centro"], waRule: "Regla: a menos de 1,5 km del punto central de la ciudad es céntrico, de 1,5 a 4 km es cerca del centro y a más de 4 km es lejos del centro (en línea recta).", waNoArea: "zona no indicada",
    hwT: "Hoteles con un servicio, por país", hwD: "Nuestras picks cuya lista de servicios en Booking.com incluye lo que necesitas, en un país o en todos.", hwTag: "Servicio", hwTags: { pool: "Piscina", spa: "Spa", gym: "Gimnasio", parking: "Aparcamiento", pets: "Admite mascotas", family: "Habitaciones familiares", beach: "Playa cerca", breakfast: "Desayuno", ac: "Aire acondicionado" }, hwFound: (n) => `${n} hoteles.`, hwNone: "Ninguna de nuestras picks tiene este servicio aquí.", hwSrc: "Los servicios salen de la ficha del hotel en Booking.com; compruébalos antes de reservar.",
    hsT: "Buscar un hotel por su nombre", hsD: "Busca en los nombres de todas nuestras picks.", hsQ: "Nombre del hotel", hsPh: "Hilton, Ibis, Palace...", hsFound: (n) => `${n} hoteles coinciden.`, hsNone: "Ninguna pick tiene ese nombre.",
    mcT: "¿Cubrís mi ciudad?", mcD: "Comprueba si cubrimos una ciudad. Si no, mira los países donde tenemos menos ciudades.", mcQ: "Ciudad", mcYes: (c) => `Sí: ${c} está cubierta.`, mcNo: (c) => `Todavía no cubrimos «${c}».`, mcFew: "Países con menos ciudades cubiertas", mcHow: "Para sugerir una ciudad usa el formulario de contacto: basta con el nombre de la ciudad, no hace falta ningún dato personal.",
    wgT: "Widget: nuestro top 3 en tu web", wgD: "Un iframe gratuito y ligero con nuestros tres hoteles de una ciudad y un enlace a la fuente.", wgH1: "Código", wgP1: "Pégalo donde quieras el widget y cambia rome por la dirección de la ciudad en nuestra web.", wgH2: "Qué muestra", wgP2: "Las tres picks con su categoría, la nota de los huéspedes y el precio de referencia, un enlace a nuestra página de la ciudad y la fecha de los datos. Sin cookies, sin seguimiento y sin anuncios.", wgH3: "Tamaño", wgP3: "Se adapta al ancho; con 360 a 420 px de alto caben los tres hoteles.", wgH4: "Condiciones", wgP4: "Gratis para cualquier web. Mantén el enlace a Top3Hotels. Los precios son de referencia, no cotizaciones en directo.", wgTry: "Vista previa",
    cityTools: "Herramientas para esta ciudad",
  },
  de: {
    country: "Land", any: "Alle", go: "Anzeigen", city: "Stadt", hotel: "Hotel", night: "pro Nacht", nights: "Nächte", total: "Gesamt", sort: "Reihenfolge", byPrice: "Günstigste zuerst", byName: "Nach Name", reset: "Neu beginnen", help: "Hilfe",
    cpT: "Was kostet eine Hotelnacht in jeder Stadt?", cpD: "Der gespeicherte Referenzpreis unserer drei Hotels in jeder abgedeckten Stadt, die günstigste zuerst. Nach Land filtern.", cpN: (n, c) => `${n} Städte${c ? ` in ${c}` : ""}.`, cpCols: ["Günstig", "Preis-Leistung", "Luxus"],
    pmT: "Hotelpreiskarte nach Land", pmD: "Jeder Punkt ist ein Land: seine Farbe ist der Median der Preis-Leistungs-Hotels seiner abgedeckten Städte. Die Tabelle unter der Karte hat dieselben Zahlen.", pmAlt: "Weltkarte mit einem farbigen Punkt pro Land, von günstiger (grün) bis teurer (rot)", pmLeg: "Medianpreis Preis-Leistung pro Nacht", pmCities: "Städte", pmMed: "Medianpreis Preis-Leistung", pmTbl: "Preise nach Land", pmNote: "Die Punkte liegen in der mittleren Lage der abgedeckten Städte des Landes, nicht in der Hauptstadt.",
    rpT: "Routenplaner für mehrere Städte", rpD: "Bis zu sechs Stationen mit Nächten. Wir setzen an jede Station eines unserer Hotels und addieren die Referenzpreise. Die Adresse speichert Ihre Route zum Teilen.", rpStop: (n) => `Station ${n}`, rpStart: "Erste Nacht (optional)", rpCat: "Hotel an jeder Station", rpDates: "Daten", rpKm: "Luftlinie in km von der vorigen Station", rpTotal: (n, t) => `${n} Nächte insgesamt: ${t} zu Referenzpreisen.`, rpIcs: "Zum Kalender hinzufügen (.ics)", rpPrint: "Drucken oder als PDF speichern", rpShare: "Teilen", rpCopied: "Link kopiert", rpLink: "Link zu dieser Route", rpNeedDate: "Geben Sie eine erste Nacht an, um die Kalenderdatei zu laden.", rpHelpN: "Nächte an dieser Station, 1 bis 30.", rpHelpD: "Dient nur dazu, Daten in Plan und Kalender zu schreiben. Es wird nichts gebucht.", rpNone: "Fügen Sie mindestens eine abgedeckte Stadt hinzu.",
    cdT: "Entfernung zwischen zwei Städten", cdD: "Luftlinie zwischen zwei abgedeckten Städten und die abgedeckten Städte, die der ersten am nächsten liegen.", cdA: "Von", cdB: "Nach", cdRes: (a, b, k, mi) => `${a} nach ${b}: ${k} km (${mi} Meilen) Luftlinie.`, cdNear: (c) => `Abgedeckte Städte nahe ${c}`, cdLine: "Luftlinie; Straße und Flug sind länger.", useLoc: "Meinen Standort verwenden", locErr: "Ihr Standort ist nicht verfügbar. Geben Sie eine Stadt ein.",
    bfT: "Beste Stadt für mein Budget", bfD: "Legen Sie den Höchstpreis pro Nacht, den Monat und wenn Sie wollen eine Region fest. Wir zeigen die Städte, deren Preis-Leistungs-Hotel passt, mit dem Klima des Monats.", bfMax: "Höchstens pro Nacht (€)", bfMonth: "Monat", bfReg: "Region", bfMild: "Nur milde Monate", bfRule: "Mild: mittlere Höchsttemperatur 18 bis 28 °C und höchstens 90 mm Regen (NASA POWER).", bfHi: "Mittlere Höchsttemperatur", bfRain: "Regen", bfFound: (n) => `${n} Städte passen.`, bfNone: "Keine Stadt passt. Erhöhen Sie das Budget oder wählen Sie einen anderen Monat oder eine andere Region.",
    waT: "In welcher Gegend übernachten?", waD: "Die Gegenden unserer drei Hotels in einer Stadt und wie weit jedes vom Zentrum entfernt ist, mit der Regel, nach der wir die Zone benennen.", waArea: "Gegend", waDist: "Vom Zentrum", waZone: ["zentral", "nahe dem Zentrum", "außerhalb des Zentrums"], waRule: "Regel: unter 1,5 km vom Mittelpunkt der Stadt ist zentral, 1,5 bis 4 km nahe dem Zentrum, über 4 km außerhalb des Zentrums (Luftlinie).", waNoArea: "Gegend nicht angegeben",
    hwT: "Hotels mit einer Ausstattung, nach Land", hwD: "Unsere Hotels, deren Ausstattungsliste auf Booking.com enthält, was Sie brauchen, in einem Land oder überall.", hwTag: "Ausstattung", hwTags: { pool: "Pool", spa: "Spa", gym: "Fitnessraum", parking: "Parkplatz", pets: "Haustiere erlaubt", family: "Familienzimmer", beach: "Strand in der Nähe", breakfast: "Frühstück", ac: "Klimaanlage" }, hwFound: (n) => `${n} Hotels.`, hwNone: "Keines unserer Hotels nennt diese Ausstattung hier.", hwSrc: "Die Ausstattung stammt aus dem Booking.com-Eintrag des Hotels; prüfen Sie sie vor der Buchung.",
    hsT: "Hotel nach Namen suchen", hsD: "Suche in den Namen aller unserer Hotels.", hsQ: "Hotelname", hsPh: "Hilton, Ibis, Palace...", hsFound: (n) => `${n} Hotels passen.`, hsNone: "Kein Hotel hat diesen Namen.",
    mcT: "Ist meine Stadt abgedeckt?", mcD: "Prüfen Sie, ob wir eine Stadt abdecken. Wenn nicht, sehen Sie die Länder mit den wenigsten Städten.", mcQ: "Stadt", mcYes: (c) => `Ja: ${c} ist abgedeckt.`, mcNo: (c) => `„${c}“ decken wir noch nicht ab.`, mcFew: "Länder mit den wenigsten abgedeckten Städten", mcHow: "Um eine Stadt vorzuschlagen, nutzen Sie das Kontaktformular: der Name der Stadt reicht, persönliche Daten sind nicht nötig.",
    wgT: "Widget: unsere Top 3 auf Ihrer Website", wgD: "Ein kostenloser, leichter iframe mit unseren drei Hotels einer Stadt und einem Link zur Quelle.", wgH1: "Code", wgP1: "Fügen Sie ihn dort ein, wo das Widget erscheinen soll, und ersetzen Sie rome durch die Adresse der Stadt auf unserer Website.", wgH2: "Was es zeigt", wgP2: "Die drei Hotels mit Kategorie, Gästebewertung und Referenzpreis, einen Link zu unserer Stadtseite und das Datum der Daten. Keine Cookies, kein Tracking, keine Werbung.", wgH3: "Größe", wgP3: "Passt sich der Breite an; 360 bis 420 px Höhe reichen für die drei Hotels.", wgH4: "Bedingungen", wgP4: "Kostenlos für jede Website. Behalten Sie den Link zu Top3Hotels. Preise sind Referenzpreise, keine Live-Angebote.", wgTry: "Vorschau",
    cityTools: "Tools für diese Stadt",
  },
  fr: {
    country: "Pays", any: "Tous", go: "Afficher", city: "Ville", hotel: "Hôtel", night: "par nuit", nights: "Nuits", total: "Total", sort: "Ordre", byPrice: "Les moins chères d'abord", byName: "Par nom", reset: "Recommencer", help: "Aide",
    cpT: "Combien coûte une nuit d'hôtel dans chaque ville ?", cpD: "Le prix de référence enregistré de nos trois choix dans chaque ville couverte, de la moins chère à la plus chère. Filtrez par pays.", cpN: (n, c) => `${n} villes${c ? ` en ${c}` : ""}.`, cpCols: ["Économique", "Qualité-prix", "Luxe"],
    pmT: "Carte des prix d'hôtel par pays", pmD: "Chaque point est un pays : sa couleur est le prix médian des choix qualité-prix de ses villes couvertes. Le tableau sous la carte reprend les mêmes chiffres.", pmAlt: "Carte du monde avec un point coloré par pays, du moins cher (vert) au plus cher (rouge)", pmLeg: "Prix médian qualité-prix par nuit", pmCities: "Villes", pmMed: "Prix médian qualité-prix", pmTbl: "Prix par pays", pmNote: "Les points sont à la position moyenne des villes couvertes du pays, pas à sa capitale.",
    rpT: "Planificateur d'itinéraire multi-villes", rpD: "Jusqu'à six étapes avec leurs nuits. Nous plaçons un de nos choix à chaque étape et additionnons les prix de référence. L'adresse garde votre itinéraire pour le partager.", rpStop: (n) => `Étape ${n}`, rpStart: "Première nuit (facultatif)", rpCat: "Choix à chaque étape", rpDates: "Dates", rpKm: "Km à vol d'oiseau depuis l'étape précédente", rpTotal: (n, t) => `${n} nuits au total : ${t} aux prix de référence.`, rpIcs: "Ajouter au calendrier (.ics)", rpPrint: "Imprimer ou enregistrer en PDF", rpShare: "Partager", rpCopied: "Lien copié", rpLink: "Lien vers cet itinéraire", rpNeedDate: "Indiquez une première nuit pour télécharger le fichier de calendrier.", rpHelpN: "Nuits à cette étape, de 1 à 30.", rpHelpD: "Sert seulement à écrire les dates dans le plan et le calendrier. Rien n'est réservé.", rpNone: "Ajoutez au moins une ville couverte.",
    cdT: "Distance entre deux villes", cdD: "Distance à vol d'oiseau entre deux villes couvertes et les villes couvertes les plus proches de la première.", cdA: "De", cdB: "À", cdRes: (a, b, k, mi) => `De ${a} à ${b} : ${k} km (${mi} miles) à vol d'oiseau.`, cdNear: (c) => `Villes couvertes les plus proches de ${c}`, cdLine: "Distance à vol d'oiseau ; par la route ou en avion, c'est plus.", useLoc: "Utiliser ma position", locErr: "Votre position n'est pas disponible. Saisissez une ville.",
    bfT: "Meilleure ville pour mon budget", bfD: "Indiquez le maximum par nuit, le mois et, si vous voulez, une région. Nous listons les villes dont le choix qualité-prix convient, avec le climat du mois.", bfMax: "Maximum par nuit (€)", bfMonth: "Mois", bfReg: "Région", bfMild: "Seulement les mois doux", bfRule: "Doux : maximale moyenne entre 18 et 28 °C et 90 mm de pluie ou moins (NASA POWER).", bfHi: "Maximale moyenne", bfRain: "Pluie", bfFound: (n) => `${n} villes conviennent.`, bfNone: "Aucune ville ne convient. Augmentez le budget ou changez de mois ou de région.",
    waT: "Dans quel quartier loger ?", waD: "Les quartiers de nos trois choix dans une ville et leur distance au centre, avec la règle qui nomme la zone.", waArea: "Quartier", waDist: "Depuis le centre", waZone: ["central", "près du centre", "loin du centre"], waRule: "Règle : à moins de 1,5 km du point central de la ville, c'est central ; de 1,5 à 4 km, près du centre ; au-delà de 4 km, loin du centre (à vol d'oiseau).", waNoArea: "quartier non indiqué",
    hwT: "Hôtels avec un équipement, par pays", hwD: "Nos choix dont la liste d'équipements sur Booking.com comprend ce qu'il vous faut, dans un pays ou partout.", hwTag: "Équipement", hwTags: { pool: "Piscine", spa: "Spa", gym: "Salle de sport", parking: "Parking", pets: "Animaux acceptés", family: "Chambres familiales", beach: "Plage à proximité", breakfast: "Petit-déjeuner", ac: "Climatisation" }, hwFound: (n) => `${n} hôtels.`, hwNone: "Aucun de nos choix n'indique cet équipement ici.", hwSrc: "Les équipements viennent de la fiche Booking.com de l'hôtel ; vérifiez avant de réserver.",
    hsT: "Trouver un hôtel par son nom", hsD: "Cherchez dans les noms de tous nos choix.", hsQ: "Nom de l'hôtel", hsPh: "Hilton, Ibis, Palace...", hsFound: (n) => `${n} hôtels correspondent.`, hsNone: "Aucun choix ne porte ce nom.",
    mcT: "Ma ville est-elle couverte ?", mcD: "Vérifiez si nous couvrons une ville. Sinon, voyez les pays où nous avons le moins de villes.", mcQ: "Ville", mcYes: (c) => `Oui : ${c} est couverte.`, mcNo: (c) => `Nous ne couvrons pas encore « ${c} ».`, mcFew: "Pays avec le moins de villes couvertes", mcHow: "Pour proposer une ville, utilisez le formulaire de contact : le nom de la ville suffit, aucune donnée personnelle n'est nécessaire.",
    wgT: "Widget : notre top 3 sur votre site", wgD: "Un iframe gratuit et léger avec nos trois hôtels d'une ville et un lien vers la source.", wgH1: "Code", wgP1: "Collez-le là où le widget doit apparaître et remplacez rome par l'adresse de la ville sur notre site.", wgH2: "Ce qu'il affiche", wgP2: "Les trois choix avec catégorie, note des clients et prix de référence, un lien vers notre page de la ville et la date des données. Sans cookies, sans suivi, sans publicité.", wgH3: "Taille", wgP3: "Il s'adapte à la largeur ; 360 à 420 px de hauteur suffisent pour les trois hôtels.", wgH4: "Conditions", wgP4: "Gratuit pour tout site. Gardez le lien vers Top3Hotels. Les prix sont des prix de référence, pas des offres en direct.", wgTry: "Aperçu",
    cityTools: "Outils pour cette ville",
  },
  it: {
    country: "Paese", any: "Qualsiasi", go: "Mostra", city: "Città", hotel: "Hotel", night: "a notte", nights: "Notti", total: "Totale", sort: "Ordine", byPrice: "Prima le più economiche", byName: "Per nome", reset: "Ricomincia", help: "Aiuto",
    cpT: "Quanto costa una notte in hotel in ogni città?", cpD: "Il prezzo di riferimento salvato delle nostre tre scelte in ogni città coperta, dalla più economica. Filtra per paese.", cpN: (n, c) => `${n} città${c ? ` in ${c}` : ""}.`, cpCols: ["Economico", "Qualità-prezzo", "Lusso"],
    pmT: "Mappa dei prezzi degli hotel per paese", pmD: "Ogni punto è un paese: il colore è il prezzo mediano delle scelte qualità-prezzo delle sue città coperte. La tabella sotto la mappa ha gli stessi numeri.", pmAlt: "Mappa del mondo con un punto colorato per paese, dal più economico (verde) al più caro (rosso)", pmLeg: "Prezzo mediano qualità-prezzo a notte", pmCities: "Città", pmMed: "Prezzo mediano qualità-prezzo", pmTbl: "Prezzi per paese", pmNote: "I punti sono nella posizione media delle città coperte del paese, non nella capitale.",
    rpT: "Pianificatore di itinerario in più città", rpD: "Fino a sei tappe con le notti. Mettiamo una delle nostre scelte in ogni tappa e sommiamo i prezzi di riferimento. L'indirizzo conserva l'itinerario per condividerlo.", rpStop: (n) => `Tappa ${n}`, rpStart: "Prima notte (facoltativa)", rpCat: "Scelta in ogni tappa", rpDates: "Date", rpKm: "Km in linea d'aria dalla tappa precedente", rpTotal: (n, t) => `${n} notti in tutto: ${t} ai prezzi di riferimento.`, rpIcs: "Aggiungi al calendario (.ics)", rpPrint: "Stampa o salva in PDF", rpShare: "Condividi", rpCopied: "Link copiato", rpLink: "Link a questo itinerario", rpNeedDate: "Indica una prima notte per scaricare il file del calendario.", rpHelpN: "Notti in questa tappa, da 1 a 30.", rpHelpD: "Serve solo a scrivere le date nel piano e nel calendario. Non si prenota nulla.", rpNone: "Aggiungi almeno una città coperta.",
    cdT: "Distanza tra due città", cdD: "Distanza in linea d'aria tra due città coperte e le città coperte più vicine alla prima.", cdA: "Da", cdB: "A", cdRes: (a, b, k, mi) => `Da ${a} a ${b}: ${k} km (${mi} miglia) in linea d'aria.`, cdNear: (c) => `Città coperte più vicine a ${c}`, cdLine: "Distanza in linea d'aria; su strada o in aereo è di più.", useLoc: "Usa la mia posizione", locErr: "La tua posizione non è disponibile. Scrivi una città.",
    bfT: "La città migliore per il mio budget", bfD: "Indica il massimo a notte, il mese e, se vuoi, una regione. Elenchiamo le città in cui la scelta qualità-prezzo rientra, con il clima del mese.", bfMax: "Massimo a notte (€)", bfMonth: "Mese", bfReg: "Regione", bfMild: "Solo mesi miti", bfRule: "Mite: massima media tra 18 e 28 °C e 90 mm di pioggia o meno (NASA POWER).", bfHi: "Massima media", bfRain: "Pioggia", bfFound: (n) => `${n} città rientrano.`, bfNone: "Nessuna città rientra. Alza il budget o cambia mese o regione.",
    waT: "In quale zona alloggiare?", waD: "Le zone delle nostre tre scelte in una città e la distanza di ognuna dal centro, con la regola che usiamo per nominare la zona.", waArea: "Zona", waDist: "Dal centro", waZone: ["centrale", "vicino al centro", "lontano dal centro"], waRule: "Regola: sotto 1,5 km dal punto centrale della città è centrale, da 1,5 a 4 km è vicino al centro, oltre 4 km è lontano dal centro (in linea d'aria).", waNoArea: "zona non indicata",
    hwT: "Hotel con un servizio, per paese", hwD: "Le nostre scelte la cui lista di servizi su Booking.com include ciò che ti serve, in un paese o ovunque.", hwTag: "Servizio", hwTags: { pool: "Piscina", spa: "Spa", gym: "Palestra", parking: "Parcheggio", pets: "Animali ammessi", family: "Camere familiari", beach: "Spiaggia vicina", breakfast: "Colazione", ac: "Aria condizionata" }, hwFound: (n) => `${n} hotel.`, hwNone: "Nessuna delle nostre scelte indica questo servizio qui.", hwSrc: "I servizi vengono dalla scheda Booking.com dell'hotel; controllali prima di prenotare.",
    hsT: "Cerca un hotel per nome", hsD: "Cerca nei nomi di tutte le nostre scelte.", hsQ: "Nome dell'hotel", hsPh: "Hilton, Ibis, Palace...", hsFound: (n) => `${n} hotel corrispondono.`, hsNone: "Nessuna scelta ha questo nome.",
    mcT: "La mia città è coperta?", mcD: "Verifica se copriamo una città. Se no, guarda i paesi in cui abbiamo meno città.", mcQ: "Città", mcYes: (c) => `Sì: ${c} è coperta.`, mcNo: (c) => `Non copriamo ancora «${c}».`, mcFew: "Paesi con meno città coperte", mcHow: "Per suggerire una città usa il modulo di contatto: basta il nome della città, non servono dati personali.",
    wgT: "Widget: la nostra top 3 sul tuo sito", wgD: "Un iframe gratuito e leggero con i nostri tre hotel di una città e un link alla fonte.", wgH1: "Codice", wgP1: "Incollalo dove vuoi il widget e sostituisci rome con l'indirizzo della città sul nostro sito.", wgH2: "Cosa mostra", wgP2: "Le tre scelte con categoria, voto degli ospiti e prezzo di riferimento, un link alla nostra pagina della città e la data dei dati. Niente cookie, niente tracciamento, niente pubblicità.", wgH3: "Dimensioni", wgP3: "Si adatta alla larghezza; da 360 a 420 px di altezza bastano per i tre hotel.", wgH4: "Condizioni", wgP4: "Gratis per qualsiasi sito. Mantieni il link a Top3Hotels. I prezzi sono di riferimento, non offerte in tempo reale.", wgTry: "Anteprima",
    cityTools: "Strumenti per questa città",
  },
  pt: {
    country: "País", any: "Qualquer", go: "Mostrar", city: "Cidade", hotel: "Hotel", night: "por noite", nights: "Noites", total: "Total", sort: "Ordem", byPrice: "Mais baratas primeiro", byName: "Por nome", reset: "Começar de novo", help: "Ajuda",
    cpT: "Quanto custa uma noite de hotel em cada cidade?", cpD: "O preço de referência guardado das nossas três escolhas em cada cidade coberta, da mais barata para a mais cara. Filtre por país.", cpN: (n, c) => `${n} cidades${c ? ` em ${c}` : ""}.`, cpCols: ["Económico", "Qualidade-preço", "Luxo"],
    pmT: "Mapa de preços de hotel por país", pmD: "Cada ponto é um país: a cor é o preço mediano das escolhas qualidade-preço das suas cidades cobertas. A tabela por baixo do mapa tem os mesmos números.", pmAlt: "Mapa do mundo com um ponto colorido por país, do mais barato (verde) ao mais caro (vermelho)", pmLeg: "Preço mediano qualidade-preço por noite", pmCities: "Cidades", pmMed: "Preço mediano qualidade-preço", pmTbl: "Preços por país", pmNote: "Os pontos ficam na posição média das cidades cobertas do país, não na capital.",
    rpT: "Planeador de rota por várias cidades", rpD: "Até seis paragens com as suas noites. Pomos uma das nossas escolhas em cada paragem e somamos os preços de referência. O endereço guarda a rota para a partilhar.", rpStop: (n) => `Paragem ${n}`, rpStart: "Primeira noite (opcional)", rpCat: "Escolha em cada paragem", rpDates: "Datas", rpKm: "Km em linha reta desde a paragem anterior", rpTotal: (n, t) => `${n} noites no total: ${t} a preços de referência.`, rpIcs: "Adicionar ao calendário (.ics)", rpPrint: "Imprimir ou guardar em PDF", rpShare: "Partilhar", rpCopied: "Ligação copiada", rpLink: "Ligação para esta rota", rpNeedDate: "Indique uma primeira noite para descarregar o ficheiro de calendário.", rpHelpN: "Noites nesta paragem, de 1 a 30.", rpHelpD: "Serve apenas para escrever as datas no plano e no calendário. Nada é reservado.", rpNone: "Adicione pelo menos uma cidade coberta.",
    cdT: "Distância entre duas cidades", cdD: "Distância em linha reta entre duas cidades cobertas e as cidades cobertas mais próximas da primeira.", cdA: "De", cdB: "Para", cdRes: (a, b, k, mi) => `De ${a} a ${b}: ${k} km (${mi} milhas) em linha reta.`, cdNear: (c) => `Cidades cobertas mais próximas de ${c}`, cdLine: "Distância em linha reta; por estrada ou de avião é mais.", useLoc: "Usar a minha localização", locErr: "A sua localização não está disponível. Escreva uma cidade.",
    bfT: "Melhor cidade para o meu orçamento", bfD: "Indique o máximo por noite, o mês e, se quiser, uma região. Listamos as cidades cuja escolha qualidade-preço cabe, com o clima desse mês.", bfMax: "Máximo por noite (€)", bfMonth: "Mês", bfReg: "Região", bfMild: "Só meses amenos", bfRule: "Ameno: máxima média entre 18 e 28 °C e 90 mm de chuva ou menos (NASA POWER).", bfHi: "Máxima média", bfRain: "Chuva", bfFound: (n) => `${n} cidades cabem.`, bfNone: "Nenhuma cidade cabe. Suba o orçamento ou escolha outro mês ou região.",
    waT: "Em que zona ficar?", waD: "As zonas das nossas três escolhas numa cidade e a distância de cada uma ao centro, com a regra que usamos para nomear a zona.", waArea: "Zona", waDist: "Do centro", waZone: ["central", "perto do centro", "longe do centro"], waRule: "Regra: a menos de 1,5 km do ponto central da cidade é central, de 1,5 a 4 km é perto do centro, a mais de 4 km é longe do centro (em linha reta).", waNoArea: "zona não indicada",
    hwT: "Hotéis com um serviço, por país", hwD: "As nossas escolhas cuja lista de serviços no Booking.com inclui o que precisa, num país ou em todos.", hwTag: "Serviço", hwTags: { pool: "Piscina", spa: "Spa", gym: "Ginásio", parking: "Estacionamento", pets: "Aceita animais", family: "Quartos familiares", beach: "Praia perto", breakfast: "Pequeno-almoço", ac: "Ar condicionado" }, hwFound: (n) => `${n} hotéis.`, hwNone: "Nenhuma das nossas escolhas indica este serviço aqui.", hwSrc: "Os serviços vêm da ficha do hotel no Booking.com; confirme antes de reservar.",
    hsT: "Procurar um hotel pelo nome", hsD: "Procure nos nomes de todas as nossas escolhas.", hsQ: "Nome do hotel", hsPh: "Hilton, Ibis, Palace...", hsFound: (n) => `${n} hotéis correspondem.`, hsNone: "Nenhuma escolha tem esse nome.",
    mcT: "A minha cidade está coberta?", mcD: "Verifique se cobrimos uma cidade. Se não, veja os países onde temos menos cidades.", mcQ: "Cidade", mcYes: (c) => `Sim: ${c} está coberta.`, mcNo: (c) => `Ainda não cobrimos «${c}».`, mcFew: "Países com menos cidades cobertas", mcHow: "Para sugerir uma cidade, use o formulário de contacto: basta o nome da cidade, não são precisos dados pessoais.",
    wgT: "Widget: o nosso top 3 no seu site", wgD: "Um iframe gratuito e leve com os nossos três hotéis de uma cidade e uma ligação para a fonte.", wgH1: "Código", wgP1: "Cole-o onde quer o widget e troque rome pelo endereço da cidade no nosso site.", wgH2: "O que mostra", wgP2: "As três escolhas com categoria, nota dos hóspedes e preço de referência, uma ligação para a nossa página da cidade e a data dos dados. Sem cookies, sem rastreio, sem anúncios.", wgH3: "Tamanho", wgP3: "Adapta-se à largura; 360 a 420 px de altura chegam para os três hotéis.", wgH4: "Condições", wgP4: "Grátis para qualquer site. Mantenha a ligação para a Top3Hotels. Os preços são de referência, não cotações em direto.", wgTry: "Pré-visualização",
    cityTools: "Ferramentas para esta cidade",
  },
  da: {
    country: "Land", any: "Alle", go: "Vis", city: "By", hotel: "Hotel", night: "pr. nat", nights: "Nætter", total: "I alt", sort: "Rækkefølge", byPrice: "Billigste først", byName: "Efter navn", reset: "Start forfra", help: "Hjælp",
    cpT: "Hvad koster en hotelnat i hver by?", cpD: "Den gemte referencepris for vores tre valg i hver dækket by, billigste først. Filtrér efter land.", cpN: (n, c) => `${n} byer${c ? ` i ${c}` : ""}.`, cpCols: ["Budget", "Mest for pengene", "Luksus"],
    pmT: "Kort over hotelpriser efter land", pmD: "Hver prik er et land: farven er medianprisen for valgene med mest for pengene i landets dækkede byer. Tabellen under kortet har de samme tal.", pmAlt: "Verdenskort med en farvet prik pr. land, fra billigere (grøn) til dyrere (rød)", pmLeg: "Medianpris for mest for pengene pr. nat", pmCities: "Byer", pmMed: "Medianpris for mest for pengene", pmTbl: "Priser efter land", pmNote: "Prikkerne står på den gennemsnitlige position af landets dækkede byer, ikke ved hovedstaden.",
    rpT: "Ruteplanlægger for flere byer", rpD: "Op til seks stop med nætter. Vi sætter et af vores valg ved hvert stop og lægger referencepriserne sammen. Adressen gemmer ruten, så du kan dele den.", rpStop: (n) => `Stop ${n}`, rpStart: "Første nat (valgfri)", rpCat: "Valg ved hvert stop", rpDates: "Datoer", rpKm: "Km i luftlinje fra forrige stop", rpTotal: (n, t) => `${n} nætter i alt: ${t} til referencepriser.`, rpIcs: "Tilføj til kalender (.ics)", rpPrint: "Udskriv eller gem som PDF", rpShare: "Del", rpCopied: "Link kopieret", rpLink: "Link til denne rute", rpNeedDate: "Angiv en første nat for at hente kalenderfilen.", rpHelpN: "Nætter ved dette stop, fra 1 til 30.", rpHelpD: "Bruges kun til at skrive datoer i planen og kalenderen. Intet bliver booket.", rpNone: "Tilføj mindst én dækket by.",
    cdT: "Afstand mellem to byer", cdD: "Afstand i luftlinje mellem to dækkede byer og de dækkede byer tættest på den første.", cdA: "Fra", cdB: "Til", cdRes: (a, b, k, mi) => `${a} til ${b}: ${k} km (${mi} miles) i luftlinje.`, cdNear: (c) => `Dækkede byer tættest på ${c}`, cdLine: "Afstand i luftlinje; ad vej eller med fly er det længere.", useLoc: "Brug min placering", locErr: "Din placering er ikke tilgængelig. Skriv en by.",
    bfT: "Bedste by til mit budget", bfD: "Angiv det højeste beløb pr. nat, måneden og evt. en region. Vi viser byerne, hvor valget med mest for pengene passer, med klimaet i måneden.", bfMax: "Højst pr. nat (€)", bfMonth: "Måned", bfReg: "Region", bfMild: "Kun milde måneder", bfRule: "Mild: gennemsnitlig maks. mellem 18 og 28 °C og 90 mm regn eller mindre (NASA POWER).", bfHi: "Gennemsnitlig maks.", bfRain: "Regn", bfFound: (n) => `${n} byer passer.`, bfNone: "Ingen by passer. Hæv budgettet, eller vælg en anden måned eller region.",
    waT: "Hvilket område skal jeg bo i?", waD: "Områderne for vores tre valg i en by og hvor langt hvert ligger fra centrum, med reglen vi bruger til at navngive zonen.", waArea: "Område", waDist: "Fra centrum", waZone: ["centralt", "nær centrum", "uden for centrum"], waRule: "Regel: under 1,5 km fra byens midtpunkt er centralt, 1,5 til 4 km er nær centrum, over 4 km er uden for centrum (luftlinje).", waNoArea: "område ikke angivet",
    hwT: "Hoteller med en facilitet, efter land", hwD: "Vores valg, hvis facilitetsliste på Booking.com indeholder det, du har brug for, i ét land eller overalt.", hwTag: "Facilitet", hwTags: { pool: "Pool", spa: "Spa", gym: "Fitnessrum", parking: "Parkering", pets: "Kæledyr tilladt", family: "Familieværelser", beach: "Strand i nærheden", breakfast: "Morgenmad", ac: "Aircondition" }, hwFound: (n) => `${n} hoteller.`, hwNone: "Ingen af vores valg nævner denne facilitet her.", hwSrc: "Faciliteterne kommer fra hotellets side på Booking.com; tjek dem før du booker.",
    hsT: "Find et hotel efter navn", hsD: "Søg i navnene på alle vores valg.", hsQ: "Hotelnavn", hsPh: "Hilton, Ibis, Palace...", hsFound: (n) => `${n} hoteller passer.`, hsNone: "Intet valg har det navn.",
    mcT: "Dækker I min by?", mcD: "Tjek om vi dækker en by. Hvis ikke, se de lande hvor vi har færrest byer.", mcQ: "By", mcYes: (c) => `Ja: ${c} er dækket.`, mcNo: (c) => `Vi dækker endnu ikke "${c}".`, mcFew: "Lande med færrest dækkede byer", mcHow: "Brug kontaktformularen til at foreslå en by: byens navn er nok, der kræves ingen personlige data.",
    wgT: "Widget: vores top 3 på dit website", wgD: "En gratis, let iframe med vores tre hoteller i en by og et link tilbage til kilden.", wgH1: "Kode", wgP1: "Indsæt den, hvor widgetten skal vises, og skift rome ud med byens adresse på vores website.", wgH2: "Hvad den viser", wgP2: "De tre valg med kategori, gæstekarakter og referencepris, et link til vores byside og datoen for dataene. Ingen cookies, ingen sporing, ingen reklamer.", wgH3: "Størrelse", wgP3: "Den tilpasser sig bredden; 360 til 420 px højde er nok til de tre hoteller.", wgH4: "Vilkår", wgP4: "Gratis for alle websites. Behold linket til Top3Hotels. Priserne er referencepriser, ikke aktuelle tilbud.", wgTry: "Forhåndsvisning",
    cityTools: "Værktøjer til denne by",
  },
};
export const w38 = (L: Lang) => WD[L] ?? WD.en;

/* ---------- shared bits ---------- */
const CSS38 = `<style>.t38bar{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}.t38bar .btn{min-height:44px}.t38tip{position:relative;display:inline-block}.t38tip>button{min-width:24px;min-height:24px;border:1px solid var(--line);border-radius:50%;background:transparent;color:inherit;font:inherit;line-height:1;cursor:help;padding:0 6px}.t38tip [role=tooltip]{display:none;position:absolute;z-index:5;left:0;top:calc(100% + 6px);width:min(260px,70vw);padding:8px 10px;border-radius:8px;background:var(--fg,#111);color:var(--bg,#fff);font-size:14px;font-weight:400}.t38tip.on [role=tooltip]{display:block}.t38map a circle{stroke:#fff;stroke-width:.8}.t38stops{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));margin:12px 0}.t38stops fieldset{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}.t38stops fieldset input{width:100%}.t38stops label{white-space:nowrap}.t38stops legend{font-weight:600;padding:0 4px}@media print{.t38bar,.t19f,.t38noprint,header,footer,nav.crumbs{display:none!important}.t19 table{font-size:12px}}</style>`;
const tip = (id: string, label: string, text: string) => `<span class="t38tip"><button type="button" aria-describedby="${id}" aria-label="${esc(label)}">?</button><span role="tooltip" id="${id}">${esc(text)}</span></span>`;
const countryOpts = (L: Lang, rs: C19[], sel: string) => [...new Set(rs.map((c) => c.cc).filter(Boolean))].map((x) => [x, regionName(x, L)] as const).sort((a, b) => a[1].localeCompare(b[1], L)).map(([k, n]) => `<option value="${k}"${k === sel ? " selected" : ""}>${esc(n)}</option>`).join("");
const ccParam = (q: URLSearchParams) => (q.get("cc") ?? "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
const out = (s: string, q: URLSearchParams) => html(s, 200, q.toString() ? "public, max-age=300, s-maxage=3600" : "public, max-age=3600, s-maxage=86400");

/* ---------- T38.1 city price index ---------- */
async function cityPrices(L: Lang, q: URLSearchParams) {
  const t = w38(L); const rs = await rows19();
  const cc = ccParam(q); const byName = q.get("sort") === "name";
  const lo = (c: C19) => Math.min(...c.h.map((h) => h.p));
  const list = rs.filter((c) => !cc || c.cc === cc).sort((a, b) => (byName ? cname(a, L).localeCompare(cname(b, L), L) : lo(a) - lo(b)));
  const form = `<form class="t19f" method="get" action="${P(L, "/city-prices")}"><label>${esc(t.country)}<br><select name="cc"><option value="">${esc(t.any)}</option>${countryOpts(L, rs, cc)}</select></label><label>${esc(t.sort)}<br><select name="sort"><option value="price">${esc(t.byPrice)}</option><option value="name"${byName ? " selected" : ""}>${esc(t.byName)}</option></select></label><button class="btn" type="submit">${esc(t.go)}</button>${q.toString() ? ` <a href="${P(L, "/city-prices")}">${esc(t.reset)}</a>` : ""}</form>`;
  const cell = (c: C19, k: CatK) => { const h = c.h.find((x) => x.k === k); return h ? `<td class="num"><a href="${hotelLink(L, c, h)}" title="${esc(h.n)}">${moneyL(h.p, L)}</a></td>` : "<td>–</td>"; };
  const PG = 200; const pages = Math.max(1, Math.ceil(list.length / PG)); const pg = Math.max(1, Math.min(pages, Math.round(Number(q.get("page"))) || 1));
  const qs = (n: number) => { const u = new URLSearchParams(); if (cc) u.set("cc", cc); if (byName) u.set("sort", "name"); if (n > 1) u.set("page", String(n)); const x = u.toString(); return P(L, "/city-prices") + (x ? "?" + x.replace(/&/g, "&amp;") : ""); };
  const nav = pages > 1 ? `<nav aria-label="${esc(t.cpT)}" class="t38noprint"><p>${Array.from({ length: pages }, (_, i) => i + 1 === pg ? `<b aria-current="page" style="display:inline-block;min-width:32px;padding:6px">${i + 1}</b>` : `<a href="${qs(i + 1)}" style="display:inline-block;min-width:32px;padding:6px">${i + 1}</a>`).join(" ")}</p></nav>` : "";
  const rows = list.slice((pg - 1) * PG, pg * PG).map((c, i) => `<tr><td class="num">${(pg - 1) * PG + i + 1}</td><td>${cityA(L, c)}<br><small>${esc(ctry(c, L))}</small></td>${cell(c, "b")}${cell(c, "v")}${cell(c, "l")}</tr>`).join("");
  const body = `${form}<p><b>${esc(t.cpN(list.length, cc ? regionName(cc, L) : ""))}</b></p><div class="tablewrap"><table><caption class="vh16">${esc(t.cpT)}</caption><thead><tr><th scope="col">#</th><th scope="col">${esc(t.city)}</th>${t.cpCols.map((x) => `<th scope="col">${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>${nav}<p><a href="${P(L, "/price-map")}">${esc(t.pmT)} →</a></p>`;
  return shell(L, "/city-prices", t.cpT, t.cpD, body, !!q.toString()); // T38.38: indexable only without a query (page 1, all countries)
}

/* ---------- T38.2 price map by country ---------- */
const BINS = ["#1a9850", "#91cf60", "#d9b100", "#fc8d59", "#d73027"];
async function priceMap(L: Lang) {
  const t = w38(L); const rs = await rows19();
  const by = new Map<string, C19[]>();
  for (const c of rs) if (c.cc && c.h.some((h) => h.k === "v")) by.set(c.cc, [...(by.get(c.cc) ?? []), c]);
  const cs = [...by.entries()].map(([cc, xs]) => ({ cc, n: xs.length, m: Math.round(median(xs.map((c) => c.h.find((h) => h.k === "v")!.p))), la: xs.reduce((a, c) => a + c.la, 0) / xs.length, lo: xs.reduce((a, c) => a + c.lo, 0) / xs.length }));
  const ms = cs.map((x) => x.m).sort((a, b) => a - b);
  const cut = [0.2, 0.4, 0.6, 0.8].map((f) => ms[Math.min(ms.length - 1, Math.floor(f * ms.length))]!);
  const bin = (m: number) => cut.filter((c) => m >= c).length;
  const W = 960, H = 470;
  const x = (lo: number) => ((lo + 180) / 360) * W, y = (la: number) => ((80 - la) / 140) * H;
  const grid = [-120, -60, 0, 60, 120].map((g) => `<line x1="${x(g)}" x2="${x(g)}" y1="0" y2="${H}" stroke="currentColor" stroke-opacity=".08"/>`).join("") + [60, 30, 0, -30].map((g) => `<line y1="${y(g)}" y2="${y(g)}" x1="0" x2="${W}" stroke="currentColor" stroke-opacity="${g === 0 ? ".2" : ".08"}"/>`).join("");
  const land = rs.map((c) => `<circle cx="${x(c.lo).toFixed(1)}" cy="${y(c.la).toFixed(1)}" r="1.6" fill="currentColor" fill-opacity=".18" stroke="none"/>`).join(""); // every covered city, as a faint hint of the land
  const dots = cs.sort((a, b) => b.n - a.n).map((c) => `<a href="${P(L, "/city-prices")}?cc=${c.cc}"><circle cx="${x(c.lo).toFixed(1)}" cy="${y(c.la).toFixed(1)}" r="${(4 + Math.min(10, Math.sqrt(c.n) * 1.6)).toFixed(1)}" fill="${BINS[bin(c.m)]}"><title>${esc(regionName(c.cc, L))}: ${moneyL(c.m, L)} (${c.n})</title></circle></a>`).join("");
  const edges = [ms[0]!, ...cut, ms[ms.length - 1]!];
  const legend = BINS.map((col, i) => `<span style="display:inline-flex;align-items:center;gap:6px;margin:0 14px 6px 0"><i aria-hidden="true" style="width:14px;height:14px;border-radius:50%;background:${col};display:inline-block"></i>${moneyL(edges[i]!, L)} – ${moneyL(edges[i + 1]!, L)}</span>`).join("");
  const tbl = cs.slice().sort((a, b) => a.m - b.m).map((c) => `<tr><td><a href="${P(L, "/city-prices")}?cc=${c.cc}">${esc(regionName(c.cc, L))}</a></td><td class="num">${c.n}</td><td class="num"><span aria-hidden="true" style="color:${BINS[bin(c.m)]}">●</span> ${moneyL(c.m, L)}</td></tr>`).join("");
  const body = `<figure class="t38map" style="margin:18px 0"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(t.pmAlt)}" style="max-width:${W}px;background:rgba(127,127,127,.06);border-radius:12px">${grid}<g aria-hidden="true">${land}</g>${dots}</svg><figcaption><b>${esc(t.pmLeg)}</b><br>${legend}<br><small>${esc(t.pmNote)}</small></figcaption></figure><h2>${esc(t.pmTbl)}</h2><div class="tablewrap"><table><thead><tr><th scope="col">${esc(t.country)}</th><th scope="col">${esc(t.pmCities)}</th><th scope="col">${esc(t.pmMed)}</th></tr></thead><tbody>${tbl}</tbody></table></div><p><a href="${P(L, "/city-prices")}">${esc(t.cpT)} →</a></p>`;
  return shell(L, "/price-map", t.pmT, t.pmD, body, false);
}

/* ---------- T38.4 route planner (+ .ics, print, share, reset) ---------- */
type Stop = { c: C19; n: number; h: H19 | undefined };
async function parseRoute(q: URLSearchParams): Promise<{ stops: Stop[]; raw: { v: string; n: number }[]; cat: CatK; d: string; missing: string[] }> {
  const cat = (["b", "v", "l"].includes(q.get("cat") ?? "") ? q.get("cat") : "v") as CatK;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(q.get("d") ?? "") ? q.get("d")! : "";
  const raw: { v: string; n: number }[] = [];
  if (q.get("s")) for (const part of q.get("s")!.split(",").slice(0, 6)) { const [v, n] = part.split(":"); if (v) raw.push({ v: v.trim(), n: Math.max(1, Math.min(30, Math.round(Number(n)) || 2)) }); }
  else for (let i = 1; i <= 6; i++) { const v = (q.get("c" + i) ?? "").trim(); if (v) raw.push({ v, n: Math.max(1, Math.min(30, Math.round(Number(q.get("n" + i))) || 2)) }); }
  const stops: Stop[] = []; const missing: string[] = [];
  for (const r of raw) { const c = await findCity(r.v); if (c) stops.push({ c, n: r.n, h: c.h.find((h) => h.k === cat) ?? c.h.find((h) => h.k === "v") ?? c.h[0] }); else missing.push(r.v); }
  return { stops, raw, cat, d, missing };
}
const addDays = (iso: string, n: number) => new Date(Date.parse(iso + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const fmtD = (iso: string, L: Lang) => new Intl.DateTimeFormat(LOC[L], { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
const routeQ = (stops: Stop[], cat: CatK, d: string) => `s=${stops.map((s) => `${s.c.s}:${s.n}`).join(",")}&cat=${cat}${d ? `&d=${d}` : ""}`;
async function routePlanner(L: Lang, q: URLSearchParams) {
  const t = w38(L);
  const { stops, cat, d, missing } = await parseRoute(q);
  const base = P(L, "/route-planner");
  const fs = Array.from({ length: 6 }, (_, i) => {
    const s = stops[i];
    return `<fieldset><legend>${esc(t.rpStop(i + 1))}</legend><label>${esc(t.city)}<br><input name="c${i + 1}" list="c19" value="${esc(s ? cname(s.c, L) : "")}" autocomplete="off"${i === 0 ? " required" : ""}></label> <label>${esc(t.nights)} ${tip(`t38n${i + 1}`, t.help, t.rpHelpN)}<br><input name="n${i + 1}" type="number" min="1" max="30" value="${s ? s.n : 2}" style="width:84px"></label></fieldset>`;
  }).join("");
  const form = `<form class="t19f t38rp" method="get" action="${base}" style="display:block"><div class="t38stops">${fs}</div><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end"><label>${esc(t.rpCat)}<br><select name="cat">${(["b", "v", "l"] as CatK[]).map((k) => `<option value="${k}"${k === cat ? " selected" : ""}>${esc(T[L].cat[CK[k]])}</option>`).join("")}</select></label><label>${esc(t.rpStart)} ${tip("t38d", t.help, t.rpHelpD)}<br><input name="d" type="date" value="${d}"></label><button class="btn" type="submit">${esc(t.go)}</button></div></form>`;
  let res = "";
  if (stops.length) {
    let day = 0; let tot = 0; let nn = 0;
    const rows = stops.map((s, i) => {
      const sub = s.h ? Math.round(s.h.p * s.n * 100) / 100 : 0; tot += sub; nn += s.n;
      const dates = d ? `${fmtD(addDays(d, day), L)} – ${fmtD(addDays(d, day + s.n), L)}` : `${s.n}`; day += s.n;
      const kmPrev = i ? Math.round(km(stops[i - 1]!.c, s.c)).toLocaleString(LOC[L]) : "–";
      return `<tr><td class="num">${i + 1}</td><td>${cityA(L, s.c)}<br><small>${esc(ctry(s.c, L))}</small></td><td>${s.h ? `<a href="${hotelLink(L, s.c, s.h)}">${esc(s.h.n)}</a><br><small>${esc(catL(L, s.h))}</small>` : "–"}</td><td class="num">${esc(dates)}</td><td class="num">${s.h ? eur(s.h.p, L) : "–"}</td><td class="num"><b>${eur(sub, L)}</b></td><td class="num">${kmPrev}</td><td class="t38noprint">${s.h ? bkA(s.h, "t3route38") : ""}</td></tr>`;
    }).join("");
    const rq = routeQ(stops, cat, d);
    const link = `${SITE}${base}?${rq}`;
    res = `<h2>${esc(t.rpTotal(nn, "%T%")).replace("%T%", eur(Math.round(tot), L))}</h2><div class="tablewrap"><table><thead><tr><th scope="col">#</th><th scope="col">${esc(t.city)}</th><th scope="col">${esc(t.hotel)}</th><th scope="col">${esc(d ? t.rpDates : t.nights)}</th><th scope="col">${esc(t.night)}</th><th scope="col">${esc(t.total)}</th><th scope="col"><abbr title="${esc(t.rpKm)}">km</abbr></th><th scope="col" class="t38noprint"><span class="vh16">Booking.com</span></th></tr></thead><tbody>${rows}</tbody></table></div>
<div class="t38bar">${d ? `<a class="btn" href="${P(L, "/route-planner.ics")}?${esc(rq)}&amp;lang=${L}" download="top3hotels-route.ics" rel="nofollow">📅 ${esc(t.rpIcs)}</a>` : ""}<button class="btn ghost" type="button" data-print38>🖨 ${esc(t.rpPrint)}</button><button class="btn ghost" type="button" data-share38="${esc(link)}" data-copied="${esc(t.rpCopied)}">↗ ${esc(t.rpShare)}</button><a class="btn ghost" href="${base}">↺ ${esc(t.reset)}</a></div>${d ? "" : `<p class="help">${esc(t.rpNeedDate)}</p>`}<p>${esc(t.rpLink)}: <a href="${esc(base + "?" + rq)}">${esc(link)}</a></p><p role="status" class="vh16" id="t38st"></p>`;
  }
  const err = missing.length ? missing.map((m) => notFound(L, m)).join("") : (q.toString() && !stops.length ? `<p class="ans" role="alert">${esc(t.rpNone)}</p>` : "");
  return shell(L, "/route-planner", t.rpT, t.rpD, CSS38 + err + res + form); // results first, then the form to change the route
}
async function routeIcs(q: URLSearchParams) {
  const L = (["en", "es", "de", "fr", "it", "pt", "da"].includes(q.get("lang") ?? "") ? q.get("lang") : "en") as Lang;
  const { stops, d } = await parseRoute(q);
  if (!stops.length || !d) return new Response("Add a first night (d=YYYY-MM-DD) and at least one covered city.", { status: 400, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  const fold = (s: string) => s.replace(/[\\;,]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
  const ymd = (iso: string) => iso.replace(/-/g, "");
  let day = 0;
  const ev = stops.map((s, i) => {
    const a = addDays(d, day), b = addDays(d, day + s.n); day += s.n;
    const name = s.h ? `${s.h.n} (Top3Hotels)` : "Top3Hotels";
    return ["BEGIN:VEVENT", `UID:${ymd(a)}-${i + 1}-${s.c.s}@top3hotels.com`, "DTSTAMP:20261208T000000Z", `DTSTART;VALUE=DATE:${ymd(a)}`, `DTEND;VALUE=DATE:${ymd(b)}`, `SUMMARY:${fold(`${cname(s.c, L)}: ${name}`)}`, `URL:${SITE}${P(L, "/" + s.c.s)}`, `DESCRIPTION:${fold(`${s.n} nights. Reference price ${s.h ? s.h.p : "?"} EUR a night (10 to 12 Nov 2026), not a booking. ${SITE}${P(L, "/" + s.c.s)}`)}`, "TRANSP:TRANSPARENT", "END:VEVENT"].join("\r\n");
  });
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Top3Hotels//Route planner//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...ev, "END:VCALENDAR", ""].join("\r\n");
  return new Response(body, { headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": 'attachment; filename="top3hotels-route.ics"', "cache-control": "public, max-age=300", "x-robots-tag": "noindex" } });
}

/* ---------- T38.5 distance between two covered cities ---------- */
async function cityDistance(L: Lang, q: URLSearchParams) {
  const t = w38(L);
  const a = await findCity(q.get("a")), b = await findCity(q.get("b"));
  const form = `<form class="t19f" method="get" action="${P(L, "/city-distance")}">${cityInput(L, "a", t.cdA, a ? cname(a, L) : q.get("a") ?? "")}<button class="btn ghost t38geo" type="button" data-geo38="a" data-err="${esc(t.locErr)}" hidden>📍 ${esc(t.useLoc)}</button>${cityInput(L, "b", t.cdB, b ? cname(b, L) : q.get("b") ?? "")}<button class="btn" type="submit">${esc(t.go)}</button></form>`;
  let res = "";
  if (a && b) { const k = km(a, b); res += `<p class="ans"><b>${esc(t.cdRes(cname(a, L), cname(b, L), Math.round(k).toLocaleString(LOC[L]), Math.round(k / 1.609344).toLocaleString(LOC[L])))}</b><br><small>${esc(t.cdLine)}</small></p>`; }
  if (a) {
    const rs = await rows19();
    const near = rs.filter((c) => c !== a).map((c) => ({ c, d: km(a, c) })).sort((x, y) => x.d - y.d).slice(0, 8);
    res += `<h2>${esc(t.cdNear(cname(a, L)))}</h2><div class="tablewrap"><table><thead><tr><th scope="col">${esc(t.city)}</th><th scope="col">km</th><th scope="col">${esc(t.cpCols[1])}</th></tr></thead><tbody>${near.map(({ c, d }) => `<tr><td>${cityA(L, c)}<br><small>${esc(ctry(c, L))}</small></td><td class="num"><a href="${P(L, "/city-distance")}?a=${a.s}&amp;b=${c.s}">${Math.round(d).toLocaleString(LOC[L])}</a></td><td class="num">${(() => { const h = c.h.find((x) => x.k === "v"); return h ? eur(h.p, L) : "–"; })()}</td></tr>`).join("")}</tbody></table></div>`;
  }
  const err = (a === null ? notFound(L, q.get("a") ?? "") : "") + (b === null ? notFound(L, q.get("b") ?? "") : "");
  return shell(L, "/city-distance", t.cdT, t.cdD, form + err + res);
}

/* ---------- T38.6 best city for my budget (price, month, region) ---------- */
const mild = (hi: number, mm: number) => hi >= 18 && hi <= 28 && mm <= 90;
async function budgetFinder(L: Lang, q: URLSearchParams) {
  const t = w38(L); const rs = await rows19();
  const max = Math.max(10, Math.min(2000, Math.round(Number(q.get("max")) || 100)));
  const m = Math.max(0, Math.min(11, (Math.round(Number(q.get("m"))) || 5) - 1));
  const r = (q.get("r") ?? "").toUpperCase(); const reg = REG[r] ? r : "";
  const onlyMild = q.get("mild") === "1";
  const form = `<form class="t19f" method="get" action="${P(L, "/budget-finder")}"><label>${esc(t.bfMax)}<br><input name="max" type="number" min="10" max="2000" step="5" value="${max}" style="width:110px"></label><label>${esc(t.bfMonth)}<br><select name="m">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === m ? " selected" : ""}>${esc(monthName(L, i))}</option>`).join("")}</select></label><label>${esc(t.bfReg)}<br><select name="r"><option value="">${esc(t.any)}</option>${Object.entries(REG).map(([k, n]) => `<option value="${k}"${k === reg ? " selected" : ""}>${esc(n[L])}</option>`).join("")}</select></label><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" name="mild" value="1"${onlyMild ? " checked" : ""} style="min-height:24px;min-width:24px"> ${esc(t.bfMild)}</label><button class="btn" type="submit">${esc(t.go)}</button></form><p class="help">${esc(t.bfRule)}</p>`;
  const hit = rs.map((c) => ({ c, h: c.h.find((h) => h.k === "v"), cl: CL[c.s] })).filter((x): x is { c: C19; h: H19; cl: { hi: number[]; lo: number[]; mm: number[] } } => !!x.h && x.h.p <= max && (!reg || x.c.ct === reg) && !!x.cl && (!onlyMild || mild(x.cl.hi[m]!, x.cl.mm[m]!))).sort((a, b) => a.h.p - b.h.p);
  const list = hit.length ? `<p><b>${esc(t.bfFound(hit.length))}</b></p><div class="tablewrap"><table><thead><tr><th scope="col">${esc(t.city)}</th><th scope="col">${esc(t.hotel)}</th><th scope="col">${esc(t.night)}</th><th scope="col">${esc(t.bfHi)} (${esc(monthName(L, m))})</th><th scope="col">${esc(t.bfRain)}</th></tr></thead><tbody>${hit.slice(0, 150).map(({ c, h, cl }) => `<tr><td>${cityA(L, c)}<br><small>${esc(ctry(c, L))}</small></td><td><a href="${hotelLink(L, c, h)}">${esc(h.n)}</a></td><td class="num"><b>${eur(h.p, L)}</b></td><td class="num">${num(cl.hi[m]!, L)} °C${mild(cl.hi[m]!, cl.mm[m]!) ? " ✓" : ""}</td><td class="num">${Math.round(cl.mm[m]!)} mm</td></tr>`).join("")}</tbody></table></div>` : `<p class="ans" role="status">${esc(t.bfNone)}</p>`;
  return shell(L, "/budget-finder", t.bfT, t.bfD, form + list);
}

/* ---------- T38.16 which area ---------- */
async function whichArea(L: Lang, q: URLSearchParams) {
  const t = w38(L);
  const c0 = await findCity(q.get("city")); const c = c0 ?? (await findCity("lisbon"))!;
  const form = `<form class="t19f" method="get" action="${P(L, "/which-area")}">${cityInput(L, "city", t.city, c0 === null ? q.get("city") ?? "" : cname(c, L))}<button class="btn" type="submit">${esc(t.go)}</button></form>`;
  const zone = (d: number) => t.waZone[d < 1.5 ? 0 : d <= 4 ? 1 : 2];
  const rows = c.h.map((h) => { const d = h.la != null && h.lo != null ? km(c, { la: h.la, lo: h.lo }) : null; return `<tr><td><a href="${hotelLink(L, c, h)}">${esc(h.n)}</a><br><small>${esc(catL(L, h))}</small></td><td>${h.ar ? esc(h.ar) : `<small>${esc(t.waNoArea)}</small>`}</td><td class="num">${d == null ? "–" : `${num(d, L)} km`}</td><td>${d == null ? "–" : `<b>${esc(zone(d))}</b>`}</td><td class="num">${eur(h.p, L)}</td></tr>`; }).join("");
  const body = `${form}${c0 === null ? notFound(L, q.get("city") ?? "") : ""}<h2>${esc(cname(c, L))}</h2><div class="tablewrap"><table><thead><tr><th scope="col">${esc(t.hotel)}</th><th scope="col">${esc(t.waArea)}</th><th scope="col">${esc(t.waDist)}</th><th scope="col"><span class="vh16">${esc(t.waArea)}</span></th><th scope="col">${esc(t.night)}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="help">${esc(t.waRule)}</p>`;
  return shell(L, "/which-area", t.waT, t.waD, body);
}

/* ---------- T38.18 hotels with a facility ---------- */
async function hotelsWith(L: Lang, q: URLSearchParams) {
  const t = w38(L); const rs = await rows19();
  const tag = TAGS.includes(q.get("tag") ?? "") ? q.get("tag")! : "pool"; const cc = ccParam(q);
  const form = `<form class="t19f" method="get" action="${P(L, "/hotels-with")}"><label>${esc(t.hwTag)}<br><select name="tag">${TAGS.map((k) => `<option value="${k}"${k === tag ? " selected" : ""}>${esc(t.hwTags[k]!)}</option>`).join("")}</select></label><label>${esc(t.country)}<br><select name="cc"><option value="">${esc(t.any)}</option>${countryOpts(L, rs, cc)}</select></label><button class="btn" type="submit">${esc(t.go)}</button></form>`;
  const hit = rs.filter((c) => !cc || c.cc === cc).flatMap((c) => c.h.filter((h) => (h.tg ?? []).includes(tag)).map((h) => ({ c, h }))).sort((a, b) => a.h.p - b.h.p);
  const list = hit.length ? `<p><b>${esc(t.hwFound(hit.length))}</b></p><div class="tablewrap"><table><thead><tr><th scope="col">${esc(t.hotel)}</th><th scope="col">${esc(t.city)}</th><th scope="col">${esc(t.night)}</th></tr></thead><tbody>${hit.slice(0, 200).map(({ c, h }) => `<tr><td><a href="${hotelLink(L, c, h)}">${esc(h.n)}</a><br><small>${esc(catL(L, h))}${h.sc ? ` · ${num(h.sc, L)}/10` : ""}</small></td><td>${cityA(L, c)}<br><small>${esc(ctry(c, L))}</small></td><td class="num">${eur(h.p, L)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="ans" role="status">${esc(t.hwNone)}</p>`;
  return shell(L, "/hotels-with", t.hwT, t.hwD, form + list + `<p class="help">${esc(t.hwSrc)}</p>`);
}

/* ---------- T38.19 hotel search by name ---------- */
async function hotelSearch(L: Lang, q: URLSearchParams) {
  const t = w38(L); const s = (q.get("q") ?? "").slice(0, 80); const n = norm19(s);
  const form = `<form class="t19f" method="get" action="${P(L, "/hotel-search")}" role="search"><label>${esc(t.hsQ)}<br><input name="q" type="search" value="${esc(s)}" placeholder="${esc(t.hsPh)}" minlength="2" required autocomplete="off"></label><button class="btn" type="submit">${esc(t.go)}</button></form>`;
  let list = "";
  if (n.length >= 2) {
    const rs = await rows19();
    const hit = rs.flatMap((c) => c.h.filter((h) => norm19(h.n).includes(n)).map((h) => ({ c, h }))).sort((a, b) => b.h.rv - a.h.rv);
    list = hit.length ? `<p role="status"><b>${esc(t.hsFound(hit.length))}</b></p><div class="tablewrap"><table><thead><tr><th scope="col">${esc(t.hotel)}</th><th scope="col">${esc(t.city)}</th><th scope="col">${esc(t.night)}</th></tr></thead><tbody>${hit.slice(0, 60).map(({ c, h }) => `<tr><td><a href="${hotelLink(L, c, h)}">${esc(h.n)}</a><br><small>${esc(catL(L, h))}${h.sc ? ` · ${num(h.sc, L)}/10` : ""}</small></td><td>${cityA(L, c)}<br><small>${esc(ctry(c, L))}</small></td><td class="num">${eur(h.p, L)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="ans" role="status">${esc(t.hsNone)}</p>`;
  }
  return shell(L, "/hotel-search", t.hsT, t.hsD, form + list);
}

/* ---------- T38.20 is my city covered? ---------- */
async function missingCities(L: Lang, q: URLSearchParams) {
  const t = w38(L); const s = (q.get("q") ?? "").slice(0, 80); const rs = await rows19();
  const form = `<form class="t19f" method="get" action="${P(L, "/missing-cities")}"><label>${esc(t.mcQ)}<br><input name="q" value="${esc(s)}" required autocomplete="off"></label><button class="btn" type="submit">${esc(t.go)}</button></form>`;
  let ans = "";
  if (s.trim()) { const c = await findCity(s); ans = c && norm19(cname(c, L)).startsWith(norm19(s)) ? `<p class="ans" role="status">${esc(t.mcYes(cname(c, L)))} <a href="${P(L, "/" + c.s)}">→</a></p>` : `<p class="ans" role="status">${esc(t.mcNo(s))} <a href="${P(L, "/contact")}?page=${encodeURIComponent(P(L, "/missing-cities"))}">${esc(t.mcHow)}</a></p>`; }
  const by = new Map<string, number>(); for (const c of rs) if (c.cc) by.set(c.cc, (by.get(c.cc) ?? 0) + 1);
  const few = [...by.entries()].sort((a, b) => a[1] - b[1] || regionName(a[0], L).localeCompare(regionName(b[0], L), L)).slice(0, 30);
  const body = `${form}${ans}${ans ? "" : `<p class="help">${esc(t.mcHow)}</p>`}<h2>${esc(t.mcFew)}</h2><ul style="columns:2 220px">${few.map(([cc, n]) => `<li><a href="${P(L, "/city-prices")}?cc=${cc}">${esc(regionName(cc, L))}</a>: ${n}</li>`).join("")}</ul>`;
  return shell(L, "/missing-cities", t.mcT, t.mcD, body);
}

/* ---------- T38.12 widget documentation ---------- */
function widgetPage(L: Lang) {
  const t = w38(L);
  const code = `<iframe src="${SITE}/embed/rome" width="100%" height="400" style="border:0;max-width:720px" loading="lazy" title="Top3Hotels: Rome"></iframe>`;
  const body = `<h2>${esc(t.wgH1)}</h2><p>${esc(t.wgP1)}</p><pre style="white-space:pre-wrap;background:rgba(127,127,127,.12);padding:12px;border-radius:10px;font-size:13px"><code>${esc(code)}</code></pre><h2>${esc(t.wgH2)}</h2><p>${esc(t.wgP2)}</p><h2>${esc(t.wgH3)}</h2><p>${esc(t.wgP3)}</p><h2>${esc(t.wgH4)}</h2><p>${esc(t.wgP4)}</p><h2>${esc(t.wgTry)}</h2><iframe src="/embed/rome" width="100%" height="400" style="border:1px solid var(--line);border-radius:12px;max-width:720px" loading="lazy" title="Top3Hotels: Rome"></iframe>`;
  return shell(L, "/widget", t.wgT, t.wgD, body, false);
}

/* ---------- T38.27: links from a city page to the tools ---------- */
export function cityTools38(L: Lang, slug: string, city: string) {
  const t = w38(L);
  const l = [["/trip-cost?city=" + slug, "💶"], ["/which-area?city=" + slug, "🧭"], ["/best-month?city=" + slug, "☀"], ["/route-planner?s=" + slug + ":3", "🗺"], ["/city-distance?a=" + slug, "📏"]];
  const names: Record<string, string> = { "/trip-cost": "", "/which-area": t.waT, "/best-month": "", "/route-planner": t.rpT, "/city-distance": t.cdT };
  return `<nav class="t38city" aria-label="${esc(t.cityTools)}: ${esc(city)}"><h2>${esc(t.cityTools)}</h2><ul style="list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px 18px">${l.map(([u, i]) => { const k = u!.split("?")[0]!; const n = names[k] || (k === "/trip-cost" ? ({ en: "Trip cost", es: "Coste del viaje", de: "Reisekosten", fr: "Coût du séjour", it: "Costo del viaggio", pt: "Custo da viagem", da: "Rejseomkostninger" } as Record<string, string>)[L] : ({ en: "Best month to go", es: "Mejor mes para ir", de: "Beste Reisezeit", fr: "Meilleur mois pour partir", it: "Mese migliore per andare", pt: "Melhor mês para ir", da: "Bedste måned at rejse" } as Record<string, string>)[L]); return `<li><a href="${P(L, u!)}" rel="nofollow" style="display:inline-block;min-height:24px;padding:4px 0"><span aria-hidden="true">${i}</span> ${esc(n!)}</a></li>`; }).join("")}</ul></nav>`;
}

/* ---------- router ---------- */
export const PATHS38 = ["/city-prices", "/price-map", "/route-planner", "/city-distance", "/budget-finder", "/which-area", "/hotels-with", "/hotel-search", "/missing-cities", "/widget"];
export async function handleT38(p: string, L: Lang, q: URLSearchParams): Promise<Response | null> {
  if (p === "/route-planner.ics" && L === "en") return routeIcs(q);
  if (p === "/city-prices") return out(await cityPrices(L, q), q);
  if (p === "/price-map") return out(await priceMap(L), q);
  if (p === "/route-planner") return out(await routePlanner(L, q), q);
  if (p === "/city-distance") return out(await cityDistance(L, q), q);
  if (p === "/budget-finder") return out(await budgetFinder(L, q), q);
  if (p === "/which-area") return out(await whichArea(L, q), q);
  if (p === "/hotels-with") return out(await hotelsWith(L, q), q);
  if (p === "/hotel-search") return out(await hotelSearch(L, q), q);
  if (p === "/missing-cities") return out(await missingCities(L, q), q);
  if (p === "/widget") return out(await widgetPage(L), q);
  return null;
}
