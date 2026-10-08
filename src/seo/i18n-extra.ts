import type { Lang } from "./i18n";

/** UI strings added in the October 2026 redesign (trust, editorial, sharing, quick dates). */
export type Extra = {
  forHotels: string;
  about: string;
  contact: string;
  privacy: string;
  terms: string;
  imprint: string;
  cookies: string;
  company: string;
  legal: string;
  explore: string;
  reviewed: (date: string) => string;
  transparency: (when: string) => string;
  independent: string;
  noPaid: string;
  share: string;
  copyLink: string;
  copied: string;
  emailMe: string;
  quick: string;
  thisWeekend: string;
  nextWeekend: string;
  inAMonth: string;
  whereStay: (c: string) => string;
  whereLead: string;
  whereSame: (a: string) => string;
  bestFor: string;
  knowBefore: string;
  forTypes: Record<string, string>;
  badgeQ: string;
  badgeHow: string;
  sources: string;
  sourcesText: string;
};

const en: Extra = {
  forHotels: "For hotels",
  about: "About us",
  contact: "Contact",
  privacy: "Privacy",
  terms: "Terms",
  imprint: "Imprint",
  cookies: "Cookies",
  company: "Company",
  legal: "Legal",
  explore: "Explore",
  reviewed: (d) => `Selected with the Top3Hotels method · Updated ${d}`,
  transparency: (w) => `Independent · No paid rankings · Prices checked ${w}`,
  independent: "Independent",
  noPaid: "No paid rankings",
  share: "Share",
  copyLink: "Copy link",
  copied: "Link copied",
  emailMe: "Email these 3 to me",
  quick: "Quick dates",
  thisWeekend: "This weekend",
  nextWeekend: "Next weekend",
  inAMonth: "In a month",
  whereStay: (c) => `Where to stay in ${c}`,
  whereLead: "Each pick sits in a different part of town. Choose the base that fits your trip.",
  whereSame: (a) => `All three picks are in ${a}, so you can choose purely on budget and style.`,
  bestFor: "Best for",
  knowBefore: "Good to know",
  forTypes: {
    budget: "Smart-budget trips",
    value: "Most travellers",
    lux: "Special occasions",
    family: "Families",
    spa: "Wellness breaks",
    pool: "Pool days",
    pets: "Travelling with a dog",
    beach: "Beach holidays",
    central: "Sightseeing on foot",
  },
  badgeQ: "Is your hotel one of these three?",
  badgeHow: "Add the official Top 3 badge to your website. Copy this code:",
  sources: "Sources",
  sourcesText:
    "Guest scores, review counts, reference prices and hotel photos: Booking.com. City photos: Wikimedia Commons. Sights: Wikipedia. Maps: OpenStreetMap.",
};

const es: Extra = {
  ...en,
  forHotels: "Para hoteles",
  about: "Quiénes somos",
  contact: "Contacto",
  privacy: "Privacidad",
  terms: "Términos",
  imprint: "Aviso legal",
  cookies: "Cookies",
  company: "Empresa",
  legal: "Legal",
  explore: "Explorar",
  reviewed: (d) => `Seleccionado con el método Top3Hotels · Actualizado ${d}`,
  transparency: (w) => `Independiente · Sin rankings pagados · Precios revisados ${w}`,
  independent: "Independiente",
  noPaid: "Sin rankings pagados",
  share: "Compartir",
  copyLink: "Copiar enlace",
  copied: "Enlace copiado",
  emailMe: "Enviarme estos 3 por email",
  quick: "Fechas rápidas",
  thisWeekend: "Este finde",
  nextWeekend: "Próximo finde",
  inAMonth: "Dentro de un mes",
  whereStay: (c) => `Dónde dormir en ${c}`,
  whereLead: "Cada hotel está en una zona distinta. Elige la base que encaja con tu viaje.",
  whereSame: (a) => `Los tres están en ${a}: elige solo por presupuesto y estilo.`,
  bestFor: "Ideal para",
  knowBefore: "A tener en cuenta",
  forTypes: {
    budget: "Viajes con presupuesto ajustado",
    value: "La mayoría de viajeros",
    lux: "Ocasiones especiales",
    family: "Familias",
    spa: "Escapadas de bienestar",
    pool: "Días de piscina",
    pets: "Viajar con perro",
    beach: "Vacaciones de playa",
    central: "Ver la ciudad a pie",
  },
  badgeQ: "¿Tu hotel es uno de estos tres?",
  badgeHow: "Añade el sello oficial Top 3 a tu web. Copia este código:",
  sources: "Fuentes",
  sourcesText:
    "Notas, número de opiniones, precios de referencia y fotos de hoteles: Booking.com. Fotos de la ciudad: Wikimedia Commons. Lugares: Wikipedia. Mapas: OpenStreetMap.",
};

