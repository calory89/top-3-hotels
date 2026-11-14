/** UI strings for server-rendered pages. Hotel names, reviews and guest quotes stay in their source language. */
export const LANGS = ["en", "es", "de", "fr", "it", "pt", "da"] as const;
export type Lang = (typeof LANGS)[number];

type Dict = {
  htmlLang: string;
  name: string;
  home: string;
  search: string;
  allDest: string;
  how: string;
  lists: string;
  cat: { Budget: string; "Best Value": string; Luxury: string; Upscale: string };
  tag: { Budget: string; "Best Value": string; Luxury: string };
  ourPick: string;
  cityPhoto: string;
  fromNav: string;
  fromTitle: (a: string) => string;
  fromH1: (a: string) => string;
  fromLead: (a: string, n: number) => string;
  popular: string;
  homeH1: string;
  title: (city: string) => string;
  desc: (city: string, country: string, b: string, v: string, l: string) => string;
  h1: (city: string) => string;
  lead: (n?: number) => string;
  checkIn: string;
  checkOut: string;
  seeDates: string;
  perNight: string;
  refRate: string;
  reviews: string;
  location: string;
  checkPrice: string;
  compare: string;
  map: string;
  why: (label: string) => string;
  guestsSay: string;
  checked: (days: number) => string;
  walk: (min: number, place: string) => string;
  km: (km: string, place: string) => string;
  compared: (city: string) => string;
  cols: [string, string, string, string, string, string];
  faqTitle: (city: string) => string;
  faq: {
    budget: (city: string) => string;
    value: (city: string) => string;
    lux: (city: string) => string;
    where: (city: string) => string;
    live: string;
    whereA: (areas: string) => string;
    liveA: (dates: string, checked: string) => string;
  };
  howTitle: string;
  howText: string;
  near: (city: string) => string;
  moreIn: (country: string) => string;
  allIn: (country: string) => string;
  footer: string;
  disclaimer: string;
  countryTitle: (country: string, n: number) => string;
  countryH1: (country: string) => string;
  countryLead: (n: number) => string;
  destTitle: (n: number) => string;
  destH1: (n: number) => string;
  destLead: (n: number) => string;
  notFound: string;
  tags: Record<string, string>;
  themes: Record<string, { title: string; h1: string; lead: string }>;
  listsTitle: string;
  listsLead: string;
  photo: string;
  mapHint: string;
};

const en: Dict = {
  htmlLang: "en",
  name: "English",
  home: "Home",
  search: "Search",
  allDest: "All destinations",
  how: "How we choose",
  lists: "Best-of lists",
  cat: {
    Budget: "Budget",
    "Best Value": "Best Value",
    Luxury: "Luxury",
    Upscale: "Upscale alternative",
  },
  tag: {
    Budget: "Spend thoughtfully",
    "Best Value": "The balanced pick",
    Luxury: "Make it exceptional",
  },
  ourPick: "Our pick",
  cityPhoto: "City photo · hotel photos on Booking.com",
  fromNav: "Direct flights from Denmark",
  fromTitle: (a) => `Direct flights from ${a}: the 3 best hotels in every destination | Top3Hotels`,
  fromH1: (a) => `Fly direct from ${a}`,
  fromLead: (a, n) =>
    `${n} destinations with direct flights from ${a} Airport. For each one: one Budget, one Best Value and one Luxury hotel. Sourced scores and reference prices.`,
  popular: "Popular destinations",
  homeH1: "Top 3 hotels in every city",
  title: (c) => `Best Hotels in ${c} (2026): Budget, Best Value & Luxury | Top3Hotels`,
  desc: (c, co, b, v, l) =>
    `The 3 best hotels in ${c}, ${co}: ${b} (budget), ${v} (best value) and ${l} (luxury). Sourced guest scores and reference prices.`,
  h1: (c) => `The 3 best hotels in ${c}`,
  lead: (n) =>
    `One Budget, one Best Value, one Luxury${n ? `, chosen from ${n} hotels Booking.com returned for the same stay` : ""}. No endless list: pick your style and book.`,
  checkIn: "Check in",
  checkOut: "Check out",
  seeDates: "See the 3 for my dates",
  perNight: "/ night",
  refRate: "Reference rate",
  reviews: "reviews",
  location: "Location",
  checkPrice: "Check price & availability",
  compare: "Compare prices",
  map: "Map",
  why: (l) => `Why this ${l} pick`,
  guestsSay: "Guests say",
  checked: (d) =>
    d <= 0
      ? "Price checked today"
      : d === 1
        ? "Price checked yesterday"
        : `Price checked ${d} days ago`,
  walk: (m, p) => `≈ ${m} min walk to ${p}`,
  km: (k, p) => `${k} km to ${p}`,
  compared: (c) => `${c} hotels compared`,
  cols: ["Pick", "Hotel", "Area", "Stars", "Guest score", "Ref. price / night"],
  faqTitle: (c) => `Questions about hotels in ${c}`,
  faq: {
    budget: (c) => `What is the best budget hotel in ${c}?`,
    value: (c) => `What is the best value hotel in ${c}?`,
    lux: (c) => `What is the best luxury hotel in ${c}?`,
    where: (c) => `Where should I stay in ${c}?`,
    live: "Are these hotel prices live?",
    whereA: (a) =>
      `Our three picks are in ${a}. Open each hotel on the map to see the neighbourhood before you book.`,
    liveA: (d, ch) =>
      `No. They are reference rates for ${d}, 2 adults and 1 room, checked on Booking.com ${ch}. The booking link shows the current rate for your dates.`,
  },
  howTitle: "How we pick the three",
  howText:
    "Budget is the lowest eligible reference rate. Best Value balances price and guest score. Luxury prioritises five-star hotels; if none qualify, a four-star rated 8.5+ is labelled as an upscale alternative. Every pick shows its source, review count and when we checked it. This is a data-based shortlist, not a paid ranking.",
  near: (c) => `Near ${c}`,
  moreIn: (c) => `More in ${c}`,
  allIn: (c) => `All ${c} destinations →`,
  footer: "Three hotels per city, chosen by public rules.",
  disclaimer:
    "Independent guide. Booking links may earn us a commission at no cost to you. Reference prices, not live quotes.",
  countryTitle: (c, n) => (n === 1 ? `Best Hotels in ${c} (2026): Our 3 Picks` : `Best Hotels in ${c} (2026): ${n} Cities, 3 Picks Each`),
  countryH1: (c) => `The best hotels in ${c}`,
  countryLead: (n) => `${n} ${n === 1 ? "destination" : "destinations"}. Three picks in each: Budget, Best Value and Luxury.`,
  destTitle: (n) => `All ${n} Destinations: Best Hotels by City | Top3Hotels`,
  destH1: (n) => `All ${n} destinations`,
  destLead: (n) =>
    `Every city has exactly three hotels: Budget, Best Value and Luxury. ${n} countries.`,
  notFound: "We're not in that city yet",
  tags: {
    pool: "Pool",
    beach: "Beachfront",
    pets: "Pets allowed",
    family: "Family rooms",
    spa: "Spa",
    parking: "Free parking",
    breakfast: "Great breakfast",
    ac: "Air conditioning",
    gym: "Gym",
  },
  themes: {
    beach: {
      title: "Best beachfront hotels",
      h1: "The best beachfront hotels",
      lead: "Every hotel here is one of our three picks in its city and lists beachfront or private-beach access on Booking.com.",
    },
    pool: {
      title: "Best hotels with a pool",
      h1: "The best hotels with a pool",
      lead: "Top-3 picks that list a swimming pool, sorted by guest score.",
    },
    pets: {
      title: "Best pet-friendly hotels",
      h1: "The best pet-friendly hotels",
      lead: "Top-3 picks that accept pets, sorted by guest score. Always confirm fees with the hotel.",
    },
    family: {
      title: "Best family hotels",
      h1: "The best hotels for families",
      lead: "Top-3 picks with family rooms, sorted by guest score.",
    },
    spa: {
      title: "Best hotels with a spa",
      h1: "The best hotels with a spa",
      lead: "Top-3 picks with spa or wellness facilities, sorted by guest score.",
    },
    budget: {
      title: "Best budget hotels",
      h1: "The best budget hotels",
      lead: "The Budget pick of every city, sorted by guest score and price.",
    },
    luxury: {
      title: "Best luxury hotels",
      h1: "The best luxury hotels",
      lead: "The Luxury pick of every city, sorted by guest score.",
    },
  },
  listsTitle: "Best-of hotel lists",
  listsLead: "Themed shortlists built from our three picks in every city.",
  photo: "Photo",
  mapHint: "The three picks and the city's best-known sights.",
};

