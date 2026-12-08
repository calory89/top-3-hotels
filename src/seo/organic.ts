/* Organic-search helpers (14-nov-2026): one place for the dates, thresholds and wording rules
   that decide what Google sees. See docs/SEO-ORGANIC.md for the full list of changes. */
import { data } from "./site";
import type { Lang } from "./i18n";

/** Date of the last real content change (picks, templates, texts). Used as <lastmod> in the sitemaps
 *  instead of the old data-snapshot date, so search engines re-crawl after real changes only. */
import { CONTENT_DATE } from "./constants";
export { CONTENT_DATE }; // T40.17

/** A "hotels near <sight>" page is indexed only when one of the three picks is within this distance. */
import { NEAR_MAX_KM } from "./constants";
export { NEAR_MAX_KM }; // T40.17

/** Singular/plural for "N cities" in every language. */
export const plural = (L: Lang, n: number) =>
  ({
    en: n === 1 ? "City" : "Cities",
    es: n === 1 ? "ciudad" : "ciudades",
    de: n === 1 ? "Stadt" : "Städte",
    fr: n === 1 ? "ville" : "villes",
    it: "città",
    pt: n === 1 ? "cidade" : "cidades",
    da: n === 1 ? "by" : "byer",
  })[L] ?? (n === 1 ? "City" : "Cities");

/** Country name in the page language (Romania -> Rumanía), from the ISO code stored with every city. */
export async function countryLocal(cslug: string, L: Lang, fallback: string) {
  try {
    const { byCountry } = await data();
    const cc = (byCountry.get(cslug)?.[0] as { cc?: string } | undefined)?.cc;
    if (!cc || L === "en") return fallback;
    return new Intl.DisplayNames([L], { type: "region" }).of(cc.toUpperCase()) ?? fallback;
  } catch {
    return fallback;
  }
}

/** Keyword-first <title> and description for the language home pages (searchers type "mejores hoteles", not the brand). */
export const HOME_SEO: Record<Lang, { title: string; description: string }> = {
  en: { title: "Top 3 Hotels in Every City: Budget, Value & Luxury", description: "" },
  es: {
    title: "Los 3 mejores hoteles de cada ciudad (2026) | Top3Hotels",
    description: "Los 3 mejores hoteles en 1.295 ciudades: uno económico, uno calidad-precio y uno de lujo. Notas reales de huéspedes, sin rankings pagados. Elige en 10 segundos.",
  },
  de: {
    title: "Die 3 besten Hotels in jeder Stadt (2026) | Top3Hotels",
    description: "Die 3 besten Hotels in 1.295 Städten: günstig, bestes Preis-Leistungs-Verhältnis und Luxus. Echte Gästebewertungen, keine gekauften Rankings.",
  },
  fr: {
    title: "Les 3 meilleurs hôtels de chaque ville (2026) | Top3Hotels",
    description: "Les 3 meilleurs hôtels dans 1 295 villes : petit budget, meilleur rapport qualité-prix et luxe. Vraies notes clients, aucun classement payé.",
  },
  it: {
    title: "I 3 migliori hotel di ogni città (2026) | Top3Hotels",
    description: "I 3 migliori hotel in 1.295 città: economico, miglior rapporto qualità-prezzo e lusso. Voti reali degli ospiti, nessuna classifica a pagamento.",
  },
  pt: {
    title: "Os 3 melhores hotéis de cada cidade (2026) | Top3Hotels",
    description: "Os 3 melhores hotéis em 1295 cidades: económico, melhor qualidade-preço e luxo. Notas reais de hóspedes, sem rankings pagos.",
  },
  da: {
    title: "De 3 bedste hoteller i hver by (2026) | Top3Hotels",
    description: "De 3 bedste hoteller i 1.295 byer: billigt, mest for pengene og luksus. Ægte gæstekarakterer, ingen betalte placeringer.",
  },
};

