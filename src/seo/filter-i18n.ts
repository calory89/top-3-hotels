/**
 * T7.2-T7.5 (26-nov): gym and pool pages in de, fr, it, pt and da.
 * UI strings live here; the hotel texts (summaries, "why it wins", equipment and extras) are faithful
 * translations of the stored English texts, kept in one static file per language
 * (public/data/t3d/filters-<lang>.<hash>.json, built by tools/filters_i18n/build.py) and only for the
 * 300 most visited cities of each filter. Other cities keep the 301 to English.
 */
import IDX from "../generated/filters-i18n-index.json";
import type { Lang } from "./i18n";

export type L5 = "de" | "fr" | "it" | "pt" | "da";
export const L5S: L5[] = ["de", "fr", "it", "pt", "da"];
const IX = IDX as unknown as { files: Record<L5, string>; gyms: string[]; pools: string[] };
export const TR_GYMS = new Set(IX.gyms);
export const TR_POOLS = new Set(IX.pools);
export const isL5 = (L: Lang): L is L5 => (L5S as string[]).includes(L);
/** Languages a gym or pool city page exists in. */
export const filterLangs = (kind: "gym" | "pool", id: string): Lang[] => ((kind === "gym" ? TR_GYMS : TR_POOLS).has(id) ? ["en", "es", ...L5S] : ["en", "es"]);

type TrFile = { t: Record<string, string>; v: Record<string, string> };
const cache: Partial<Record<L5, Promise<TrFile>>> = {};
export const trLoad = (L: L5, site: string) =>
  // ?b=2: the edge cached an early 404 for the Danish file (26-nov); the query skips that cached answer
  (cache[L] ??= fetch(`${site}${IX.files[L]}?b=2`)
    .then((r) => {
      if (!r.ok) throw new Error(`tr ${r.status}`);
      return r.json() as Promise<TrFile>;
    })
    .catch((e) => {
      delete cache[L];
      throw e;
    }));

/** Returns a copy of a gym/pool city with the English fields replaced by the translation (English kept where a text is missing). */
export function trCity<C extends { bestReason_en?: string | null | undefined; luxuryNote?: string | null | undefined; tiers: Record<string, unknown> }>(c: C, id: string, kind: "gym" | "pool", tr: TrFile, cityLocal?: string): C {
  const k = kind === "gym" ? "g" : "p";
  const out = JSON.parse(JSON.stringify(c)) as C;
  const T = (key: string, en?: string | null) => (en ? tr.t[key] ?? en : en);
  const V = (s: string) => tr.v[s] ?? s;
  out.bestReason_en = T(`${k}r|${id}`, c.bestReason_en);
  out.luxuryNote = T(`${k}l|${id}`, c.luxuryNote);
  // T7.38: photo alt texts use the local city name
  if (cityLocal) (out as C & { _cn?: string })._cn = cityLocal;
  for (const [t, p0] of Object.entries(out.tiers)) {
    const p = p0 as { summary_en?: string; gym?: Record<string, unknown>; pool?: Record<string, unknown> } | null;
    if (!p) continue;
    p.summary_en = T(`${k}s|${id}|${t}`, p.summary_en) ?? "";
    // the area line is only kept when it is a place name; English descriptions ("Near Piazza del Popolo") become the city name
    const ar = (p as { area?: string | null }).area;
    if (ar && /\b(near|close|location|overlooking|the|of|and|with|in|on|by|centre|center|district|area|old|town|city|walk|minutes?|from|next|opposite|beach|view|views|downtown|historic|central)\b/i.test(ar)) (p as { area?: string | null }).area = cityLocal ?? null;
    const f = (kind === "gym" ? p.gym : p.pool) as Record<string, unknown> | undefined;
    if (!f) continue;
    for (const a of ["equipment", "extras"]) if (Array.isArray(f[a])) f[a] = (f[a] as string[]).map(V);
    for (const a of ["access", "hours", "seasonal"]) if (typeof f[a] === "string") f[a] = V(f[a] as string);
  }
  return out;
}

export const LOC: Record<Lang, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };

type Tier = "luxury" | "standard" | "budget";
const T3 = (a: string, b: string, c: string) => ({ luxury: a, standard: b, budget: c }) as Record<Tier, string>;