const de: Extra = {
  ...en,
  forHotels: "Für Hotels",
  about: "Über uns",
  contact: "Kontakt",
  privacy: "Datenschutz",
  terms: "Bedingungen",
  imprint: "Impressum",
  company: "Unternehmen",
  legal: "Rechtliches",
  explore: "Entdecken",
  reviewed: (d) => `Ausgewählt nach der Top3Hotels-Methode · Aktualisiert am ${d}`,
  transparency: (w) => `Unabhängig · Keine bezahlten Rankings · Preise geprüft ${w}`,
  independent: "Unabhängig",
  noPaid: "Keine bezahlten Rankings",
  share: "Teilen",
  copyLink: "Link kopieren",
  copied: "Link kopiert",
  emailMe: "Diese 3 per E-Mail senden",
  quick: "Schnelle Daten",
  thisWeekend: "Dieses Wochenende",
  nextWeekend: "Nächstes Wochenende",
  inAMonth: "In einem Monat",
  whereStay: (c) => `Wo übernachten in ${c}`,
  whereLead:
    "Jedes Hotel liegt in einem anderen Viertel. Wählen Sie die Basis, die zu Ihrer Reise passt.",
  whereSame: (a) => `Alle drei liegen in ${a} – Sie wählen also nur nach Budget und Stil.`,
  bestFor: "Ideal für",
  knowBefore: "Gut zu wissen",
  forTypes: {
    budget: "Reisen mit kleinem Budget",
    value: "Die meisten Reisenden",
    lux: "Besondere Anlässe",
    family: "Familien",
    spa: "Wellness-Auszeiten",
    pool: "Pooltage",
    pets: "Reisen mit Hund",
    beach: "Strandurlaub",
    central: "Sightseeing zu Fuß",
  },
  badgeQ: "Ist Ihr Hotel eines dieser drei?",
  badgeHow: "Fügen Sie das offizielle Top-3-Siegel auf Ihrer Website ein. Code kopieren:",
  sources: "Quellen",
  sourcesText:
    "Gästebewertungen, Anzahl der Bewertungen, Referenzpreise und Hotelfotos: Booking.com. Stadtfotos: Wikimedia Commons. Sehenswürdigkeiten: Wikipedia. Karten: OpenStreetMap.",
};

const fr: Extra = {
  ...en,
  forHotels: "Pour les hôtels",
  about: "Qui sommes-nous",
  contact: "Contact",
  privacy: "Confidentialité",
  terms: "Conditions",
  imprint: "Mentions légales",
  company: "Société",
  legal: "Légal",
  explore: "Explorer",
  reviewed: (d) => `Sélectionné selon la méthode Top3Hotels · Mis à jour le ${d}`,
  transparency: (w) => `Indépendant · Aucun classement payant · Prix vérifiés ${w}`,
  independent: "Indépendant",
  noPaid: "Aucun classement payant",
  share: "Partager",
  copyLink: "Copier le lien",
  copied: "Lien copié",
  emailMe: "M'envoyer ces 3 par e-mail",
  quick: "Dates rapides",
  thisWeekend: "Ce week-end",
  nextWeekend: "Le week-end prochain",
  inAMonth: "Dans un mois",
  whereStay: (c) => `Où dormir à ${c}`,
  whereLead:
    "Chaque hôtel est dans un quartier différent. Choisissez la base qui convient à votre séjour.",
  whereSame: (a) =>
    `Les trois sont à ${a} : choisissez simplement selon votre budget et votre style.`,
  bestFor: "Idéal pour",
  knowBefore: "Bon à savoir",
  forTypes: {
    budget: "Voyages à petit budget",
    value: "La plupart des voyageurs",
    lux: "Grandes occasions",
    family: "Familles",
    spa: "Séjours bien-être",
    pool: "Journées piscine",
    pets: "Voyager avec un chien",
    beach: "Vacances à la plage",
    central: "Visiter à pied",
  },
  badgeQ: "Votre hôtel fait-il partie de ces trois ?",
  badgeHow: "Ajoutez le badge officiel Top 3 à votre site. Copiez ce code :",
  sources: "Sources",
  sourcesText:
    "Notes, nombre d'avis, prix de référence et photos d'hôtels : Booking.com. Photos de la ville : Wikimedia Commons. Lieux : Wikipédia. Cartes : OpenStreetMap.",
};

const it: Extra = {
  ...en,
  forHotels: "Per gli hotel",
  about: "Chi siamo",
  contact: "Contatti",
  privacy: "Privacy",
  terms: "Termini",
  imprint: "Note legali",
  company: "Azienda",
  legal: "Legale",
  explore: "Esplora",
  reviewed: (d) => `Selezionato con il metodo Top3Hotels · Aggiornato il ${d}`,
  transparency: (w) => `Indipendente · Nessuna classifica a pagamento · Prezzi verificati ${w}`,
  independent: "Indipendente",
  noPaid: "Nessuna classifica a pagamento",
  share: "Condividi",
  copyLink: "Copia link",
  copied: "Link copiato",
  emailMe: "Inviami questi 3 via email",
  quick: "Date rapide",
  thisWeekend: "Questo weekend",
  nextWeekend: "Prossimo weekend",
  inAMonth: "Tra un mese",
  whereStay: (c) => `Dove dormire a ${c}`,
  whereLead: "Ogni hotel è in una zona diversa. Scegli la base giusta per il tuo viaggio.",
  whereSame: (a) => `Tutti e tre sono a ${a}: scegli solo in base a budget e stile.`,
  bestFor: "Ideale per",
  knowBefore: "Da sapere",
  forTypes: {
    budget: "Viaggi low cost",
    value: "La maggior parte dei viaggiatori",
    lux: "Occasioni speciali",
    family: "Famiglie",
    spa: "Weekend benessere",
    pool: "Giornate in piscina",
    pets: "Viaggiare con il cane",
    beach: "Vacanze al mare",
    central: "Visitare a piedi",
  },
  badgeQ: "Il tuo hotel è uno di questi tre?",
  badgeHow: "Aggiungi il badge ufficiale Top 3 al tuo sito. Copia questo codice:",
  sources: "Fonti",
  sourcesText:
    "Voti, numero di recensioni, prezzi di riferimento e foto degli hotel: Booking.com. Foto della città: Wikimedia Commons. Luoghi: Wikipedia. Mappe: OpenStreetMap.",
};

