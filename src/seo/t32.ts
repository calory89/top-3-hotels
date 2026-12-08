/**
 * T32 (ronda 2, "Enlazado interno guiado por datos") y retoma de T31 (404 traducida).
 * Solo textos de interfaz y enlaces a páginas que ya existen: ningún dato nuevo.
 */
type L7 = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
const pick = <T,>(m: Record<L7, T>, L: string): T => m[(L in m ? L : "en") as L7];
const pre = (L: string) => (L === "en" ? "" : "/" + L);

/** "Did you mean" de la 404 en 7 idiomas (antes solo en/es). */
export const nfDym32 = (L: string) =>
  pick({ en: "Did you mean", es: "¿Quizás buscabas", de: "Meinten Sie", fr: "Vouliez-vous dire", it: "Forse cercavi", pt: "Procurava", da: "Mente du" }, L);

/** T32.21: enlaces de la 404 a las páginas principales (todas existen en los 7 idiomas). */
const NF32: Record<L7, [string, string][]> = {
  en: [["/destinations", "All destinations"], ["/regions", "Regions"], ["/guides", "Guides"], ["/tools", "Travel tools"], ["/how-we-choose", "How we choose"], ["/hotel-price-index", "Hotel price index"]],
  es: [["/destinations", "Todos los destinos"], ["/regions", "Regiones"], ["/guides", "Guías"], ["/tools", "Herramientas de viaje"], ["/how-we-choose", "Cómo elegimos"], ["/hotel-price-index", "Índice de precios de hoteles"]],
  de: [["/destinations", "Alle Reiseziele"], ["/regions", "Regionen"], ["/guides", "Ratgeber"], ["/tools", "Reise-Tools"], ["/how-we-choose", "So wählen wir"], ["/hotel-price-index", "Hotelpreisindex"]],
  fr: [["/destinations", "Toutes les destinations"], ["/regions", "Régions"], ["/guides", "Guides"], ["/tools", "Outils de voyage"], ["/how-we-choose", "Notre méthode"], ["/hotel-price-index", "Indice des prix des hôtels"]],
  it: [["/destinations", "Tutte le destinazioni"], ["/regions", "Regioni"], ["/guides", "Guide"], ["/tools", "Strumenti di viaggio"], ["/how-we-choose", "Come scegliamo"], ["/hotel-price-index", "Indice dei prezzi degli hotel"]],
  pt: [["/destinations", "Todos os destinos"], ["/regions", "Regiões"], ["/guides", "Guias"], ["/tools", "Ferramentas de viagem"], ["/how-we-choose", "Como escolhemos"], ["/hotel-price-index", "Índice de preços de hotéis"]],
  da: [["/destinations", "Alle destinationer"], ["/regions", "Regioner"], ["/guides", "Guider"], ["/tools", "Rejseværktøjer"], ["/how-we-choose", "Sådan vælger vi"], ["/hotel-price-index", "Hotelprisindeks"]],
};
const NF_H32 = { en: "Or start here", es: "O empieza por aquí", de: "Oder beginnen Sie hier", fr: "Ou commencez ici", it: "Oppure inizia da qui", pt: "Ou comece aqui", da: "Eller start her" };
export const nfLinks32 = (L: string) =>
  `<nav aria-label="${pick(NF_H32, L)}" style="margin-top:26px;text-align:center"><p class="note" style="margin:0 0 8px">${pick(NF_H32, L)}</p><p style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin:0">${pick(NF32, L)
    .map(([p, t]) => `<a href="${pre(L)}${p}">${t}</a>`)
    .join("")}</p></nav>`;

/** Locale for numbers per language (1.295 in de/da/it/pt/es, 1 295 in fr). */
export const LOC32: Record<string, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };

/** T32.26: llms.txt por idioma enlaza también los hubs (regiones, herramientas, método). */
export const llmsHubs32 = (L: string, SITE: string) =>
  pick(NF32, L)
    .filter(([p]) => p === "/regions" || p === "/tools")
    .map(([p, t]) => `- [${t}](${SITE}${pre(L)}${p})`)
    .join("\n");

/**
 * T32.2/T32.20: thematic pages with fewer than 5 internal links in the T32 crawl (only /lists and the sitemap).
 * They join the "Rankings and data" block, which T32 also shows on /destinations, /regions and /tools.
 */