/** Gym page strings, same keys as TX.en in gyms.ts. */
export const GYM5 = {
  de: {
    tier: T3("Luxus", "Mittelklasse", "Günstig"),
    tierNote: T3("5-Sterne-Hotels", "4-Sterne-Hotels", "3 Sterne oder weniger"),
    h1: (c: string) => `Die besten Hotel-Fitnessräume in ${c}`,
    title: (c: string) => `Beste Hotels mit Fitnessraum in ${c} (2026): Luxus, Mittelklasse, günstig | Top3Hotels`,
    desc: (c: string, n: string[]) => `Der beste Hotel-Fitnessraum in ${c} in jeder Preisklasse, bewertet nur nach dem Fitnessraum (Größe, Geräte, Öffnungszeiten): ${n.join(", ")}.`,
    lead: "Ein Hotel pro Preisklasse, ausgewählt nach seinem Fitnessraum, nicht nach seiner Lobby. Größe, Geräte, Öffnungszeiten und Extras, mit Quellen.",
    best: "Bester Fitnessraum der Stadt",
    size: "Größe", hours: "Öffnungszeiten", h24: "24 Stunden geöffnet", equip: "Geräte", extras: "Extras", access: "Zugang",
    perNight: "/ Nacht",
    book: "Preis auf Booking.com ansehen", site: "Website des Hotels", sources: "Quellen",
    low: "Wenige Informationen: Bitte den Fitnessraum vor der Buchung beim Hotel bestätigen lassen.",
    none: "In dieser Kategorie konnten wir keinen Hotel-Fitnessraum bestätigen.",
    photoGym: "Foto des Fitnessraums: Booking.com", photoHotel: "Foto des Hotels: Booking.com", photoCity: "Foto der Stadt",
    how: "So wählen wir aus",
    howBody: "Wir bewerten nur den Fitnessraum: Größe, freie Gewichte und Geräte, Öffnungszeiten, Extras wie Pool oder Sauna und was Gäste darüber sagen. Die Kategorien folgen der offiziellen Sterneklassifizierung. Jede Angabe stammt aus einer öffentlichen Quelle, die unter jedem Hotel steht. Links zu Booking.com sind Partnerlinks: Wenn Sie buchen, erhalten wir eventuell eine Provision, ohne Mehrkosten für Sie.",
    checked: "Geprüft",
    crumbs: "Hotel-Fitnessräume",
    hotels: (c: string) => `Die 3 besten Hotels in ${c}`,
    idxTitle: "Die besten Hotel-Fitnessräume, Stadt für Stadt | Top3Hotels",
    idxH1: "Die besten Hotel-Fitnessräume, Stadt für Stadt",
    idxDesc: "Das Hotel mit dem besten Fitnessraum in den meistbesuchten Städten, in drei Preisklassen: Luxus, Mittelklasse und günstig.",
    cities: "Städte",
  },
  fr: {
    tier: T3("Luxe", "Milieu de gamme", "Petit budget"),
    tierNote: T3("Hôtels 5 étoiles", "Hôtels 4 étoiles", "3 étoiles ou moins"),
    h1: (c: string) => `Les meilleures salles de sport d'hôtel à ${c}`,
    title: (c: string) => `Meilleurs hôtels avec salle de sport à ${c} (2026) : luxe, milieu de gamme, pas cher | Top3Hotels`,
    desc: (c: string, n: string[]) => `La meilleure salle de sport d'hôtel à ${c} pour chaque budget, jugée uniquement sur la salle (taille, équipements, horaires) : ${n.join(", ")}.`,
    lead: "Un hôtel par budget, choisi pour sa salle de sport, pas pour son hall. Taille, équipements, horaires et extras, avec les sources.",
    best: "Meilleure salle de sport de la ville",
    size: "Taille", hours: "Horaires", h24: "Ouvert 24 h/24", equip: "Équipements", extras: "Extras", access: "Accès",
    perNight: "/ nuit",
    book: "Voir le prix sur Booking.com", site: "Site de l'hôtel", sources: "Sources",
    low: "Informations limitées : confirmez la salle de sport auprès de l'hôtel avant de réserver.",
    none: "Nous n'avons pas pu confirmer de salle de sport d'hôtel dans cette catégorie.",
    photoGym: "Photo de la salle de sport : Booking.com", photoHotel: "Photo de l'hôtel : Booking.com", photoCity: "Photo de la ville",
    how: "Comment nous choisissons",
    howBody: "Nous regardons seulement la salle de sport : taille, poids libres et machines, horaires, extras comme une piscine ou un sauna, et l'avis des clients. Les catégories suivent le classement officiel par étoiles. Chaque information vient d'une source publique indiquée sous chaque hôtel. Les liens vers Booking.com sont des liens d'affiliation : si vous réservez, nous pouvons toucher une commission, sans frais pour vous.",
    checked: "Vérifié",
    crumbs: "Salles de sport d'hôtel",
    hotels: (c: string) => `Les 3 meilleurs hôtels de ${c}`,
    idxTitle: "Les meilleures salles de sport d'hôtel, ville par ville | Top3Hotels",
    idxH1: "Les meilleures salles de sport d'hôtel, ville par ville",
    idxDesc: "L'hôtel avec la meilleure salle de sport dans les villes les plus visitées, pour trois budgets : luxe, milieu de gamme et petit budget.",
    cities: "villes",
  },
  it: {
    tier: T3("Lusso", "Fascia media", "Economico"),
    tierNote: T3("Hotel 5 stelle", "Hotel 4 stelle", "3 stelle o meno"),
    h1: (c: string) => `Le migliori palestre d'hotel a ${c}`,
    title: (c: string) => `Migliori hotel con palestra a ${c} (2026): lusso, fascia media, economico | Top3Hotels`,
    desc: (c: string, n: string[]) => `La migliore palestra d'hotel a ${c} per ogni budget, valutata solo sulla palestra (dimensioni, attrezzature, orari): ${n.join(", ")}.`,
    lead: "Un hotel per budget, scelto per la sua palestra, non per la hall. Dimensioni, attrezzature, orari ed extra, con le fonti.",
    best: "La migliore palestra della città",
    size: "Dimensioni", hours: "Orari", h24: "Aperta 24 ore", equip: "Attrezzature", extras: "Extra", access: "Accesso",
    perNight: "/ notte",
    book: "Vedi il prezzo su Booking.com", site: "Sito dell'hotel", sources: "Fonti",
    low: "Informazioni limitate: conferma la palestra con l'hotel prima di prenotare.",
    none: "Non abbiamo potuto confermare una palestra d'hotel in questa categoria.",
    photoGym: "Foto della palestra: Booking.com", photoHotel: "Foto dell'hotel: Booking.com", photoCity: "Foto della città",
    how: "Come scegliamo",
    howBody: "Guardiamo solo la palestra: dimensioni, pesi liberi e macchine, orari, extra come piscina o sauna e cosa ne dicono gli ospiti. Le categorie seguono la classificazione ufficiale a stelle. Ogni dato viene da una fonte pubblica indicata sotto ogni hotel. I link a Booking.com sono link di affiliazione: se prenoti, possiamo ricevere una commissione senza costi per te.",
    checked: "Verificato",
    crumbs: "Palestre d'hotel",
    hotels: (c: string) => `I 3 migliori hotel di ${c}`,
    idxTitle: "Le migliori palestre d'hotel, città per città | Top3Hotels",
    idxH1: "Le migliori palestre d'hotel, città per città",
    idxDesc: "L'hotel con la migliore palestra nelle città più visitate, in tre fasce: lusso, fascia media ed economico.",
    cities: "città",
  },
  pt: {
    tier: T3("Luxo", "Gama média", "Económico"),
    tierNote: T3("Hotéis de 5 estrelas", "Hotéis de 4 estrelas", "3 estrelas ou menos"),
    h1: (c: string) => `Os melhores ginásios de hotel em ${c}`,
    title: (c: string) => `Melhores hotéis com ginásio em ${c} (2026): luxo, gama média, barato | Top3Hotels`,
    desc: (c: string, n: string[]) => `O melhor ginásio de hotel em ${c} em cada orçamento, avaliado só pelo ginásio (tamanho, equipamento, horário): ${n.join(", ")}.`,
    lead: "Um hotel por orçamento, escolhido pelo ginásio, não pela receção. Tamanho, equipamento, horário e extras, com fontes.",
    best: "O melhor ginásio da cidade",
    size: "Tamanho", hours: "Horário", h24: "Aberto 24 horas", equip: "Equipamento", extras: "Extras", access: "Acesso",
    perNight: "/ noite",
    book: "Ver preço no Booking.com", site: "Site do hotel", sources: "Fontes",
    low: "Informação limitada: confirme o ginásio com o hotel antes de reservar.",
    none: "Não conseguimos confirmar um ginásio de hotel nesta categoria.",
    photoGym: "Foto do ginásio: Booking.com", photoHotel: "Foto do hotel: Booking.com", photoCity: "Foto da cidade",
    how: "Como escolhemos",
    howBody: "Olhamos só para o ginásio: tamanho, pesos livres e máquinas, horário, extras como piscina ou sauna e o que dizem os hóspedes. As categorias seguem a classificação oficial por estrelas. Cada dado vem de uma fonte pública indicada em cada hotel. Os links para o Booking.com são de afiliado: se reservar, podemos receber uma comissão sem custo para si.",
    checked: "Verificado",
    crumbs: "Ginásios de hotel",
    hotels: (c: string) => `Os 3 melhores hotéis de ${c}`,
    idxTitle: "Os melhores ginásios de hotel, cidade a cidade | Top3Hotels",
    idxH1: "Os melhores ginásios de hotel, cidade a cidade",
    idxDesc: "O hotel com o melhor ginásio nas cidades mais visitadas, em três orçamentos: luxo, gama média e económico.",
    cities: "cidades",
  },
  da: {
    tier: T3("Luksus", "Mellemklasse", "Budget"),
    tierNote: T3("5-stjernede hoteller", "4-stjernede hoteller", "3 stjerner eller færre"),
    h1: (c: string) => `De bedste hotelfitnesscentre i ${c}`,
    title: (c: string) => `Bedste hoteller med fitness i ${c} (2026): luksus, mellemklasse, billig | Top3Hotels`,
    desc: (c: string, n: string[]) => `Det bedste hotelfitnesscenter i ${c} i hver prisklasse, vurderet kun på fitnesscentret (størrelse, udstyr, åbningstider): ${n.join(", ")}.`,
    lead: "Ét hotel pr. prisklasse, valgt for sit fitnesscenter, ikke sin lobby. Størrelse, udstyr, åbningstider og ekstra, med kilder.",
    best: "Byens bedste fitnesscenter",
    size: "Størrelse", hours: "Åbningstider", h24: "Åbent døgnet rundt", equip: "Udstyr", extras: "Ekstra", access: "Adgang",
    perNight: "/ nat",
    book: "Se pris på Booking.com", site: "Hotellets hjemmeside", sources: "Kilder",
    low: "Begrænsede oplysninger: bekræft fitnesscentret med hotellet før booking.",
    none: "Vi kunne ikke bekræfte et hotelfitnesscenter i denne kategori.",
    photoGym: "Foto af fitnesscentret: Booking.com", photoHotel: "Foto af hotellet: Booking.com", photoCity: "Foto af byen",
    how: "Sådan vælger vi",
    howBody: "Vi ser kun på fitnesscentret: størrelse, frie vægte og maskiner, åbningstider, ekstra som pool eller sauna, og hvad gæsterne siger om det. Kategorierne følger den officielle stjerneklassificering. Hver oplysning kommer fra en offentlig kilde, som står under hvert hotel. Links til Booking.com er affiliate-links: hvis du booker, kan vi få en provision uden ekstra omkostninger for dig.",
    checked: "Tjekket",
    crumbs: "Hotelfitness",
    hotels: (c: string) => `De 3 bedste hoteller i ${c}`,
    idxTitle: "De bedste hotelfitnesscentre, by for by | Top3Hotels",
    idxH1: "De bedste hotelfitnesscentre, by for by",
    idxDesc: "Hotellet med det bedste fitnesscenter i de mest besøgte byer, i tre prisklasser: luksus, mellemklasse og budget.",
    cities: "byer",
  },
};