const es: Dict = {
  ...en,
  htmlLang: "es",
  name: "Español",
  home: "Inicio",
  search: "Buscar",
  allDest: "Todos los destinos",
  how: "Cómo elegimos",
  lists: "Listas",
  cat: {
    Budget: "Económico",
    "Best Value": "Mejor calidad-precio",
    Luxury: "Lujo",
    Upscale: "Alternativa superior",
  },
  tag: {
    Budget: "Gasta con cabeza",
    "Best Value": "El equilibrio perfecto",
    Luxury: "Date un capricho",
  },
  ourPick: "Nuestra elección",
  cityPhoto: "Foto de la ciudad · fotos del hotel en Booking.com",
  fromNav: "Vuelos directos desde Dinamarca",
  fromTitle: (a) =>
    `Vuelos directos desde ${a}: los 3 mejores hoteles de cada destino | Top3Hotels`,
  fromH1: (a) => `Vuela directo desde ${a}`,
  fromLead: (a, n) =>
    `${n} destinos con vuelo directo desde el aeropuerto de ${a}. En cada uno: un hotel económico, uno calidad-precio y uno de lujo. Notas con fuente y precios de referencia.`,
  popular: "Destinos populares",
  homeH1: "Los 3 mejores hoteles de cada ciudad",
  title: (c) => `Mejores hoteles en ${c} (2026): económico, calidad-precio y lujo`,
  desc: (c, co, b, v, l) =>
    `Los 3 mejores hoteles de ${c}, ${co}: ${b} (económico), ${v} (calidad-precio) y ${l} (lujo). Notas de huéspedes con fuente y precios de referencia.`,
  h1: (c) => `Los 3 mejores hoteles de ${c}`,
  lead: (n) =>
    `Uno económico, uno calidad-precio y uno de lujo${n ? `, elegidos entre ${n} hoteles de Booking.com para la misma estancia` : ""}. Sin listas infinitas: elige tu estilo y reserva.`,
  checkIn: "Entrada",
  checkOut: "Salida",
  seeDates: "Ver los 3 con mis fechas",
  perNight: "/ noche",
  refRate: "Precio de referencia",
  reviews: "opiniones",
  location: "Ubicación",
  checkPrice: "Ver precio y disponibilidad",
  compare: "Comparar precios",
  map: "Mapa",
  why: (l) => `Por qué este ${l}`,
  guestsSay: "Los huéspedes dicen",
  checked: (d) =>
    d <= 0
      ? "Precio revisado hoy"
      : d === 1
        ? "Precio revisado ayer"
        : `Precio revisado hace ${d} días`,
  walk: (m, p) => `≈ ${m} min a pie de ${p}`,
  km: (k, p) => `a ${k} km de ${p}`,
  compared: (c) => `Hoteles de ${c} comparados`,
  cols: ["Categoría", "Hotel", "Zona", "Estrellas", "Nota", "Precio ref. / noche"],
  faqTitle: (c) => `Preguntas sobre hoteles en ${c}`,
  faq: {
    budget: (c) => `¿Cuál es el mejor hotel económico de ${c}?`,
    value: (c) => `¿Cuál es el hotel con mejor calidad-precio de ${c}?`,
    lux: (c) => `¿Cuál es el mejor hotel de lujo de ${c}?`,
    where: (c) => `¿Dónde alojarse en ${c}?`,
    live: "¿Los precios son en tiempo real?",
    whereA: (a) =>
      `Nuestros tres hoteles están en ${a}. Ábrelos en el mapa para ver el barrio antes de reservar.`,
    liveA: (d, ch) =>
      `No. Son precios de referencia para ${d}, 2 adultos y 1 habitación, revisados en Booking.com ${ch}. El enlace de reserva muestra el precio actual para tus fechas.`,
  },
  howTitle: "Cómo elegimos los tres",
  howText:
    "El económico es la tarifa de referencia más baja que cumple los criterios. El de mejor calidad-precio equilibra precio y nota de los huéspedes. El de lujo prioriza hoteles de cinco estrellas; si ninguno cumple, un cuatro estrellas con 8,5 o más aparece como alternativa superior. Cada elección muestra su fuente, el número de opiniones y cuándo la revisamos. No es un ranking pagado.",
  near: (c) => `Cerca de ${c}`,
  moreIn: (c) => `Más en ${c}`,
  allIn: (c) => `Todos los destinos de ${c} →`,
  footer: "Tres hoteles por ciudad, elegidos con reglas públicas.",
  disclaimer:
    "Guía independiente. Los enlaces de reserva pueden darnos una comisión sin coste para ti. Precios de referencia, no en tiempo real.",
  countryTitle: (c, n) => (n === 1 ? `Mejores hoteles en ${c} (2026): nuestros 3 elegidos` : `Mejores hoteles en ${c} (2026): ${n} ciudades, 3 en cada una`),
  countryH1: (c) => `Los mejores hoteles de ${c}`,
  countryLead: (n) => `${n} ${n === 1 ? "destino" : "destinos"}. Tres opciones en ${n === 1 ? "él" : "cada uno"}: económico, calidad-precio y lujo.`,
  destTitle: (n) => `Los ${n} destinos: Mejores hoteles por ciudad | Top3Hotels`,
  destH1: (n) => `Los ${n} destinos`,
  destLead: (n) =>
    `Cada ciudad tiene exactamente tres hoteles: económico, calidad-precio y lujo. ${n} países.`,
  notFound: "Aún no tenemos esa ciudad",
  tags: {
    pool: "Piscina",
    beach: "Primera línea",
    pets: "Admite mascotas",
    family: "Habitaciones familiares",
    spa: "Spa",
    parking: "Parking gratis",
    breakfast: "Buen desayuno",
    ac: "Aire acondicionado",
    gym: "Gimnasio",
  },
  themes: {
    beach: {
      title: "Mejores hoteles en primera línea de playa",
      h1: "Los mejores hoteles en primera línea de playa",
      lead: "Cada hotel es uno de nuestros tres elegidos en su ciudad y tiene acceso a playa según Booking.com.",
    },
    pool: {
      title: "Mejores hoteles con piscina",
      h1: "Los mejores hoteles con piscina",
      lead: "Nuestros elegidos con piscina, ordenados por nota.",
    },
    pets: {
      title: "Mejores hoteles que admiten mascotas",
      h1: "Los mejores hoteles que admiten mascotas",
      lead: "Nuestros elegidos que aceptan mascotas. Confirma siempre los suplementos con el hotel.",
    },
    family: {
      title: "Mejores hoteles para familias",
      h1: "Los mejores hoteles para familias",
      lead: "Nuestros elegidos con habitaciones familiares, ordenados por nota.",
    },
    spa: {
      title: "Mejores hoteles con spa",
      h1: "Los mejores hoteles con spa",
      lead: "Nuestros elegidos con spa o zona wellness, ordenados por nota.",
    },
    budget: {
      title: "Mejores hoteles económicos",
      h1: "Los mejores hoteles económicos",
      lead: "El económico de cada ciudad, ordenado por nota y precio.",
    },
    luxury: {
      title: "Mejores hoteles de lujo",
      h1: "Los mejores hoteles de lujo",
      lead: "El de lujo de cada ciudad, ordenado por nota.",
    },
  },
  listsTitle: "Listas de los mejores hoteles",
  listsLead: "Listas temáticas hechas con nuestros tres elegidos de cada ciudad.",
  photo: "Foto",
  mapHint: "Los tres hoteles y los lugares más conocidos de la ciudad.",
};