const five = (n: number): Record<string, string> => ({ en: `Five-star hotels under €${n}`, es: `Hoteles de cinco estrellas por menos de ${n} €`, de: `Fünf-Sterne-Hotels unter ${n} €`, fr: `Hôtels cinq étoiles à moins de ${n} €`, it: `Hotel a cinque stelle sotto i ${n} €`, pt: `Hotéis de cinco estrelas por menos de ${n} €`, da: `Femstjernede hoteller under ${n} €` });
export const RANK32: Record<string, Record<string, string>> = {
  "/five-star-under-150": five(150),
  "/five-star-under-200": five(200),
  "/five-star-under-300": five(300),
  "/events": { en: "Events calendar", es: "Calendario de eventos", de: "Veranstaltungskalender", fr: "Calendrier des événements", it: "Calendario degli eventi", pt: "Calendário de eventos", da: "Begivenhedskalender" },
  "/near-me": { en: "Best hotels near me", es: "Los mejores hoteles cerca de mí", de: "Die besten Hotels in meiner Nähe", fr: "Les meilleurs hôtels près de chez moi", it: "I migliori hotel vicino a me", pt: "Os melhores hotéis perto de si", da: "De bedste hoteller i nærheden af mig" },
  "/cool-summer": { en: "Cool summer escapes", es: "Escapadas de verano frescas" },
  "/northern-lights": { en: "Northern lights: cities above 65° N", es: "Auroras boreales: ciudades por encima de 65° N" },
  "/winter-sun": { en: "Winter sun: warm cities in January", es: "Sol de invierno: ciudades cálidas en enero" },
};

/** T31.19 (retoma): priceRange del JSON-LD de hoteles en el idioma de la página (antes "from €78 per night (reference)" en todos). */
export const priceRange32 = (L: string, price: string, date?: string) =>
  // T33.15: the reference date goes inside the parentheses when known (ISO, language neutral)
  pick({ en: `from ${price} per night (reference)`, es: `desde ${price} la noche (referencia)`, de: `ab ${price} pro Nacht (Referenz)`, fr: `à partir de ${price} la nuit (référence)`, it: `da ${price} a notte (riferimento)`, pt: `desde ${price} por noite (referência)`, da: `fra ${price} pr. nat (reference)` }, L).replace(/\)$/, date && /^\d{4}-\d{2}-\d{2}/.test(date) ? `, ${date.slice(0, 10)})` : ")");
/** T31.19 (retoma): nombre del amenityFeature en el idioma de la página. */
export const amen32 = (k: "gym" | "pool", L: string) =>
  k === "gym"
    ? pick({ en: "Fitness center", es: "Gimnasio", de: "Fitnessraum", fr: "Salle de sport", it: "Palestra", pt: "Ginásio", da: "Fitnessrum" }, L)
    : pick({ en: "Swimming pool", es: "Piscina", de: "Swimmingpool", fr: "Piscine", it: "Piscina", pt: "Piscina", da: "Swimmingpool" }, L);
/** T31.19 (retoma): nombres de los amenityFeature de las fichas en el idioma de la página (antes siempre en inglés). */
const AM32: Record<string, Record<L7, string>> = {
  ac: { en: "Air conditioning", es: "Aire acondicionado", de: "Klimaanlage", fr: "Climatisation", it: "Aria condizionata", pt: "Ar condicionado", da: "Aircondition" },
  breakfast: { en: "Breakfast available", es: "Desayuno disponible", de: "Frühstück verfügbar", fr: "Petit-déjeuner disponible", it: "Colazione disponibile", pt: "Pequeno-almoço disponível", da: "Morgenmad tilgængelig" },
  family: { en: "Family rooms", es: "Habitaciones familiares", de: "Familienzimmer", fr: "Chambres familiales", it: "Camere familiari", pt: "Quartos familiares", da: "Familieværelser" },
  gym: { en: "Fitness centre", es: "Gimnasio", de: "Fitnessraum", fr: "Salle de sport", it: "Palestra", pt: "Ginásio", da: "Fitnessrum" },
  pets: { en: "Pets allowed", es: "Se admiten mascotas", de: "Haustiere erlaubt", fr: "Animaux acceptés", it: "Animali ammessi", pt: "Animais permitidos", da: "Kæledyr tilladt" },
  spa: { en: "Spa", es: "Spa", de: "Spa", fr: "Spa", it: "Spa", pt: "Spa", da: "Spa" },
  parking: { en: "Parking", es: "Aparcamiento", de: "Parkplatz", fr: "Parking", it: "Parcheggio", pt: "Estacionamento", da: "Parkering" },
  pool: { en: "Swimming pool", es: "Piscina", de: "Swimmingpool", fr: "Piscine", it: "Piscina", pt: "Piscina", da: "Swimmingpool" },
};
export const amenTag32 = (tag: string, L: string) => (AM32[tag] ? pick(AM32[tag]!, L) : undefined);

