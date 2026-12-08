/* Tanda 4 (26-nov): city page blocks built only from catalogue data (scores, prices, stars, facility tags,
 * coordinates), OurAirports and ECB reference rates. Nothing here is written by hand per city. */
import type { Lang } from "./i18n";
import C4D from "../generated/city4.json";

export const C4DATA = C4D as unknown as {
  airports: Record<string, { i: string; n: string; la: number; lo: number }>;
  ecb: { date: string; rates: Record<string, number> };
};

/* Country → currency, only for the currencies the ECB publishes (no rate, no line) */
const CUR_BY_CC: Record<string, string> = {
  US: "USD", PR: "USD", JP: "JPY", CZ: "CZK", DK: "DKK", GL: "DKK", FO: "DKK", GB: "GBP", IM: "GBP", JE: "GBP", GG: "GBP",
  HU: "HUF", PL: "PLN", RO: "RON", SE: "SEK", CH: "CHF", LI: "CHF", IS: "ISK", NO: "NOK", TR: "TRY", AU: "AUD", BR: "BRL",
  CA: "CAD", CN: "CNY", HK: "HKD", ID: "IDR", IL: "ILS", IN: "INR", KR: "KRW", MX: "MXN", MY: "MYR", NZ: "NZD", PH: "PHP",
  SG: "SGD", TH: "THB", ZA: "ZAR", BG: "BGN",
};
export function localCurrency(cc?: string) {
  const c = cc ? CUR_BY_CC[cc] : undefined;
  const r = c ? C4DATA.ecb.rates[c] : undefined;
  return c && r ? { cur: c, rate: r, date: C4DATA.ecb.date } : null;
}

type S = {
  sum: (b: string, bp: string, v: string, l: string, five: boolean, ls?: number) => string;
  forWhomH: string;
  fw: { budget: string; value: string; lux: string };
  fwCentre: (d: string) => string;
  fwScore: (s: string, n: string) => string;
  fwStars: (n: number) => string;
  fwHas: (x: string) => string;
  toCentre: string;
  priceH: string;
  priceUp: (a: string, b: string, d: string) => string;
  priceDown: (a: string, b: string, d: string) => string;
  priceDate: (d: string) => string;
  facH: string;
  facNote: string;
  hotel: string;
  refineH: string;
  faqCheap: (c: string) => string;
  faqTop: (c: string) => string;
  faqFive: (c: string) => string;
  faqFiveA: (n: string) => string;
  faqNoFive: (c: string) => string;
  faqCentre: (c: string) => string;
  faqCentreA: (n: string, d: string) => string;
  faqPool: (c: string) => string;
  faqPark: (c: string) => string;
  faqList: (x: string) => string;
  faqNone: string;
  howH: string;
  how: (n: number, lo: string, hi: string) => string;
  carH: string;
  car: string;
  kidsH: string;
  kids: string;
  kidsMore: string;
  photos: (n: number) => string;
  photosAria: (n: number, h: string) => string;
  homonym: (c: string, co: string) => string;
  similarH: (co: string) => string;
  scale: string;
  copy: string;
  copied: string;
  cmp3: string;
  central: string;
  topScore: string;
  twoN: (p: string, d: string) => string;
  walkC: (m: number) => string;
  kmC: (k: string) => string;
  airport: (k: string, n: string, i: string) => string;
  route: string;
  eventsH: (c: string) => string;
  cur: (eur: string, x: string, c: string, d: string) => string;
  nextH: string;
  nextSave: string;
  nextShare: string;
  nextCountry: (c: string) => string;
  saved: string;
  removed: string;
  srcAir: string;
  and: string;
};