const de: Dict = {
  ...en,
  htmlLang: "de",
  name: "Deutsch",
  home: "Start",
  search: "Suche",
  allDest: "Alle Reiseziele",
  how: "So wählen wir",
  lists: "Bestenlisten",
  cat: {
    Budget: "Günstig",
    "Best Value": "Bestes Preis-Leistungs-Verhältnis",
    Luxury: "Luxus",
    Upscale: "Gehobene Alternative",
  },
  tag: {
    Budget: "Clever sparen",
    "Best Value": "Die ausgewogene Wahl",
    Luxury: "Etwas Besonderes",
  },
  ourPick: "Unsere Wahl",
  cityPhoto: "Stadtfoto · Hotelfotos auf Booking.com",
  fromNav: "Direktflüge ab Dänemark",
  fromTitle: (a) => `Direktflüge ab ${a}: die 3 besten Hotels an jedem Ziel | Top3Hotels`,
  fromH1: (a) => `Direkt ab ${a}`,
  fromLead: (a, n) =>
    `${n} Ziele mit Direktflug ab Flughafen ${a}. Für jedes: ein günstiges Hotel, eines mit bestem Preis-Leistungs-Verhältnis und ein Luxushotel.`,
  popular: "Beliebte Reiseziele",
  homeH1: "Die 3 besten Hotels jeder Stadt",
  title: (c) => `Beste Hotels in ${c} (2026): günstig, Preis-Leistung, Luxus`,
  desc: (c, co, b, v, l) =>
    `Die 3 besten Hotels in ${c}, ${co}: ${b} (günstig), ${v} (Preis-Leistung) und ${l} (Luxus). Bewertungen mit Quelle und Referenzpreise.`,
  h1: (c) => `Die 3 besten Hotels in ${c}`,
  lead: (n) =>
    `Ein günstiges, eines mit bestem Preis-Leistungs-Verhältnis und ein Luxushotel${n ? ` – ausgewählt aus ${n} Hotels, die Booking.com für denselben Aufenthalt anzeigte` : ""}. Keine endlose Liste.`,
  checkIn: "Anreise",
  checkOut: "Abreise",
  seeDates: "Die 3 für meine Daten",
  perNight: "/ Nacht",
  refRate: "Referenzpreis",
  reviews: "Bewertungen",
  location: "Lage",
  checkPrice: "Preis & Verfügbarkeit prüfen",
  compare: "Preise vergleichen",
  map: "Karte",
  why: (l) => `Warum diese Wahl (${l})`,
  guestsSay: "Das sagen Gäste",
  checked: (d) =>
    d <= 0
      ? "Preis heute geprüft"
      : d === 1
        ? "Preis gestern geprüft"
        : `Preis vor ${d} Tagen geprüft`,
  walk: (m, p) => `≈ ${m} Min. zu Fuß zu ${p}`,
  km: (k, p) => `${k} km bis ${p}`,
  compared: (c) => `Hotels in ${c} im Vergleich`,
  cols: ["Kategorie", "Hotel", "Viertel", "Sterne", "Gästebewertung", "Ref.-Preis / Nacht"],
  faqTitle: (c) => `Fragen zu Hotels in ${c}`,
  faq: {
    budget: (c) => `Welches ist das beste günstige Hotel in ${c}?`,
    value: (c) => `Welches Hotel in ${c} hat das beste Preis-Leistungs-Verhältnis?`,
    lux: (c) => `Welches ist das beste Luxushotel in ${c}?`,
    where: (c) => `Wo übernachtet man am besten in ${c}?`,
    live: "Sind die Preise live?",
    whereA: (a) =>
      `Unsere drei Hotels liegen in ${a}. Öffnen Sie jedes Hotel auf der Karte, bevor Sie buchen.`,
    liveA: (d, ch) =>
      `Nein. Es sind Referenzpreise für ${d}, 2 Erwachsene und 1 Zimmer, ${ch} auf Booking.com geprüft. Der Buchungslink zeigt den aktuellen Preis für Ihre Daten.`,
  },
  howTitle: "So wählen wir die drei",
  howText:
    "Günstig ist der niedrigste passende Referenzpreis. Preis-Leistung wägt Preis und Gästebewertung ab. Luxus bevorzugt Fünf-Sterne-Hotels; erfüllt keines die Kriterien, erscheint ein Vier-Sterne-Hotel mit 8,5+ als gehobene Alternative. Jede Wahl zeigt Quelle, Anzahl der Bewertungen und Prüfdatum. Kein bezahltes Ranking.",
  near: (c) => `In der Nähe von ${c}`,
  moreIn: (c) => `Mehr in ${c}`,
  allIn: (c) => `Alle Reiseziele in ${c} →`,
  footer: "Drei Hotels pro Stadt, nach öffentlichen Regeln gewählt.",
  disclaimer:
    "Unabhängiger Ratgeber. Buchungslinks können uns eine Provision bringen, ohne Kosten für Sie. Referenzpreise, keine Live-Angebote.",
  countryTitle: (c, n) => (n === 1 ? `Beste Hotels in ${c} (2026): unsere 3 Tipps` : `Beste Hotels in ${c} (2026): ${n} Städte, je 3 Tipps`),
  countryH1: (c) => `Die besten Hotels in ${c}`,
  countryLead: (n) => `${n} ${n === 1 ? "Reiseziel" : "Reiseziele"}. Jeweils drei Tipps: günstig, Preis-Leistung und Luxus.`,
  destTitle: (n) => `Alle ${n} Reiseziele: die besten Hotels nach Stadt | Top3Hotels`,
  destH1: (n) => `Alle ${n} Reiseziele`,
  destLead: (n) =>
    `Jede Stadt hat genau drei Hotels: günstig, Preis-Leistung und Luxus. ${n} Länder.`,
  notFound: "Diese Stadt haben wir noch nicht",
  tags: {
    pool: "Pool",
    beach: "Strandlage",
    pets: "Haustiere erlaubt",
    family: "Familienzimmer",
    spa: "Spa",
    parking: "Gratis-Parken",
    breakfast: "Tolles Frühstück",
    ac: "Klimaanlage",
    gym: "Fitness",
  },
  themes: {
    beach: {
      title: "Die besten Strandhotels",
      h1: "Die besten Strandhotels",
      lead: "Jedes Hotel ist einer unserer drei Tipps in seiner Stadt und liegt laut Booking.com direkt am Strand.",
    },
    pool: {
      title: "Die besten Hotels mit Pool",
      h1: "Die besten Hotels mit Pool",
      lead: "Unsere Tipps mit Pool, sortiert nach Gästebewertung.",
    },
    pets: {
      title: "Die besten Hotels mit Hund",
      h1: "Die besten haustierfreundlichen Hotels",
      lead: "Unsere Tipps, die Haustiere erlauben. Gebühren bitte beim Hotel prüfen.",
    },
    family: {
      title: "Die besten Familienhotels",
      h1: "Die besten Hotels für Familien",
      lead: "Unsere Tipps mit Familienzimmern, sortiert nach Gästebewertung.",
    },
    spa: {
      title: "Die besten Spa-Hotels",
      h1: "Die besten Hotels mit Spa",
      lead: "Unsere Tipps mit Spa oder Wellness, sortiert nach Gästebewertung.",
    },
    budget: {
      title: "Die besten günstigen Hotels",
      h1: "Die besten günstigen Hotels",
      lead: "Der günstige Tipp jeder Stadt, sortiert nach Bewertung und Preis.",
    },
    luxury: {
      title: "Die besten Luxushotels",
      h1: "Die besten Luxushotels",
      lead: "Der Luxus-Tipp jeder Stadt, sortiert nach Gästebewertung.",
    },
  },
  listsTitle: "Hotel-Bestenlisten",
  listsLead: "Themenlisten aus unseren drei Tipps in jeder Stadt.",
  photo: "Foto",
  mapHint: "Die drei Hotels und die bekanntesten Sehenswürdigkeiten.",
};