/* ── T32 (8-dic 07:15): enlazado guiado por la demanda, mapa del sitio en HTML y ejemplos del método ── */
/** T32.28: the 300 cities with most demand (docs/tandas/t23-ciudades.txt, the same list as T23). */
export const TOP300_32 = new Set<string>(["prague", "dubai", "durban", "new-york", "bristol", "geneva", "dusseldorf", "colombo", "bratislava", "copenhagen", "poznan", "newcastle-upon-tyne", "antwerp", "singapore", "dresden", "warsaw", "hamburg", "melbourne-australia", "liverpool", "milton-keynes", "york", "kaohsiung", "bath", "augsburg", "chicago", "faro", "fukuoka", "tarragona", "malmo", "glasgow", "colmar", "valencia-spain", "leipzig", "harrogate", "linz", "vitoria-gasteiz", "cordoba-spain", "sesimbra", "dublin-ireland", "zaragoza", "nottingham", "folkestone", "ottawa", "kaunas", "kiel", "livorno", "birmingham", "bali", "lubeck", "auckland", "alicante", "rotterdam", "wroclaw", "las-vegas", "brno", "rostock", "cairns", "wellington", "ajman", "bruges", "gandia", "ljubljana", "saarbrucken", "szczecin", "tartu", "dundee", "bilbao", "yokohama", "puerto-de-la-cruz", "aveiro", "graz", "nazare", "lodz", "seville", "watford", "girona", "figueres", "cardiff", "christchurch", "potsdam", "huesca", "sharjah", "klagenfurt", "vancouver-canada", "bergen", "annecy", "rio-de-janeiro", "ronda", "tallinn", "gdansk", "zakopane", "lisbon", "manama", "hiroshima", "bangkok", "arnhem", "getafe", "amman", "konstanz", "antalya", "murcia", "segovia", "aarhus", "zaandam", "aachen", "fortaleza", "innsbruck", "menton", "luxembourg-city", "brussels", "leeds", "zurich", "exeter", "gottingen", "hobart", "eindhoven", "berlin", "wurzburg", "clermont-ferrand", "sao-paulo", "dortmund", "frankfurt", "biloxi", "heidelberg", "weimar", "hong-kong", "udine", "the-hague", "timmendorfer-strand", "turin", "nagoya", "regensburg", "tbilisi", "durham-united-kingdom", "beijing", "dijon", "doha", "duisburg", "merida-spain", "luton", "gijon", "utrecht", "southport", "canterbury", "edinburgh", "andorra-la-vella", "portimao", "vilnius", "darmstadt", "orlando", "leicester", "toyama", "ghent", "salamanca", "atlantic-city", "fulda", "wiesbaden", "bayreuth", "evora", "bled", "blumenau", "kumamoto", "brasilia", "sydney", "tromso", "curitiba", "offenbach", "mainz", "panama-city", "namur", "benidorm", "newcastle-australia", "blankenberge", "perth", "trieste", "almunecar", "larnaca", "sunderland", "rouen", "amiens", "cirencester", "toulouse", "gold-coast", "nusa-dua", "recife", "ciudad-real", "bordeaux", "slough", "ostend", "altea", "lincoln", "cambridge", "jaen", "alcobendas", "sofia", "paignton", "elche", "liege", "canberra", "amstelveen", "bern", "logrono", "almeria", "malaga", "albufeira", "nashville", "nara", "strasbourg", "montpellier", "tainan", "benalmadena", "cologne", "jerez-de-la-frontera", "genoa", "casablanca", "ravenna", "galway", "hoi-an", "carlisle", "ajaccio", "treviso", "torun", "la-rochelle", "toulon", "tavira", "cuenca-spain", "guadalajara-mexico", "caceres", "trento", "bielefeld", "nantes", "belo-horizonte", "blackpool", "abu-dhabi", "riga", "norwich", "barcelona", "adelaide", "crawley", "bonn", "nha-trang", "essen", "rovinj", "mexico-city", "burgos", "toledo", "venice", "heraklion", "badajoz", "zagreb", "hue", "a-coruna", "seminyak", "lyon", "motril", "edirne", "leon-spain", "cartagena", "salzburg", "mostar", "pula", "lublin", "limoges", "cullera", "plymouth-united-kingdom", "reading", "aalborg", "kobe", "eisenach", "stuttgart", "sabadell", "reims", "ulm", "munster", "nadi", "lausanne", "jeddah", "bregenz", "montevideo", "playa-blanca", "teruel", "breda", "nancy", "lund", "sapporo", "karlsruhe", "riva-del-garda", "ferrara", "swinoujscie", "chester", "aranjuez", "boston", "incheon", "chaves", "chemnitz", "szklarska-poreba", "le-touquet-paris-plage", "flensburg", "albacete", "brisbane"]);