/** Extra crawlable content for the non-English home pages (they had ~390 words and no FAQ). */
export const HOME_EXTRA: Partial<Record<Lang, { cities: string; countries: string; how: string; steps: [string, string, string]; faqH: string; faq: [string, string][] }>> = {
  es: {
    cities: "Ciudades más buscadas", countries: "Hoteles por país", how: "Cómo elegimos los 3 hoteles",
    steps: ["Miramos los hoteles que Booking.com devuelve para la misma estancia en cada ciudad.", "Descartamos los que tienen pocas reseñas o nota baja (menos de 8 sobre 10).", "Nos quedamos con uno económico, uno calidad-precio y uno de lujo. Nadie paga por salir."],
    faqH: "Preguntas frecuentes",
    faq: [["¿Cuáles son los mejores hoteles de una ciudad?", "Para cada una de las 1.295 ciudades elegimos tres: el económico mejor valorado, el de mejor calidad-precio y el mejor hotel de lujo, con notas reales de huéspedes."],
      ["¿Los hoteles pagan por aparecer?", "No. La selección sigue reglas públicas y ningún hotel puede pagar para entrar. Ganamos una comisión si reservas en Booking.com, sin coste extra para ti."],
      ["¿Los precios son en directo?", "Son precios de referencia de una estancia de 2 noches para 2 adultos. El precio final lo ves en Booking.com antes de pagar."],
      ["¿En cuántas ciudades hay hoteles?", "En 1.295 ciudades de más de 120 países, con páginas en español, inglés, alemán, francés, italiano, portugués y danés."]] },
  de: {
    cities: "Beliebte Städte", countries: "Hotels nach Land", how: "So wählen wir die 3 Hotels",
    steps: ["Wir prüfen die Hotels, die Booking.com für denselben Aufenthalt in jeder Stadt anzeigt.", "Hotels mit wenigen Bewertungen oder einer Note unter 8 von 10 fallen raus.", "Übrig bleiben ein günstiges, eins mit bestem Preis-Leistungs-Verhältnis und ein Luxushotel. Niemand zahlt für einen Platz."],
    faqH: "Häufige Fragen",
    faq: [["Welche Hotels sind die besten in einer Stadt?", "Für jede der 1.295 Städte wählen wir drei: das bestbewertete günstige Hotel, das mit dem besten Preis-Leistungs-Verhältnis und das beste Luxushotel."],
      ["Zahlen Hotels für ihren Platz?", "Nein. Die Auswahl folgt öffentlichen Regeln. Wir erhalten eine Provision, wenn Sie über Booking.com buchen, ohne Mehrkosten für Sie."],
      ["Sind die Preise live?", "Es sind Referenzpreise für 2 Nächte und 2 Erwachsene. Den aktuellen Preis sehen Sie bei Booking.com vor der Zahlung."],
      ["Wie viele Städte gibt es?", "1.295 Städte in über 120 Ländern."]] },
  fr: {
    cities: "Villes les plus recherchées", countries: "Hôtels par pays", how: "Comment nous choisissons les 3 hôtels",
    steps: ["Nous regardons les hôtels proposés par Booking.com pour le même séjour dans chaque ville.", "Nous écartons ceux qui ont peu d'avis ou une note inférieure à 8 sur 10.", "Nous gardons un petit budget, un meilleur rapport qualité-prix et un luxe. Personne ne paie pour figurer."],
    faqH: "Questions fréquentes",
    faq: [["Quels sont les meilleurs hôtels d'une ville ?", "Pour chacune des 1 295 villes, nous en retenons trois : le petit budget le mieux noté, le meilleur rapport qualité-prix et le meilleur hôtel de luxe."],
      ["Les hôtels paient-ils pour apparaître ?", "Non. La sélection suit des règles publiques. Nous touchons une commission si vous réservez sur Booking.com, sans surcoût pour vous."],
      ["Les prix sont-ils en direct ?", "Ce sont des prix de référence pour 2 nuits et 2 adultes. Le prix final s'affiche sur Booking.com avant de payer."],
      ["Combien de villes ?", "1 295 villes dans plus de 120 pays."]] },
  it: {
    cities: "Città più cercate", countries: "Hotel per paese", how: "Come scegliamo i 3 hotel",
    steps: ["Guardiamo gli hotel che Booking.com propone per lo stesso soggiorno in ogni città.", "Scartiamo quelli con poche recensioni o voto sotto 8 su 10.", "Teniamo un economico, uno con il miglior rapporto qualità-prezzo e uno di lusso. Nessuno paga per esserci."],
    faqH: "Domande frequenti",
    faq: [["Quali sono i migliori hotel di una città?", "Per ognuna delle 1.295 città ne scegliamo tre: l'economico meglio valutato, il miglior qualità-prezzo e il miglior hotel di lusso."],
      ["Gli hotel pagano per comparire?", "No. La selezione segue regole pubbliche. Riceviamo una commissione se prenoti su Booking.com, senza costi in più per te."],
      ["I prezzi sono in tempo reale?", "Sono prezzi di riferimento per 2 notti e 2 adulti. Il prezzo finale lo vedi su Booking.com prima di pagare."],
      ["Quante città?", "1.295 città in oltre 120 paesi."]] },
  pt: {
    cities: "Cidades mais procuradas", countries: "Hotéis por país", how: "Como escolhemos os 3 hotéis",
    steps: ["Vemos os hotéis que a Booking.com mostra para a mesma estadia em cada cidade.", "Excluímos os que têm poucas avaliações ou nota abaixo de 8 em 10.", "Ficamos com um económico, um com melhor qualidade-preço e um de luxo. Ninguém paga para aparecer."],
    faqH: "Perguntas frequentes",
    faq: [["Quais são os melhores hotéis de uma cidade?", "Para cada uma das 1295 cidades escolhemos três: o económico mais bem avaliado, o de melhor qualidade-preço e o melhor hotel de luxo."],
      ["Os hotéis pagam para aparecer?", "Não. A seleção segue regras públicas. Recebemos uma comissão se reservar na Booking.com, sem custo extra."],
      ["Os preços são em tempo real?", "São preços de referência para 2 noites e 2 adultos. O preço final aparece na Booking.com antes de pagar."],
      ["Quantas cidades?", "1295 cidades em mais de 120 países."]] },
  da: {
    cities: "Mest søgte byer", countries: "Hoteller efter land", how: "Sådan vælger vi de 3 hoteller",
    steps: ["Vi ser på de hoteller, Booking.com viser for samme ophold i hver by.", "Vi fjerner dem med få anmeldelser eller en karakter under 8 ud af 10.", "Tilbage er et billigt, et med mest for pengene og et luksushotel. Ingen betaler for en plads."],
    faqH: "Ofte stillede spørgsmål",
    faq: [["Hvilke hoteller er de bedste i en by?", "For hver af de 1.295 byer vælger vi tre: det bedst bedømte billige hotel, det med mest for pengene og det bedste luksushotel."],
      ["Betaler hotellerne for at være med?", "Nej. Udvælgelsen følger offentlige regler. Vi får provision, hvis du booker på Booking.com, uden ekstra pris for dig."],
      ["Er priserne live?", "Det er referencepriser for 2 nætter og 2 voksne. Den endelige pris ser du på Booking.com før betaling."],
      ["Hvor mange byer?", "1.295 byer i over 120 lande."]] },
};