const fr: Dict = {
  ...en,
  htmlLang: "fr",
  name: "Français",
  home: "Accueil",
  search: "Rechercher",
  allDest: "Toutes les destinations",
  how: "Notre méthode",
  lists: "Sélections",
  cat: {
    Budget: "Petit budget",
    "Best Value": "Meilleur rapport qualité-prix",
    Luxury: "Luxe",
    Upscale: "Alternative haut de gamme",
  },
  tag: {
    Budget: "Dépenser malin",
    "Best Value": "Le choix équilibré",
    Luxury: "S'offrir l'exception",
  },
  ourPick: "Notre choix",
  cityPhoto: "Photo de la ville · photos de l’hôtel sur Booking.com",
  fromNav: "Vols directs depuis le Danemark",
  fromTitle: (a) =>
    `Vols directs depuis ${a} : les 3 meilleurs hôtels de chaque destination | Top3Hotels`,
  fromH1: (a) => `Vols directs depuis ${a}`,
  fromLead: (a, n) =>
    `${n} destinations en vol direct depuis l'aéroport de ${a}. Pour chacune : un hôtel petit budget, un qualité-prix et un luxe.`,
  popular: "Destinations populaires",
  homeH1: "Les 3 meilleurs hôtels de chaque ville",
  title: (c) => `Meilleurs hôtels à ${c} (2026) : pas cher, qualité-prix, luxe`,
  desc: (c, co, b, v, l) =>
    `Les 3 meilleurs hôtels à ${c}, ${co} : ${b} (petit budget), ${v} (qualité-prix) et ${l} (luxe). Notes sourcées et prix de référence.`,
  h1: (c) => `Les 3 meilleurs hôtels à ${c}`,
  lead: (n) =>
    `Un petit budget, un meilleur rapport qualité-prix et un luxe${n ? `, choisis parmi ${n} hôtels proposés par Booking.com pour le même séjour` : ""}. Pas de liste interminable.`,
  checkIn: "Arrivée",
  checkOut: "Départ",
  seeDates: "Voir les 3 pour mes dates",
  perNight: "/ nuit",
  refRate: "Prix de référence",
  reviews: "avis",
  location: "Emplacement",
  checkPrice: "Voir prix et disponibilités",
  compare: "Comparer les prix",
  map: "Carte",
  why: (l) => `Pourquoi ce choix (${l})`,
  guestsSay: "Les clients disent",
  checked: (d) =>
    d <= 0
      ? "Prix vérifié aujourd'hui"
      : d === 1
        ? "Prix vérifié hier"
        : `Prix vérifié il y a ${d} jours`,
  walk: (m, p) => `≈ ${m} min à pied de ${p}`,
  km: (k, p) => `à ${k} km de ${p}`,
  compared: (c) => `Hôtels de ${c} comparés`,
  cols: ["Catégorie", "Hôtel", "Quartier", "Étoiles", "Note", "Prix réf. / nuit"],
  faqTitle: (c) => `Questions sur les hôtels à ${c}`,
  faq: {
    budget: (c) => `Quel est le meilleur hôtel pas cher à ${c} ?`,
    value: (c) => `Quel hôtel offre le meilleur rapport qualité-prix à ${c} ?`,
    lux: (c) => `Quel est le meilleur hôtel de luxe à ${c} ?`,
    where: (c) => `Où loger à ${c} ?`,
    live: "Les prix sont-ils en temps réel ?",
    whereA: (a) =>
      `Nos trois hôtels sont à ${a}. Ouvrez chacun sur la carte pour voir le quartier avant de réserver.`,
    liveA: (d, ch) =>
      `Non. Ce sont des prix de référence pour ${d}, 2 adultes et 1 chambre, vérifiés sur Booking.com ${ch}. Le lien de réservation affiche le prix actuel pour vos dates.`,
  },
  howTitle: "Comment nous choisissons les trois",
  howText:
    "Le petit budget est le tarif de référence éligible le plus bas. Le qualité-prix équilibre prix et note des clients. Le luxe privilégie les cinq étoiles ; à défaut, un quatre étoiles noté 8,5+ apparaît comme alternative haut de gamme. Chaque choix affiche sa source, le nombre d'avis et sa date de vérification. Aucun classement payé.",
  near: (c) => `Près de ${c}`,
  moreIn: (c) => `Plus en ${c}`,
  allIn: (c) => `Toutes les destinations en ${c} →`,
  footer: "Trois hôtels par ville, choisis selon des règles publiques.",
  disclaimer:
    "Guide indépendant. Les liens de réservation peuvent nous rapporter une commission, sans frais pour vous. Prix de référence, pas en temps réel.",
  countryTitle: (c, n) => (n === 1 ? `Meilleurs hôtels en ${c} (2026) : nos 3 choix` : `Meilleurs hôtels en ${c} (2026) : ${n} villes, 3 choix`),
  countryH1: (c) => `Les meilleurs hôtels en ${c}`,
  countryLead: (n) =>
    `${n} ${n === 1 ? "destination" : "destinations"}. Trois choix ${n === 1 ? "" : "dans chacune "}: petit budget, qualité-prix et luxe.`,
  destTitle: (n) => `Les ${n} destinations : meilleurs hôtels par ville | Top3Hotels`,
  destH1: (n) => `Les ${n} destinations`,
  destLead: (n) =>
    `Chaque ville a exactement trois hôtels : petit budget, qualité-prix et luxe. ${n} pays.`,
  notFound: "Nous ne couvrons pas encore cette ville",
  tags: {
    pool: "Piscine",
    beach: "Bord de plage",
    pets: "Animaux acceptés",
    family: "Chambres familiales",
    spa: "Spa",
    parking: "Parking gratuit",
    breakfast: "Excellent petit-déjeuner",
    ac: "Climatisation",
    gym: "Salle de sport",
  },
  themes: {
    beach: {
      title: "Meilleurs hôtels en bord de plage",
      h1: "Les meilleurs hôtels en bord de plage",
      lead: "Chaque hôtel est l'un de nos trois choix dans sa ville et indique un accès plage sur Booking.com.",
    },
    pool: {
      title: "Meilleurs hôtels avec piscine",
      h1: "Les meilleurs hôtels avec piscine",
      lead: "Nos choix avec piscine, classés par note.",
    },
    pets: {
      title: "Meilleurs hôtels acceptant les animaux",
      h1: "Les meilleurs hôtels acceptant les animaux",
      lead: "Nos choix qui acceptent les animaux. Vérifiez les frais auprès de l'hôtel.",
    },
    family: {
      title: "Meilleurs hôtels pour les familles",
      h1: "Les meilleurs hôtels pour les familles",
      lead: "Nos choix avec chambres familiales, classés par note.",
    },
    spa: {
      title: "Meilleurs hôtels avec spa",
      h1: "Les meilleurs hôtels avec spa",
      lead: "Nos choix avec spa ou bien-être, classés par note.",
    },
    budget: {
      title: "Meilleurs hôtels pas chers",
      h1: "Les meilleurs hôtels pas chers",
      lead: "Le choix petit budget de chaque ville, classé par note et prix.",
    },
    luxury: {
      title: "Meilleurs hôtels de luxe",
      h1: "Les meilleurs hôtels de luxe",
      lead: "Le choix luxe de chaque ville, classé par note.",
    },
  },
  listsTitle: "Sélections d'hôtels",
  listsLead: "Des sélections thématiques construites avec nos trois choix dans chaque ville.",
  photo: "Photo",
  mapHint: "Les trois hôtels et les sites les plus connus de la ville.",
};