const TOPA32 = [...TOP300_32];
/** T32.28: demand rank (0 = most searched). */
export const TOP_RANK32 = (slug: string) => TOPA32.indexOf(slug);
/** T32.28: "Most searched in <country>" line for hotel pages (links to top-demand cities of the same country). */
const POP32: Record<L7, (c: string) => string> = { en: (c) => `Most searched destinations in ${c}`, es: (c) => `Destinos más buscados en ${c}`, de: (c) => `Meistgesuchte Reiseziele in ${c}`, fr: (c) => `Destinations les plus recherchées : ${c}`, it: (c) => `Destinazioni più cercate in ${c}`, pt: (c) => `Destinos mais procurados em ${c}`, da: (c) => `Mest søgte destinationer i ${c}` };
export const popLine32 = (L: string, country: string, items: { href: string; name: string }[]) =>
  items.length ? `<p class="hp5-near" data-t32="pop"><b>${pick(POP32, L)(country)}:</b> ${items.map((x) => `<a href="${x.href}">${x.name}</a>`).join(" · ")}</p>` : "";

/** T32.27/T32.39: HTML site map block (all the sections that exist in the 7 languages), grouped in a details element. */
const SEC32: Record<L7, { h: string; g: [string, [string, string][]][] }> = {
  en: { h: "Site map: all sections", g: [["Destinations", [["/regions", "Regions"], ["/coastal-cities", "Coastal cities"], ["/islands", "Islands"], ["/routes", "Routes"], ["/map", "Map"]]], ["Rankings and data", [["/hotels-by-price", "Hotels by price"], ["/cheap-cities", "Cheapest cities"], ["/hotel-price-index", "Hotel price index"], ["/reports/hotel-prices-europe", "Hotel prices in Europe"], ["/awards", "Awards"], ["/lists", "Lists"]]], ["Hotels with", [["/pools", "Pools"], ["/gyms", "Gyms"], ["/near-me", "Near me"]]], ["Plan", [["/guides", "Guides"], ["/events", "Events calendar"], ["/tools", "Travel tools"], ["/how-we-choose", "How we choose"], ["/open-data", "Open data"]]], ["About the data", [["/changelog", "Changelog"], ["/sources", "Sources"], ["/for-hotels", "For hotels"], ["/answers", "Answers"]]]] },
  es: { h: "Mapa del sitio: todas las secciones", g: [["Destinos", [["/regions", "Regiones"], ["/coastal-cities", "Ciudades de costa"], ["/islands", "Islas"], ["/routes", "Rutas"], ["/map", "Mapa"]]], ["Rankings y datos", [["/hotels-by-price", "Hoteles por precio"], ["/cheap-cities", "Ciudades más baratas"], ["/hotel-price-index", "Índice de precios de hoteles"], ["/reports/hotel-prices-europe", "Precios de hotel en Europa"], ["/awards", "Premios"], ["/lists", "Listas"]]], ["Hoteles con", [["/pools", "Piscina"], ["/gyms", "Gimnasio"], ["/near-me", "Cerca de mí"]]], ["Planificar", [["/guides", "Guías"], ["/events", "Calendario de eventos"], ["/tools", "Herramientas de viaje"], ["/how-we-choose", "Cómo elegimos"], ["/open-data", "Datos abiertos"]]]] },
  de: { h: "Sitemap: alle Bereiche", g: [["Reiseziele", [["/regions", "Regionen"], ["/coastal-cities", "Küstenstädte"], ["/islands", "Inseln"], ["/routes", "Routen"], ["/map", "Karte"]]], ["Rankings und Daten", [["/hotels-by-price", "Hotels nach Preis"], ["/cheap-cities", "Günstigste Städte"], ["/hotel-price-index", "Hotelpreisindex"], ["/reports/hotel-prices-europe", "Hotelpreise in Europa"], ["/awards", "Auszeichnungen"], ["/lists", "Listen"]]], ["Hotels mit", [["/pools", "Pool"], ["/gyms", "Fitnessraum"], ["/near-me", "In meiner Nähe"]]], ["Planen", [["/guides", "Ratgeber"], ["/events", "Veranstaltungskalender"], ["/tools", "Reise-Tools"], ["/how-we-choose", "So wählen wir"], ["/open-data", "Offene Daten"]]]] },
  fr: { h: "Plan du site : toutes les rubriques", g: [["Destinations", [["/regions", "Régions"], ["/coastal-cities", "Villes côtières"], ["/islands", "Îles"], ["/routes", "Itinéraires"], ["/map", "Carte"]]], ["Classements et données", [["/hotels-by-price", "Hôtels par prix"], ["/cheap-cities", "Villes les moins chères"], ["/hotel-price-index", "Indice des prix des hôtels"], ["/reports/hotel-prices-europe", "Prix des hôtels en Europe"], ["/awards", "Distinctions"], ["/lists", "Listes"]]], ["Hôtels avec", [["/pools", "Piscine"], ["/gyms", "Salle de sport"], ["/near-me", "Près de chez moi"]]], ["Préparer", [["/guides", "Guides"], ["/events", "Calendrier des événements"], ["/tools", "Outils de voyage"], ["/how-we-choose", "Notre méthode"], ["/open-data", "Données ouvertes"]]]] },
  it: { h: "Mappa del sito: tutte le sezioni", g: [["Destinazioni", [["/regions", "Regioni"], ["/coastal-cities", "Città di mare"], ["/islands", "Isole"], ["/routes", "Itinerari"], ["/map", "Mappa"]]], ["Classifiche e dati", [["/hotels-by-price", "Hotel per prezzo"], ["/cheap-cities", "Città più economiche"], ["/hotel-price-index", "Indice dei prezzi degli hotel"], ["/reports/hotel-prices-europe", "Prezzi degli hotel in Europa"], ["/awards", "Riconoscimenti"], ["/lists", "Liste"]]], ["Hotel con", [["/pools", "Piscina"], ["/gyms", "Palestra"], ["/near-me", "Vicino a me"]]], ["Pianificare", [["/guides", "Guide"], ["/events", "Calendario degli eventi"], ["/tools", "Strumenti di viaggio"], ["/how-we-choose", "Come scegliamo"], ["/open-data", "Dati aperti"]]]] },
  pt: { h: "Mapa do site: todas as secções", g: [["Destinos", [["/regions", "Regiões"], ["/coastal-cities", "Cidades costeiras"], ["/islands", "Ilhas"], ["/routes", "Rotas"], ["/map", "Mapa"]]], ["Rankings e dados", [["/hotels-by-price", "Hotéis por preço"], ["/cheap-cities", "Cidades mais baratas"], ["/hotel-price-index", "Índice de preços de hotéis"], ["/reports/hotel-prices-europe", "Preços de hotel na Europa"], ["/awards", "Prémios"], ["/lists", "Listas"]]], ["Hotéis com", [["/pools", "Piscina"], ["/gyms", "Ginásio"], ["/near-me", "Perto de si"]]], ["Planear", [["/guides", "Guias"], ["/events", "Calendário de eventos"], ["/tools", "Ferramentas de viagem"], ["/how-we-choose", "Como escolhemos"], ["/open-data", "Dados abertos"]]]] },
  da: { h: "Sitemap: alle sektioner", g: [["Destinationer", [["/regions", "Regioner"], ["/coastal-cities", "Kystbyer"], ["/islands", "Øer"], ["/routes", "Ruter"], ["/map", "Kort"]]], ["Ranglister og data", [["/hotels-by-price", "Hoteller efter pris"], ["/cheap-cities", "Billigste byer"], ["/hotel-price-index", "Hotelprisindeks"], ["/reports/hotel-prices-europe", "Hotelpriser i Europa"], ["/awards", "Priser"], ["/lists", "Lister"]]], ["Hoteller med", [["/pools", "Pool"], ["/gyms", "Fitnessrum"], ["/near-me", "I nærheden af mig"]]], ["Planlæg", [["/guides", "Guider"], ["/events", "Begivenhedskalender"], ["/tools", "Rejseværktøjer"], ["/how-we-choose", "Sådan vælger vi"], ["/open-data", "Åbne data"]]]] },
};
export const siteMap32 = (L: string) => {
  const s = pick(SEC32, L);
  return `<details class="t32map" id="site-map" style="margin:28px 0;border:1px solid rgba(127,127,127,.25);border-radius:12px;padding:12px 16px"><summary style="cursor:pointer;font-weight:700">${s.h}</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px 20px;margin-top:10px">${s.g
    .map(([h, xs]) => `<div><p style="margin:0 0 4px;font-weight:600">${h}</p><ul style="list-style:none;padding:0;margin:0">${xs.map(([p, t]) => `<li style="margin:3px 0"><a href="${pre(L)}${p}">${t}</a></li>`).join("")}</ul></div>`)
    .join("")}</div></details>`;
};