export const C4: Record<Lang, S> = {
  en: {
    sum: (b, bp, v, l, five, ls) => `If you want to spend little, ${b}${bp ? ` (${bp} a night)` : ""}. Best balance: ${v}. ${five ? `For a five-star stay, ${l}.` : `For the top of the range, ${l}${ls ? ` (${ls} stars)` : ""}.`}`,
    forWhomH: "Who each one is for",
    fw: { budget: "if price comes first", value: "if you want the most for your money", lux: "if comfort comes first" },
    fwCentre: (d) => `${d} from the centre`,
    fwScore: (s, n) => `${s}/10 from ${n} reviews`,
    fwStars: (n) => `${n} stars`,
    fwHas: (x) => `lists ${x}`,
    toCentre: "To centre",
    priceH: "Price by type",
    priceUp: (a, b, d) => `${b} costs ${d} more a night than ${a}.`,
    priceDown: (a, b, d) => `${b} costs ${d} less a night than ${a}.`,
    priceDate: (d) => `Reference prices checked on ${d}.`,
    facH: "What each hotel lists",
    facNote: "✓ = listed on the hotel's Booking.com page · – = not listed. We only show what the hotel lists.",
    hotel: "Hotel",
    refineH: "Refine the search",
    faqCheap: (c) => `What is the cheapest of the three hotels in ${c}?`,
    faqTop: (c) => `Which of the three hotels in ${c} has the best guest score?`,
    faqFive: (c) => `Is there a five-star hotel among the picks in ${c}?`,
    faqFiveA: (n) => `Yes: ${n}.`,
    faqNoFive: (c) => `Our sample for ${c} had no eligible five-star hotel, so the Luxury pick is a four-star hotel.`,
    faqCentre: (c) => `Which pick is closest to the centre of ${c}?`,
    faqCentreA: (n, d) => `${n}, ${d} from the centre in a straight line.`,
    faqPool: (c) => `Which of the three hotels in ${c} has a pool?`,
    faqPark: (c) => `Which of the three hotels in ${c} has free parking?`,
    faqList: (x) => `${x}, according to the facilities listed on Booking.com.`,
    faqNone: "None of the three lists it on Booking.com.",
    howH: "How we chose these 3",
    how: (n, lo, hi) => `We compared ${n} hotels that Booking.com returned for the same stay. ${n - 3} were left out. The three picks score between ${lo} and ${hi} out of 10.`,
    carH: "Travelling by car",
    car: "These picks list free parking on Booking.com:",
    kidsH: "With children",
    kids: "These picks list family rooms on Booking.com:",
    kidsMore: "More hotels with family rooms",
    photos: (n) => `${n} photos`,
    photosAria: (n, h) => `See ${n} photos of ${h}`,
    homonym: (c, co) => `Looking for ${c} in ${co}?`,
    similarH: (co) => `Cities in ${co} with a similar Best Value price`,
    scale: "Scores are Booking.com guest scores out of 10.",
    copy: "Copy summary",
    copied: "Copied",
    cmp3: "Compare the 3",
    central: "The most central",
    topScore: "Best score of the 3",
    twoN: (p, d) => `About ${p} for 2 nights (price checked ${d})`,
    walkC: (m) => `${m} min walk to the centre`,
    kmC: (k) => `${k} km from the centre`,
    airport: (k, n, i) => `${k} km (${Math.round(Number(k) * 0.621371)} mi) to ${n} (${i})`, // T9.43: miles for US readers on the English page
    route: "Route between the 3 hotels on Google Maps",
    eventsH: (c) => `Events in ${c}`,
    cur: (eur, x, c, d) => `Local currency: ${c}. ${eur} is about ${x} (ECB reference rate of ${d}).`,
    nextH: "Next step",
    nextSave: "Save your favourite",
    nextShare: "Share these 3",
    nextCountry: (c) => `See all cities in ${c}`,
    saved: "Saved",
    removed: "Removed from saved",
    srcAir: "Airport distances: OurAirports (public domain), straight line.",
    and: "and",
  },
  es: {
    sum: (b, bp, v, l, five, ls) => `Si quieres gastar poco, ${b}${bp ? ` (${bp} la noche)` : ""}. Mejor equilibrio: ${v}. ${five ? `Para un 5 estrellas, ${l}.` : `Para lo más alto de la gama, ${l}${ls ? ` (${ls} estrellas)` : ""}.`}`,
    forWhomH: "Para quién es cada una",
    fw: { budget: "si lo primero es el precio", value: "si quieres lo máximo por tu dinero", lux: "si lo primero es la comodidad" },
    fwCentre: (d) => `a ${d} del centro`,
    fwScore: (s, n) => `${s}/10 con ${n} opiniones`,
    fwStars: (n) => `${n} estrellas`,
    fwHas: (x) => `con ${x}`,
    toCentre: "Al centro",
    priceH: "Precio por tipo",
    priceUp: (a, b, d) => `${b} cuesta ${d} más por noche que ${a}.`,
    priceDown: (a, b, d) => `${b} cuesta ${d} menos por noche que ${a}.`,
    priceDate: (d) => `Precios de referencia comprobados el ${d}.`,
    facH: "Qué incluye cada hotel",
    facNote: "✓ = lo indica la página del hotel en Booking.com · – = no lo indica. Solo mostramos lo que el hotel declara.",
    hotel: "Hotel",
    refineH: "Afina la búsqueda",
    faqCheap: (c) => `¿Cuál es el más barato de los tres hoteles de ${c}?`,
    faqTop: (c) => `¿Cuál de los tres hoteles de ${c} tiene mejor nota?`,
    faqFive: (c) => `¿Hay un 5 estrellas entre los elegidos en ${c}?`,
    faqFiveA: (n) => `Sí: ${n}.`,
    faqNoFive: (c) => `En nuestra muestra de ${c} no había un 5 estrellas que cumpliera los requisitos, así que el de lujo es un 4 estrellas.`,
    faqCentre: (c) => `¿Cuál está más cerca del centro de ${c}?`,
    faqCentreA: (n, d) => `${n}, a ${d} del centro en línea recta.`,
    faqPool: (c) => `¿Cuál de los tres hoteles de ${c} tiene piscina?`,
    faqPark: (c) => `¿Cuál de los tres hoteles de ${c} tiene parking gratis?`,
    faqList: (x) => `${x}, según los servicios que indica en Booking.com.`,
    faqNone: "Ninguno de los tres lo indica en Booking.com.",
    howH: "Cómo elegimos estas 3",
    how: (n, lo, hi) => `Comparamos ${n} hoteles que Booking.com devolvió para la misma estancia. Quedaron fuera ${n - 3}. Las tres elegidas tienen entre ${lo} y ${hi} sobre 10.`,
    carH: "Si viajas en coche",
    car: "Estas elegidas indican parking gratis en Booking.com:",
    kidsH: "Con niños",
    kids: "Estas elegidas indican habitaciones familiares en Booking.com:",
    kidsMore: "Más hoteles con habitaciones familiares",
    photos: (n) => `${n} fotos`,
    photosAria: (n, h) => `Ver ${n} fotos de ${h}`,
    homonym: (c, co) => `¿Buscabas ${c} en ${co}?`,
    similarH: (co) => `Ciudades de ${co} con precio calidad-precio parecido`,
    scale: "Las notas son las de los clientes de Booking.com, sobre 10.",
    copy: "Copiar resumen",
    copied: "Copiado",
    cmp3: "Comparar las 3",
    central: "La más céntrica",
    topScore: "Mejor nota de las 3",
    twoN: (p, d) => `Unos ${p} por 2 noches (precio comprobado el ${d})`,
    walkC: (m) => `a ${m} min a pie del centro`,
    kmC: (k) => `a ${k} km del centro`,
    airport: (k, n, i) => `${k} km hasta ${n} (${i})`,
    route: "Ruta entre los 3 hoteles en Google Maps",
    eventsH: (c) => `Eventos en ${c}`,
    cur: (eur, x, c, d) => `Moneda local: ${c}. ${eur} son unos ${x} (tipo de referencia del BCE del ${d}).`,
    nextH: "Siguiente paso",
    nextSave: "Guarda tu favorita",
    nextShare: "Comparte estas 3",
    nextCountry: (c) => `Ver todas las ciudades de ${c}`,
    saved: "Guardado",
    removed: "Quitado de guardados",
    srcAir: "Distancias al aeropuerto: OurAirports (dominio público), en línea recta.",
    and: "y",
  },
  de: {
    sum: (b, bp, v, l, five, ls) => `Wer wenig ausgeben will: ${b}${bp ? ` (${bp} pro Nacht)` : ""}. Bestes Verhältnis: ${v}. ${five ? `Für einen 5-Sterne-Aufenthalt: ${l}.` : `Für das obere Ende: ${l}${ls ? ` (${ls} Sterne)` : ""}.`}`,
    forWhomH: "Für wen sich welches eignet",
    fw: { budget: "wenn der Preis zählt", value: "wenn Sie viel fürs Geld wollen", lux: "wenn Komfort zählt" },
    fwCentre: (d) => `${d} vom Zentrum`,
    fwScore: (s, n) => `${s}/10 aus ${n} Bewertungen`,
    fwStars: (n) => `${n} Sterne`,
    fwHas: (x) => `mit ${x}`,
    toCentre: "Zum Zentrum",
    priceH: "Preis nach Kategorie",
    priceUp: (a, b, d) => `${b} kostet ${d} mehr pro Nacht als ${a}.`,
    priceDown: (a, b, d) => `${b} kostet ${d} weniger pro Nacht als ${a}.`,
    priceDate: (d) => `Referenzpreise geprüft am ${d}.`,
    facH: "Was jedes Hotel angibt",
    facNote: "✓ = auf der Booking.com-Seite des Hotels angegeben · – = nicht angegeben. Wir zeigen nur, was das Hotel angibt.",
    hotel: "Hotel",
    refineH: "Suche verfeinern",
    faqCheap: (c) => `Welches der drei Hotels in ${c} ist am günstigsten?`,
    faqTop: (c) => `Welches der drei Hotels in ${c} hat die beste Bewertung?`,
    faqFive: (c) => `Ist unter den Hotels in ${c} ein 5-Sterne-Hotel?`,
    faqFiveA: (n) => `Ja: ${n}.`,
    faqNoFive: (c) => `In unserer Auswahl für ${c} gab es kein geeignetes 5-Sterne-Hotel, daher ist die Luxuswahl ein 4-Sterne-Hotel.`,
    faqCentre: (c) => `Welches Hotel liegt am nächsten am Zentrum von ${c}?`,
    faqCentreA: (n, d) => `${n}, ${d} Luftlinie vom Zentrum.`,
    faqPool: (c) => `Welches der drei Hotels in ${c} hat einen Pool?`,
    faqPark: (c) => `Welches der drei Hotels in ${c} hat kostenlose Parkplätze?`,
    faqList: (x) => `${x}, laut den Angaben auf Booking.com.`,
    faqNone: "Keines der drei gibt das auf Booking.com an.",
    howH: "So haben wir diese 3 gewählt",
    how: (n, lo, hi) => `Wir haben ${n} Hotels verglichen, die Booking.com für denselben Aufenthalt geliefert hat. ${n - 3} sind ausgeschieden. Die drei liegen zwischen ${lo} und ${hi} von 10.`,
    carH: "Mit dem Auto",
    car: "Diese Hotels geben kostenlose Parkplätze auf Booking.com an:",
    kidsH: "Mit Kindern",
    kids: "Diese Hotels geben Familienzimmer auf Booking.com an:",
    kidsMore: "Weitere Hotels mit Familienzimmern",
    photos: (n) => `${n} Fotos`,
    photosAria: (n, h) => `${n} Fotos von ${h} ansehen`,
    homonym: (c, co) => `Suchen Sie ${c} in ${co}?`,
    similarH: (co) => `Städte in ${co} mit ähnlichem Preis beim Preis-Leistungs-Hotel`,
    scale: "Die Noten sind Gästebewertungen von Booking.com, von 10.",
    copy: "Übersicht kopieren",
    copied: "Kopiert",
    cmp3: "Die 3 vergleichen",
    central: "Am zentralsten",
    topScore: "Beste Note der 3",
    twoN: (p, d) => `Etwa ${p} für 2 Nächte (Preis geprüft am ${d})`,
    walkC: (m) => `${m} Min. zu Fuß ins Zentrum`,
    kmC: (k) => `${k} km vom Zentrum`,
    airport: (k, n, i) => `${k} km bis ${n} (${i})`,
    route: "Route zwischen den 3 Hotels in Google Maps",
    eventsH: (c) => `Veranstaltungen in ${c}`,
    cur: (eur, x, c, d) => `Landeswährung: ${c}. ${eur} sind etwa ${x} (EZB-Referenzkurs vom ${d}).`,
    nextH: "Nächster Schritt",
    nextSave: "Favoriten merken",
    nextShare: "Diese 3 teilen",
    nextCountry: (c) => `Alle Städte in ${c}`,
    saved: "Gemerkt",
    removed: "Aus der Merkliste entfernt",
    srcAir: "Entfernung zum Flughafen: OurAirports (gemeinfrei), Luftlinie.",
    and: "und",
  },
  fr: {
    sum: (b, bp, v, l, five, ls) => `Pour dépenser peu : ${b}${bp ? ` (${bp} la nuit)` : ""}. Meilleur équilibre : ${v}. ${five ? `Pour un 5 étoiles : ${l}.` : `Pour le haut de gamme : ${l}${ls ? ` (${ls} étoiles)` : ""}.`}`,
    forWhomH: "Pour qui est chaque hôtel",
    fw: { budget: "si le prix passe avant tout", value: "si vous voulez le plus pour votre argent", lux: "si le confort passe avant tout" },
    fwCentre: (d) => `à ${d} du centre`,
    fwScore: (s, n) => `${s}/10 sur ${n} avis`,
    fwStars: (n) => `${n} étoiles`,
    fwHas: (x) => `avec ${x}`,
    toCentre: "Au centre",
    priceH: "Prix par catégorie",
    priceUp: (a, b, d) => `${b} coûte ${d} de plus par nuit que ${a}.`,
    priceDown: (a, b, d) => `${b} coûte ${d} de moins par nuit que ${a}.`,
    priceDate: (d) => `Prix de référence vérifiés le ${d}.`,
    facH: "Ce que propose chaque hôtel",
    facNote: "✓ = indiqué sur la page Booking.com de l'hôtel · – = non indiqué. Nous ne montrons que ce que l'hôtel indique.",
    hotel: "Hôtel",
    refineH: "Affiner la recherche",
    faqCheap: (c) => `Quel est le moins cher des trois hôtels à ${c} ?`,
    faqTop: (c) => `Lequel des trois hôtels à ${c} a la meilleure note ?`,
    faqFive: (c) => `Y a-t-il un 5 étoiles parmi les hôtels choisis à ${c} ?`,
    faqFiveA: (n) => `Oui : ${n}.`,
    faqNoFive: (c) => `Notre échantillon pour ${c} ne comptait aucun 5 étoiles éligible : le choix luxe est donc un 4 étoiles.`,
    faqCentre: (c) => `Quel hôtel est le plus proche du centre de ${c} ?`,
    faqCentreA: (n, d) => `${n}, à ${d} du centre à vol d'oiseau.`,
    faqPool: (c) => `Lequel des trois hôtels à ${c} a une piscine ?`,
    faqPark: (c) => `Lequel des trois hôtels à ${c} a un parking gratuit ?`,
    faqList: (x) => `${x}, d'après les équipements indiqués sur Booking.com.`,
    faqNone: "Aucun des trois ne l'indique sur Booking.com.",
    howH: "Comment nous avons choisi ces 3",
    how: (n, lo, hi) => `Nous avons comparé ${n} hôtels renvoyés par Booking.com pour le même séjour. ${n - 3} ont été écartés. Les trois choisis ont entre ${lo} et ${hi} sur 10.`,
    carH: "En voiture",
    car: "Ces hôtels indiquent un parking gratuit sur Booking.com :",
    kidsH: "Avec des enfants",
    kids: "Ces hôtels indiquent des chambres familiales sur Booking.com :",
    kidsMore: "Plus d'hôtels avec chambres familiales",
    photos: (n) => `${n} photos`,
    photosAria: (n, h) => `Voir ${n} photos de ${h}`,
    homonym: (c, co) => `Vous cherchiez ${c} (${co}) ?`,
    similarH: (co) => `Villes de ${co} au prix qualité-prix proche`,
    scale: "Les notes sont celles des clients de Booking.com, sur 10.",
    copy: "Copier le résumé",
    copied: "Copié",
    cmp3: "Comparer les 3",
    central: "Le plus central",
    topScore: "Meilleure note des 3",
    twoN: (p, d) => `Environ ${p} pour 2 nuits (prix vérifié le ${d})`,
    walkC: (m) => `à ${m} min à pied du centre`,
    kmC: (k) => `à ${k} km du centre`,
    airport: (k, n, i) => `${k} km jusqu'à ${n} (${i})`,
    route: "Itinéraire entre les 3 hôtels sur Google Maps",
    eventsH: (c) => `Événements à ${c}`,
    cur: (eur, x, c, d) => `Monnaie locale : ${c}. ${eur} font environ ${x} (taux de référence de la BCE du ${d}).`,
    nextH: "Étape suivante",
    nextSave: "Enregistrez votre favori",
    nextShare: "Partagez ces 3",
    nextCountry: (c) => `Toutes les villes : ${c}`,
    saved: "Enregistré",
    removed: "Retiré des favoris",
    srcAir: "Distances à l'aéroport : OurAirports (domaine public), à vol d'oiseau.",
    and: "et",
  },
  it: {
    sum: (b, bp, v, l, five, ls) => `Se vuoi spendere poco: ${b}${bp ? ` (${bp} a notte)` : ""}. Miglior equilibrio: ${v}. ${five ? `Per un 5 stelle: ${l}.` : `Per la fascia più alta: ${l}${ls ? ` (${ls} stelle)` : ""}.`}`,
    forWhomH: "Per chi è ciascuno",
    fw: { budget: "se conta prima il prezzo", value: "se vuoi il massimo per quello che spendi", lux: "se conta prima il comfort" },
    fwCentre: (d) => `a ${d} dal centro`,
    fwScore: (s, n) => `${s}/10 su ${n} recensioni`,
    fwStars: (n) => `${n} stelle`,
    fwHas: (x) => `con ${x}`,
    toCentre: "Al centro",
    priceH: "Prezzo per tipo",
    priceUp: (a, b, d) => `${b} costa ${d} in più a notte rispetto a ${a}.`,
    priceDown: (a, b, d) => `${b} costa ${d} in meno a notte rispetto a ${a}.`,
    priceDate: (d) => `Prezzi di riferimento verificati il ${d}.`,
    facH: "Cosa offre ogni hotel",
    facNote: "✓ = indicato nella pagina Booking.com dell'hotel · – = non indicato. Mostriamo solo ciò che l'hotel dichiara.",
    hotel: "Hotel",
    refineH: "Affina la ricerca",
    faqCheap: (c) => `Qual è il più economico dei tre hotel di ${c}?`,
    faqTop: (c) => `Quale dei tre hotel di ${c} ha il voto migliore?`,
    faqFive: (c) => `C'è un 5 stelle tra gli hotel scelti a ${c}?`,
    faqFiveA: (n) => `Sì: ${n}.`,
    faqNoFive: (c) => `Nel nostro campione per ${c} non c'era un 5 stelle idoneo, quindi la scelta di lusso è un 4 stelle.`,
    faqCentre: (c) => `Quale hotel è più vicino al centro di ${c}?`,
    faqCentreA: (n, d) => `${n}, a ${d} dal centro in linea d'aria.`,
    faqPool: (c) => `Quale dei tre hotel di ${c} ha la piscina?`,
    faqPark: (c) => `Quale dei tre hotel di ${c} ha il parcheggio gratuito?`,
    faqList: (x) => `${x}, secondo i servizi indicati su Booking.com.`,
    faqNone: "Nessuno dei tre lo indica su Booking.com.",
    howH: "Come abbiamo scelto questi 3",
    how: (n, lo, hi) => `Abbiamo confrontato ${n} hotel restituiti da Booking.com per lo stesso soggiorno. ${n - 3} sono stati esclusi. I tre scelti hanno tra ${lo} e ${hi} su 10.`,
    carH: "Se viaggi in auto",
    car: "Questi hotel indicano il parcheggio gratuito su Booking.com:",
    kidsH: "Con bambini",
    kids: "Questi hotel indicano camere familiari su Booking.com:",
    kidsMore: "Altri hotel con camere familiari",
    photos: (n) => `${n} foto`,
    photosAria: (n, h) => `Vedi ${n} foto di ${h}`,
    homonym: (c, co) => `Cercavi ${c} in ${co}?`,
    similarH: (co) => `Città di ${co} con prezzo qualità-prezzo simile`,
    scale: "I voti sono quelli degli ospiti di Booking.com, su 10.",
    copy: "Copia il riepilogo",
    copied: "Copiato",
    cmp3: "Confronta i 3",
    central: "Il più centrale",
    topScore: "Voto migliore dei 3",
    twoN: (p, d) => `Circa ${p} per 2 notti (prezzo verificato il ${d})`,
    walkC: (m) => `a ${m} min a piedi dal centro`,
    kmC: (k) => `a ${k} km dal centro`,
    airport: (k, n, i) => `${k} km da ${n} (${i})`,
    route: "Percorso tra i 3 hotel su Google Maps",
    eventsH: (c) => `Eventi a ${c}`,
    cur: (eur, x, c, d) => `Valuta locale: ${c}. ${eur} sono circa ${x} (tasso di riferimento BCE del ${d}).`,
    nextH: "Prossimo passo",
    nextSave: "Salva il tuo preferito",
    nextShare: "Condividi questi 3",
    nextCountry: (c) => `Tutte le città: ${c}`,
    saved: "Salvato",
    removed: "Rimosso dai salvati",
    srcAir: "Distanze dall'aeroporto: OurAirports (pubblico dominio), in linea d'aria.",
    and: "e",
  },
  pt: {
    sum: (b, bp, v, l, five, ls) => `Para gastar pouco: ${b}${bp ? ` (${bp} por noite)` : ""}. Melhor equilíbrio: ${v}. ${five ? `Para um 5 estrelas: ${l}.` : `Para o topo de gama: ${l}${ls ? ` (${ls} estrelas)` : ""}.`}`,
    forWhomH: "Para quem é cada um",
    fw: { budget: "se o preço vem primeiro", value: "se quer o máximo pelo seu dinheiro", lux: "se o conforto vem primeiro" },
    fwCentre: (d) => `a ${d} do centro`,
    fwScore: (s, n) => `${s}/10 em ${n} avaliações`,
    fwStars: (n) => `${n} estrelas`,
    fwHas: (x) => `com ${x}`,
    toCentre: "Ao centro",
    priceH: "Preço por tipo",
    priceUp: (a, b, d) => `${b} custa mais ${d} por noite do que ${a}.`,
    priceDown: (a, b, d) => `${b} custa menos ${d} por noite do que ${a}.`,
    priceDate: (d) => `Preços de referência verificados a ${d}.`,
    facH: "O que cada hotel inclui",
    facNote: "✓ = indicado na página do hotel no Booking.com · – = não indicado. Só mostramos o que o hotel declara.",
    hotel: "Hotel",
    refineH: "Refinar a pesquisa",
    faqCheap: (c) => `Qual é o mais barato dos três hotéis de ${c}?`,
    faqTop: (c) => `Qual dos três hotéis de ${c} tem a melhor nota?`,
    faqFive: (c) => `Há um 5 estrelas entre os escolhidos em ${c}?`,
    faqFiveA: (n) => `Sim: ${n}.`,
    faqNoFive: (c) => `A nossa amostra de ${c} não tinha um 5 estrelas elegível, por isso a opção de luxo é um 4 estrelas.`,
    faqCentre: (c) => `Qual fica mais perto do centro de ${c}?`,
    faqCentreA: (n, d) => `${n}, a ${d} do centro em linha reta.`,
    faqPool: (c) => `Qual dos três hotéis de ${c} tem piscina?`,
    faqPark: (c) => `Qual dos três hotéis de ${c} tem estacionamento gratuito?`,
    faqList: (x) => `${x}, segundo os serviços indicados no Booking.com.`,
    faqNone: "Nenhum dos três o indica no Booking.com.",
    howH: "Como escolhemos estes 3",
    how: (n, lo, hi) => `Comparámos ${n} hotéis que o Booking.com devolveu para a mesma estadia. Ficaram de fora ${n - 3}. Os três escolhidos têm entre ${lo} e ${hi} em 10.`,
    carH: "Se viaja de carro",
    car: "Estes hotéis indicam estacionamento gratuito no Booking.com:",
    kidsH: "Com crianças",
    kids: "Estes hotéis indicam quartos familiares no Booking.com:",
    kidsMore: "Mais hotéis com quartos familiares",
    photos: (n) => `${n} fotos`,
    photosAria: (n, h) => `Ver ${n} fotos de ${h}`,
    homonym: (c, co) => `Procurava ${c} em ${co}?`,
    similarH: (co) => `Cidades de ${co} com preço qualidade-preço semelhante`,
    scale: "As notas são dos hóspedes do Booking.com, em 10.",
    copy: "Copiar resumo",
    copied: "Copiado",
    cmp3: "Comparar os 3",
    central: "O mais central",
    topScore: "Melhor nota dos 3",
    twoN: (p, d) => `Cerca de ${p} por 2 noites (preço verificado a ${d})`,
    walkC: (m) => `a ${m} min a pé do centro`,
    kmC: (k) => `a ${k} km do centro`,
    airport: (k, n, i) => `${k} km até ${n} (${i})`,
    route: "Percurso entre os 3 hotéis no Google Maps",
    eventsH: (c) => `Eventos em ${c}`,
    cur: (eur, x, c, d) => `Moeda local: ${c}. ${eur} são cerca de ${x} (taxa de referência do BCE de ${d}).`,
    nextH: "Próximo passo",
    nextSave: "Guarde o seu favorito",
    nextShare: "Partilhe estes 3",
    nextCountry: (c) => `Todas as cidades: ${c}`,
    saved: "Guardado",
    removed: "Removido dos guardados",
    srcAir: "Distâncias ao aeroporto: OurAirports (domínio público), em linha reta.",
    and: "e",
  },
  da: {
    sum: (b, bp, v, l, five, ls) => `Vil du bruge mindst muligt: ${b}${bp ? ` (${bp} pr. nat)` : ""}. Bedste balance: ${v}. ${five ? `Til et 5-stjernet ophold: ${l}.` : `Til den øverste ende: ${l}${ls ? ` (${ls} stjerner)` : ""}.`}`,
    forWhomH: "Hvem hvert hotel passer til",
    fw: { budget: "hvis prisen kommer først", value: "hvis du vil have mest for pengene", lux: "hvis komforten kommer først" },
    fwCentre: (d) => `${d} fra centrum`,
    fwScore: (s, n) => `${s}/10 fra ${n} anmeldelser`,
    fwStars: (n) => `${n} stjerner`,
    fwHas: (x) => `med ${x}`,
    toCentre: "Til centrum",
    priceH: "Pris efter type",
    priceUp: (a, b, d) => `${b} koster ${d} mere pr. nat end ${a}.`,
    priceDown: (a, b, d) => `${b} koster ${d} mindre pr. nat end ${a}.`,
    priceDate: (d) => `Referencepriser tjekket ${d}.`,
    facH: "Hvad hvert hotel oplyser",
    facNote: "✓ = oplyst på hotellets Booking.com-side · – = ikke oplyst. Vi viser kun, hvad hotellet oplyser.",
    hotel: "Hotel",
    refineH: "Indsnævr søgningen",
    faqCheap: (c) => `Hvilket af de tre hoteller i ${c} er billigst?`,
    faqTop: (c) => `Hvilket af de tre hoteller i ${c} har den bedste karakter?`,
    faqFive: (c) => `Er der et 5-stjernet hotel blandt valgene i ${c}?`,
    faqFiveA: (n) => `Ja: ${n}.`,
    faqNoFive: (c) => `Vores udvalg for ${c} havde intet egnet 5-stjernet hotel, så luksusvalget er et 4-stjernet hotel.`,
    faqCentre: (c) => `Hvilket hotel ligger tættest på centrum af ${c}?`,
    faqCentreA: (n, d) => `${n}, ${d} fra centrum i luftlinje.`,
    faqPool: (c) => `Hvilket af de tre hoteller i ${c} har pool?`,
    faqPark: (c) => `Hvilket af de tre hoteller i ${c} har gratis parkering?`,
    faqList: (x) => `${x}, ifølge faciliteterne på Booking.com.`,
    faqNone: "Ingen af de tre oplyser det på Booking.com.",
    howH: "Sådan valgte vi disse 3",
    how: (n, lo, hi) => `Vi sammenlignede ${n} hoteller, som Booking.com viste for samme ophold. ${n - 3} blev fravalgt. De tre valgte har mellem ${lo} og ${hi} ud af 10.`,
    carH: "Hvis du kører i bil",
    car: "Disse hoteller oplyser gratis parkering på Booking.com:",
    kidsH: "Med børn",
    kids: "Disse hoteller oplyser familieværelser på Booking.com:",
    kidsMore: "Flere hoteller med familieværelser",
    photos: (n) => `${n} fotos`,
    photosAria: (n, h) => `Se ${n} fotos af ${h}`,
    homonym: (c, co) => `Leder du efter ${c} i ${co}?`,
    similarH: (co) => `Byer i ${co} med lignende pris for mest for pengene`,
    scale: "Karaktererne er gæsternes karakterer på Booking.com, ud af 10.",
    copy: "Kopiér oversigt",
    copied: "Kopieret",
    cmp3: "Sammenlign de 3",
    central: "Mest centralt",
    topScore: "Bedste karakter af de 3",
    twoN: (p, d) => `Omkring ${p} for 2 nætter (pris tjekket ${d})`,
    walkC: (m) => `${m} min. gang til centrum`,
    kmC: (k) => `${k} km fra centrum`,
    airport: (k, n, i) => `${k} km til ${n} (${i})`,
    route: "Rute mellem de 3 hoteller i Google Maps",
    eventsH: (c) => `Begivenheder i ${c}`,
    cur: (eur, x, c, d) => `Lokal valuta: ${c}. ${eur} er omkring ${x} (ECB-referencekurs fra ${d}).`,
    nextH: "Næste skridt",
    nextSave: "Gem din favorit",
    nextShare: "Del disse 3",
    nextCountry: (c) => `Alle byer i ${c}`,
    saved: "Gemt",
    removed: "Fjernet fra gemte",
    srcAir: "Afstand til lufthavn: OurAirports (public domain), i luftlinje.",
    and: "og",
  },
};