const it: Dict = {
  ...en,
  htmlLang: "it",
  name: "Italiano",
  home: "Home",
  search: "Cerca",
  allDest: "Tutte le destinazioni",
  how: "Come scegliamo",
  lists: "Classifiche",
  cat: {
    Budget: "Economico",
    "Best Value": "Miglior rapporto qualità-prezzo",
    Luxury: "Lusso",
    Upscale: "Alternativa di pregio",
  },
  tag: {
    Budget: "Spendere bene",
    "Best Value": "La scelta equilibrata",
    Luxury: "Concediti il meglio",
  },
  ourPick: "La nostra scelta",
  cityPhoto: "Foto della città · foto dell’hotel su Booking.com",
  fromNav: "Voli diretti dalla Danimarca",
  fromTitle: (a) => `Voli diretti da ${a}: i 3 migliori hotel di ogni destinazione | Top3Hotels`,
  fromH1: (a) => `Voli diretti da ${a}`,
  fromLead: (a, n) =>
    `${n} destinazioni con volo diretto dall'aeroporto di ${a}. Per ognuna: un hotel economico, uno qualità-prezzo e uno di lusso.`,
  popular: "Destinazioni popolari",
  homeH1: "I 3 migliori hotel di ogni città",
  title: (c) => `Migliori hotel a ${c} (2026): economici, qualità-prezzo, lusso`,
  desc: (c, co, b, v, l) =>
    `I 3 migliori hotel a ${c}, ${co}: ${b} (economico), ${v} (qualità-prezzo) e ${l} (lusso). Punteggi con fonte e prezzi di riferimento.`,
  h1: (c) => `I 3 migliori hotel a ${c}`,
  lead: (n) =>
    `Uno economico, uno qualità-prezzo e uno di lusso${n ? `, scelti tra ${n} hotel proposti da Booking.com per lo stesso soggiorno` : ""}. Nessuna lista infinita.`,
  checkIn: "Arrivo",
  checkOut: "Partenza",
  seeDates: "Vedi i 3 per le mie date",
  perNight: "/ notte",
  refRate: "Prezzo di riferimento",
  reviews: "recensioni",
  location: "Posizione",
  checkPrice: "Verifica prezzo e disponibilità",
  compare: "Confronta i prezzi",
  map: "Mappa",
  why: (l) => `Perché questa scelta (${l})`,
  guestsSay: "Dicono gli ospiti",
  checked: (d) =>
    d <= 0
      ? "Prezzo verificato oggi"
      : d === 1
        ? "Prezzo verificato ieri"
        : `Prezzo verificato ${d} giorni fa`,
  walk: (m, p) => `≈ ${m} min a piedi da ${p}`,
  km: (k, p) => `a ${k} km da ${p}`,
  compared: (c) => `Hotel a ${c} a confronto`,
  cols: ["Categoria", "Hotel", "Zona", "Stelle", "Voto", "Prezzo rif. / notte"],
  faqTitle: (c) => `Domande sugli hotel a ${c}`,
  faq: {
    budget: (c) => `Qual è il miglior hotel economico a ${c}?`,
    value: (c) => `Qual è l'hotel con il miglior rapporto qualità-prezzo a ${c}?`,
    lux: (c) => `Qual è il miglior hotel di lusso a ${c}?`,
    where: (c) => `Dove dormire a ${c}?`,
    live: "I prezzi sono in tempo reale?",
    whereA: (a) =>
      `I nostri tre hotel si trovano a ${a}. Aprili sulla mappa per vedere il quartiere prima di prenotare.`,
    liveA: (d, ch) =>
      `No. Sono prezzi di riferimento per ${d}, 2 adulti e 1 camera, verificati su Booking.com ${ch}. Il link di prenotazione mostra il prezzo attuale per le tue date.`,
  },
  howTitle: "Come scegliamo i tre",
  howText:
    "L'economico è la tariffa di riferimento idonea più bassa. Il qualità-prezzo bilancia prezzo e voto degli ospiti. Il lusso privilegia i cinque stelle; se nessuno è idoneo, un quattro stelle con 8,5+ compare come alternativa di pregio. Ogni scelta mostra fonte, numero di recensioni e data di verifica. Nessuna classifica a pagamento.",
  near: (c) => `Vicino a ${c}`,
  moreIn: (c) => `Altro in ${c}`,
  allIn: (c) => `Tutte le destinazioni in ${c} →`,
  footer: "Tre hotel per città, scelti con regole pubbliche.",
  disclaimer:
    "Guida indipendente. I link di prenotazione possono farci guadagnare una commissione senza costi per te. Prezzi di riferimento, non in tempo reale.",
  countryTitle: (c, n) => (n === 1 ? `Migliori hotel in ${c} (2026): le nostre 3 scelte` : `Migliori hotel in ${c} (2026): ${n} città, 3 scelte`),
  countryH1: (c) => `I migliori hotel in ${c}`,
  countryLead: (n) => `${n} ${n === 1 ? "destinazione" : "destinazioni"}. Tre scelte in ognuna: economico, qualità-prezzo e lusso.`,
  destTitle: (n) => `Tutte le ${n} destinazioni: i migliori hotel per città | Top3Hotels`,
  destH1: (n) => `Tutte le ${n} destinazioni`,
  destLead: (n) =>
    `Ogni città ha esattamente tre hotel: economico, qualità-prezzo e lusso. ${n} paesi.`,
  notFound: "Non copriamo ancora questa città",
  tags: {
    pool: "Piscina",
    beach: "Fronte mare",
    pets: "Animali ammessi",
    family: "Camere familiari",
    spa: "Spa",
    parking: "Parcheggio gratuito",
    breakfast: "Ottima colazione",
    ac: "Aria condizionata",
    gym: "Palestra",
  },
  themes: {
    beach: {
      title: "I migliori hotel fronte mare",
      h1: "I migliori hotel fronte mare",
      lead: "Ogni hotel è una delle nostre tre scelte nella sua città e indica accesso alla spiaggia su Booking.com.",
    },
    pool: {
      title: "I migliori hotel con piscina",
      h1: "I migliori hotel con piscina",
      lead: "Le nostre scelte con piscina, ordinate per voto.",
    },
    pets: {
      title: "I migliori hotel che accettano animali",
      h1: "I migliori hotel pet-friendly",
      lead: "Le nostre scelte che accettano animali. Verifica sempre i costi con l'hotel.",
    },
    family: {
      title: "I migliori hotel per famiglie",
      h1: "I migliori hotel per famiglie",
      lead: "Le nostre scelte con camere familiari, ordinate per voto.",
    },
    spa: {
      title: "I migliori hotel con spa",
      h1: "I migliori hotel con spa",
      lead: "Le nostre scelte con spa o benessere, ordinate per voto.",
    },
    budget: {
      title: "I migliori hotel economici",
      h1: "I migliori hotel economici",
      lead: "La scelta economica di ogni città, ordinata per voto e prezzo.",
    },
    luxury: {
      title: "I migliori hotel di lusso",
      h1: "I migliori hotel di lusso",
      lead: "La scelta di lusso di ogni città, ordinata per voto.",
    },
  },
  listsTitle: "Classifiche di hotel",
  listsLead: "Liste tematiche create con le nostre tre scelte in ogni città.",
  photo: "Foto",
  mapHint: "I tre hotel e i luoghi più famosi della città.",
};