/** T32.25: the method page links several example cities (local names), not only Rome. */
const MEX32: Record<L7, string> = { en: "See the method applied in other cities", es: "Mira el método aplicado en otras ciudades", de: "Die Methode in anderen Städten", fr: "La méthode appliquée à d'autres villes", it: "Il metodo applicato ad altre città", pt: "Veja o método aplicado noutras cidades", da: "Se metoden brugt i andre byer" };
export const METHOD_CITIES32 = ["paris", "london", "barcelona", "lisbon", "berlin", "new-york", "tokyo", "prague"];
export const methodEx32 = (L: string, items: { href: string; name: string }[]) =>
  items.length ? `<p data-t32="mex"><b>${pick(MEX32, L)}:</b> ${items.map((x) => `<a href="${x.href}">${x.name}</a>`).join(" · ")}</p>` : "";

/** T32.37: accessible names for the bare "→" links (screen readers and search engines read where they go). */
const ARR32: Record<"dest" | "how" | "country", Record<L7, string>> = {
  dest: { en: "All destinations", es: "Todos los destinos", de: "Alle Reiseziele", fr: "Toutes les destinations", it: "Tutte le destinazioni", pt: "Todos os destinos", da: "Alle destinationer" },
  how: { en: "How we choose", es: "Cómo elegimos", de: "So wählen wir", fr: "Notre méthode", it: "Come scegliamo", pt: "Como escolhemos", da: "Sådan vælger vi" },
  country: { en: "Best hotels in", es: "Mejores hoteles de", de: "Die besten Hotels in", fr: "Meilleurs hôtels :", it: "Migliori hotel in", pt: "Melhores hotéis em", da: "Bedste hoteller i" },
};
export const arrow32 = (k: "dest" | "how" | "country", L: string, extra = "") => ` aria-label="${(pick(ARR32[k], L) + (extra ? " " + extra : "")).replace(/"/g, "&quot;")}"`;

