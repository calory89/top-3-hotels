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
export const priceRange32 = (L: string, price: string) =>
  pick({ en: `from ${price} per night (reference)`, es: `desde ${price} la noche (referencia)`, de: `ab ${price} pro Nacht (Referenz)`, fr: `à partir de ${price} la nuit (référence)`, it: `da ${price} a notte (riferimento)`, pt: `desde ${price} por noite (referência)`, da: `fra ${price} pr. nat (reference)` }, L);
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