const pt: Dict = {
  ...en,
  htmlLang: "pt",
  name: "Português",
  home: "Início",
  search: "Pesquisar",
  allDest: "Todos os destinos",
  how: "Como escolhemos",
  lists: "Listas",
  cat: {
    Budget: "Económico",
    "Best Value": "Melhor qualidade-preço",
    Luxury: "Luxo",
    Upscale: "Alternativa superior",
  },
  tag: {
    Budget: "Gastar com cabeça",
    "Best Value": "A escolha equilibrada",
    Luxury: "Um mimo especial",
  },
  ourPick: "A nossa escolha",
  cityPhoto: "Foto da cidade · fotos do hotel no Booking.com",
  fromNav: "Voos diretos da Dinamarca",
  fromTitle: (a) => `Voos diretos de ${a}: os 3 melhores hotéis de cada destino | Top3Hotels`,
  fromH1: (a) => `Voe direto de ${a}`,
  fromLead: (a, n) =>
    `${n} destinos com voo direto do aeroporto de ${a}. Em cada um: um hotel económico, um de qualidade-preço e um de luxo.`,
  popular: "Destinos populares",
  homeH1: "Os 3 melhores hotéis de cada cidade",
  title: (c) => `Melhores hotéis em ${c} (2026): baratos, qualidade-preço, luxo`,
  desc: (c, co, b, v, l) =>
    `Os 3 melhores hotéis em ${c}, ${co}: ${b} (económico), ${v} (qualidade-preço) e ${l} (luxo). Notas com fonte e preços de referência.`,
  h1: (c) => `Os 3 melhores hotéis em ${c}`,
  lead: (n) =>
    `Um económico, um de melhor qualidade-preço e um de luxo${n ? `, escolhidos entre ${n} hotéis do Booking.com para a mesma estadia` : ""}. Sem listas intermináveis.`,
  checkIn: "Entrada",
  checkOut: "Saída",
  seeDates: "Ver os 3 nas minhas datas",
  perNight: "/ noite",
  refRate: "Preço de referência",
  reviews: "avaliações",
  location: "Localização",
  checkPrice: "Ver preço e disponibilidade",
  compare: "Comparar preços",
  map: "Mapa",
  why: (l) => `Porquê esta escolha (${l})`,
  guestsSay: "Os hóspedes dizem",
  checked: (d) =>
    d <= 0
      ? "Preço verificado hoje"
      : d === 1
        ? "Preço verificado ontem"
        : `Preço verificado há ${d} dias`,
  walk: (m, p) => `≈ ${m} min a pé de ${p}`,
  km: (k, p) => `a ${k} km de ${p}`,
  compared: (c) => `Hotéis em ${c} comparados`,
  cols: ["Categoria", "Hotel", "Zona", "Estrelas", "Nota", "Preço ref. / noite"],
  faqTitle: (c) => `Perguntas sobre hotéis em ${c}`,
  faq: {
    budget: (c) => `Qual é o melhor hotel económico em ${c}?`,
    value: (c) => `Qual é o hotel com melhor qualidade-preço em ${c}?`,
    lux: (c) => `Qual é o melhor hotel de luxo em ${c}?`,
    where: (c) => `Onde ficar em ${c}?`,
    live: "Os preços são em tempo real?",
    whereA: (a) =>
      `Os nossos três hotéis ficam em ${a}. Abra cada um no mapa para ver o bairro antes de reservar.`,
    liveA: (d, ch) =>
      `Não. São preços de referência para ${d}, 2 adultos e 1 quarto, verificados no Booking.com ${ch}. O link de reserva mostra o preço atual para as suas datas.`,
  },
  howTitle: "Como escolhemos os três",
  howText:
    "O económico é a tarifa de referência elegível mais baixa. O de qualidade-preço equilibra preço e nota dos hóspedes. O de luxo dá prioridade a hotéis de cinco estrelas; se nenhum for elegível, um quatro estrelas com 8,5+ aparece como alternativa superior. Cada escolha mostra a fonte, o número de avaliações e quando a verificámos. Não é um ranking pago.",
  near: (c) => `Perto de ${c}`,
  moreIn: (c) => `Mais em ${c}`,
  allIn: (c) => `Todos os destinos em ${c} →`,
  footer: "Três hotéis por cidade, escolhidos com regras públicas.",
  disclaimer:
    "Guia independente. Os links de reserva podem render-nos uma comissão sem custo para si. Preços de referência, não em tempo real.",
  countryTitle: (c, n) => (n === 1 ? `Melhores hotéis em ${c} (2026): as nossas 3 escolhas` : `Melhores hotéis em ${c} (2026): ${n} cidades, 3 em cada`),
  countryH1: (c) => `Os melhores hotéis em ${c}`,
  countryLead: (n) => `${n} ${n === 1 ? "destino" : "destinos"}. Três escolhas em cada: económico, qualidade-preço e luxo.`,
  destTitle: (n) => `Os ${n} destinos: melhores hotéis por cidade | Top3Hotels`,
  destH1: (n) => `Os ${n} destinos`,
  destLead: (n) =>
    `Cada cidade tem exatamente três hotéis: económico, qualidade-preço e luxo. ${n} países.`,
  notFound: "Ainda não temos essa cidade",
  tags: {
    pool: "Piscina",
    beach: "Frente de praia",
    pets: "Aceita animais",
    family: "Quartos familiares",
    spa: "Spa",
    parking: "Estacionamento grátis",
    breakfast: "Ótimo pequeno-almoço",
    ac: "Ar condicionado",
    gym: "Ginásio",
  },
  themes: {
    beach: {
      title: "Melhores hotéis à beira-mar",
      h1: "Os melhores hotéis à beira-mar",
      lead: "Cada hotel é uma das nossas três escolhas na sua cidade e tem acesso à praia segundo o Booking.com.",
    },
    pool: {
      title: "Melhores hotéis com piscina",
      h1: "Os melhores hotéis com piscina",
      lead: "As nossas escolhas com piscina, ordenadas por nota.",
    },
    pets: {
      title: "Melhores hotéis que aceitam animais",
      h1: "Os melhores hotéis pet-friendly",
      lead: "As nossas escolhas que aceitam animais. Confirme sempre as taxas com o hotel.",
    },
    family: {
      title: "Melhores hotéis para famílias",
      h1: "Os melhores hotéis para famílias",
      lead: "As nossas escolhas com quartos familiares, ordenadas por nota.",
    },
    spa: {
      title: "Melhores hotéis com spa",
      h1: "Os melhores hotéis com spa",
      lead: "As nossas escolhas com spa ou bem-estar, ordenadas por nota.",
    },
    budget: {
      title: "Melhores hotéis económicos",
      h1: "Os melhores hotéis económicos",
      lead: "A escolha económica de cada cidade, ordenada por nota e preço.",
    },
    luxury: {
      title: "Melhores hotéis de luxo",
      h1: "Os melhores hotéis de luxo",
      lead: "A escolha de luxo de cada cidade, ordenada por nota.",
    },
  },
  listsTitle: "Listas de hotéis",
  listsLead: "Listas temáticas feitas com as nossas três escolhas em cada cidade.",
  photo: "Foto",
  mapHint: "Os três hotéis e os locais mais conhecidos da cidade.",
};