const pt: Extra = {
  ...en,
  forHotels: "Para hotéis",
  about: "Quem somos",
  contact: "Contacto",
  privacy: "Privacidade",
  terms: "Termos",
  imprint: "Informação legal",
  company: "Empresa",
  legal: "Legal",
  explore: "Explorar",
  reviewed: (d) => `Selecionado com o método Top3Hotels · Atualizado a ${d}`,
  transparency: (w) => `Independente · Sem rankings pagos · Preços verificados ${w}`,
  independent: "Independente",
  noPaid: "Sem rankings pagos",
  share: "Partilhar",
  copyLink: "Copiar link",
  copied: "Link copiado",
  emailMe: "Enviar-me estes 3 por email",
  quick: "Datas rápidas",
  thisWeekend: "Este fim de semana",
  nextWeekend: "Próximo fim de semana",
  inAMonth: "Daqui a um mês",
  whereStay: (c) => `Onde ficar em ${c}`,
  whereLead: "Cada hotel fica numa zona diferente. Escolha a base certa para a sua viagem.",
  whereSame: (a) => `Os três ficam em ${a}: escolha apenas pelo orçamento e pelo estilo.`,
  bestFor: "Ideal para",
  knowBefore: "A saber",
  forTypes: {
    budget: "Viagens económicas",
    value: "A maioria dos viajantes",
    lux: "Ocasiões especiais",
    family: "Famílias",
    spa: "Escapadinhas de bem-estar",
    pool: "Dias de piscina",
    pets: "Viajar com cão",
    beach: "Férias de praia",
    central: "Conhecer a pé",
  },
  badgeQ: "O seu hotel é um destes três?",
  badgeHow: "Adicione o selo oficial Top 3 ao seu site. Copie este código:",
  sources: "Fontes",
  sourcesText:
    "Notas, número de avaliações, preços de referência e fotos dos hotéis: Booking.com. Fotos da cidade: Wikimedia Commons. Locais: Wikipédia. Mapas: OpenStreetMap.",
};

const da: Extra = {
  ...en,
  forHotels: "For hoteller",
  about: "Om os",
  contact: "Kontakt",
  privacy: "Privatliv",
  terms: "Vilkår",
  imprint: "Juridisk information",
  company: "Virksomhed",
  legal: "Juridisk",
  explore: "Udforsk",
  reviewed: (d) => `Udvalgt efter Top3Hotels-metoden · Opdateret ${d}`,
  transparency: (w) => `Uafhængig · Ingen betalte placeringer · Priser tjekket ${w}`,
  independent: "Uafhængig",
  noPaid: "Ingen betalte placeringer",
  share: "Del",
  copyLink: "Kopiér link",
  copied: "Link kopieret",
  emailMe: "Send mig de 3 på e-mail",
  quick: "Hurtige datoer",
  thisWeekend: "Denne weekend",
  nextWeekend: "Næste weekend",
  inAMonth: "Om en måned",
  whereStay: (c) => `Hvor skal man bo i ${c}`,
  whereLead: "Hvert hotel ligger i sin egen del af byen. Vælg den base, der passer til din rejse.",
  whereSame: (a) => `Alle tre ligger i ${a}, så du kan vælge alene efter budget og stil.`,
  bestFor: "Bedst til",
  knowBefore: "Godt at vide",
  forTypes: {
    budget: "Rejser på budget",
    value: "De fleste rejsende",
    lux: "Særlige anledninger",
    family: "Familier",
    spa: "Wellnessophold",
    pool: "Pooldage",
    pets: "Rejser med hund",
    beach: "Strandferie",
    central: "Sightseeing til fods",
  },
  badgeQ: "Er dit hotel et af disse tre?",
  badgeHow: "Tilføj det officielle Top 3-badge på jeres hjemmeside. Kopiér denne kode:",
  sources: "Kilder",
  sourcesText:
    "Gæstescorer, antal anmeldelser, referencepriser og hotelfotos: Booking.com. Byfotos: Wikimedia Commons. Seværdigheder: Wikipedia. Kort: OpenStreetMap.",
};

export const X: Record<Lang, Extra> = { en, es, de, fr, it, pt, da };