const KINDS = {
  de: { outdoor: "Außenpool", indoor: "Innenpool", rooftop: "Auf dem Dach", infinity: "Infinity-Pool", lap: "Sportbecken", beach: "Am Strand", plunge: "Tauchbecken" },
  fr: { outdoor: "Extérieure", indoor: "Intérieure", rooftop: "Sur le toit", infinity: "À débordement", lap: "Couloir de nage", beach: "Au bord de la plage", plunge: "Bassin de plongée" },
  it: { outdoor: "All'aperto", indoor: "Coperta", rooftop: "Sul tetto", infinity: "A sfioro", lap: "Per nuotare", beach: "Sulla spiaggia", plunge: "Vasca piccola" },
  pt: { outdoor: "Exterior", indoor: "Interior", rooftop: "No terraço", infinity: "Infinita", lap: "Para nadar", beach: "Junto à praia", plunge: "Pequena" },
  da: { outdoor: "Udendørs", indoor: "Indendørs", rooftop: "På taget", infinity: "Infinitypool", lap: "Motionsbassin", beach: "Ved stranden", plunge: "Lille bassin" },
} as Record<L5, Record<string, string>>;

/** Pool page strings, same keys as TX.en in pools.ts. */
export const POOL5 = {
  de: {
    ...GYM5.de,
    h1: (c: string) => `Die besten Hotelpools in ${c}`,
    title: (c: string) => `Beste Hotels mit Pool in ${c} (2026): Luxus, Mittelklasse, günstig | Top3Hotels`,
    desc: (c: string, n: string[]) => `Der beste Hotelpool in ${c} in jeder Preisklasse, bewertet nur nach dem Pool (Art, Größe, Beheizung, Aussicht): ${n.join(", ")}.`,
    lead: "Ein Hotel pro Preisklasse, ausgewählt nach seinem Pool. Dach-, Innen- oder Sportbecken, Beheizung, Saison und Extras, mit Quellen.",
    best: "Bester Pool der Stadt",
    type: "Pool", length: "Länge", heatedT: "Beheizt", yes: "Ja", season: "Saison",
    kinds: KINDS.de,
    low: "Wenige Informationen: Bitte den Pool vor der Buchung beim Hotel bestätigen lassen.",
    none: "In dieser Kategorie konnten wir keinen Hotelpool bestätigen.",
    photoGym: "Foto des Pools: Booking.com",
    howBody: "Wir bewerten nur den Pool: Dach-, Infinity-, Innen- oder Sportbecken, Größe, Beheizung und Saison, Aussicht, Extras wie Whirlpool oder Poolbar und was Gäste darüber sagen. Die Kategorien folgen der offiziellen Sterneklassifizierung. Jede Angabe stammt aus einer öffentlichen Quelle, die unter jedem Hotel steht. Links zu Booking.com sind Partnerlinks: Wenn Sie buchen, erhalten wir eventuell eine Provision, ohne Mehrkosten für Sie.",
    crumbs: "Hotelpools",
    idxTitle: "Die besten Hotelpools, Stadt für Stadt | Top3Hotels",
    idxH1: "Die besten Hotelpools, Stadt für Stadt",
    idxDesc: "Das Hotel mit dem besten Pool in den meistbesuchten Städten, in drei Preisklassen: Luxus, Mittelklasse und günstig.",
  },
  fr: {
    ...GYM5.fr,
    h1: (c: string) => `Les meilleures piscines d'hôtel à ${c}`,
    title: (c: string) => `Meilleurs hôtels avec piscine à ${c} (2026) : luxe, milieu de gamme, pas cher | Top3Hotels`,
    desc: (c: string, n: string[]) => `La meilleure piscine d'hôtel à ${c} pour chaque budget, jugée uniquement sur la piscine (type, taille, chauffage, vue) : ${n.join(", ")}.`,
    lead: "Un hôtel par budget, choisi pour sa piscine. Sur le toit, intérieure ou couloir de nage, chauffage, saison et extras, avec les sources.",
    best: "Meilleure piscine de la ville",
    type: "Piscine", length: "Longueur", heatedT: "Chauffée", yes: "Oui", season: "Saison",
    kinds: KINDS.fr,
    h24: "Ouverte 24 h/24",
    low: "Informations limitées : confirmez la piscine auprès de l'hôtel avant de réserver.",
    none: "Nous n'avons pas pu confirmer de piscine d'hôtel dans cette catégorie.",
    photoGym: "Photo de la piscine : Booking.com",
    howBody: "Nous regardons seulement la piscine : sur le toit, à débordement, intérieure ou couloir de nage, taille, chauffage et saison, vue, extras comme un jacuzzi ou un bar, et l'avis des clients. Les catégories suivent le classement officiel par étoiles. Chaque information vient d'une source publique indiquée sous chaque hôtel. Les liens vers Booking.com sont des liens d'affiliation : si vous réservez, nous pouvons toucher une commission, sans frais pour vous.",
    crumbs: "Piscines d'hôtel",
    idxTitle: "Les meilleures piscines d'hôtel, ville par ville | Top3Hotels",
    idxH1: "Les meilleures piscines d'hôtel, ville par ville",
    idxDesc: "L'hôtel avec la meilleure piscine dans les villes les plus visitées, pour trois budgets : luxe, milieu de gamme et petit budget.",
  },
  it: {
    ...GYM5.it,
    h1: (c: string) => `Le migliori piscine d'hotel a ${c}`,
    title: (c: string) => `Migliori hotel con piscina a ${c} (2026): lusso, fascia media, economico | Top3Hotels`,
    desc: (c: string, n: string[]) => `La migliore piscina d'hotel a ${c} per ogni budget, valutata solo sulla piscina (tipo, dimensioni, riscaldamento, vista): ${n.join(", ")}.`,
    lead: "Un hotel per budget, scelto per la sua piscina. Sul tetto, coperta o per nuotare, riscaldamento, stagione ed extra, con le fonti.",
    best: "La migliore piscina della città",
    type: "Piscina", length: "Lunghezza", heatedT: "Riscaldata", yes: "Sì", season: "Stagione",
    kinds: KINDS.it,
    low: "Informazioni limitate: conferma la piscina con l'hotel prima di prenotare.",
    none: "Non abbiamo potuto confermare una piscina d'hotel in questa categoria.",
    photoGym: "Foto della piscina: Booking.com",
    howBody: "Guardiamo solo la piscina: sul tetto, a sfioro, coperta o per nuotare, dimensioni, riscaldamento e stagione, vista, extra come idromassaggio o bar e cosa ne dicono gli ospiti. Le categorie seguono la classificazione ufficiale a stelle. Ogni dato viene da una fonte pubblica indicata sotto ogni hotel. I link a Booking.com sono link di affiliazione: se prenoti, possiamo ricevere una commissione senza costi per te.",
    crumbs: "Piscine d'hotel",
    idxTitle: "Le migliori piscine d'hotel, città per città | Top3Hotels",
    idxH1: "Le migliori piscine d'hotel, città per città",
    idxDesc: "L'hotel con la migliore piscina nelle città più visitate, in tre fasce: lusso, fascia media ed economico.",
  },
  pt: {
    ...GYM5.pt,
    h1: (c: string) => `As melhores piscinas de hotel em ${c}`,
    title: (c: string) => `Melhores hotéis com piscina em ${c} (2026): luxo, gama média, barato | Top3Hotels`,
    desc: (c: string, n: string[]) => `A melhor piscina de hotel em ${c} em cada orçamento, avaliada só pela piscina (tipo, tamanho, aquecimento, vista): ${n.join(", ")}.`,
    lead: "Um hotel por orçamento, escolhido pela piscina. No terraço, interior ou para nadar, aquecimento, época e extras, com fontes.",
    best: "A melhor piscina da cidade",
    type: "Piscina", length: "Comprimento", heatedT: "Aquecida", yes: "Sim", season: "Época",
    kinds: KINDS.pt,
    h24: "Aberta 24 horas",
    low: "Informação limitada: confirme a piscina com o hotel antes de reservar.",
    none: "Não conseguimos confirmar uma piscina de hotel nesta categoria.",
    photoGym: "Foto da piscina: Booking.com",
    howBody: "Olhamos só para a piscina: no terraço, infinita, interior ou para nadar, tamanho, aquecimento e época, vista, extras como jacuzzi ou bar e o que dizem os hóspedes. As categorias seguem a classificação oficial por estrelas. Cada dado vem de uma fonte pública indicada em cada hotel. Os links para o Booking.com são de afiliado: se reservar, podemos receber uma comissão sem custo para si.",
    crumbs: "Piscinas de hotel",
    idxTitle: "As melhores piscinas de hotel, cidade a cidade | Top3Hotels",
    idxH1: "As melhores piscinas de hotel, cidade a cidade",
    idxDesc: "O hotel com a melhor piscina nas cidades mais visitadas, em três orçamentos: luxo, gama média e económico.",
  },
  da: {
    ...GYM5.da,
    h1: (c: string) => `De bedste hotelpools i ${c}`,
    title: (c: string) => `Bedste hoteller med pool i ${c} (2026): luksus, mellemklasse, billig | Top3Hotels`,
    desc: (c: string, n: string[]) => `Den bedste hotelpool i ${c} i hver prisklasse, vurderet kun på poolen (type, størrelse, opvarmning, udsigt): ${n.join(", ")}.`,
    lead: "Ét hotel pr. prisklasse, valgt for sin pool. Tagterrasse, indendørs eller motionsbassin, opvarmning, sæson og ekstra, med kilder.",
    best: "Byens bedste pool",
    type: "Pool", length: "Længde", heatedT: "Opvarmet", yes: "Ja", season: "Sæson",
    kinds: KINDS.da,
    low: "Begrænsede oplysninger: bekræft poolen med hotellet før booking.",
    none: "Vi kunne ikke bekræfte en hotelpool i denne kategori.",
    photoGym: "Foto af poolen: Booking.com",
    howBody: "Vi ser kun på poolen: tagterrasse, infinity, indendørs eller motionsbassin, størrelse, opvarmning og sæson, udsigt, ekstra som boblebad eller poolbar, og hvad gæsterne siger om den. Kategorierne følger den officielle stjerneklassificering. Hver oplysning kommer fra en offentlig kilde, som står under hvert hotel. Links til Booking.com er affiliate-links: hvis du booker, kan vi få en provision uden ekstra omkostninger for dig.",
    crumbs: "Hotelpools",
    idxTitle: "De bedste hotelpools, by for by | Top3Hotels",
    idxH1: "De bedste hotelpools, by for by",
    idxDesc: "Hotellet med den bedste pool i de mest besøgte byer, i tre prisklasser: luksus, mellemklasse og budget.",
  },
};