const da: Dict = {
  ...en,
  htmlLang: "da",
  name: "Dansk",
  home: "Forside",
  search: "Søg",
  allDest: "Alle destinationer",
  how: "Sådan vælger vi",
  lists: "Toplister",
  cat: {
    Budget: "Budget",
    "Best Value": "Mest for pengene",
    Luxury: "Luksus",
    Upscale: "Eksklusivt alternativ",
  },
  tag: {
    Budget: "Bruges klogt",
    "Best Value": "Det balancerede valg",
    Luxury: "Gør det til noget særligt",
  },
  ourPick: "Vores valg",
  cityPhoto: "Byfoto · hotelfotos på Booking.com",
  fromNav: "Direkte fly fra Danmark",
  fromTitle: (a) => `Direkte fly fra ${a}: de 3 bedste hoteller på hver destination | Top3Hotels`,
  fromH1: (a) => `Flyv direkte fra ${a}`,
  fromLead: (a, n) =>
    `${n} destinationer med direkte fly fra ${a} Lufthavn. For hver: ét budgethotel, ét med mest for pengene og ét luksushotel. Kilder til bedømmelser og referencepriser.`,
  popular: "Populære destinationer",
  homeH1: "De 3 bedste hoteller i hver by",
  title: (c) => `Bedste hoteller i ${c} (2026): billige, mest for pengene, luksus`,
  desc: (c, co, b, v, l) =>
    `De 3 bedste hoteller i ${c}, ${co}: ${b} (budget), ${v} (mest for pengene) og ${l} (luksus). Gæsteanmeldelser med kilde og referencepriser.`,
  h1: (c) => `De 3 bedste hoteller i ${c}`,
  lead: (n) =>
    `Ét budgethotel, ét med mest for pengene og ét luksushotel${n ? ` – valgt blandt ${n} hoteller, som Booking.com viste for samme ophold` : ""}. Ingen endeløs liste: vælg din stil og book.`,
  checkIn: "Indtjekning",
  checkOut: "Udtjekning",
  seeDates: "Se de 3 på mine datoer",
  perNight: "/ nat",
  refRate: "Referencepris",
  reviews: "anmeldelser",
  location: "Beliggenhed",
  checkPrice: "Se pris og ledighed",
  compare: "Sammenlign priser",
  map: "Kort",
  why: (l) => `Hvorfor dette valg (${l})`,
  guestsSay: "Gæsterne siger",
  checked: (d) =>
    d <= 0
      ? "Pris tjekket i dag"
      : d === 1
        ? "Pris tjekket i går"
        : `Pris tjekket for ${d} dage siden`,
  walk: (m, p) => `≈ ${m} min. gang til ${p}`,
  km: (k, p) => `${k} km til ${p}`,
  compared: (c) => `Hoteller i ${c} sammenlignet`,
  cols: ["Kategori", "Hotel", "Område", "Stjerner", "Gæstescore", "Ref.-pris / nat"],
  faqTitle: (c) => `Spørgsmål om hoteller i ${c}`,
  faq: {
    budget: (c) => `Hvad er det bedste budgethotel i ${c}?`,
    value: (c) => `Hvilket hotel i ${c} giver mest for pengene?`,
    lux: (c) => `Hvad er det bedste luksushotel i ${c}?`,
    where: (c) => `Hvor skal man bo i ${c}?`,
    live: "Er priserne live?",
    whereA: (a) =>
      `Vores tre hoteller ligger i ${a}. Åbn hvert hotel på kortet for at se området, før du booker.`,
    liveA: (d, ch) =>
      `Nej. Det er referencepriser for ${d}, 2 voksne og 1 værelse, tjekket på Booking.com ${ch}. Bookinglinket viser den aktuelle pris for dine datoer.`,
  },
  howTitle: "Sådan vælger vi de tre",
  howText:
    "Budget er den laveste godkendte referencepris. Mest for pengene balancerer pris og gæstescore. Luksus prioriterer femstjernede hoteller; hvis ingen kvalificerer sig, vises et firestjernet hotel med 8,5+ som eksklusivt alternativ. Hvert valg viser kilde, antal anmeldelser og hvornår vi tjekkede det. Ingen betalte placeringer.",
  near: (c) => `Nær ${c}`,
  moreIn: (c) => `Mere i ${c}`,
  allIn: (c) => `Alle destinationer i ${c} →`,
  footer: "Tre hoteller i hver by, valgt efter offentlige regler.",
  disclaimer:
    "Uafhængig guide. Bookinglinks kan give os en provision uden ekstra omkostning for dig. Referencepriser, ikke live-tilbud.",
  countryTitle: (c, n) => (n === 1 ? `Bedste hoteller i ${c} (2026): vores 3 valg` : `Bedste hoteller i ${c} (2026): ${n} byer, 3 i hver`),
  countryH1: (c) => `De bedste hoteller i ${c}`,
  countryLead: (n) => `${n} ${n === 1 ? "destination" : "destinationer"}. Tre valg i hver: budget, mest for pengene og luksus.`,
  destTitle: (n) => `Alle ${n} destinationer: de bedste hoteller efter by | Top3Hotels`,
  destH1: (n) => `Alle ${n} destinationer`,
  destLead: (n) =>
    `Hver by har præcis tre hoteller: budget, mest for pengene og luksus. ${n} lande.`,
  notFound: "Den by har vi ikke endnu",
  tags: {
    pool: "Pool",
    beach: "Ved stranden",
    pets: "Kæledyr tilladt",
    family: "Familieværelser",
    spa: "Spa",
    parking: "Gratis parkering",
    breakfast: "God morgenmad",
    ac: "Aircondition",
    gym: "Fitness",
  },
  themes: {
    beach: {
      title: "De bedste strandhoteller",
      h1: "De bedste hoteller ved stranden",
      lead: "Hvert hotel er et af vores tre valg i sin by og har ifølge Booking.com adgang til stranden.",
    },
    pool: {
      title: "De bedste hoteller med pool",
      h1: "De bedste hoteller med pool",
      lead: "Vores valg med pool, sorteret efter gæstescore.",
    },
    pets: {
      title: "De bedste hoteller, hvor hunden må komme med",
      h1: "De bedste kæledyrsvenlige hoteller",
      lead: "Vores valg, der tillader kæledyr. Tjek altid gebyrer med hotellet.",
    },
    family: {
      title: "De bedste familiehoteller",
      h1: "De bedste hoteller for familier",
      lead: "Vores valg med familieværelser, sorteret efter gæstescore.",
    },
    spa: {
      title: "De bedste spahoteller",
      h1: "De bedste hoteller med spa",
      lead: "Vores valg med spa eller wellness, sorteret efter gæstescore.",
    },
    budget: {
      title: "De bedste budgethoteller",
      h1: "De bedste budgethoteller",
      lead: "Budgetvalget i hver by, sorteret efter gæstescore og pris.",
    },
    luxury: {
      title: "De bedste luksushoteller",
      h1: "De bedste luksushoteller",
      lead: "Luksusvalget i hver by, sorteret efter gæstescore.",
    },
  },
  listsTitle: "Hotel-toplister",
  listsLead: "Tematiske lister bygget på vores tre valg i hver by.",
  photo: "Foto",
  mapHint: "De tre hoteller og byens mest kendte seværdigheder.",
};

export const T: Record<Lang, Dict> = { en, es, de, fr, it, pt, da };
export const isLang = (s: string): s is Lang => (LANGS as readonly string[]).includes(s);