/* Small styles for the new blocks (tables reuse the site table style) */
export const C4_CSS = `.c4sum{font-size:17px;line-height:1.5;margin:10px 0 4px;max-width:820px}.c4fw ul{list-style:none;padding:0;margin:0;display:grid;gap:8px}.c4fw li{padding:10px 14px;border-radius:12px;background:var(--soft,#f5f3ef)}.c4fw li b{margin-right:6px}
.c4lbl{display:inline-block;width:max-content;max-width:100%;align-self:flex-start;font-size:12px;font-weight:700;padding:3px 8px;border-radius:999px;background:#0f3d2e;color:#fff;margin:0 6px 6px 0}.c4lbl.sc{background:#7a3d00}
.c4ph{position:absolute;right:12px;top:64px;z-index:3;font:600 13px system-ui;background:rgba(0,0,0,.72);color:#fff;border:0;border-radius:999px;padding:8px 12px;min-height:36px;cursor:pointer}.c4ph:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}
td.win{font-weight:700;background:rgba(31,122,90,.12)}.c4fac td,.c4fac th{text-align:center}.c4fac td:first-child,.c4fac th:first-child{text-align:left}
.c4row{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}.c4row a,.c4row button{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line,#ddd);background:var(--card,#fff);color:inherit;font:600 14px system-ui;text-decoration:none;cursor:pointer}
.c4hom{margin:8px 0;padding:10px 14px;border-radius:12px;border:1px dashed var(--line,#ccc);font-size:15px}.c4dist{font-size:13px;color:var(--muted,#666);margin:4px 0 0}.c4cmp{display:none}@media (max-width:760px){.c4cmp{display:flex}}
.c4flag{margin-right:4px}.c4live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
@media (max-width:420px){.hero h1{font-size:clamp(28px,8.4vw,40px);overflow-wrap:anywhere;hyphens:auto}}`;