/** Small labels shared by both pages. */
export const SMALL5: Record<L5, { cat: Record<string, string>; top3h: (c: string) => string; top3l: string; howf: string; alsow: string; spatoo: string; equipN: string; allEn: string; sightsN: string }> = {
  de: { cat: { Budget: "Günstig", "Best Value": "Bestes Preis-Leistungs-Verhältnis", Luxury: "Luxus" }, top3h: (c) => `Unsere Top 3 in ${c}:`, top3l: "Die Hauptantwort für die Stadt", howf: "So wählen wir die Filterseiten aus", alsow: "Auch Sieger bei", spatoo: "Spa und Pool im selben Hotel", equipN: "Gerätearten", allEn: "Alle Städte (auf Englisch)", sightsN: "" },
  fr: { cat: { Budget: "Petit budget", "Best Value": "Meilleur rapport qualité-prix", Luxury: "Luxe" }, top3h: (c) => `Notre top 3 à ${c} :`, top3l: "La réponse principale pour la ville", howf: "Comment nous choisissons les pages de filtres", alsow: "Gagne aussi dans", spatoo: "Spa et piscine dans le même hôtel", equipN: "types d'équipement", allEn: "Toutes les villes (en anglais)", sightsN: "" },
  it: { cat: { Budget: "Economico", "Best Value": "Miglior rapporto qualità-prezzo", Luxury: "Lusso" }, top3h: (c) => `La nostra top 3 a ${c}:`, top3l: "La risposta principale per la città", howf: "Come scegliamo le pagine dei filtri", alsow: "Vince anche in", spatoo: "Spa e piscina nello stesso hotel", equipN: "tipi di attrezzatura", allEn: "Tutte le città (in inglese)", sightsN: "" },
  pt: { cat: { Budget: "Económico", "Best Value": "Melhor qualidade-preço", Luxury: "Luxo" }, top3h: (c) => `O nosso top 3 em ${c}:`, top3l: "A resposta principal para a cidade", howf: "Como escolhemos as páginas de filtros", alsow: "Também ganha em", spatoo: "Spa e piscina no mesmo hotel", equipN: "tipos de equipamento", allEn: "Todas as cidades (em inglês)", sightsN: "" },
  da: { cat: { Budget: "Budget", "Best Value": "Mest for pengene", Luxury: "Luksus" }, top3h: (c) => `Vores top 3 i ${c}:`, top3l: "Hovedsvaret for byen", howf: "Sådan vælger vi filtersiderne", alsow: "Vinder også i", spatoo: "Spa og pool på samme hotel", equipN: "typer udstyr", allEn: "Alle byer (på engelsk)", sightsN: "" },
};

