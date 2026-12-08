/**
 * T7.39 (26-nov): the "Why this pick" lines of the city cards come from the catalogue in English.
 * The common sentence patterns (about 98% of the lines) are rebuilt in the page language with the same
 * numbers; anything that does not match a pattern is left as it is (never guessed).
 */
import type { Lang } from "./i18n";
// T20.11 (27-nov): the 404 hand-written override reasons (src/generated/overrides.json), translated faithfully into 6 languages
import OVR from "../generated/override-reasons-i18n.json";
const OV = OVR as Record<string, Partial<Record<Lang, string>>>;

const LOC: Record<string, string> = { es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
const num = (s: string, L: string) => {
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n.toLocaleString(LOC[L], { maximumFractionDigits: 2 }) : s;
};
const dec = (s: string, L: string) => (L === "en" ? s : s.replace(".", ","));

const FAC: Record<string, Record<string, string>> = {
  "Free Wi-Fi": { es: "Wi-Fi gratis", de: "Kostenloses WLAN", fr: "Wi-Fi gratuit", it: "Wi-Fi gratuito", pt: "Wi-Fi grátis", da: "Gratis wi-fi" },
  "Air conditioning": { es: "Aire acondicionado", de: "Klimaanlage", fr: "Climatisation", it: "Aria condizionata", pt: "Ar condicionado", da: "Aircondition" },
  "Family rooms": { es: "Habitaciones familiares", de: "Familienzimmer", fr: "Chambres familiales", it: "Camere familiari", pt: "Quartos familiares", da: "Familieværelser" },
  Restaurant: { es: "Restaurante", de: "Restaurant", fr: "Restaurant", it: "Ristorante", pt: "Restaurante", da: "Restaurant" },
  Terrace: { es: "Terraza", de: "Terrasse", fr: "Terrasse", it: "Terrazza", pt: "Terraço", da: "Terrasse" },
  Gym: { es: "Gimnasio", de: "Fitnessraum", fr: "Salle de sport", it: "Palestra", pt: "Ginásio", da: "Fitnesscenter" },
  Pool: { es: "Piscina", de: "Pool", fr: "Piscine", it: "Piscina", pt: "Piscina", da: "Pool" },
  "Swimming pool": { es: "Piscina", de: "Schwimmbad", fr: "Piscine", it: "Piscina", pt: "Piscina", da: "Swimmingpool" },
  "Free parking": { es: "Parking gratis", de: "Kostenlose Parkplätze", fr: "Parking gratuit", it: "Parcheggio gratuito", pt: "Estacionamento grátis", da: "Gratis parkering" },
  Garden: { es: "Jardín", de: "Garten", fr: "Jardin", it: "Giardino", pt: "Jardim", da: "Have" },
  Spa: { es: "Spa", de: "Spa", fr: "Spa", it: "Spa", pt: "Spa", da: "Spa" },
  Beachfront: { es: "Primera línea de playa", de: "Direkt am Strand", fr: "En bord de plage", it: "Fronte mare", pt: "Em frente à praia", da: "Ved stranden" },
  "Free airport shuttle": { es: "Traslado gratis al aeropuerto", de: "Kostenloser Flughafentransfer", fr: "Navette aéroport gratuite", it: "Navetta aeroportuale gratuita", pt: "Transfer gratuito para o aeroporto", da: "Gratis lufthavnstransfer" },
  "Airport shuttle": { es: "Traslado al aeropuerto", de: "Flughafentransfer", fr: "Navette aéroport", it: "Navetta aeroportuale", pt: "Transfer para o aeroporto", da: "Lufthavnstransfer" },
  "Pets allowed": { es: "Se admiten mascotas", de: "Haustiere erlaubt", fr: "Animaux acceptés", it: "Animali ammessi", pt: "Animais permitidos", da: "Kæledyr tilladt" },
};

type R = {
  feedback: (s: string, n: string, p: string, m: string) => string;
  feedbackOf: (s: string, n: string, p: string, e: string, c: string) => string;
  score: (s: string, n: string) => string;
  loc: (l: string, a: string) => string;
  fac: (f: string) => string;
  budget: string;
  value: string;
  valueMed: (p: string) => string;
  lux: (n: string, how: string) => string;
  luxStay: string;
  how: Record<string, string>;
};
const T: Record<string, R> = {
  es: {
    feedback: (s, n, p, m) => `Opiniones: ${s}/10 de ${n} reseñas de huéspedes; puesto ${p} de ${m} hoteles de la muestra por nota (empatado).`,
    feedbackOf: (s, n, p, e, c) => `Opiniones: ${s}/10 de ${n} reseñas de huéspedes; puesto ${p} de ${e} hoteles elegibles por nota (de ${c} en la muestra).`,
    score: (s, n) => `Nota de los huéspedes ${s}/10 en ${n} reseñas de Booking.com.`,
    loc: (l, a) => `Ubicación: ${l}. Dirección: ${a}. Los tiempos a pie son estimaciones por distancia en el mapa.`,
    fac: (f) => `Servicios útiles indicados por el alojamiento: ${f}. Comprueba disponibilidad, horarios y posibles cargos para tus fechas.`,
    budget: "Elección económica: tenía el precio de referencia elegible más bajo tras reservar la opción de gama alta.",
    value: "Elección calidad-precio: equilibra la nota, el número de reseñas y el precio de referencia; no es necesariamente el hotel más barato.",
    valueMed: (p) => `Elección calidad-precio: la mejor nota ponderada por reseñas en torno al precio mediano de la muestra (${p}/noche).`,
    lux: (n, how) => `Elección de lujo: ${n} estrellas (${how}). Damos prioridad a los cinco estrellas; un cuatro estrellas alternativo necesita al menos un 8,5.`,
    luxStay: "Elección de lujo: un 5 estrellas con la nota más fiable entre las opciones de gama alta elegibles.",
    how: { official: "oficial", "estimated by accommodation": "estimación del alojamiento", "estimated by booking": "estimación de Booking" },
  },
  de: {
    feedback: (s, n, p, m) => `Gästebewertung: ${s}/10 aus ${n} Bewertungen; Platz ${p} (geteilt) von ${m} Hotels der Stichprobe.`,
    feedbackOf: (s, n, p, e, c) => `Gästebewertung: ${s}/10 aus ${n} Bewertungen; Platz ${p} von ${e} infrage kommenden Hotels (von ${c} in der Stichprobe).`,
    score: (s, n) => `Gästebewertung ${s}/10 aus ${n} Booking.com-Bewertungen.`,
    loc: (l, a) => `Lage: ${l}. Adresse: ${a}. Gehzeiten sind Schätzungen nach Kartenentfernung.`,
    fac: (f) => `Vom Hotel angegebene Ausstattung: ${f}. Verfügbarkeit, Öffnungszeiten und eventuelle Gebühren für Ihre Daten bitte prüfen.`,
    budget: "Günstige Wahl: niedrigster infrage kommender Referenzpreis, nachdem die gehobene Wahl feststand.",
    value: "Wahl mit bestem Preis-Leistungs-Verhältnis: wägt Bewertung, Anzahl der Bewertungen und Referenzpreis ab; nicht unbedingt das günstigste Hotel.",
    valueMed: (p) => `Wahl mit bestem Preis-Leistungs-Verhältnis: die verlässlichste Bewertung beim oder nahe dem mittleren Preis der Stichprobe (${p}/Nacht).`,
    lux: (n, how) => `Luxuswahl: ${n} Sterne (${how}). Fünf-Sterne-Hotels haben Vorrang; ein Vier-Sterne-Ersatz braucht mindestens 8,5.`,
    luxStay: "Luxuswahl: ein 5-Sterne-Hotel mit der verlässlichsten Bewertung unter den infrage kommenden gehobenen Hotels.",
    how: { official: "offiziell", "estimated by accommodation": "Angabe der Unterkunft", "estimated by booking": "Schätzung von Booking" },
  },
  fr: {
    feedback: (s, n, p, m) => `Avis des clients : ${s}/10 sur ${n} avis ; ${p}e ex aequo sur ${m} hôtels de l'échantillon.`,
    feedbackOf: (s, n, p, e, c) => `Avis des clients : ${s}/10 sur ${n} avis ; ${p}e sur ${e} hôtels éligibles (sur ${c} dans l'échantillon).`,
    score: (s, n) => `Note des clients ${s}/10 sur ${n} avis Booking.com.`,
    loc: (l, a) => `Emplacement : ${l}. Adresse : ${a}. Les temps de marche sont estimés d'après la distance sur la carte.`,
    fac: (f) => `Équipements indiqués par l'établissement : ${f}. Vérifiez disponibilité, horaires et frais éventuels pour vos dates.`,
    budget: "Choix petit budget : le prix de référence éligible le plus bas, une fois le choix haut de gamme réservé.",
    value: "Choix meilleur rapport qualité-prix : équilibre la note, le nombre d'avis et le prix de référence ; ce n'est pas forcément l'hôtel le moins cher.",
    valueMed: (p) => `Choix meilleur rapport qualité-prix : la note la plus fiable au prix médian de l'échantillon ou à peu près (${p}/nuit).`,
    lux: (n, how) => `Choix luxe : ${n} étoiles (${how}). Les cinq étoiles sont prioritaires ; un quatre étoiles de repli doit avoir au moins 8,5.`,
    luxStay: "Choix luxe : un 5 étoiles avec la note la plus fiable parmi les options haut de gamme éligibles.",
    how: { official: "officiel", "estimated by accommodation": "selon l'établissement", "estimated by booking": "estimation de Booking" },
  },
  it: {
    feedback: (s, n, p, m) => `Giudizio degli ospiti: ${s}/10 su ${n} recensioni; ${p}° posto a pari merito su ${m} hotel del campione.`,
    feedbackOf: (s, n, p, e, c) => `Giudizio degli ospiti: ${s}/10 su ${n} recensioni; ${p}° posto su ${e} hotel idonei (su ${c} nel campione).`,
    score: (s, n) => `Voto degli ospiti ${s}/10 su ${n} recensioni Booking.com.`,
    loc: (l, a) => `Posizione: ${l}. Indirizzo: ${a}. I tempi a piedi sono stime basate sulla distanza sulla mappa.`,
    fac: (f) => `Servizi indicati dalla struttura: ${f}. Verifica disponibilità, orari ed eventuali costi per le tue date.`,
    budget: "Scelta economica: aveva il prezzo di riferimento idoneo più basso dopo aver fissato la scelta di fascia alta.",
    value: "Scelta miglior rapporto qualità-prezzo: bilancia voto, numero di recensioni e prezzo di riferimento; non è per forza l'hotel più economico.",
    valueMed: (p) => `Scelta miglior rapporto qualità-prezzo: il voto più affidabile al prezzo mediano del campione o vicino (${p}/notte).`,
    lux: (n, how) => `Scelta di lusso: ${n} stelle (${how}). Gli hotel a cinque stelle hanno la priorità; un quattro stelle alternativo deve avere almeno 8,5.`,
    luxStay: "Scelta di lusso: un 5 stelle con il voto più affidabile tra le opzioni di fascia alta idonee.",
    how: { official: "ufficiale", "estimated by accommodation": "stima della struttura", "estimated by booking": "stima di Booking" },
  },
  pt: {
    feedback: (s, n, p, m) => `Avaliação dos hóspedes: ${s}/10 em ${n} avaliações; ${p}.º lugar (empatado) entre ${m} hotéis da amostra.`,
    feedbackOf: (s, n, p, e, c) => `Avaliação dos hóspedes: ${s}/10 em ${n} avaliações; ${p}.º lugar entre ${e} hotéis elegíveis (de ${c} na amostra).`,
    score: (s, n) => `Nota dos hóspedes ${s}/10 em ${n} avaliações do Booking.com.`,
    loc: (l, a) => `Localização: ${l}. Morada: ${a}. Os tempos a pé são estimativas pela distância no mapa.`,
    fac: (f) => `Serviços indicados pelo alojamento: ${f}. Confirme disponibilidade, horários e eventuais custos para as suas datas.`,
    budget: "Escolha económica: tinha o preço de referência elegível mais baixo depois de reservada a opção de gama alta.",
    value: "Escolha melhor qualidade-preço: equilibra a nota, o número de avaliações e o preço de referência; não é necessariamente o hotel mais barato.",
    valueMed: (p) => `Escolha melhor qualidade-preço: a nota mais fiável no preço mediano da amostra ou perto dele (${p}/noite).`,
    lux: (n, how) => `Escolha de luxo: ${n} estrelas (${how}). Os hotéis de cinco estrelas têm prioridade; um quatro estrelas alternativo precisa de pelo menos 8,5.`,
    luxStay: "Escolha de luxo: um 5 estrelas com a nota mais fiável entre as opções de gama alta elegíveis.",
    how: { official: "oficial", "estimated by accommodation": "estimativa do alojamento", "estimated by booking": "estimativa do Booking" },
  },
  da: {
    feedback: (s, n, p, m) => `Gæsternes vurdering: ${s}/10 fra ${n} anmeldelser; delt nr. ${p} af ${m} hoteller i udvalget.`,
    feedbackOf: (s, n, p, e, c) => `Gæsternes vurdering: ${s}/10 fra ${n} anmeldelser; nr. ${p} af ${e} egnede hoteller (ud af ${c} i udvalget).`,
    score: (s, n) => `Gæstekarakter ${s}/10 fra ${n} anmeldelser på Booking.com.`,
    loc: (l, a) => `Beliggenhed: ${l}. Adresse: ${a}. Gåtider er skøn ud fra afstanden på kortet.`,
    fac: (f) => `Faciliteter oplyst af stedet: ${f}. Tjek tilgængelighed, åbningstider og eventuelle gebyrer for dine datoer.`,
    budget: "Budgetvalg: havde den laveste egnede referencepris, efter at luksusvalget var fastlagt.",
    value: "Valget med mest for pengene: vejer karakter, antal anmeldelser og referencepris; ikke nødvendigvis det billigste hotel.",
    valueMed: (p) => `Valget med mest for pengene: den mest pålidelige karakter ved eller nær udvalgets medianpris (${p}/nat).`,
    lux: (n, how) => `Luksusvalg: ${n} stjerner (${how}). Femstjernede hoteller prioriteres; et firestjernet alternativ skal have mindst 8,5.`,
    luxStay: "Luksusvalg: et 5-stjernet hotel med den mest pålidelige karakter blandt de egnede luksusmuligheder.",
    how: { official: "officiel", "estimated by accommodation": "stedets egen angivelse", "estimated by booking": "Bookings skøn" },
  },
};

// T20.11 (27-nov): short card lines "Lowest eligible reference rate · family rooms, free wi-fi." in the page language
const SHORT: Record<string, Record<string, string>> = {
  "Lowest eligible reference rate": { es: "El precio de referencia más bajo entre los elegibles", de: "Niedrigster passender Referenzpreis", fr: "Prix de référence le plus bas parmi les hôtels éligibles", it: "Prezzo di riferimento più basso tra gli hotel idonei", pt: "O preço de referência mais baixo entre os elegíveis", da: "Laveste referencepris blandt de egnede" },
  "Highest-rated upscale option": { es: "La opción superior mejor valorada", de: "Die am besten bewertete gehobene Option", fr: "L'option haut de gamme la mieux notée", it: "L'opzione di pregio con la valutazione più alta", pt: "A opção superior mais bem avaliada", da: "Det bedst bedømte eksklusive valg" },
};
const SFAC: Record<string, Record<string, string>> = {
  "family rooms": { es: "habitaciones familiares", de: "Familienzimmer", fr: "chambres familiales", it: "camere familiari", pt: "quartos familiares", da: "familieværelser" },
  "free wi-fi": { es: "wi-fi gratis", de: "kostenloses WLAN", fr: "wi-fi gratuit", it: "wi-fi gratuito", pt: "wi-fi grátis", da: "gratis wi-fi" },
  "air conditioning": { es: "aire acondicionado", de: "Klimaanlage", fr: "climatisation", it: "aria condizionata", pt: "ar condicionado", da: "aircondition" },
  "free parking": { es: "aparcamiento gratis", de: "kostenlose Parkplätze", fr: "parking gratuit", it: "parcheggio gratuito", pt: "estacionamento grátis", da: "gratis parkering" },
  gym: { es: "gimnasio", de: "Fitnessraum", fr: "salle de sport", it: "palestra", pt: "ginásio", da: "fitnessrum" },
  restaurant: { es: "restaurante", de: "Restaurant", fr: "restaurant", it: "ristorante", pt: "restaurante", da: "restaurant" },
  beachfront: { es: "frente a la playa", de: "direkt am Strand", fr: "en bord de plage", it: "fronte spiaggia", pt: "em frente à praia", da: "ved stranden" },
  spa: { es: "spa", de: "Spa", fr: "spa", it: "spa", pt: "spa", da: "spa" },
  pool: { es: "piscina", de: "Pool", fr: "piscine", it: "piscina", pt: "piscina", da: "pool" },
  "swimming pool": { es: "piscina", de: "Schwimmbad", fr: "piscine", it: "piscina", pt: "piscina", da: "svømmebassin" },
  "free airport shuttle": { es: "traslado gratis al aeropuerto", de: "kostenloser Flughafentransfer", fr: "navette aéroport gratuite", it: "navetta aeroportuale gratuita", pt: "transfer gratuito para o aeroporto", da: "gratis lufthavnsbus" },
  "pets allowed": { es: "se admiten mascotas", de: "Haustiere erlaubt", fr: "animaux acceptés", it: "animali ammessi", pt: "animais permitidos", da: "kæledyr tilladt" },
  garden: { es: "jardín", de: "Garten", fr: "jardin", it: "giardino", pt: "jardim", da: "have" },
};

/** T31.2: Booking.com district label that is not a real neighbourhood ("The Top-rated Area in Foggia"). */
export const GENERIC_AREA31 = /^The Top-rated Area in /i;

export function reasonL(r: string, L: Lang): string {
  r = r.replace(/^Location: The Top-rated Area in [^,.]+, /, "Location: ");
  if (L !== "en" && OV[r]?.[L]) return OV[r]![L]!;
  const sm = L !== "en" ? r.match(/^(Lowest eligible reference rate|Highest-rated upscale option)(?: · (.+?))?\.?$/) : null;
  if (sm && SHORT[sm[1]!]?.[L]) {
    const fs = sm[2] ? sm[2].split(", ") : [];
    if (fs.every((f) => SFAC[f]?.[L])) return SHORT[sm[1]!]![L]! + (fs.length ? " · " + fs.map((f) => SFAC[f]![L]!).join(", ") : "") + ".";
  }
  const t = T[L];
  if (!t) return r;
  let m: RegExpMatchArray | null;
  if ((m = r.match(/^Guest feedback: ([\d.]+)\/10 from ([\d,]+) guest reviews; (?:joint )?review-score position (\d+) of (\d+) hotels in the sample\.$/))) return t.feedback(dec(m[1]!, L), num(m[2]!, L), m[3]!, m[4]!);
  if ((m = r.match(/^Guest feedback: ([\d.]+)\/10 from ([\d,]+) guest reviews; (?:joint )?review-score position (\d+) of (\d+) eligible hotels \(out of (\d+) in the sample\)\.$/))) return t.feedbackOf(dec(m[1]!, L), num(m[2]!, L), m[3]!, m[4]!, m[5]!);
  if ((m = r.match(/^Guest score ([\d.]+)\/10 from ([\d,]+) Booking\.com reviews\.$/))) return t.score(dec(m[1]!, L), num(m[2]!, L));
  if ((m = r.match(/^Location: (.+?)\. Address: (.+)\. Walking times are estimates from map distance\.$/))) return t.loc(m[1]!, m[2]!);
  if ((m = r.match(/^Useful facilities listed by the property: (.+?)\. Availability, opening times and any fees must be checked for your dates\.$/))) {
    const fs = m[1]!.split(", ");
    if (fs.every((f) => FAC[f]?.[L])) return t.fac(fs.map((f) => FAC[f]![L]!).join(", "));
    return r;
  }
  if (r === "Budget choice: it had the lowest eligible reference price after reserving the upscale choice.") return t.budget;
  if (r === "Best Value choice: balances the guest score, the number of reviews and the reference price; it is not necessarily the cheapest hotel.") return t.value;
  if ((m = r.match(/^Best Value choice: the strongest review-confidence score at or near the sample median price \(€([\d.,]+)\/night\)\.$/))) return t.valueMed(`${num(m[1]!, L)} €`);
  if ((m = r.match(/^Luxury choice: (\d) stars \((official|estimated by accommodation|estimated by booking)\)\. Five-star hotels are prioritized; a four-star fallback must score at least 8\.5\.$/))) return t.lux(m[1]!, t.how[m[2]!] ?? m[2]!);
  if (r === "Luxury choice: A 5-star stay with the strongest review-confidence score among the eligible upscale options.") return t.luxStay;
  return r;
}