/* Copy summary + aria-live for the save heart + photo counter opening the gallery (focus returns on close) */
export const C4_JS = `<script>(function(){var lv=document.createElement('span');lv.className='c4live';lv.setAttribute('aria-live','polite');document.body.appendChild(lv);
document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('[data-c4copy]');if(c){e.preventDefault();var t=c.getAttribute('data-c4copy');var ok=function(){var o=c.textContent;c.textContent='✓ '+c.getAttribute('data-done');lv.textContent=c.getAttribute('data-done');setTimeout(function(){c.textContent=o},1800)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok).catch(function(){});return}
var f=e.target.closest&&e.target.closest('[data-fav]');if(f){setTimeout(function(){lv.textContent=f.getAttribute('aria-pressed')==='true'?lv.getAttribute('data-s')||'':lv.getAttribute('data-r')||''},50)}
var p=e.target.closest&&e.target.closest('[data-c4ph]');if(p){e.preventDefault();e.stopPropagation();var m=p.closest('.media'),g=[];try{g=JSON.parse(m.getAttribute('data-gallery')||'[]')}catch(_){}if(!g.length)return;var i=0,d=document.createElement('div');d.className='lb';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',p.getAttribute('aria-label'));d.innerHTML='<img alt="" referrerpolicy="no-referrer"><span class="cnt"></span><button class="x" aria-label="✕">✕</button>'+(g.length>1?'<button class="nav prev" aria-label="‹">‹</button><button class="nav next" aria-label="›">›</button>':'');var big=d.querySelector('img'),cnt=d.querySelector('.cnt');var show=function(k){i=(k+g.length)%g.length;big.src=g[i];cnt.textContent=(i+1)+' / '+g.length};show(0);var close=function(){d.remove();document.removeEventListener('keydown',key);p.focus()};var key=function(ev){if(ev.key==='Escape')close();if(ev.key==='ArrowRight')show(i+1);if(ev.key==='ArrowLeft')show(i-1);if(ev.key==='Tab'){var b=d.querySelectorAll('button');if(!b.length)return;var a=b[0],z=b[b.length-1];if(ev.shiftKey&&document.activeElement===a){ev.preventDefault();z.focus()}else if(!ev.shiftKey&&document.activeElement===z){ev.preventDefault();a.focus()}}};document.addEventListener('keydown',key);d.addEventListener('click',function(ev){if(ev.target.closest('.next'))show(i+1);else if(ev.target.closest('.prev'))show(i-1);else if(ev.target===d||ev.target.closest('.x'))close()});var x0=null;d.addEventListener('touchstart',function(ev){x0=ev.touches[0].clientX},{passive:true});d.addEventListener('touchend',function(ev){if(x0===null)return;var dx=ev.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)show(i+(dx<0?1:-1));x0=null});document.body.appendChild(d);d.querySelector('.x').focus()}},true);
var sl=document.querySelector('[data-c4live]');if(sl){lv.setAttribute('data-s',sl.getAttribute('data-s'));lv.setAttribute('data-r',sl.getAttribute('data-r'))}})();</script>`;