type K = "gym" | "pool";
/** Comparison table and FAQ strings, same keys as TX.en in filterx.ts. */
export const FX5 = {
  de: {
    home: "Top3Hotels",
    cmpH: (c: string, k: K) => (k === "gym" ? `Die Hotel-Fitnessräume in ${c} im Vergleich` : `Die Hotelpools in ${c} im Vergleich`),
    cols: (k: K) => ["Preisklasse", "Hotel", "Sterne", "Referenzpreis", k === "gym" ? "Fitnessraum" : "Pool", "Zum Zentrum", "In unseren Top 3"],
    yes: "Ja", no: "Nein",
    faqH: (c: string) => `Fragen zu ${c}`,
    cheapQ: (c: string, k: K) => `Welches ist das günstigste Hotel mit ${k === "gym" ? "Fitnessraum" : "Pool"} unter unseren Empfehlungen in ${c}?`,
    cheapA: (h: string, p: string, d: string) => `${h}, ab ${p} pro Nacht (Referenzpreis für 2 Erwachsene, geprüft am ${d}). Die Preise ändern sich je nach Datum: Prüfen Sie Ihre auf Booking.com.`,
    topQ: (c: string, k: K) => `Ist ein Hotel aus unseren Top 3 in ${c} auch eines der besten für ${k === "gym" ? "seinen Fitnessraum" : "seinen Pool"}?`,
    topYes: (l: string[]) => `Ja: ${l.join("; ")}.`,
    topNo: (c: string, n: string) => `Nein. Keines unserer drei Haupthotels in ${c} ist darunter; hier gewinnen ${n}.`,
    bestQ: (c: string, k: K) => `Welches Hotel hat ${k === "gym" ? "den besten Fitnessraum" : "den besten Pool"} in ${c}?`,
    nearQ: (c: string) => `Welches dieser Hotels liegt dem Zentrum von ${c} am nächsten?`,
    nearA: (h: string, km: string) => `${h}, etwa ${km} km Luftlinie vom Zentrum.`,
    priceNote: "Referenzpreis pro Nacht für 2 Erwachsene auf Booking.com, mit dem Datum der Prüfung; leer, wenn das Hotel nicht in unseren Preisdaten ist.",
  },
  fr: {
    home: "Top3Hotels",
    cmpH: (c: string, k: K) => (k === "gym" ? `Les salles de sport d'hôtel de ${c} comparées` : `Les piscines d'hôtel de ${c} comparées`),
    cols: (k: K) => ["Budget", "Hôtel", "Étoiles", "Prix de référence", k === "gym" ? "Salle de sport" : "Piscine", "Jusqu'au centre", "Dans notre top 3"],
    yes: "Oui", no: "Non",
    faqH: (c: string) => `Questions sur ${c}`,
    cheapQ: (c: string, k: K) => `Quel est l'hôtel le moins cher avec ${k === "gym" ? "salle de sport" : "piscine"} parmi nos choix à ${c} ?`,
    cheapA: (h: string, p: string, d: string) => `${h}, à partir de ${p} la nuit (prix de référence pour 2 adultes, vérifié le ${d}). Les prix changent selon la date : vérifiez les vôtres sur Booking.com.`,
    topQ: (c: string, k: K) => `Un hôtel de notre top 3 à ${c} fait-il aussi partie des meilleurs pour ${k === "gym" ? "sa salle de sport" : "sa piscine"} ?`,
    topYes: (l: string[]) => `Oui : ${l.join(" ; ")}.`,
    topNo: (c: string, n: string) => `Non. Aucun de nos trois hôtels principaux à ${c} n'en fait partie ; ici, les gagnants sont ${n}.`,
    bestQ: (c: string, k: K) => `Quel hôtel a ${k === "gym" ? "la meilleure salle de sport" : "la meilleure piscine"} de ${c} ?`,
    nearQ: (c: string) => `Lequel de ces hôtels est le plus proche du centre de ${c} ?`,
    nearA: (h: string, km: string) => `${h}, à environ ${km} km du centre à vol d'oiseau.`,
    priceNote: "Prix de référence par nuit pour 2 adultes sur Booking.com, avec la date de vérification ; vide quand l'hôtel n'est pas dans nos données de prix.",
  },
  it: {
    home: "Top3Hotels",
    cmpH: (c: string, k: K) => (k === "gym" ? `Le palestre d'hotel di ${c} a confronto` : `Le piscine d'hotel di ${c} a confronto`),
    cols: (k: K) => ["Fascia", "Hotel", "Stelle", "Prezzo di riferimento", k === "gym" ? "Palestra" : "Piscina", "Dal centro", "Nella nostra top 3"],
    yes: "Sì", no: "No",
    faqH: (c: string) => `Domande su ${c}`,
    cheapQ: (c: string, k: K) => `Qual è l'hotel più economico con ${k === "gym" ? "palestra" : "piscina"} tra quelli scelti a ${c}?`,
    cheapA: (h: string, p: string, d: string) => `${h}, da ${p} a notte (prezzo di riferimento per 2 adulti, verificato il ${d}). I prezzi cambiano in base alla data: controlla i tuoi su Booking.com.`,
    topQ: (c: string, k: K) => `Un hotel della nostra top 3 di ${c} è anche tra i migliori per ${k === "gym" ? "la palestra" : "la piscina"}?`,
    topYes: (l: string[]) => `Sì: ${l.join("; ")}.`,
    topNo: (c: string, n: string) => `No. Nessuno dei nostri tre hotel principali di ${c} è tra questi; qui vincono ${n}.`,
    bestQ: (c: string, k: K) => `Quale hotel ha ${k === "gym" ? "la migliore palestra" : "la migliore piscina"} di ${c}?`,
    nearQ: (c: string) => `Quale di questi hotel è più vicino al centro di ${c}?`,
    nearA: (h: string, km: string) => `${h}, a circa ${km} km dal centro in linea d'aria.`,
    priceNote: "Prezzo di riferimento a notte per 2 adulti su Booking.com, con la data della verifica; vuoto quando l'hotel non è nei nostri dati sui prezzi.",
  },
  pt: {
    home: "Top3Hotels",
    cmpH: (c: string, k: K) => (k === "gym" ? `Os ginásios de hotel de ${c} comparados` : `As piscinas de hotel de ${c} comparadas`),
    cols: (k: K) => ["Orçamento", "Hotel", "Estrelas", "Preço de referência", k === "gym" ? "Ginásio" : "Piscina", "Ao centro", "No nosso top 3"],
    yes: "Sim", no: "Não",
    faqH: (c: string) => `Perguntas sobre ${c}`,
    cheapQ: (c: string, k: K) => `Qual é o hotel mais barato com ${k === "gym" ? "ginásio" : "piscina"} entre os escolhidos em ${c}?`,
    cheapA: (h: string, p: string, d: string) => `${h}, desde ${p} por noite (preço de referência para 2 adultos, verificado a ${d}). Os preços mudam com a data: consulte os seus no Booking.com.`,
    topQ: (c: string, k: K) => `Algum hotel do nosso top 3 de ${c} está também entre os melhores pelo ${k === "gym" ? "ginásio" : "piscina"}?`.replace("pelo piscina", "pela piscina"),
    topYes: (l: string[]) => `Sim: ${l.join("; ")}.`,
    topNo: (c: string, n: string) => `Não. Nenhum dos nossos três hotéis principais de ${c} está entre eles; aqui ganham ${n}.`,
    bestQ: (c: string, k: K) => `Que hotel tem ${k === "gym" ? "o melhor ginásio" : "a melhor piscina"} de ${c}?`,
    nearQ: (c: string) => `Qual destes hotéis está mais perto do centro de ${c}?`,
    nearA: (h: string, km: string) => `${h}, a cerca de ${km} km do centro em linha reta.`,
    priceNote: "Preço de referência por noite para 2 adultos no Booking.com, com a data em que foi verificado; vazio quando o hotel não está nos nossos dados de preços.",
  },
  da: {
    home: "Top3Hotels",
    cmpH: (c: string, k: K) => (k === "gym" ? `Hotelfitnesscentrene i ${c} sammenlignet` : `Hotelpoolerne i ${c} sammenlignet`),
    cols: (k: K) => ["Prisklasse", "Hotel", "Stjerner", "Referencepris", k === "gym" ? "Fitness" : "Pool", "Til centrum", "I vores top 3"],
    yes: "Ja", no: "Nej",
    faqH: (c: string) => `Spørgsmål om ${c}`,
    cheapQ: (c: string, k: K) => `Hvilket er det billigste hotel med ${k === "gym" ? "fitnesscenter" : "pool"} blandt vores valg i ${c}?`,
    cheapA: (h: string, p: string, d: string) => `${h}, fra ${p} pr. nat (referencepris for 2 voksne, tjekket ${d}). Priserne ændrer sig efter dato: tjek dine på Booking.com.`,
    topQ: (c: string, k: K) => `Er et af hotellerne i vores top 3 i ${c} også blandt de bedste for ${k === "gym" ? "sit fitnesscenter" : "sin pool"}?`,
    topYes: (l: string[]) => `Ja: ${l.join("; ")}.`,
    topNo: (c: string, n: string) => `Nej. Ingen af vores tre hovedhoteller i ${c} er blandt dem; her vinder ${n}.`,
    bestQ: (c: string, k: K) => `Hvilket hotel har ${k === "gym" ? "det bedste fitnesscenter" : "den bedste pool"} i ${c}?`,
    nearQ: (c: string) => `Hvilket af disse hoteller ligger tættest på centrum af ${c}?`,
    nearA: (h: string, km: string) => `${h}, ca. ${km} km fra centrum i luftlinje.`,
    priceNote: "Referencepris pr. nat for 2 voksne på Booking.com, med datoen for tjekket; tom, når hotellet ikke er i vores prisdata.",
  },
};