/** Localized city names (es/de/fr/it/pt/da) from Wikidata labels, built by tools/city-names/build.py.
 *  Only stored when different from the English name; anything missing falls back to English. */
import CITY_NAMES from "../generated/city-names.json";
const CN = CITY_NAMES as Record<string, Partial<Record<Lang, string>>>;
export const cityName = (c: { id: string; city: string }, L: Lang) => (L === "en" ? c.city : CN[c.id]?.[L] ?? c.city);

/** City meta description that leads with the real "from" price (budget pick) and the value pick's guest score. */
export function cityDescPrice(L: Lang, c: string, b: string, v: string, l: string, price: string, score?: number) {
  const s = score ? ` (${L === "en" ? score.toFixed(1) : score.toFixed(1).replace(".", ",")}/10)` : "";
  const D: Record<Lang, string> = {
    en: `From ${price} a night: the 3 best hotels in ${c}. Budget ${b}, best value ${v}${s} and luxury ${l}. Real guest scores, no paid rankings.`,
    es: `Desde ${price} la noche: los 3 mejores hoteles de ${c}. Económico ${b}, calidad-precio ${v}${s} y lujo ${l}. Notas reales, sin rankings pagados.`,
    de: `Ab ${price} pro Nacht: die 3 besten Hotels in ${c}. Günstig ${b}, Preis-Leistung ${v}${s}, Luxus ${l}. Echte Gästenoten, keine gekauften Rankings.`,
    fr: `Dès ${price} la nuit : les 3 meilleurs hôtels à ${c}. Petit budget ${b}, qualité-prix ${v}${s} et luxe ${l}. Vraies notes clients.`,
    it: `Da ${price} a notte: i 3 migliori hotel a ${c}. Economico ${b}, qualità-prezzo ${v}${s} e lusso ${l}. Voti reali degli ospiti.`,
    pt: `Desde ${price} por noite: os 3 melhores hotéis em ${c}. Económico ${b}, qualidade-preço ${v}${s} e luxo ${l}. Notas reais de hóspedes.`,
    da: `Fra ${price} pr. nat: de 3 bedste hoteller i ${c}. Billigt ${b}, mest for pengene ${v}${s} og luksus ${l}. Ægte gæstekarakterer.`,
  };
  const out = D[L] ?? D.en;
  if (out.length <= 160) return out;
  // T1.25: when the luxury name does not fit, name the category instead of cutting the hotel name in half
  const A: Record<Lang, string> = {
    en: `From ${price} a night: the 3 best hotels in ${c}. Budget ${b}, best value ${v}${s} and a luxury pick. Real guest scores, no paid rankings.`,
    es: `Desde ${price} la noche: los 3 mejores hoteles de ${c}. Económico ${b}, calidad-precio ${v}${s} y una opción de lujo. Notas reales, sin rankings pagados.`,
    de: `Ab ${price} pro Nacht: die 3 besten Hotels in ${c}. Günstig ${b}, Preis-Leistung ${v}${s} und ein Luxushotel. Echte Gästenoten, keine gekauften Rankings.`,
    fr: `Dès ${price} la nuit : les 3 meilleurs hôtels à ${c}. Petit budget ${b}, qualité-prix ${v}${s} et un hôtel de luxe. Vraies notes clients.`,
    it: `Da ${price} a notte: i 3 migliori hotel a ${c}. Economico ${b}, qualità-prezzo ${v}${s} e un hotel di lusso. Voti reali degli ospiti.`,
    pt: `Desde ${price} por noite: os 3 melhores hotéis em ${c}. Económico ${b}, qualidade-preço ${v}${s} e um hotel de luxo. Notas reais de hóspedes.`,
    da: `Fra ${price} pr. nat: de 3 bedste hoteller i ${c}. Billigt ${b}, mest for pengene ${v}${s} og et luksushotel. Ægte gæstekarakterer.`,
  };
  return A[L] ?? A.en;
}