/**
 * T32.42: external links checked dead on 8-dic-2026 (HTTP 404 or the domain no longer resolves; checked twice).
 * Timeouts and 5xx are not listed (often temporary). Source: docs/tandas/t32/extlinks.json.
 */
const DEAD32 = new Set<string>([
  "http://www.aeroporto.cuneo.it/",
  "http://www.angkasapura1.co.id/eng/location/bali.htm",
  "http://www.kaunasair.lt/index.php?lang=2&amp;m=2&amp;p=210",
  "http://www.kaunasair.lt/index.php?lang=2&m=2&p=210",
  "http://www.portal.gesac.it/",
  "https://www.lejardindedo.fr/",
  "https://www.nimes.aeroport.fr/en",
  "http://www.gaia.bb/content/about-gaia-inc",
  "http://www.tours.aeroport.fr/index_en.php",
  "https://garmisch-partenkirchen.dorint.com/en/hotel-at-a-glance/",
  "https://hanseatischerhof.hotelluebeck.com/en/",
  "https://www.heraklion-airport.gr/en/",
]);
const DEAD_HOSTS32 = [...DEAD32].map((u) => u.replace(/^https?:\/\//, "").split("/")[0]!);
export function unlinkDead32(html: string): string {
  if (!DEAD_HOSTS32.some((h) => html.includes(h))) return html;
  return html.replace(/<a\b[^>]*\bhref="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (m, u: string, inner: string) => (DEAD32.has(u) ? inner.replace(/<span aria-hidden="true">\s*↗\s*<\/span>/, "") : m));
}
