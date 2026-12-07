/**
 * Tanda 5 (26-nov, retoma de T4): blocks for the hotel page (/hotel/*), all from stored data only.
 * Summary line, confirmed facilities, own SVG map, gallery thumbnails, nearest railway station (Wikidata, CC0),
 * "Best for" labels, also-a-winner-in, alternatives and "no rooms on your dates", similar hotels elsewhere,
 * "On this page" navigation and print styles. Rules: docs/hotel-page.md.
 */
import STATIONS from "../generated/stations.json";
import type { Lang } from "./i18n";

const e = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const R = (d: number) => (d * Math.PI) / 180;
export const km2 = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const x = Math.sin(R(b.lat - a.lat) / 2) ** 2 + Math.cos(R(a.lat)) * Math.cos(R(b.lat)) * Math.sin(R(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(x));
};
const NL: Record<string, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
const n1 = (v: number, L: Lang) => v.toLocaleString(NL[L] ?? "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

type Tx = {
  sum: string; toc: string; facH: string; facNote: string; room: string; building: string; transport: string;
  mapH: string; mapAria: (h: string) => string; you: string; centre: string; mapNote: string;
  thumbs: string; photo: (i: number, n: number) => string;
  station: string; stNote: string; howH: string; howLine: (what: string, name: string, d: string, w: string) => string; walk: (m: number) => string; straight: string;
  bestH: string; best: Record<string, string>;
  winH: string; win: (tier: string, page: string) => string;
  altH: (c: string) => string; altGym: string; altPool: string;
  noDatesH: string; noDates: string; noDatesSearch: string;
  simH: (c: string) => string;
  orphan: (c: string) => string;
  sumTxt: (o: { stars?: string; cat: string; area?: string; score?: string; n?: string; d?: string }) => string; pxTail: string;
};
const TX: Record<Lang, Tx> = {
  en: {
    sum: "In short", toc: "On this page", facH: "Confirmed facilities", facNote: "As listed by the property on Booking.com. Opening times and fees can vary: check for your dates.", room: "In the room", building: "In the building", transport: "Getting there and parking",
    mapH: "Where it is", mapAria: (h) => `Map of ${h}, the city centre and three nearby sights`, you: "Hotel", centre: "City centre", mapNote: "Positions from map coordinates; not to scale for streets.",
    thumbs: "Photos", photo: (i, n) => `Photo ${i} of ${n}`,
    station: "Nearest railway station", stNote: "Stations: Wikidata (CC0). Straight-line distances; real routes are longer.", howH: "Getting there", howLine: (w, n, d, m) => `${w}: ${n}, ${d} in a straight line${m}.`, walk: (m) => ` (about ${m} min on foot)`, straight: "Straight-line distances from map coordinates; we do not list bus or metro lines we have not checked.",
    bestH: "Best for", best: { walk: "Seeing the sights on foot", car: "Travelling by car", family: "Families", pet: "Travelling with a pet", relax: "Pool or spa time", trans: "Early trains" },
    winH: "Also a winner in", win: (t, p) => `${t} pick on “${p}”`,
    altH: (c) => `Alternatives in ${c}`, altGym: "Best hotel gym", altPool: "Best hotel pool",
    noDatesH: "If this hotel has no rooms on your dates", noDates: "Availability changes by date. These are the other hotels we chose in the same city:", noDatesSearch: "Search hotels with free rooms in the same area on Booking.com",
    simH: (c) => `Similar picks in other cities of ${c}`,
    orphan: (c) => `This hotel is no longer one of our three current picks in ${c}. The page stays as a record; see the current picks:`,
    sumTxt: (o) => `${o.cat}${o.stars ? ` (${o.stars})` : ""}${o.area ? ` in ${o.area}` : ""}${o.score ? `, ${o.score}/10 from ${o.n} guests on Booking.com` : ""}${o.d ? `, ${o.d} from the centre` : ""}`, pxTail: "a night (reference)",
  },
  es: {
    sum: "En resumen", toc: "En esta página", facH: "Servicios confirmados", facNote: "Según lo que indica el alojamiento en Booking.com. Horarios y cargos pueden variar: compruébalo para tus fechas.", room: "En la habitación", building: "En el edificio", transport: "Llegada y aparcamiento",
    mapH: "Dónde está", mapAria: (h) => `Mapa de ${h}, el centro de la ciudad y tres lugares cercanos`, you: "Hotel", centre: "Centro", mapNote: "Posiciones según coordenadas; no es un plano de calles.",
    thumbs: "Fotos", photo: (i, n) => `Foto ${i} de ${n}`,
    station: "Estación de tren más cercana", stNote: "Estaciones: Wikidata (CC0). Distancias en línea recta; el camino real es más largo.", howH: "Cómo llegar", howLine: (w, n, d, m) => `${w}: ${n}, a ${d} en línea recta${m}.`, walk: (m) => ` (unos ${m} min a pie)`, straight: "Distancias en línea recta según coordenadas; no indicamos líneas de autobús o metro que no hemos comprobado.",
    bestH: "Mejor para", best: { walk: "Ver la ciudad a pie", car: "Viajar en coche", family: "Familias", pet: "Viajar con mascota", relax: "Piscina o spa", trans: "Trenes a primera hora" },
    winH: "También gana en", win: (t, p) => `Elección ${t.toLowerCase()} en «${p}»`,
    altH: (c) => `Alternativas en ${c}`, altGym: "Mejor gimnasio de hotel", altPool: "Mejor piscina de hotel",
    noDatesH: "Si este hotel no tiene habitaciones en tus fechas", noDates: "La disponibilidad cambia según la fecha. Estos son los otros hoteles que elegimos en la misma ciudad:", noDatesSearch: "Buscar hoteles con habitaciones libres en la misma zona en Booking.com",
    simH: (c) => `Elecciones parecidas en otras ciudades de ${c}`,
    orphan: (c) => `Este hotel ya no es una de nuestras tres elecciones actuales en ${c}. La página se mantiene como registro; mira las elecciones actuales:`,
    sumTxt: (o) => `${o.cat}${o.stars ? ` (${o.stars.toLowerCase()})` : ""}${o.area ? ` en ${o.area}` : ""}${o.score ? `, ${o.score}/10 con ${o.n} opiniones en Booking.com` : ""}${o.d ? `, a ${o.d} del centro` : ""}`, pxTail: "por noche (referencia)",
  },
  de: {
    sum: "Kurz gesagt", toc: "Auf dieser Seite", facH: "Bestätigte Ausstattung", facNote: "Laut Angaben der Unterkunft auf Booking.com. Öffnungszeiten und Gebühren können abweichen: für Ihre Daten prüfen.", room: "Im Zimmer", building: "Im Haus", transport: "Anreise und Parken",
    mapH: "Lage", mapAria: (h) => `Karte von ${h}, dem Stadtzentrum und drei Sehenswürdigkeiten`, you: "Hotel", centre: "Zentrum", mapNote: "Positionen nach Koordinaten; kein Straßenplan.",
    thumbs: "Fotos", photo: (i, n) => `Foto ${i} von ${n}`,
    station: "Nächster Bahnhof", stNote: "Bahnhöfe: Wikidata (CC0). Luftlinie; echte Wege sind länger.", howH: "Anreise", howLine: (w, n, d, m) => `${w}: ${n}, ${d} Luftlinie${m}.`, walk: (m) => ` (etwa ${m} Min. zu Fuß)`, straight: "Luftlinie nach Koordinaten; Bus- oder U-Bahn-Linien, die wir nicht geprüft haben, nennen wir nicht.",
    bestH: "Ideal für", best: { walk: "Sightseeing zu Fuß", car: "Anreise mit dem Auto", family: "Familien", pet: "Reisen mit Haustier", relax: "Pool oder Spa", trans: "Frühe Züge" },
    winH: "Auch ausgezeichnet in", win: (t, p) => `${t}: „${p}“`,
    altH: (c) => `Alternativen in ${c}`, altGym: "Bestes Hotel-Fitnessstudio", altPool: "Bester Hotelpool",
    noDatesH: "Wenn dieses Hotel an Ihren Daten ausgebucht ist", noDates: "Die Verfügbarkeit ändert sich je nach Datum. Das sind unsere anderen Hotels in derselben Stadt:", noDatesSearch: "Hotels mit freien Zimmern in derselben Gegend auf Booking.com suchen",
    simH: (c) => `Ähnliche Empfehlungen in anderen Städten in ${c}`,
    orphan: (c) => `Dieses Hotel gehört nicht mehr zu unseren drei aktuellen Empfehlungen in ${c}. Die Seite bleibt als Archiv; hier die aktuellen Empfehlungen:`,
    sumTxt: (o) => `${o.cat}${o.stars ? ` (${o.stars})` : ""}${o.area ? ` in ${o.area}` : ""}${o.score ? `, ${o.score}/10 aus ${o.n} Bewertungen auf Booking.com` : ""}${o.d ? `, ${o.d} vom Zentrum` : ""}`, pxTail: "pro Nacht (Referenz)",
  },
  fr: {
    sum: "En bref", toc: "Sur cette page", facH: "Équipements confirmés", facNote: "Selon l'établissement sur Booking.com. Horaires et frais peuvent varier : vérifiez pour vos dates.", room: "Dans la chambre", building: "Dans l'établissement", transport: "Accès et parking",
    mapH: "Où il se trouve", mapAria: (h) => `Carte de ${h}, du centre-ville et de trois lieux proches`, you: "Hôtel", centre: "Centre", mapNote: "Positions d'après les coordonnées ; ce n'est pas un plan des rues.",
    thumbs: "Photos", photo: (i, n) => `Photo ${i} sur ${n}`,
    station: "Gare la plus proche", stNote: "Gares : Wikidata (CC0). Distances à vol d'oiseau ; le trajet réel est plus long.", howH: "Comment y aller", howLine: (w, n, d, m) => `${w} : ${n}, à ${d} à vol d'oiseau${m}.`, walk: (m) => ` (environ ${m} min à pied)`, straight: "Distances à vol d'oiseau d'après les coordonnées ; nous n'indiquons pas de lignes de bus ou de métro non vérifiées.",
    bestH: "Idéal pour", best: { walk: "Visiter à pied", car: "Voyager en voiture", family: "Les familles", pet: "Voyager avec un animal", relax: "Piscine ou spa", trans: "Les trains matinaux" },
    winH: "Également gagnant dans", win: (t, p) => `${t} : « ${p} »`,
    altH: (c) => `Alternatives à ${c}`, altGym: "Meilleure salle de sport d'hôtel", altPool: "Meilleure piscine d'hôtel",
    noDatesH: "Si cet hôtel est complet à vos dates", noDates: "La disponibilité change selon les dates. Voici les autres hôtels que nous avons choisis dans la même ville :", noDatesSearch: "Chercher des hôtels avec des chambres libres dans le même quartier sur Booking.com",
    simH: (c) => `Choix similaires dans d'autres villes (${c})`,
    orphan: (c) => `Cet hôtel ne fait plus partie de nos trois choix actuels à ${c}. La page reste en archive ; voici les choix actuels :`,
    sumTxt: (o) => `${o.cat}${o.stars ? ` (${o.stars})` : ""}${o.area ? `, quartier ${o.area}` : ""}${o.score ? `, ${o.score}/10 sur ${o.n} avis Booking.com` : ""}${o.d ? `, à ${o.d} du centre` : ""}`, pxTail: "par nuit (référence)",
  },
  it: {
    sum: "In breve", toc: "In questa pagina", facH: "Servizi confermati", facNote: "Come indicato dalla struttura su Booking.com. Orari e costi possono variare: verifica per le tue date.", room: "In camera", building: "Nella struttura", transport: "Arrivo e parcheggio",
    mapH: "Dove si trova", mapAria: (h) => `Mappa di ${h}, del centro e di tre luoghi vicini`, you: "Hotel", centre: "Centro", mapNote: "Posizioni da coordinate; non è una mappa stradale.",
    thumbs: "Foto", photo: (i, n) => `Foto ${i} di ${n}`,
    station: "Stazione ferroviaria più vicina", stNote: "Stazioni: Wikidata (CC0). Distanze in linea d'aria; il percorso reale è più lungo.", howH: "Come arrivare", howLine: (w, n, d, m) => `${w}: ${n}, a ${d} in linea d'aria${m}.`, walk: (m) => ` (circa ${m} min a piedi)`, straight: "Distanze in linea d'aria da coordinate; non indichiamo linee di bus o metro che non abbiamo verificato.",
    bestH: "Ideale per", best: { walk: "Visitare a piedi", car: "Viaggiare in auto", family: "Famiglie", pet: "Viaggiare con un animale", relax: "Piscina o spa", trans: "Treni al mattino presto" },
    winH: "Vincitore anche in", win: (t, p) => `${t}: «${p}»`,
    altH: (c) => `Alternative a ${c}`, altGym: "Migliore palestra d'hotel", altPool: "Migliore piscina d'hotel",
    noDatesH: "Se questo hotel non ha camere nelle tue date", noDates: "La disponibilità cambia in base alle date. Questi sono gli altri hotel che abbiamo scelto nella stessa città:", noDatesSearch: "Cerca hotel con camere libere nella stessa zona su Booking.com",
    simH: (c) => `Scelte simili in altre città (${c})`,
    orphan: (c) => `Questo hotel non è più una delle nostre tre scelte attuali a ${c}. La pagina resta come archivio; ecco le scelte attuali:`,
    sumTxt: (o) => `${o.cat}${o.stars ? ` (${o.stars})` : ""}${o.area ? ` a ${o.area}` : ""}${o.score ? `, ${o.score}/10 da ${o.n} recensioni su Booking.com` : ""}${o.d ? `, a ${o.d} dal centro` : ""}`, pxTail: "a notte (riferimento)",
  },
  pt: {
    sum: "Em resumo", toc: "Nesta página", facH: "Serviços confirmados", facNote: "Conforme indicado pelo alojamento no Booking.com. Horários e taxas podem variar: confirme para as suas datas.", room: "No quarto", building: "No edifício", transport: "Chegada e estacionamento",
    mapH: "Onde fica", mapAria: (h) => `Mapa de ${h}, do centro e de três locais próximos`, you: "Hotel", centre: "Centro", mapNote: "Posições a partir de coordenadas; não é um mapa de ruas.",
    thumbs: "Fotos", photo: (i, n) => `Foto ${i} de ${n}`,
    station: "Estação de comboios mais próxima", stNote: "Estações: Wikidata (CC0). Distâncias em linha reta; o caminho real é mais longo.", howH: "Como chegar", howLine: (w, n, d, m) => `${w}: ${n}, a ${d} em linha reta${m}.`, walk: (m) => ` (cerca de ${m} min a pé)`, straight: "Distâncias em linha reta a partir de coordenadas; não indicamos linhas de autocarro ou metro que não verificámos.",
    bestH: "Ideal para", best: { walk: "Ver a cidade a pé", car: "Viajar de carro", family: "Famílias", pet: "Viajar com animal", relax: "Piscina ou spa", trans: "Comboios cedo" },
    winH: "Também vencedor em", win: (t, p) => `${t}: «${p}»`,
    altH: (c) => `Alternativas em ${c}`, altGym: "Melhor ginásio de hotel", altPool: "Melhor piscina de hotel",
    noDatesH: "Se este hotel não tiver quartos nas suas datas", noDates: "A disponibilidade muda consoante as datas. Estes são os outros hotéis que escolhemos na mesma cidade:", noDatesSearch: "Procurar hotéis com quartos livres na mesma zona no Booking.com",
    simH: (c) => `Escolhas semelhantes noutras cidades (${c})`,
    orphan: (c) => `Este hotel já não é uma das nossas três escolhas atuais em ${c}. A página fica como registo; veja as escolhas atuais:`,
    sumTxt: (o) => `${o.cat}${o.stars ? ` (${o.stars})` : ""}${o.area ? ` em ${o.area}` : ""}${o.score ? `, ${o.score}/10 com ${o.n} comentários no Booking.com` : ""}${o.d ? `, a ${o.d} do centro` : ""}`, pxTail: "por noite (referência)",
  },
  da: {
    sum: "Kort fortalt", toc: "På denne side", facH: "Bekræftede faciliteter", facNote: "Som oplyst af stedet på Booking.com. Åbningstider og gebyrer kan variere: tjek for dine datoer.", room: "På værelset", building: "I bygningen", transport: "Ankomst og parkering",
    mapH: "Beliggenhed", mapAria: (h) => `Kort over ${h}, centrum og tre seværdigheder i nærheden`, you: "Hotel", centre: "Centrum", mapNote: "Placeringer ud fra koordinater; ikke et gadekort.",
    thumbs: "Fotos", photo: (i, n) => `Foto ${i} af ${n}`,
    station: "Nærmeste togstation", stNote: "Stationer: Wikidata (CC0). Afstande i fugleflugt; den rigtige rute er længere.", howH: "Sådan kommer du dertil", howLine: (w, n, d, m) => `${w}: ${n}, ${d} i fugleflugt${m}.`, walk: (m) => ` (ca. ${m} min. til fods)`, straight: "Afstande i fugleflugt ud fra koordinater; vi nævner ikke bus- eller metrolinjer, vi ikke har tjekket.",
    bestH: "Bedst til", best: { walk: "Seværdigheder til fods", car: "Rejser i bil", family: "Familier", pet: "Rejser med kæledyr", relax: "Pool eller spa", trans: "Tidlige tog" },
    winH: "Også vinder i", win: (t, p) => `${t}: “${p}”`,
    altH: (c) => `Alternativer i ${c}`, altGym: "Bedste hotelfitness", altPool: "Bedste hotelpool",
    noDatesH: "Hvis hotellet er udsolgt på dine datoer", noDates: "Ledigheden ændrer sig efter dato. Det er vores andre valg i samme by:", noDatesSearch: "Søg hoteller med ledige værelser i samme område på Booking.com",
    simH: (c) => `Lignende valg i andre byer i ${c}`,
    orphan: (c) => `Hotellet er ikke længere et af vores tre aktuelle valg i ${c}. Siden bevares som arkiv; se de aktuelle valg:`,
    sumTxt: (o) => `${o.cat}${o.stars ? ` (${o.stars})` : ""}${o.area ? ` i ${o.area}` : ""}${o.score ? `, ${o.score}/10 fra ${o.n} anmeldelser på Booking.com` : ""}${o.d ? `, ${o.d} fra centrum` : ""}`, pxTail: "pr. nat (reference)",
  },
};
export const tx5 = (L: Lang) => TX[L] ?? TX.en;

/* Facility names come in English from Booking.com; the most common ones are translated, the rest keep lang="en". */
const FAC: Record<string, Partial<Record<Lang, string>>> = {
  "free wifi": { es: "Wifi gratis", de: "Kostenloses WLAN", fr: "Wi-Fi gratuit", it: "Wi-Fi gratuito", pt: "Wi-Fi grátis", da: "Gratis wi-fi" },
  "air conditioning": { es: "Aire acondicionado", de: "Klimaanlage", fr: "Climatisation", it: "Aria condizionata", pt: "Ar condicionado", da: "Aircondition" },
  "24-hour front desk": { es: "Recepción 24 horas", de: "24-Stunden-Rezeption", fr: "Réception 24h/24", it: "Reception 24 ore su 24", pt: "Receção 24 horas", da: "Døgnåben reception" },
  "family rooms": { es: "Habitaciones familiares", de: "Familienzimmer", fr: "Chambres familiales", it: "Camere familiari", pt: "Quartos familiares", da: "Familieværelser" },
  "non-smoking rooms": { es: "Habitaciones sin humo", de: "Nichtraucherzimmer", fr: "Chambres non-fumeurs", it: "Camere non fumatori", pt: "Quartos para não fumadores", da: "Røgfri værelser" },
  "room service": { es: "Servicio de habitaciones", de: "Zimmerservice", fr: "Service d'étage", it: "Servizio in camera", pt: "Serviço de quartos", da: "Roomservice" },
  restaurant: { es: "Restaurante", de: "Restaurant", fr: "Restaurant", it: "Ristorante", pt: "Restaurante", da: "Restaurant" },
  bar: { es: "Bar", de: "Bar", fr: "Bar", it: "Bar", pt: "Bar", da: "Bar" },
  "fitness centre": { es: "Gimnasio", de: "Fitnesscenter", fr: "Salle de sport", it: "Centro fitness", pt: "Ginásio", da: "Fitnesscenter" },
  "fitness center": { es: "Gimnasio", de: "Fitnesscenter", fr: "Salle de sport", it: "Centro fitness", pt: "Ginásio", da: "Fitnesscenter" },
  "spa and wellness centre": { es: "Spa y centro de bienestar", de: "Spa und Wellnesscenter", fr: "Spa et centre de bien-être", it: "Spa e centro benessere", pt: "Spa e centro de bem-estar", da: "Spa og wellnesscenter" },
  spa: { es: "Spa", de: "Spa", fr: "Spa", it: "Spa", pt: "Spa", da: "Spa" },
  "free parking": { es: "Parking gratis", de: "Kostenlose Parkplätze", fr: "Parking gratuit", it: "Parcheggio gratuito", pt: "Estacionamento gratuito", da: "Gratis parkering" },
  parking: { es: "Parking", de: "Parkplätze", fr: "Parking", it: "Parcheggio", pt: "Estacionamento", da: "Parkering" },
  "private parking": { es: "Parking privado", de: "Privatparkplatz", fr: "Parking privé", it: "Parcheggio privato", pt: "Estacionamento privado", da: "Privat parkering" },
  "airport shuttle": { es: "Traslado al aeropuerto", de: "Flughafentransfer", fr: "Navette aéroport", it: "Navetta aeroportuale", pt: "Transfer aeroporto", da: "Lufthavnsshuttle" },
  "outdoor swimming pool": { es: "Piscina al aire libre", de: "Außenpool", fr: "Piscine extérieure", it: "Piscina all'aperto", pt: "Piscina exterior", da: "Udendørs pool" },
  "indoor swimming pool": { es: "Piscina cubierta", de: "Hallenbad", fr: "Piscine intérieure", it: "Piscina coperta", pt: "Piscina interior", da: "Indendørs pool" },
  "swimming pool": { es: "Piscina", de: "Pool", fr: "Piscine", it: "Piscina", pt: "Piscina", da: "Pool" },
  "pets allowed": { es: "Se admiten mascotas", de: "Haustiere erlaubt", fr: "Animaux acceptés", it: "Animali ammessi", pt: "Animais permitidos", da: "Kæledyr tilladt" },
  "facilities for disabled guests": { es: "Instalaciones para personas con discapacidad", de: "Barrierefreie Einrichtungen", fr: "Équipements pour personnes handicapées", it: "Strutture per ospiti disabili", pt: "Instalações para hóspedes com deficiência", da: "Faciliteter for handicappede" },
  elevator: { es: "Ascensor", de: "Aufzug", fr: "Ascenseur", it: "Ascensore", pt: "Elevador", da: "Elevator" },
  lift: { es: "Ascensor", de: "Aufzug", fr: "Ascenseur", it: "Ascensore", pt: "Elevador", da: "Elevator" },
  "tea/coffee maker in all rooms": { es: "Cafetera o tetera en todas las habitaciones", de: "Tee-/Kaffeemaschine in allen Zimmern", fr: "Plateau/bouilloire dans toutes les chambres", it: "Macchina per tè/caffè in tutte le camere", pt: "Máquina de chá/café em todos os quartos", da: "Te-/kaffefaciliteter på alle værelser" },
  "very good breakfast": { es: "Desayuno muy bueno (según huéspedes)", de: "Sehr gutes Frühstück (laut Gästen)", fr: "Très bon petit-déjeuner (selon les clients)", it: "Colazione molto buona (secondo gli ospiti)", pt: "Pequeno-almoço muito bom (segundo os hóspedes)", da: "Meget god morgenmad (ifølge gæster)" },
  "good breakfast": { es: "Buen desayuno (según huéspedes)", de: "Gutes Frühstück (laut Gästen)", fr: "Bon petit-déjeuner (selon les clients)", it: "Buona colazione (secondo gli ospiti)", pt: "Bom pequeno-almoço (segundo os hóspedes)", da: "God morgenmad (ifølge gæster)" },
  "electric vehicle charging station": { es: "Punto de carga para coches eléctricos", de: "Ladestation für E-Autos", fr: "Borne de recharge", it: "Stazione di ricarica per auto elettriche", pt: "Posto de carregamento para veículos elétricos", da: "Ladestation til elbiler" },
  terrace: { es: "Terraza", de: "Terrasse", fr: "Terrasse", it: "Terrazza", pt: "Terraço", da: "Terrasse" },
  garden: { es: "Jardín", de: "Garten", fr: "Jardin", it: "Giardino", pt: "Jardim", da: "Have" },
};
const ICO: [RegExp, string][] = [[/wifi|wi-fi|internet/i, "📶"], [/air ?con/i, "❄️"], [/parking/i, "🅿️"], [/pool/i, "🏊"], [/fitness|gym/i, "🏋️"], [/spa|wellness|sauna/i, "💆"], [/restaurant/i, "🍽️"], [/bar\b/i, "🍸"], [/front desk|reception/i, "🛎️"], [/family/i, "👪"], [/pet/i, "🐾"], [/non-smoking/i, "🚭"], [/shuttle|airport/i, "🚐"], [/elevator|lift/i, "🛗"], [/breakfast/i, "🥐"], [/disabled|accessib/i, "♿"], [/charging/i, "🔌"], [/tea|coffee/i, "☕"], [/room service/i, "🛏️"], [/garden|terrace/i, "🌿"]];
const GROUP = (s: string): "room" | "transport" | "building" =>
  /parking|shuttle|airport|car hire|charging|bicycle|bike/i.test(s) ? "transport" : /air ?con|family room|non-smoking|tea|coffee|kitchen|minibar|balcony|bath|room service|soundproof|heating|\btv\b|flat-screen/i.test(s) ? "room" : "building";

export function facilitiesBlock(L: Lang, list: string[], id: string) {
  const t = tx5(L);
  const uniq = [...new Set(list.map((x) => String(x).trim()).filter(Boolean))];
  if (!uniq.length) return "";
  const g: Record<string, string[]> = { room: [], building: [], transport: [] };
  for (const f of uniq) {
    const tr = FAC[f.toLowerCase()]?.[L];
    const ico = ICO.find(([r]) => r.test(f))?.[1] ?? "✓";
    g[GROUP(f)]!.push(`<li><span aria-hidden="true">${ico}</span> ${tr || L === "en" ? e(tr || f) : `<span lang="en">${e(f)}</span>`}</li>`);
  }
  const col = (k: "room" | "building" | "transport", h: string) => (g[k]!.length ? `<div><h3>${e(h)}</h3><ul>${g[k]!.join("")}</ul></div>` : "");
  return `<h2 id="${id}">${e(t.facH)}</h2><div class="hp5-fac">${col("room", t.room)}${col("building", t.building)}${col("transport", t.transport)}</div><p class="hp-small" style="text-align:left">${e(t.facNote)}</p>`;
}

/** Own SVG map: hotel, city centre and the three closest sights, positions from coordinates (no tiles, no library). */
export function mapBlock(L: Lang, id: string, hotel: { name: string; lat: number; lng: number }, centre: { lat: number; lng: number } | null, sights: { name: string; lat: number; lng: number }[], others: { name: string; lat: number; lng: number }[] = []) {
  const t = tx5(L);
  const near = sights.filter((s) => typeof s.lat === "number").map((s) => ({ ...s, d: km2(hotel, s) })).filter((s) => s.d <= 6).sort((a, b) => a.d - b.d).slice(0, 3);
  const pts = [{ k: "h", name: hotel.name, lat: hotel.lat, lng: hotel.lng }, ...(centre ? [{ k: "c", name: t.centre, lat: centre.lat, lng: centre.lng }] : []), ...near.map((s, i) => ({ k: String(i + 1), name: s.name, lat: s.lat, lng: s.lng })), ...others.filter((o) => Number.isFinite(o.lat) && Number.isFinite(o.lng) && km2(hotel, o) <= 25).slice(0, 2).map((o, i) => ({ k: "ABC"[i]!, name: o.name, lat: o.lat, lng: o.lng }))];
  if (pts.length < 3) return "";
  const cos = Math.cos(R(hotel.lat));
  const xs = pts.map((p) => p.lng * cos), ys = pts.map((p) => -p.lat);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const W = 340, H = 220, pad = 28;
  const s = Math.min((W - 2 * pad) / Math.max(x1 - x0, 1e-4), (H - 2 * pad) / Math.max(y1 - y0, 1e-4));
  const ox = (W - (x1 - x0) * s) / 2, oy = (H - (y1 - y0) * s) / 2;
  const P = pts.map((p, i) => ({ ...p, x: Math.round(ox + (xs[i]! - x0) * s), y: Math.round(oy + (ys[i]! - y0) * s) }));
  const mk = (p: (typeof P)[number]) =>
    p.k === "h"
      ? `<g><circle cx="${p.x}" cy="${p.y}" r="10" fill="#0b3b8c" stroke="#fff" stroke-width="2"/><text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">H</text></g>`
      : p.k === "c"
      ? `<g><rect x="${p.x - 8}" y="${p.y - 8}" width="16" height="16" rx="3" fill="#b5462a" stroke="#fff" stroke-width="2"/><text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">C</text></g>`
      : /^[A-C]$/.test(p.k)
      ? `<g><circle cx="${p.x}" cy="${p.y}" r="9" fill="#7a3f9e" stroke="#fff" stroke-width="2"/><text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${p.k}</text></g>`
      : `<g><circle cx="${p.x}" cy="${p.y}" r="9" fill="#2f6f4f" stroke="#fff" stroke-width="2"/><text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${p.k}</text></g>`;
  const nl = NL[L] ?? "en-GB";
  const legend = P.map((p) => `<li><b>${p.k === "h" ? "H" : p.k === "c" ? "C" : p.k}</b> ${e(p.k === "h" ? `${t.you}: ${p.name}` : p.name)}${p.k !== "h" ? ` · ${km2(hotel, p).toLocaleString(nl, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} km` : ""}</li>`).join("");
  return `<h2 id="${id}">${e(t.mapH)}</h2><figure class="hp5-map"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${e(t.mapAria(hotel.name))}"><rect width="${W}" height="${H}" rx="12" fill="#eef3f7"/>${P.filter((p) => p.k !== "h").map((p) => `<line x1="${P[0]!.x}" y1="${P[0]!.y}" x2="${p.x}" y2="${p.y}" stroke="#9bb0c4" stroke-dasharray="4 4"/>`).join("")}${P.slice(1).map(mk).join("")}${mk(P[0]!)}</svg><figcaption><ol class="hp5-leg">${legend}</ol><p class="hp-small" style="text-align:left">${e(t.mapNote)}</p></figcaption></figure>`;
}

export function thumbsBlock(L: Lang, photos: string[], name: string) {
  const ph = [...new Set(photos.filter(Boolean))].slice(0, 8);
  if (ph.length < 2) return "";
  const t = tx5(L);
  return `<div class="hp5-th" role="group" aria-label="${e(t.thumbs)}">${ph.map((p, i) => `<button type="button" data-hpth="${e(p)}" aria-label="${e(t.photo(i + 1, ph.length))}: ${e(name)}"${i === 0 ? ' aria-current="true"' : ""}><img src="${e(p.replace(/max1024x768|max1280x900/, "max300"))}" width="96" height="64" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`).join("")}</div>`;
}

/** Nearest railway station to a point, from the Wikidata extract (src/generated/stations.json). */
export function nearestStation(cityId: string | undefined, p: { lat: number; lng: number }) {
  const st = cityId ? (STATIONS as unknown as Record<string, [string, number, number][]>)[cityId] : undefined;
  if (!st?.length) return null;
  const best = st.map(([n, la, lo]) => ({ n: n.replace(/\s+(?:railway|train) station$/i, "").replace(/\s+station$/i, ""), d: km2(p, { lat: la, lng: lo }) })).sort((a, b) => a.d - b.d)[0]!;
  return best.d <= 5 ? best : null;
}

export function walkMin(d: number) {
  return d * 1.25 <= 3 ? Math.max(1, Math.round(((d * 1.25) / 4.8) * 60)) : 0;
}

/** "Best for": at most two labels, each from one data rule (docs/hotel-page.md). */
export function bestFor(L: Lang, o: { dCentre: number | null; facilities: string[]; tags: string[]; station: number | null }) {
  const f = o.facilities.join(" | ").toLowerCase();
  const out: string[] = [];
  if (o.dCentre != null && o.dCentre <= 1.2) out.push("walk");
  if (/parking/.test(f) || o.tags.includes("parking")) out.push("car");
  if (/family room/.test(f) || o.tags.includes("family")) out.push("family");
  if (/pets allowed/.test(f) || o.tags.includes("pets")) out.push("pet");
  if (/pool|spa|wellness/.test(f)) out.push("relax");
  if (o.station != null && o.station <= 0.6) out.push("trans");
  return out.slice(0, 2).map((k) => tx5(L).best[k]!);
}

/* T10.1/T10.20: one dictionary for kids, pets and accessibility facilities (Booking.com and LiteAPI names, lower case).
   Only what the hotel declares is shown; nothing is inferred (docs/tandas/t10-familias.md). */
export const KPA: { k: "kids" | "pets" | "acc"; re: RegExp; tag?: string; lab: Record<Lang, string> }[] = [
  { k: "kids", re: /family rooms?/, tag: "family", lab: { en: "Family rooms", es: "Habitaciones familiares", de: "Familienzimmer", fr: "Chambres familiales", it: "Camere familiari", pt: "Quartos familiares", da: "Familieværelser" } },
  { k: "kids", re: /kids'? ?club|children'?s club/, lab: { en: "Kids' club", es: "Club infantil", de: "Kinderclub", fr: "Club enfants", it: "Club per bambini", pt: "Clube infantil", da: "Børneklub" } },
  { k: "kids", re: /\bcots?\b|\bcribs?\b|baby cot/, lab: { en: "Cots", es: "Cunas", de: "Kinderbetten", fr: "Lits bébé", it: "Culle", pt: "Berços", da: "Babysenge" } },
  { k: "kids", re: /babysitting|child care|childcare/, lab: { en: "Babysitting", es: "Servicio de canguro", de: "Kinderbetreuung", fr: "Baby-sitting", it: "Baby-sitting", pt: "Babysitting", da: "Børnepasning" } },
  { k: "kids", re: /playground|kids'? pool|children'?s (?:playground|pool|play area)|indoor play area/, lab: { en: "Play area or kids' pool", es: "Zona de juegos o piscina infantil", de: "Spielbereich oder Kinderbecken", fr: "Aire de jeux ou piscine enfants", it: "Area giochi o piscina per bambini", pt: "Parque infantil ou piscina para crianças", da: "Legeområde eller børnepool" } },
  { k: "pets", re: /pets allowed|pet friendly|pets are allowed/, tag: "pets", lab: { en: "Pets allowed", es: "Se admiten mascotas", de: "Haustiere erlaubt", fr: "Animaux acceptés", it: "Animali ammessi", pt: "Animais permitidos", da: "Kæledyr tilladt" } },
  { k: "acc", re: /facilities for disabled|disabled guests|accessible rooms?|wheelchair/, lab: { en: "Facilities for disabled guests", es: "Instalaciones para personas con discapacidad", de: "Barrierefreie Einrichtungen", fr: "Équipements pour personnes handicapées", it: "Strutture per ospiti disabili", pt: "Instalações para hóspedes com deficiência", da: "Faciliteter for handicappede" } },
  { k: "acc", re: /\belevator\b|\blift\b/, lab: { en: "Lift", es: "Ascensor", de: "Aufzug", fr: "Ascenseur", it: "Ascensore", pt: "Elevador", da: "Elevator" } },
  { k: "acc", re: /walk-in shower|roll-in shower|grab rails|lowered sink|emergency cord/, lab: { en: "Adapted bathroom features", es: "Baño con elementos adaptados", de: "Angepasstes Bad", fr: "Salle de bain adaptée", it: "Bagno con elementi adattati", pt: "Casa de banho adaptada", da: "Tilpasset badeværelse" } },
];
const KPA_T: Record<Lang, { h: string; kids: string; pets: string; acc: string; petNote: string; accNote: string; src: string }> = {
  en: { h: "With kids, pets and accessibility", kids: "Children", pets: "Pets", acc: "Accessibility", petNote: "Pet policies can have charges or limits (size, number, rooms). Check the policy on Booking.com before you book.", accNote: "Declared by the hotel, not checked by us. If you need a specific feature, confirm it with the hotel.", src: "Only what the hotel lists on Booking.com." },
  es: { h: "Con niños, mascotas y accesibilidad", kids: "Niños", pets: "Mascotas", acc: "Accesibilidad", petNote: "La política de mascotas puede tener cargos o límites (tamaño, número, habitaciones). Confírmala en Booking.com antes de reservar.", accNote: "Datos declarados por el hotel, no verificados por nosotros. Si necesitas algo concreto, confírmalo con el hotel.", src: "Solo lo que el hotel declara en Booking.com." },
  de: { h: "Mit Kindern, Haustieren und Barrierefreiheit", kids: "Kinder", pets: "Haustiere", acc: "Barrierefreiheit", petNote: "Für Haustiere können Gebühren oder Einschränkungen gelten (Größe, Anzahl, Zimmer). Prüfen Sie die Regeln auf Booking.com vor der Buchung.", accNote: "Angaben des Hotels, nicht von uns geprüft. Wenn Sie etwas Bestimmtes brauchen, fragen Sie beim Hotel nach.", src: "Nur, was das Hotel auf Booking.com angibt." },
  fr: { h: "Avec enfants, animaux et accessibilité", kids: "Enfants", pets: "Animaux", acc: "Accessibilité", petNote: "L'accueil des animaux peut comporter des frais ou des limites (taille, nombre, chambres). Vérifiez la politique sur Booking.com avant de réserver.", accNote: "Déclaré par l'hôtel, non vérifié par nous. Si vous avez besoin d'un équipement précis, confirmez-le avec l'hôtel.", src: "Uniquement ce que l'hôtel indique sur Booking.com." },
  it: { h: "Con bambini, animali e accessibilità", kids: "Bambini", pets: "Animali", acc: "Accessibilità", petNote: "Gli animali possono avere costi o limiti (taglia, numero, camere). Controlla le condizioni su Booking.com prima di prenotare.", accNote: "Dichiarato dall'hotel, non verificato da noi. Se ti serve qualcosa di specifico, chiedi conferma all'hotel.", src: "Solo ciò che l'hotel indica su Booking.com." },
  pt: { h: "Com crianças, animais e acessibilidade", kids: "Crianças", pets: "Animais", acc: "Acessibilidade", petNote: "A política de animais pode ter custos ou limites (tamanho, número, quartos). Confirme-a no Booking.com antes de reservar.", accNote: "Declarado pelo hotel, não verificado por nós. Se precisar de algo específico, confirme com o hotel.", src: "Apenas o que o hotel indica no Booking.com." },
  da: { h: "Med børn, kæledyr og tilgængelighed", kids: "Børn", pets: "Kæledyr", acc: "Tilgængelighed", petNote: "Kæledyr kan koste ekstra eller have begrænsninger (størrelse, antal, værelser). Tjek reglerne på Booking.com, før du booker.", accNote: "Oplyst af hotellet, ikke kontrolleret af os. Har du brug for noget bestemt, så bekræft det med hotellet.", src: "Kun det, hotellet oplyser på Booking.com." },
};
export const kpaH = (L: Lang) => (KPA_T[L] ?? KPA_T.en).h;
/** Declared kids/pets/accessibility features of one hotel: facility names first, tags (family, pets) as fallback. */
export function kpaOf(facilities: string[], tags: string[]) {
  const f = facilities.map((x) => String(x).toLowerCase());
  const hit = KPA.filter((d) => f.some((x) => d.re.test(x)) || (d.tag ? tags.includes(d.tag) : false));
  return { kids: hit.filter((d) => d.k === "kids"), pets: hit.filter((d) => d.k === "pets"), acc: hit.filter((d) => d.k === "acc") };
}
export function kpaBlock(L: Lang, id: string, facilities: string[], tags: string[]) {
  const t = KPA_T[L] ?? KPA_T.en;
  const g = kpaOf(facilities, tags);
  if (!g.kids.length && !g.pets.length && !g.acc.length) return "";
  const row = (lab: string, ico: string, xs: typeof KPA) => (xs.length ? `<li><b><span aria-hidden="true">${ico}</span> ${e(lab)}:</b> ${xs.map((d) => e(d.lab[L] ?? d.lab.en)).join(", ")}</li>` : "");
  return `<h2 id="${id}">${e(t.h)}</h2><ul class="hp5-kpa">${row(t.kids, "👪", g.kids)}${row(t.pets, "🐾", g.pets)}${row(t.acc, "♿", g.acc)}</ul>${g.pets.length ? `<p class="hp-small" style="text-align:left">${e(t.petNote)}</p>` : ""}${g.acc.length ? `<p class="hp-small" style="text-align:left">${e(t.accNote)}</p>` : ""}<p class="hp-small" style="text-align:left">${e(t.src)}</p>`;
}

export const CSS5 = `.hp5-kpa{list-style:none;padding:0;margin:4px 0 8px}.hp5-kpa li{padding:4px 0}.hp5-sum{font-size:16px;margin:0 0 14px}.hp5-sum b{font-weight:700}.hp5-fac{display:grid;gap:4px 22px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.hp5-fac h3{font-size:15px;margin:10px 0 4px}.hp5-fac ul{list-style:none;margin:0;padding:0}.hp5-fac li{padding:3px 0}
.hp5-map{margin:8px 0 16px}.hp5-map svg{max-width:520px;display:block}.hp5-leg{list-style:none;margin:8px 0 4px;padding:0;font-size:14px;display:grid;gap:2px}
.hp5-th{display:flex;gap:6px;overflow-x:auto;margin:-10px 0 16px;padding:2px}.hp5-th button{flex:0 0 auto;padding:0;border:2px solid transparent;border-radius:8px;background:none;cursor:pointer;line-height:0;min-height:44px}.hp5-th button[aria-current=true]{border-color:#0b3b8c}.hp5-th img{width:96px;height:64px;object-fit:cover;border-radius:6px}.hp5-th button:focus-visible{outline:3px solid #0b3b8c;outline-offset:2px}
.hp5-chips{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:6px 0 16px}.hp5-chips li{padding:6px 12px;border-radius:999px;background:var(--pale,#eef3fa);font-size:14px}
.hp5-box{margin:18px 0;padding:14px 16px;border:1px solid rgba(127,127,127,.3);border-radius:12px}.hp5-box h2{margin-top:0;font-size:19px}.hp5-box ul{margin:6px 0 0;padding-left:18px}.hp5-orph{background:#fff6e5;border-color:#e3b55a}
.hp5-toc{display:none}@media (min-width:1240px){.hp5-toc{display:block;position:fixed;top:96px;left:calc(50% + 400px);width:210px;font-size:14px;max-height:70vh;overflow:auto;border-left:2px solid rgba(127,127,127,.25);padding-left:12px}.hp5-toc b{display:block;margin-bottom:6px}.hp5-toc a{display:block;padding:3px 0;text-decoration:none}}
@media print{header,footer,nav,.hp5-toc,.hp5-th,.hp-cta,.hp-alt,.hp-small,.hp-badgebox,.hp-copy,.hp5-box,.hp-others,script,.hp-faq summary::marker,#cookie,.cookie,.consent,[data-fav],.bar{display:none!important}body{font-size:10.5pt;line-height:1.35;color:#000;background:#fff}.post{max-width:none;margin:0;padding:0}.hp-hero{max-height:6cm;width:auto;aspect-ratio:auto}h1{font-size:18pt;margin:0 0 4pt}h2{font-size:12pt;margin:8pt 0 3pt;break-after:avoid}p{margin:0 0 4pt}.hp-faq details{padding:2pt 0}.hp-faq details>*{display:block}.hp5-map svg{max-width:7cm}a{color:#000;text-decoration:none}@page{size:A4;margin:12mm}}`;

export const JS5 = `<script>(function(){var h=document.querySelector('.hp-hero');document.querySelectorAll('[data-hpth]').forEach(function(b){b.addEventListener('click',function(){if(!h)return;h.src=b.getAttribute('data-hpth');h.removeAttribute('srcset');document.querySelectorAll('[data-hpth]').forEach(function(x){x.setAttribute('aria-current',x===b?'true':'false')})})});var p=document.querySelector('.hp-px b'),s=document.querySelector('[data-hppx]');if(p&&s){s.querySelector('b').textContent=p.textContent;s.hidden=false}})();</script>`;