/* Hotel pages (T5, advanced in T4 run): key data, data-only FAQ, address tools, badge, report link */
type H4 = {
  keyH: string; type: string; stars: string; score: string; reviews: string; area: string; centre: string; airport: string;
  starsChip: (n: number) => string; copyAddr: string; copied: string; mapOpen: string;
  qStars: (h: string) => string; aStars: (h: string, n: number) => string;
  qScore: (h: string) => string; aScore: (h: string, s: string, n: string) => string;
  qCentre: (h: string, c: string) => string; aCentre: (d: string) => string;
  qPark: (h: string) => string; qPets: (h: string) => string; yes: (x: string) => string; no: string;
  badgeH: string; badge: string; report: string; dataNote: string;
};
export const H4: Record<Lang, H4> = {
  en: { keyH: "Key data", type: "Pick type", stars: "Stars", score: "Guest score", reviews: "Reviews", area: "Area", centre: "To the centre", airport: "Main airport",
    starsChip: (n) => `${n}-star hotel`, copyAddr: "Copy address", copied: "Copied", mapOpen: "Open in Google Maps",
    qStars: (h) => `How many stars does ${h} have?`, aStars: (h, n) => `${h} is listed as a ${n}-star hotel on Booking.com.`,
    qScore: (h) => `What is the guest score of ${h}?`, aScore: (h, s, n) => `${s}/10 on Booking.com${n ? `, from ${n} reviews` : ""}.`,
    qCentre: (h, c) => `How far is ${h} from the centre of ${c}?`, aCentre: (d) => `${d} in a straight line.`,
    qPark: (h) => `Does ${h} have free parking?`, qPets: (h) => `Does ${h} allow pets?`, yes: (x) => `Yes, the hotel lists ${x} on Booking.com. Check the conditions before you book.`, no: "The hotel does not list it on Booking.com.",
    badgeH: "For this hotel", badge: "This hotel can show the official Top3Hotels badge for its pick.", report: "Report an error on this page", dataNote: "Straight-line distances. Airports: OurAirports (public domain)." },
  es: { keyH: "Datos clave", type: "Tipo de elección", stars: "Estrellas", score: "Nota", reviews: "Opiniones", area: "Zona", centre: "Al centro", airport: "Aeropuerto principal",
    starsChip: (n) => `Hotel de ${n} estrellas`, copyAddr: "Copiar dirección", copied: "Copiada", mapOpen: "Abrir en Google Maps",
    qStars: (h) => `¿Cuántas estrellas tiene ${h}?`, aStars: (h, n) => `${h} figura como hotel de ${n} estrellas en Booking.com.`,
    qScore: (h) => `¿Qué nota tiene ${h}?`, aScore: (h, s, n) => `${s}/10 en Booking.com${n ? `, con ${n} opiniones` : ""}.`,
    qCentre: (h, c) => `¿A qué distancia del centro de ${c} está ${h}?`, aCentre: (d) => `${d} en línea recta.`,
    qPark: (h) => `¿Tiene ${h} parking gratis?`, qPets: (h) => `¿Admite mascotas ${h}?`, yes: (x) => `Sí, el hotel indica ${x} en Booking.com. Revisa las condiciones antes de reservar.`, no: "El hotel no lo indica en Booking.com.",
    badgeH: "Para este hotel", badge: "Este hotel puede mostrar la insignia oficial de Top3Hotels de su elección.", report: "Informar de un error en esta página", dataNote: "Distancias en línea recta. Aeropuertos: OurAirports (dominio público)." },
  de: { keyH: "Eckdaten", type: "Art der Empfehlung", stars: "Sterne", score: "Gästenote", reviews: "Bewertungen", area: "Lage", centre: "Zum Zentrum", airport: "Wichtigster Flughafen",
    starsChip: (n) => `${n}-Sterne-Hotel`, copyAddr: "Adresse kopieren", copied: "Kopiert", mapOpen: "In Google Maps öffnen",
    qStars: (h) => `Wie viele Sterne hat ${h}?`, aStars: (h, n) => `${h} ist auf Booking.com als ${n}-Sterne-Hotel gelistet.`,
    qScore: (h) => `Welche Gästenote hat ${h}?`, aScore: (h, s, n) => `${s}/10 auf Booking.com${n ? `, aus ${n} Bewertungen` : ""}.`,
    qCentre: (h, c) => `Wie weit ist ${h} vom Zentrum von ${c} entfernt?`, aCentre: (d) => `${d} Luftlinie.`,
    qPark: (h) => `Hat ${h} kostenlose Parkplätze?`, qPets: (h) => `Sind Haustiere in ${h} erlaubt?`, yes: (x) => `Ja, das Hotel gibt auf Booking.com ${x} an. Prüfen Sie die Bedingungen vor der Buchung.`, no: "Das Hotel gibt das auf Booking.com nicht an.",
    badgeH: "Für dieses Hotel", badge: "Dieses Hotel kann das offizielle Top3Hotels-Abzeichen seiner Empfehlung zeigen.", report: "Fehler auf dieser Seite melden", dataNote: "Entfernungen in Luftlinie. Flughäfen: OurAirports (gemeinfrei)." },
  fr: { keyH: "Données clés", type: "Type de choix", stars: "Étoiles", score: "Note", reviews: "Avis", area: "Quartier", centre: "Au centre", airport: "Aéroport principal",
    starsChip: (n) => `Hôtel ${n} étoiles`, copyAddr: "Copier l'adresse", copied: "Copiée", mapOpen: "Ouvrir dans Google Maps",
    qStars: (h) => `Combien d'étoiles a ${h} ?`, aStars: (h, n) => `${h} est classé ${n} étoiles sur Booking.com.`,
    qScore: (h) => `Quelle est la note de ${h} ?`, aScore: (h, s, n) => `${s}/10 sur Booking.com${n ? `, sur ${n} avis` : ""}.`,
    qCentre: (h, c) => `À quelle distance du centre de ${c} se trouve ${h} ?`, aCentre: (d) => `${d} à vol d'oiseau.`,
    qPark: (h) => `${h} a-t-il un parking gratuit ?`, qPets: (h) => `${h} accepte-t-il les animaux ?`, yes: (x) => `Oui, l'hôtel indique ${x} sur Booking.com. Vérifiez les conditions avant de réserver.`, no: "L'hôtel ne l'indique pas sur Booking.com.",
    badgeH: "Pour cet hôtel", badge: "Cet hôtel peut afficher le badge officiel Top3Hotels de son choix.", report: "Signaler une erreur sur cette page", dataNote: "Distances à vol d'oiseau. Aéroports : OurAirports (domaine public)." },
  it: { keyH: "Dati chiave", type: "Tipo di scelta", stars: "Stelle", score: "Voto", reviews: "Recensioni", area: "Zona", centre: "Al centro", airport: "Aeroporto principale",
    starsChip: (n) => `Hotel a ${n} stelle`, copyAddr: "Copia indirizzo", copied: "Copiato", mapOpen: "Apri in Google Maps",
    qStars: (h) => `Quante stelle ha ${h}?`, aStars: (h, n) => `${h} è indicato come hotel a ${n} stelle su Booking.com.`,
    qScore: (h) => `Che voto ha ${h}?`, aScore: (h, s, n) => `${s}/10 su Booking.com${n ? `, su ${n} recensioni` : ""}.`,
    qCentre: (h, c) => `Quanto dista ${h} dal centro di ${c}?`, aCentre: (d) => `${d} in linea d'aria.`,
    qPark: (h) => `${h} ha il parcheggio gratuito?`, qPets: (h) => `${h} accetta animali?`, yes: (x) => `Sì, l'hotel indica ${x} su Booking.com. Verifica le condizioni prima di prenotare.`, no: "L'hotel non lo indica su Booking.com.",
    badgeH: "Per questo hotel", badge: "Questo hotel può mostrare il badge ufficiale Top3Hotels della sua scelta.", report: "Segnala un errore in questa pagina", dataNote: "Distanze in linea d'aria. Aeroporti: OurAirports (pubblico dominio)." },
  pt: { keyH: "Dados principais", type: "Tipo de escolha", stars: "Estrelas", score: "Nota", reviews: "Avaliações", area: "Zona", centre: "Ao centro", airport: "Aeroporto principal",
    starsChip: (n) => `Hotel de ${n} estrelas`, copyAddr: "Copiar morada", copied: "Copiada", mapOpen: "Abrir no Google Maps",
    qStars: (h) => `Quantas estrelas tem ${h}?`, aStars: (h, n) => `${h} aparece como hotel de ${n} estrelas no Booking.com.`,
    qScore: (h) => `Que nota tem ${h}?`, aScore: (h, s, n) => `${s}/10 no Booking.com${n ? `, com ${n} avaliações` : ""}.`,
    qCentre: (h, c) => `A que distância do centro de ${c} fica ${h}?`, aCentre: (d) => `${d} em linha reta.`,
    qPark: (h) => `${h} tem estacionamento gratuito?`, qPets: (h) => `${h} aceita animais?`, yes: (x) => `Sim, o hotel indica ${x} no Booking.com. Confirme as condições antes de reservar.`, no: "O hotel não o indica no Booking.com.",
    badgeH: "Para este hotel", badge: "Este hotel pode mostrar o selo oficial Top3Hotels da sua escolha.", report: "Comunicar um erro nesta página", dataNote: "Distâncias em linha reta. Aeroportos: OurAirports (domínio público)." },
  da: { keyH: "Nøgletal", type: "Type valg", stars: "Stjerner", score: "Karakter", reviews: "Anmeldelser", area: "Område", centre: "Til centrum", airport: "Vigtigste lufthavn",
    starsChip: (n) => `${n}-stjernet hotel`, copyAddr: "Kopiér adresse", copied: "Kopieret", mapOpen: "Åbn i Google Maps",
    qStars: (h) => `Hvor mange stjerner har ${h}?`, aStars: (h, n) => `${h} står som ${n}-stjernet hotel på Booking.com.`,
    qScore: (h) => `Hvilken karakter har ${h}?`, aScore: (h, s, n) => `${s}/10 på Booking.com${n ? `, fra ${n} anmeldelser` : ""}.`,
    qCentre: (h, c) => `Hvor langt ligger ${h} fra centrum af ${c}?`, aCentre: (d) => `${d} i luftlinje.`,
    qPark: (h) => `Har ${h} gratis parkering?`, qPets: (h) => `Må man have kæledyr med på ${h}?`, yes: (x) => `Ja, hotellet oplyser ${x} på Booking.com. Tjek betingelserne før du booker.`, no: "Hotellet oplyser det ikke på Booking.com.",
    badgeH: "For dette hotel", badge: "Dette hotel kan vise det officielle Top3Hotels-mærke for sit valg.", report: "Meld en fejl på denne side", dataNote: "Afstande i luftlinje. Lufthavne: OurAirports (public domain)." },
};

/* Country flag emoji from ISO code (decorative) */
export const flag = (cc?: string) =>
  cc && /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "";
