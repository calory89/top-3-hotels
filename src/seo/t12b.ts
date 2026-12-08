/* Tanda 12 (programada 26-nov-2026 19:15): more hubs and internal links, all in 7 languages.
   - /islands, /islands/<slug>: islands with 3 or more cities we cover (bounding box + country + GeoNames region when it is the island itself).
   - /hotels-by-price, /hotels-by-price/<band>: cities by their "from" price (cheapest of the three picks), by continent.
   - /five-star-under-<150|200|300>: Luxury picks with 5 stars below a reference price, by country.
   - /coastal-cities, /coastal-cities/<country>: cities 5 km or less from the coast (Natural Earth 1:10m coastline).
   - /mountain-cities: cities above 800 m (GeoNames elevation or DEM).
   - /hidden-gems: towns under 50,000 inhabitants whose Best Value pick scores 8.5 or more.
   - /routes, /routes/<country>: 3 to 5 cities in geographic order with straight-line distances (no travel times).
   Blocks: country "cheapest" and "best score", city intro links to 2 nearby cities, "Across the border", mega menu, BreadcrumbList from visible crumbs.
   Data: src/generated/geo12.json (tools/t12/geo_extra.py), src/generated/regions.json, the picks of each city. */
import G12 from "../generated/geo12.json";
import { SITE, P, esc, page, data, html, cityData, money, moneyL } from "./site";
import { cityName } from "./organic";
import { LANGS, type Lang } from "./i18n";
import { T12 } from "./t12";

const GEO = G12 as unknown as { c: Record<string, [number | null, number | null, number | null]>; nb: Record<string, string[]> };
type City = Awaited<ReturnType<typeof data>>["index"][number];
type Row = { c: City; from: number | null; best: number; bv: { name: string; score?: number | undefined; nightly?: number | undefined } | null; lux: { name: string; stars?: number | undefined; nightly?: number | undefined; score?: number | undefined } | null };
const isL = (s: string | undefined): s is Lang => !!s && (LANGS as readonly string[]).includes(s);
const kmD = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => { const r = Math.PI / 180; const x = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(Math.min(1, x))); };
const ctry = (c: City, L: Lang) => T12.ctryName(c.cc ?? "", L, c.country);
const sc = (L: Lang, n: number) => n.toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf = (L: Lang, n: number) => new Intl.NumberFormat(L === "en" ? "en-GB" : L).format(Math.round(n));

let ROWS: Promise<Row[]> | null = null;
function rows() {
  return (ROWS ??= (async () => {
    const { index } = await data();
    return Promise.all(index.map(async (c) => {
      const hs = (await cityData(c.id).catch(() => null))?.hotels ?? [];
      const bv = hs.find((h) => h.category === "Best Value");
      const lx = hs.find((h) => h.category === "Luxury");
      return { c, from: T12.fromD(hs), best: Math.max(0, ...hs.map((h) => h.booking?.score ?? 0)), bv: bv ? { name: bv.name, score: bv.booking?.score, nightly: bv.offer?.nightly } : null, lux: lx ? { name: lx.name, stars: lx.booking?.stars, nightly: lx.offer?.nightly, score: lx.booking?.score } : null };
    }));
  })());
}

/* ───────── strings ───────── */
type S = {
  home: string; city: string; country: string; from: string; score: string; bvPick: string; luxPick: string; alt: string; dist: string; pop: string;
  islands: string; islandsLead: string; islandT: (i: string, n: number) => string; islandL: (i: string, n: number) => string;
  byPrice: string; byPriceLead: string; band: Record<string, string>; bandT: (b: string) => string; bandL: (b: string, n: number) => string; cont: string;
  five: (p: number) => string; fiveL: (p: number, n: number) => string;
  coastal: string; coastalLead: string; coastalT: (c: string, n: number) => string; coastKm: string;
  mountain: string; mountainLead: (n: number) => string;
  gems: string; gemsLead: (n: number) => string;
  routes: string; routesLead: string; routeT: (c: string) => string; routeL: (c: string, n: number) => string; leg: string; total: string; noTimes: string;
  cheapest: (c: string) => string; topScore: (c: string) => string; seeRoute: (c: string) => string; seeCoast: (c: string) => string;
  nearIntro: (a: string, b: string) => string; anchors: ((c: string) => string)[];
  across: string; acrossNote: string; more: string; srcGeo: string; srcPrice: string; menu: string; filters: string; regions: string; continents: string; countries: string;
};
const TX: Record<Lang, S> = {
  en: {
    home: "Home", city: "City", country: "Country", from: "From", score: "Best guest score", bvPick: "Best Value pick", luxPick: "Luxury pick", alt: "Altitude", dist: "Distance", pop: "Population",
    islands: "Islands", islandsLead: "Islands where we cover three or more cities, each with our three picks.", islandT: (i, n) => `Best hotels in ${i}: ${n} cities compared`, islandL: (i, n) => `Our Budget, Best Value and Luxury picks in the ${n} cities we cover in ${i}, with reference prices and guest scores.`,
    byPrice: "Hotels by price", byPriceLead: "Cities grouped by their 'from' price: the lowest reference price per night among our three picks.", band: { "under-50": "Under €50", "50-100": "€50 to €100", "100-200": "€100 to €200", "over-200": "Over €200" }, bandT: (b) => `${b} a night: cities with great hotels`, bandL: (b, n) => `${n} cities where the cheapest of our three picks costs ${b.toLowerCase()} per night (reference price).`, cont: "Continent",
    five: (p) => `Five-star hotels under €${p} a night`, fiveL: (p, n) => `${n} of our Luxury picks are five-star hotels with a reference price under €${p} per night.`,
    coastal: "Coastal cities", coastalLead: "Cities 5 km or less from the coast (straight line from the city centre to the Natural Earth 1:10m coastline).", coastalT: (c, n) => `Coastal cities in ${c}: ${n} with our hotel picks`, coastKm: "To the coast",
    mountain: "Mountain cities", mountainLead: (n) => `${n} cities above 800 m, by altitude (GeoNames), each with our three hotel picks.`,
    gems: "Lesser-known towns with great hotels", gemsLead: (n) => `${n} towns under 50,000 inhabitants (GeoNames) where our Best Value pick has a guest score of 8.5 or more.`,
    routes: "One-week routes", routesLead: "Three to five cities we cover in each country, in geographic order, with straight-line distances.", routeT: (c) => `7 days in ${c}: a route through cities with great hotels`, routeL: (c, n) => `A one-week route through ${n} cities in ${c}, in geographic order, with our three hotel picks in each stop.`, leg: "From the previous stop", total: "Total in a straight line", noTimes: "Distances are in a straight line between city centres; we do not show travel times.",
    cheapest: (c) => `Cheapest cities in ${c}`, topScore: (c) => `Best guest scores in ${c}`, seeRoute: (c) => `7 days in ${c}: a route`, seeCoast: (c) => `Coastal cities in ${c}`,
    nearIntro: (a, b) => `Nearby, we also picked hotels in ${a} and ${b}.`, anchors: [(c) => `best hotels in ${c}`, (c) => `where to stay in ${c}`],
    across: "Across the border", acrossNote: "Cities in neighbouring countries less than 100 km away (straight line).", more: "More", srcGeo: "Sources: GeoNames (CC BY 4.0), Natural Earth (public domain).", srcPrice: "Prices: reference price per night for 2 adults on the dates we checked; they change every day.", menu: "Explore", filters: "Filters", regions: "Regions", continents: "Continents", countries: "Countries",
  },
  es: {
    home: "Inicio", city: "Ciudad", country: "País", from: "Desde", score: "Mejor nota", bvPick: "Elección calidad-precio", luxPick: "Elección de lujo", alt: "Altitud", dist: "Distancia", pop: "Población",
    islands: "Islas", islandsLead: "Islas en las que cubrimos tres o más ciudades, cada una con nuestras tres elecciones.", islandT: (i, n) => `Mejores hoteles en ${i}: ${n} ciudades comparadas`, islandL: (i, n) => `Nuestras elecciones económica, calidad-precio y de lujo en las ${n} ciudades que cubrimos en ${i}, con precios de referencia y notas.`,
    byPrice: "Hoteles por precio", byPriceLead: "Ciudades agrupadas por su precio 'desde': el precio de referencia más bajo por noche entre nuestras tres elecciones.", band: { "under-50": "Menos de 50 €", "50-100": "De 50 a 100 €", "100-200": "De 100 a 200 €", "over-200": "Más de 200 €" }, bandT: (b) => `${b} la noche: ciudades con buenos hoteles`, bandL: (b, n) => `${n} ciudades donde la más barata de nuestras tres elecciones cuesta ${b.toLowerCase()} por noche (precio de referencia).`, cont: "Continente",
    five: (p) => `Hoteles de cinco estrellas por menos de ${p} € la noche`, fiveL: (p, n) => `${n} de nuestras elecciones de lujo son hoteles de cinco estrellas con precio de referencia por debajo de ${p} € la noche.`,
    coastal: "Ciudades costeras", coastalLead: "Ciudades a 5 km o menos de la costa (en línea recta desde el centro hasta la costa de Natural Earth 1:10m).", coastalT: (c, n) => `Ciudades costeras de ${c}: ${n} con nuestros hoteles`, coastKm: "A la costa",
    mountain: "Ciudades de montaña", mountainLead: (n) => `${n} ciudades a más de 800 m de altitud (GeoNames), cada una con nuestras tres elecciones.`,
    gems: "Ciudades poco conocidas con buenos hoteles", gemsLead: (n) => `${n} localidades de menos de 50.000 habitantes (GeoNames) donde nuestra elección calidad-precio tiene una nota de 8,5 o más.`,
    routes: "Rutas de una semana", routesLead: "De tres a cinco ciudades que cubrimos en cada país, en orden geográfico, con distancias en línea recta.", routeT: (c) => `7 días por ${c}: una ruta por ciudades con buenos hoteles`, routeL: (c, n) => `Una ruta de una semana por ${n} ciudades de ${c}, en orden geográfico, con nuestras tres elecciones de hotel en cada parada.`, leg: "Desde la parada anterior", total: "Total en línea recta", noTimes: "Distancias en línea recta entre los centros; no mostramos tiempos de viaje.",
    cheapest: (c) => `Ciudades más baratas de ${c}`, topScore: (c) => `Mejores notas en ${c}`, seeRoute: (c) => `7 días por ${c}: una ruta`, seeCoast: (c) => `Ciudades costeras de ${c}`,
    nearIntro: (a, b) => `Cerca, también elegimos hoteles en ${a} y ${b}.`, anchors: [(c) => `mejores hoteles de ${c}`, (c) => `dónde dormir en ${c}`],
    across: "Al otro lado de la frontera", acrossNote: "Ciudades de países vecinos a menos de 100 km (en línea recta).", more: "Más", srcGeo: "Fuentes: GeoNames (CC BY 4.0), Natural Earth (dominio público).", srcPrice: "Precios: precio de referencia por noche para 2 adultos en las fechas que comprobamos; cambian cada día.", menu: "Explorar", filters: "Filtros", regions: "Regiones", continents: "Continentes", countries: "Países",
  },
  de: {
    home: "Startseite", city: "Stadt", country: "Land", from: "Ab", score: "Beste Gästebewertung", bvPick: "Preis-Leistungs-Tipp", luxPick: "Luxus-Tipp", alt: "Höhe", dist: "Entfernung", pop: "Einwohner",
    islands: "Inseln", islandsLead: "Inseln, auf denen wir drei oder mehr Städte abdecken, jede mit unseren drei Empfehlungen.", islandT: (i, n) => `Die besten Hotels auf ${i}: ${n} Städte im Vergleich`, islandL: (i, n) => `Unsere Budget-, Preis-Leistungs- und Luxus-Empfehlungen in den ${n} Städten auf ${i}, mit Referenzpreisen und Gästebewertungen.`,
    byPrice: "Hotels nach Preis", byPriceLead: "Städte nach ihrem Ab-Preis: dem niedrigsten Referenzpreis pro Nacht unserer drei Empfehlungen.", band: { "under-50": "Unter 50 €", "50-100": "50 bis 100 €", "100-200": "100 bis 200 €", "over-200": "Über 200 €" }, bandT: (b) => `${b} pro Nacht: Städte mit guten Hotels`, bandL: (b, n) => `${n} Städte, in denen die günstigste unserer drei Empfehlungen ${b.toLowerCase()} pro Nacht kostet (Referenzpreis).`, cont: "Kontinent",
    five: (p) => `Fünf-Sterne-Hotels unter ${p} € pro Nacht`, fiveL: (p, n) => `${n} unserer Luxus-Empfehlungen sind Fünf-Sterne-Hotels mit einem Referenzpreis unter ${p} € pro Nacht.`,
    coastal: "Küstenstädte", coastalLead: "Städte höchstens 5 km von der Küste entfernt (Luftlinie vom Zentrum zur Küstenlinie von Natural Earth 1:10m).", coastalT: (c, n) => `Küstenstädte in ${c}: ${n} mit unseren Hotels`, coastKm: "Zur Küste",
    mountain: "Bergstädte", mountainLead: (n) => `${n} Städte über 800 m Höhe (GeoNames), jede mit unseren drei Empfehlungen.`,
    gems: "Weniger bekannte Orte mit sehr guten Hotels", gemsLead: (n) => `${n} Orte unter 50.000 Einwohnern (GeoNames), in denen unser Preis-Leistungs-Tipp eine Bewertung von 8,5 oder mehr hat.`,
    routes: "Routen für eine Woche", routesLead: "Drei bis fünf Städte pro Land in geografischer Reihenfolge, mit Entfernungen in Luftlinie.", routeT: (c) => `7 Tage in ${c}: eine Route durch Städte mit guten Hotels`, routeL: (c, n) => `Eine Wochenroute durch ${n} Städte in ${c}, in geografischer Reihenfolge, mit unseren drei Hotels an jedem Halt.`, leg: "Vom vorigen Halt", total: "Gesamt in Luftlinie", noTimes: "Entfernungen in Luftlinie zwischen den Zentren; Reisezeiten zeigen wir nicht.",
    cheapest: (c) => `Die günstigsten Städte in ${c}`, topScore: (c) => `Die besten Bewertungen in ${c}`, seeRoute: (c) => `7 Tage in ${c}: eine Route`, seeCoast: (c) => `Küstenstädte in ${c}`,
    nearIntro: (a, b) => `In der Nähe haben wir auch Hotels in ${a} und ${b} ausgewählt.`, anchors: [(c) => `beste Hotels in ${c}`, (c) => `Übernachten in ${c}`],
    across: "Jenseits der Grenze", acrossNote: "Städte in Nachbarländern in weniger als 100 km (Luftlinie).", more: "Mehr", srcGeo: "Quellen: GeoNames (CC BY 4.0), Natural Earth (gemeinfrei).", srcPrice: "Preise: Referenzpreis pro Nacht für 2 Erwachsene an den geprüften Daten; sie ändern sich täglich.", menu: "Entdecken", filters: "Filter", regions: "Regionen", continents: "Kontinente", countries: "Länder",
  },
  fr: {
    home: "Accueil", city: "Ville", country: "Pays", from: "À partir de", score: "Meilleure note", bvPick: "Choix qualité-prix", luxPick: "Choix luxe", alt: "Altitude", dist: "Distance", pop: "Population",
    islands: "Îles", islandsLead: "Îles où nous couvrons trois villes ou plus, chacune avec nos trois choix.", islandT: (i, n) => `Meilleurs hôtels : ${i} (${n} villes comparées)`, islandL: (i, n) => `Nos choix petit budget, qualité-prix et luxe dans les ${n} villes couvertes (${i}), avec prix de référence et notes.`,
    byPrice: "Hôtels par prix", byPriceLead: "Villes classées selon leur prix « à partir de » : le prix de référence le plus bas par nuit parmi nos trois choix.", band: { "under-50": "Moins de 50 €", "50-100": "De 50 à 100 €", "100-200": "De 100 à 200 €", "over-200": "Plus de 200 €" }, bandT: (b) => `${b} la nuit : villes avec de bons hôtels`, bandL: (b, n) => `${n} villes où le moins cher de nos trois choix coûte ${b.toLowerCase()} par nuit (prix de référence).`, cont: "Continent",
    five: (p) => `Hôtels cinq étoiles à moins de ${p} € la nuit`, fiveL: (p, n) => `${n} de nos choix luxe sont des cinq étoiles avec un prix de référence inférieur à ${p} € la nuit.`,
    coastal: "Villes côtières", coastalLead: "Villes à 5 km ou moins de la côte (à vol d'oiseau depuis le centre jusqu'au trait de côte Natural Earth 1:10m).", coastalT: (c, n) => `Villes côtières : ${c} (${n} avec nos hôtels)`, coastKm: "Jusqu'à la côte",
    mountain: "Villes de montagne", mountainLead: (n) => `${n} villes à plus de 800 m d'altitude (GeoNames), chacune avec nos trois choix.`,
    gems: "Villes peu connues avec de bons hôtels", gemsLead: (n) => `${n} localités de moins de 50 000 habitants (GeoNames) où notre choix qualité-prix a une note de 8,5 ou plus.`,
    routes: "Itinéraires d'une semaine", routesLead: "Trois à cinq villes couvertes par pays, dans l'ordre géographique, avec les distances à vol d'oiseau.", routeT: (c) => `7 jours : ${c}, un itinéraire par des villes aux bons hôtels`, routeL: (c, n) => `Un itinéraire d'une semaine par ${n} villes (${c}), dans l'ordre géographique, avec nos trois hôtels à chaque étape.`, leg: "Depuis l'étape précédente", total: "Total à vol d'oiseau", noTimes: "Distances à vol d'oiseau entre les centres ; nous n'indiquons pas de temps de trajet.",
    cheapest: (c) => `Villes les moins chères : ${c}`, topScore: (c) => `Meilleures notes : ${c}`, seeRoute: (c) => `7 jours : ${c}, un itinéraire`, seeCoast: (c) => `Villes côtières : ${c}`,
    nearIntro: (a, b) => `À proximité, nous avons aussi choisi des hôtels à ${a} et ${b}.`, anchors: [(c) => `meilleurs hôtels à ${c}`, (c) => `où dormir à ${c}`],
    across: "De l'autre côté de la frontière", acrossNote: "Villes de pays voisins à moins de 100 km (à vol d'oiseau).", more: "Plus", srcGeo: "Sources : GeoNames (CC BY 4.0), Natural Earth (domaine public).", srcPrice: "Prix : prix de référence par nuit pour 2 adultes aux dates vérifiées ; ils changent chaque jour.", menu: "Explorer", filters: "Filtres", regions: "Régions", continents: "Continents", countries: "Pays",
  },
  it: {
    home: "Home", city: "Città", country: "Paese", from: "Da", score: "Miglior voto", bvPick: "Scelta qualità-prezzo", luxPick: "Scelta di lusso", alt: "Altitudine", dist: "Distanza", pop: "Abitanti",
    islands: "Isole", islandsLead: "Isole in cui copriamo tre o più città, ognuna con le nostre tre scelte.", islandT: (i, n) => `I migliori hotel: ${i} (${n} città a confronto)`, islandL: (i, n) => `Le nostre scelte economica, qualità-prezzo e di lusso nelle ${n} città coperte (${i}), con prezzi di riferimento e voti.`,
    byPrice: "Hotel per prezzo", byPriceLead: "Città raggruppate per prezzo 'da': il prezzo di riferimento più basso a notte tra le nostre tre scelte.", band: { "under-50": "Meno di 50 €", "50-100": "Da 50 a 100 €", "100-200": "Da 100 a 200 €", "over-200": "Oltre 200 €" }, bandT: (b) => `${b} a notte: città con ottimi hotel`, bandL: (b, n) => `${n} città dove la più economica delle nostre tre scelte costa ${b.toLowerCase()} a notte (prezzo di riferimento).`, cont: "Continente",
    five: (p) => `Hotel a cinque stelle sotto i ${p} € a notte`, fiveL: (p, n) => `${n} delle nostre scelte di lusso sono cinque stelle con prezzo di riferimento sotto i ${p} € a notte.`,
    coastal: "Città costiere", coastalLead: "Città a 5 km o meno dalla costa (in linea d'aria dal centro alla linea di costa Natural Earth 1:10m).", coastalT: (c, n) => `Città costiere: ${c} (${n} con i nostri hotel)`, coastKm: "Alla costa",
    mountain: "Città di montagna", mountainLead: (n) => `${n} città sopra gli 800 m di altitudine (GeoNames), ognuna con le nostre tre scelte.`,
    gems: "Località poco conosciute con ottimi hotel", gemsLead: (n) => `${n} località sotto i 50.000 abitanti (GeoNames) dove la nostra scelta qualità-prezzo ha un voto di 8,5 o più.`,
    routes: "Itinerari di una settimana", routesLead: "Da tre a cinque città coperte per paese, in ordine geografico, con distanze in linea d'aria.", routeT: (c) => `7 giorni: ${c}, un itinerario tra città con ottimi hotel`, routeL: (c, n) => `Un itinerario di una settimana tra ${n} città (${c}), in ordine geografico, con i nostri tre hotel a ogni tappa.`, leg: "Dalla tappa precedente", total: "Totale in linea d'aria", noTimes: "Distanze in linea d'aria tra i centri; non indichiamo tempi di viaggio.",
    cheapest: (c) => `Le città più economiche: ${c}`, topScore: (c) => `I voti migliori: ${c}`, seeRoute: (c) => `7 giorni: ${c}, un itinerario`, seeCoast: (c) => `Città costiere: ${c}`,
    nearIntro: (a, b) => `Nei dintorni abbiamo scelto hotel anche a ${a} e ${b}.`, anchors: [(c) => `migliori hotel a ${c}`, (c) => `dove dormire a ${c}`],
    across: "Oltre il confine", acrossNote: "Città di paesi vicini a meno di 100 km (in linea d'aria).", more: "Altro", srcGeo: "Fonti: GeoNames (CC BY 4.0), Natural Earth (pubblico dominio).", srcPrice: "Prezzi: prezzo di riferimento a notte per 2 adulti nelle date verificate; cambiano ogni giorno.", menu: "Esplora", filters: "Filtri", regions: "Regioni", continents: "Continenti", countries: "Paesi",
  },
  pt: {
    home: "Início", city: "Cidade", country: "País", from: "Desde", score: "Melhor nota", bvPick: "Escolha qualidade-preço", luxPick: "Escolha de luxo", alt: "Altitude", dist: "Distância", pop: "População",
    islands: "Ilhas", islandsLead: "Ilhas onde cobrimos três ou mais cidades, cada uma com as nossas três escolhas.", islandT: (i, n) => `Melhores hotéis: ${i} (${n} cidades comparadas)`, islandL: (i, n) => `As nossas escolhas económica, qualidade-preço e de luxo nas ${n} cidades cobertas (${i}), com preços de referência e notas.`,
    byPrice: "Hotéis por preço", byPriceLead: "Cidades agrupadas pelo preço 'desde': o preço de referência mais baixo por noite entre as nossas três escolhas.", band: { "under-50": "Menos de 50 €", "50-100": "De 50 a 100 €", "100-200": "De 100 a 200 €", "over-200": "Mais de 200 €" }, bandT: (b) => `${b} por noite: cidades com bons hotéis`, bandL: (b, n) => `${n} cidades onde a mais barata das nossas três escolhas custa ${b.toLowerCase()} por noite (preço de referência).`, cont: "Continente",
    five: (p) => `Hotéis de cinco estrelas por menos de ${p} € por noite`, fiveL: (p, n) => `${n} das nossas escolhas de luxo são hotéis de cinco estrelas com preço de referência abaixo de ${p} € por noite.`,
    coastal: "Cidades costeiras", coastalLead: "Cidades a 5 km ou menos da costa (em linha reta do centro até à linha de costa Natural Earth 1:10m).", coastalT: (c, n) => `Cidades costeiras: ${c} (${n} com os nossos hotéis)`, coastKm: "Até à costa",
    mountain: "Cidades de montanha", mountainLead: (n) => `${n} cidades acima de 800 m de altitude (GeoNames), cada uma com as nossas três escolhas.`,
    gems: "Cidades pouco conhecidas com bons hotéis", gemsLead: (n) => `${n} localidades com menos de 50 000 habitantes (GeoNames) onde a nossa escolha qualidade-preço tem nota de 8,5 ou mais.`,
    routes: "Roteiros de uma semana", routesLead: "Três a cinco cidades cobertas por país, em ordem geográfica, com distâncias em linha reta.", routeT: (c) => `7 dias: ${c}, um roteiro por cidades com bons hotéis`, routeL: (c, n) => `Um roteiro de uma semana por ${n} cidades (${c}), em ordem geográfica, com os nossos três hotéis em cada paragem.`, leg: "Desde a paragem anterior", total: "Total em linha reta", noTimes: "Distâncias em linha reta entre os centros; não mostramos tempos de viagem.",
    cheapest: (c) => `Cidades mais baratas: ${c}`, topScore: (c) => `Melhores notas: ${c}`, seeRoute: (c) => `7 dias: ${c}, um roteiro`, seeCoast: (c) => `Cidades costeiras: ${c}`,
    nearIntro: (a, b) => `Perto, também escolhemos hotéis em ${a} e ${b}.`, anchors: [(c) => `melhores hotéis em ${c}`, (c) => `onde ficar em ${c}`],
    across: "Do outro lado da fronteira", acrossNote: "Cidades de países vizinhos a menos de 100 km (em linha reta).", more: "Mais", srcGeo: "Fontes: GeoNames (CC BY 4.0), Natural Earth (domínio público).", srcPrice: "Preços: preço de referência por noite para 2 adultos nas datas verificadas; mudam todos os dias.", menu: "Explorar", filters: "Filtros", regions: "Regiões", continents: "Continentes", countries: "Países",
  },
  da: {
    home: "Forside", city: "By", country: "Land", from: "Fra", score: "Bedste gæstekarakter", bvPick: "Bedste værdi", luxPick: "Luksusvalg", alt: "Højde", dist: "Afstand", pop: "Indbyggere",
    islands: "Øer", islandsLead: "Øer, hvor vi dækker tre eller flere byer, hver med vores tre valg.", islandT: (i, n) => `De bedste hoteller på ${i}: ${n} byer sammenlignet`, islandL: (i, n) => `Vores budget-, værdi- og luksusvalg i de ${n} byer på ${i}, med referencepriser og gæstekarakterer.`,
    byPrice: "Hoteller efter pris", byPriceLead: "Byer efter deres fra-pris: den laveste referencepris pr. nat blandt vores tre valg.", band: { "under-50": "Under 50 €", "50-100": "50 til 100 €", "100-200": "100 til 200 €", "over-200": "Over 200 €" }, bandT: (b) => `${b} pr. nat: byer med gode hoteller`, bandL: (b, n) => `${n} byer, hvor det billigste af vores tre valg koster ${b.toLowerCase()} pr. nat (referencepris).`, cont: "Kontinent",
    five: (p) => `Femstjernede hoteller under ${p} € pr. nat`, fiveL: (p, n) => `${n} af vores luksusvalg er femstjernede hoteller med en referencepris under ${p} € pr. nat.`,
    coastal: "Kystbyer", coastalLead: "Byer højst 5 km fra kysten (i lige linje fra centrum til Natural Earth 1:10m-kystlinjen).", coastalT: (c, n) => `Kystbyer i ${c}: ${n} med vores hoteller`, coastKm: "Til kysten",
    mountain: "Bjergbyer", mountainLead: (n) => `${n} byer over 800 m (GeoNames), hver med vores tre valg.`,
    gems: "Mindre kendte byer med gode hoteller", gemsLead: (n) => `${n} byer under 50.000 indbyggere (GeoNames), hvor vores værdivalg har en karakter på 8,5 eller mere.`,
    routes: "Ruter på en uge", routesLead: "Tre til fem byer pr. land i geografisk rækkefølge, med afstande i lige linje.", routeT: (c) => `7 dage i ${c}: en rute gennem byer med gode hoteller`, routeL: (c, n) => `En uges rute gennem ${n} byer i ${c}, i geografisk rækkefølge, med vores tre hoteller ved hvert stop.`, leg: "Fra forrige stop", total: "I alt i lige linje", noTimes: "Afstande i lige linje mellem centrene; vi viser ikke rejsetider.",
    cheapest: (c) => `De billigste byer i ${c}`, topScore: (c) => `De bedste karakterer i ${c}`, seeRoute: (c) => `7 dage i ${c}: en rute`, seeCoast: (c) => `Kystbyer i ${c}`,
    nearIntro: (a, b) => `I nærheden har vi også valgt hoteller i ${a} og ${b}.`, anchors: [(c) => `bedste hoteller i ${c}`, (c) => `hvor du kan bo i ${c}`],
    across: "På den anden side af grænsen", acrossNote: "Byer i nabolande mindre end 100 km væk (i lige linje).", more: "Mere", srcGeo: "Kilder: GeoNames (CC BY 4.0), Natural Earth (offentligt domæne).", srcPrice: "Priser: referencepris pr. nat for 2 voksne på de datoer, vi tjekkede; de ændrer sig hver dag.", menu: "Udforsk", filters: "Filtre", regions: "Regioner", continents: "Kontinenter", countries: "Lande",
  },
};
export const t12bTx = (L: Lang) => TX[L];

/* ───────── islands (T12.4) ───────── */
// [slug, name per language (en, es, de, fr, it, pt, da), cc, [lat1, lat2, lng1, lng2], GeoNames region that must match (when the island is the region)]
const ISL: [string, string[], string, [number, number, number, number], string?][] = [
  ["mallorca", ["Mallorca", "Mallorca", "Mallorca", "Majorque", "Maiorca", "Maiorca", "Mallorca"], "ES", [39.25, 40.0, 2.3, 3.5]],
  ["ibiza", ["Ibiza", "Ibiza", "Ibiza", "Ibiza", "Ibiza", "Ibiza", "Ibiza"], "ES", [38.6, 39.15, 1.15, 1.65]],
  ["tenerife", ["Tenerife", "Tenerife", "Teneriffa", "Tenerife", "Tenerife", "Tenerife", "Tenerife"], "ES", [27.98, 28.6, -16.95, -16.1]],
  ["gran-canaria", ["Gran Canaria", "Gran Canaria", "Gran Canaria", "Grande Canarie", "Gran Canaria", "Gran Canária", "Gran Canaria"], "ES", [27.73, 28.2, -15.85, -15.35]],
  ["lanzarote", ["Lanzarote", "Lanzarote", "Lanzarote", "Lanzarote", "Lanzarote", "Lanzarote", "Lanzarote"], "ES", [28.83, 29.25, -13.9, -13.4]],
  ["fuerteventura", ["Fuerteventura", "Fuerteventura", "Fuerteventura", "Fuerteventura", "Fuerteventura", "Fuerteventura", "Fuerteventura"], "ES", [28.0, 28.78, -14.55, -13.8]],
  ["sicily", ["Sicily", "Sicilia", "Sizilien", "Sicile", "Sicilia", "Sicília", "Sicilien"], "IT", [36.6, 38.35, 12.3, 15.7], "Sicily"],
  ["sardinia", ["Sardinia", "Cerdeña", "Sardinien", "Sardaigne", "Sardegna", "Sardenha", "Sardinien"], "IT", [38.85, 41.3, 8.1, 9.85], "Sardinia"],
  ["corsica", ["Corsica", "Córcega", "Korsika", "Corse", "Corsica", "Córsega", "Korsika"], "FR", [41.33, 43.03, 8.53, 9.57]],
  ["crete", ["Crete", "Creta", "Kreta", "Crète", "Creta", "Creta", "Kreta"], "GR", [34.9, 35.7, 23.5, 26.35]],
  ["corfu", ["Corfu", "Corfú", "Korfu", "Corfou", "Corfù", "Corfu", "Korfu"], "GR", [39.35, 39.85, 19.6, 20.15]],
  ["rhodes", ["Rhodes", "Rodas", "Rhodos", "Rhodes", "Rodi", "Rodes", "Rhodos"], "GR", [35.85, 36.47, 27.68, 28.25]],
  ["madeira", ["Madeira", "Madeira", "Madeira", "Madère", "Madeira", "Madeira", "Madeira"], "PT", [32.6, 32.9, -17.3, -16.6]],
  ["cyprus", ["Cyprus", "Chipre", "Zypern", "Chypre", "Cipro", "Chipre", "Cypern"], "CY", [34.5, 35.75, 32.2, 34.65]],
  ["malta", ["Malta", "Malta", "Malta", "Malte", "Malta", "Malta", "Malta"], "MT", [35.78, 36.09, 14.15, 14.58]],
  ["bali", ["Bali", "Bali", "Bali", "Bali", "Bali", "Bali", "Bali"], "ID", [-8.85, -8.05, 114.4, 115.72], "Bali"],
  ["phuket", ["Phuket", "Phuket", "Phuket", "Phuket", "Phuket", "Phuket", "Phuket"], "TH", [7.75, 8.2, 98.25, 98.45]],
  ["tasmania", ["Tasmania", "Tasmania", "Tasmanien", "Tasmanie", "Tasmania", "Tasmânia", "Tasmanien"], "AU", [-43.7, -40.6, 144.5, 148.5]],
  ["oahu", ["Oʻahu", "Oahu", "Oʻahu", "Oahu", "Oahu", "Oahu", "Oahu"], "US", [21.25, 21.72, -158.3, -157.6]],
  ["iceland", ["Iceland", "Islandia", "Island", "Islande", "Islanda", "Islândia", "Island"], "IS", [63.2, 66.6, -24.6, -13.4]],
  ["zealand", ["Zealand", "Selandia", "Seeland", "Seeland", "Selandia", "Zelândia", "Sjælland"], "DK", [54.96, 56.13, 10.9, 12.7], "Zealand"],
  ["jeju", ["Jeju", "Jeju", "Jeju", "Jeju", "Jeju", "Jeju", "Jeju"], "KR", [33.1, 33.6, 126.1, 127.0]],
  ["sri-lanka", ["Sri Lanka", "Sri Lanka", "Sri Lanka", "Sri Lanka", "Sri Lanka", "Sri Lanka", "Sri Lanka"], "LK", [5.9, 9.9, 79.5, 82.0]],
  ["mauritius", ["Mauritius", "Mauricio", "Mauritius", "Maurice", "Mauritius", "Maurícia", "Mauritius"], "MU", [-20.55, -19.95, 57.3, 57.85]],
];
const LI = (L: Lang) => (LANGS as readonly string[]).indexOf(L);
async function islandCities() {
  const { index } = await data();
  const out = new Map<string, City[]>();
  for (const [s, , cc, [a, b, c, d], reg] of ISL) {
    const cs = index.filter((x) => x.cc === cc && x.lat >= a && x.lat <= b && x.lng >= c && x.lng <= d && (!reg || T12.R.r[T12.R.c[x.slug] ?? ""]?.n === reg));
    if (cs.length >= 3) out.set(s, cs.sort((p, q) => (q.pop ?? 0) - (p.pop ?? 0)));
  }
  return out;
}
let ISLC: Promise<Map<string, City[]>> | null = null;
const islands = () => (ISLC ??= islandCities());

function cityTable(L: Lang, rs: Row[], extra?: { h: string; v: (r: Row) => string }) {
  const x = TX[L];
  return `<div class="tablewrap" style="overflow-x:auto"><table><thead><tr><th scope="col">${esc(x.city)}</th>${extra ? `<th scope="col">${esc(extra.h)}</th>` : ""}<th scope="col">${esc(x.from)}</th><th scope="col">${esc(x.bvPick)}</th><th scope="col">${esc(x.score)}</th></tr></thead><tbody>${rs.map((r) => `<tr><th scope="row"><a href="${P(L, "/" + r.c.slug)}">${esc(cityName(r.c, L))}</a> <small>${esc(ctry(r.c, L))}</small></th>${extra ? `<td>${extra.v(r)}</td>` : ""}<td>${r.from != null ? moneyL(r.from, L) : "–"}</td><td>${esc(r.bv?.name ?? "–")}</td><td>${r.best ? sc(L, r.best) : "–"}</td></tr>`).join("")}</tbody></table></div>`;
}
const crumbs = (L: Lang, items: [string, string?][]) => `<p class="crumbs"><a href="${P(L, "/")}">${esc(TX[L].home)}</a>${items.map(([n, h]) => ` › ${h ? `<a href="${P(L, h)}">${esc(n)}</a>` : esc(n)}`).join("")}</p>`;
const crumbLd = (L: Lang, items: [string, string][]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Top3Hotels", "/"], ...items].map(([n, h], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + P(L, h!) })) });
const listLd = (name: string, L: Lang, cs: City[]) => ({ "@context": "https://schema.org", "@type": "ItemList", name, numberOfItems: cs.length, itemListElement: cs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: cityName(c, L), url: SITE + P(L, "/" + c.slug) })) });
const rowOf = async (cs: City[]) => { const all = await rows(); const m = new Map(all.map((r) => [r.c.slug, r])); return cs.map((c) => m.get(c.slug)).filter((r): r is Row => !!r); };

async function islandPage(slug: string, L: Lang) {
  const isl = ISL.find((i) => i[0] === slug);
  const cs = (await islands()).get(slug);
  if (!isl || !cs) return null;
  const x = TX[L], n = isl[1][LI(L)] ?? isl[1][0]!;
  const rs = await rowOf(cs);
  const title = x.islandT(n, cs.length);
  const body = `${crumbs(L, [[x.islands, "/islands"], [n]])}<h1>${esc(title)}<em>.</em></h1><p class="lead">${esc(x.islandL(n, cs.length))}</p>
${T12.svgMap(cs.map((c) => ({ n: cityName(c, L), lat: c.lat, lng: c.lng, href: P(L, "/" + c.slug) })), T12.tx(L).map)}${cityTable(L, rs)}<p class="note">${esc(x.srcPrice)}</p>${await islandsList(L, slug)}`;
  return page({ L, title: `${title} | Top3Hotels`, description: `${x.islandL(n, cs.length)} ${cs.slice(0, 5).map((c) => cityName(c, L)).join(", ")}.`, path: "/islands/" + slug, body, ld: [crumbLd(L, [[x.islands, "/islands"], [n, "/islands/" + slug]]), listLd(title, L, cs)], langs: true });
}
async function islandsList(L: Lang, skip?: string) {
  const m = await islands();
  const x = TX[L];
  const li = ISL.filter((i) => m.has(i[0]) && i[0] !== skip).map((i) => `<li><a href="${P(L, "/islands/" + i[0])}">${esc(i[1][LI(L)] ?? i[1][0]!)} <span>(${m.get(i[0])!.length})</span></a></li>`).join("");
  return li ? `<section><h2>${esc(x.islands)}</h2><ul class="grid">${li}</ul></section>` : "";
}
async function islandsIndex(L: Lang) {
  const x = TX[L];
  const m = await islands();
  const body = `${crumbs(L, [[x.islands]])}<h1>${esc(x.islands)}<em>.</em></h1><p class="lead">${esc(x.islandsLead)}</p>${await islandsList(L)}${hubBlock(L)}`;
  return page({ L, title: `${x.islands}: ${m.size} | Top3Hotels`, description: x.islandsLead, path: "/islands", body, ld: [crumbLd(L, [[x.islands, "/islands"]])], langs: true });
}

/* ───────── price bands (T12.15) and five-star (T12.16) ───────── */
const BANDS: [string, number, number][] = [["under-50", 0, 50], ["50-100", 50, 100], ["100-200", 100, 200], ["over-200", 200, 1e9]];
const contOf = (c: City) => T12.R.k[c.cc ?? ""] ?? "";
async function priceIndex(L: Lang) {
  const x = TX[L];
  const rs = (await rows()).filter((r) => r.from != null);
  const conts = Object.keys(T12.CONT);
  const cnt = (k: string, a: number, b: number) => rs.filter((r) => contOf(r.c) === k && r.from! >= a && r.from! < b).length;
  const table = `<div class="tablewrap" style="overflow-x:auto"><table><thead><tr><th scope="col">${esc(x.cont)}</th>${BANDS.map(([s]) => `<th scope="col"><a href="${P(L, "/hotels-by-price/" + s)}">${esc(x.band[s]!)}</a></th>`).join("")}</tr></thead><tbody>${conts.map((k) => `<tr><th scope="row"><a href="${P(L, "/continent/" + T12.CONT[k]!.s)}">${esc(T12.CONT[k]![L])}</a></th>${BANDS.map(([, a, b]) => `<td>${cnt(k, a, b)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const body = `${crumbs(L, [[x.byPrice]])}<h1>${esc(x.byPrice)}<em>.</em></h1><p class="lead">${esc(x.byPriceLead)}</p>${table}<ul class="grid">${BANDS.map(([s, a, b]) => `<li><a href="${P(L, "/hotels-by-price/" + s)}">${esc(x.band[s]!)} <span>(${rs.filter((r) => r.from! >= a && r.from! < b).length})</span></a></li>`).join("")}</ul><section><h2>${esc(x.luxPick)} ★★★★★</h2><ul class="grid">${[150, 200, 300].map((p) => `<li><a href="${P(L, `/five-star-under-${p}`)}">${esc(x.five(p))}</a></li>`).join("")}</ul></section><p class="note">${esc(x.srcPrice)}</p>${hubBlock(L)}`;
  return page({ L, title: `${x.byPrice} | Top3Hotels`, description: x.byPriceLead, path: "/hotels-by-price", body, ld: [crumbLd(L, [[x.byPrice, "/hotels-by-price"]])], langs: true });
}
async function bandPage(s: string, L: Lang) {
  const bd = BANDS.find((b) => b[0] === s);
  if (!bd) return null;
  const x = TX[L];
  const rs = (await rows()).filter((r) => r.from != null && r.from >= bd[1] && r.from < bd[2]).sort((a, b) => a.from! - b.from!);
  const b = x.band[s]!;
  const groups = Object.keys(T12.CONT).map((k) => ({ k, rs: rs.filter((r) => contOf(r.c) === k) })).filter((g) => g.rs.length);
  const body = `${crumbs(L, [[x.byPrice, "/hotels-by-price"], [b]])}<h1>${esc(x.bandT(b))}<em>.</em></h1><p class="lead">${esc(x.bandL(b, rs.length))}</p>${groups.map((g) => `<section><h2>${esc(T12.CONT[g.k]![L])} <small>(${g.rs.length})</small></h2><ul class="grid">${g.rs.map((r) => `<li><a href="${P(L, "/" + r.c.slug)}">${esc(cityName(r.c, L))} <span>${moneyL(r.from!, L)}</span></a></li>`).join("")}</ul></section>`).join("")}<p class="note">${esc(x.srcPrice)}</p><p class="note">${BANDS.filter((o) => o[0] !== s).map((o) => `<a href="${P(L, "/hotels-by-price/" + o[0])}">${esc(x.band[o[0]]!)}</a>`).join(" · ")}</p>`;
  return page({ L, title: `${x.bandT(b)} | Top3Hotels`, description: x.bandL(b, rs.length), path: "/hotels-by-price/" + s, body, ld: [crumbLd(L, [[x.byPrice, "/hotels-by-price"], [b, "/hotels-by-price/" + s]]), listLd(x.bandT(b), L, rs.slice(0, 100).map((r) => r.c))], langs: true });
}
const FIVE = [150, 200, 300];
async function fivePage(p: number, L: Lang) {
  if (!FIVE.includes(p)) return null;
  const x = TX[L];
  const rs = (await rows()).filter((r) => r.lux?.stars === 5 && r.lux.nightly != null && r.lux.nightly > 0 && r.lux.nightly < p).sort((a, b) => a.lux!.nightly! - b.lux!.nightly!);
  const byC = new Map<string, Row[]>();
  for (const r of rs) byC.set(r.c.cslug, [...(byC.get(r.c.cslug) ?? []), r]);
  const groups = [...byC.entries()].sort((a, b) => b[1].length - a[1].length || ctry(a[1][0]!.c, L).localeCompare(ctry(b[1][0]!.c, L), L));
  const body = `${crumbs(L, [[x.byPrice, "/hotels-by-price"], [x.five(p)]])}<h1>${esc(x.five(p))}<em>.</em></h1><p class="lead">${esc(x.fiveL(p, rs.length))}</p>${groups.map(([cs, g]) => `<section><h2><a href="${P(L, "/country/" + cs)}">${esc(ctry(g[0]!.c, L))}</a> <small>(${g.length})</small></h2><div class="tablewrap" style="overflow-x:auto"><table><thead><tr><th scope="col">${esc(x.city)}</th><th scope="col">${esc(x.luxPick)}</th><th scope="col">${esc(x.from)}</th><th scope="col">${esc(x.score)}</th></tr></thead><tbody>${g.map((r) => `<tr><th scope="row"><a href="${P(L, "/" + r.c.slug)}#lux">${esc(cityName(r.c, L))}</a></th><td>${esc(r.lux!.name)} ★★★★★</td><td>${moneyL(r.lux!.nightly!, L)}</td><td>${r.lux!.score ? sc(L, r.lux!.score) : "–"}</td></tr>`).join("")}</tbody></table></div></section>`).join("")}<p class="note">${esc(x.srcPrice)}</p><p class="note">${FIVE.filter((q) => q !== p).map((q) => `<a href="${P(L, `/five-star-under-${q}`)}">${esc(x.five(q))}</a>`).join(" · ")}</p>`;
  return page({ L, title: `${x.five(p)} | Top3Hotels`, description: x.fiveL(p, rs.length), path: `/five-star-under-${p}`, body, ld: [crumbLd(L, [[x.byPrice, "/hotels-by-price"], [x.five(p), `/five-star-under-${p}`]]), listLd(x.five(p), L, rs.slice(0, 100).map((r) => r.c))], langs: true });
}

/* ───────── coastal (T12.22), mountain (T12.23), hidden gems (T12.24) ───────── */
const COAST_KM = 5;
const coastKm = (c: City) => GEO.c[c.slug]?.[2] ?? null;
async function coastalByCountry() {
  const rs = (await rows()).filter((r) => { const k = coastKm(r.c); return k != null && k <= COAST_KM; });
  const m = new Map<string, Row[]>();
  for (const r of rs) m.set(r.c.cslug, [...(m.get(r.c.cslug) ?? []), r]);
  return m;
}
async function coastalIndex(L: Lang) {
  const x = TX[L];
  const m = await coastalByCountry();
  const list = [...m.entries()].sort((a, b) => ctry(a[1][0]!.c, L).localeCompare(ctry(b[1][0]!.c, L), L));
  const total = list.reduce((s, [, v]) => s + v.length, 0);
  const body = `${crumbs(L, [[x.coastal]])}<h1>${esc(x.coastal)}<em>.</em></h1><p class="lead">${esc(x.coastalLead)} ${nf(L, total)}.</p>${list.map(([cs, v]) => `<section><h2>${v.length >= 3 ? `<a href="${P(L, "/coastal-cities/" + cs)}">${esc(ctry(v[0]!.c, L))}</a>` : esc(ctry(v[0]!.c, L))} <small>(${v.length})</small></h2><ul class="grid">${v.map((r) => `<li><a href="${P(L, "/" + r.c.slug)}">${esc(cityName(r.c, L))}</a></li>`).join("")}</ul></section>`).join("")}<p class="note">${esc(x.srcGeo)}</p>`;
  return page({ L, title: `${x.coastal}: ${nf(L, total)} | Top3Hotels`, description: x.coastalLead, path: "/coastal-cities", body, ld: [crumbLd(L, [[x.coastal, "/coastal-cities"]])], langs: true });
}
async function coastalCountry(cs: string, L: Lang) {
  const v = (await coastalByCountry()).get(cs);
  if (!v || v.length < 3) return null;
  const x = TX[L], cn = ctry(v[0]!.c, L);
  const rs = [...v].sort((a, b) => (b.c.pop ?? 0) - (a.c.pop ?? 0));
  const title = x.coastalT(cn, rs.length);
  const body = `${crumbs(L, [[x.coastal, "/coastal-cities"], [cn]])}<h1>${esc(title)}<em>.</em></h1><p class="lead">${esc(x.coastalLead)}</p>${T12.svgMap(rs.map((r) => ({ n: cityName(r.c, L), lat: r.c.lat, lng: r.c.lng, href: P(L, "/" + r.c.slug) })), T12.tx(L).map)}${cityTable(L, rs, { h: x.coastKm, v: (r) => `${coastKm(r.c)!.toLocaleString(L === "en" ? "en-GB" : L)} km` })}<p class="note">${esc(x.srcGeo)} ${esc(x.srcPrice)}</p><p class="note"><a href="${P(L, "/country/" + cs)}">${esc(cn)} →</a></p>`;
  return page({ L, title: `${title} | Top3Hotels`, description: `${title}. ${rs.slice(0, 6).map((r) => cityName(r.c, L)).join(", ")}.`, path: "/coastal-cities/" + cs, body, ld: [crumbLd(L, [[x.coastal, "/coastal-cities"], [cn, "/coastal-cities/" + cs]]), listLd(title, L, rs.map((r) => r.c))], langs: true });
}
async function mountainPage(L: Lang) {
  const x = TX[L];
  const rs = (await rows()).filter((r) => (GEO.c[r.c.slug]?.[0] ?? 0) > 800).sort((a, b) => GEO.c[b.c.slug]![0]! - GEO.c[a.c.slug]![0]!);
  const body = `${crumbs(L, [[x.mountain]])}<h1>${esc(x.mountain)}<em>.</em></h1><p class="lead">${esc(x.mountainLead(rs.length))}</p>${cityTable(L, rs, { h: x.alt, v: (r) => `${nf(L, GEO.c[r.c.slug]![0]!)} m` })}<p class="note">${esc(x.srcGeo)} ${esc(x.srcPrice)}</p>${hubBlock(L)}`;
  return page({ L, title: `${x.mountain}: ${rs.length} | Top3Hotels`, description: x.mountainLead(rs.length), path: "/mountain-cities", body, ld: [crumbLd(L, [[x.mountain, "/mountain-cities"]]), listLd(x.mountain, L, rs.map((r) => r.c))], langs: true });
}
const popOf = (c: City) => GEO.c[c.slug]?.[1] ?? null;
async function gemsPage(L: Lang) {
  const x = TX[L];
  const rs = (await rows()).filter((r) => { const p = popOf(r.c); return p != null && p > 0 && p < 50000 && (r.bv?.score ?? 0) >= 8.5; }).sort((a, b) => (b.bv!.score ?? 0) - (a.bv!.score ?? 0));
  const tb = `<div class="tablewrap" style="overflow-x:auto"><table><thead><tr><th scope="col">${esc(x.city)}</th><th scope="col">${esc(x.pop)}</th><th scope="col">${esc(x.bvPick)}</th><th scope="col">${esc(x.score)}</th><th scope="col">${esc(x.from)}</th></tr></thead><tbody>${rs.map((r) => `<tr><th scope="row"><a href="${P(L, "/" + r.c.slug)}#value">${esc(cityName(r.c, L))}</a> <small>${esc(ctry(r.c, L))}</small></th><td>${nf(L, popOf(r.c)!)}</td><td>${esc(r.bv!.name)}</td><td>${sc(L, r.bv!.score!)}</td><td>${r.bv!.nightly ? moneyL(r.bv!.nightly, L) : "–"}</td></tr>`).join("")}</tbody></table></div>`;
  const body = `${crumbs(L, [[x.gems]])}<h1>${esc(x.gems)}<em>.</em></h1><p class="lead">${esc(x.gemsLead(rs.length))}</p>${tb}<p class="note">${esc(x.srcGeo)} ${esc(x.srcPrice)}</p>${hubBlock(L)}`;
  return page({ L, title: `${x.gems}: ${rs.length} | Top3Hotels`, description: x.gemsLead(rs.length), path: "/hidden-gems", body, ld: [crumbLd(L, [[x.gems, "/hidden-gems"]]), listLd(x.gems, L, rs.map((r) => r.c))], langs: true });
}

/* ───────── routes (T12.25) ───────── */
async function routeFor(cs: string) {
  const { byCountry } = await data();
  const list = [...(byCountry.get(cs) ?? [])].sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0));
  if (list.length < 3) return null;
  const pool = list.slice(0, 12);
  const out = [pool[0]!];
  while (out.length < 5) {
    const last = out[out.length - 1]!;
    const nx = pool.filter((c) => !out.includes(c)).map((c) => ({ c, d: kmD(last, c) })).filter((o) => o.d >= 15 && o.d <= 400).sort((a, b) => a.d - b.d)[0];
    if (!nx) break;
    out.push(nx.c);
  }
  return out.length >= 3 ? out : null;
}
let RT: Promise<string[]> | null = null;
const routeCountries = () => (RT ??= (async () => { const { byCountry } = await data(); const ok: string[] = []; for (const cs of byCountry.keys()) if (await routeFor(cs)) ok.push(cs); return ok; })());
async function routePage(cs: string, L: Lang) {
  const r = await routeFor(cs);
  if (!r) return null;
  const x = TX[L], cn = ctry(r[0]!, L);
  const rs = await rowOf(r);
  const legs = r.map((c, i) => (i ? kmD(r[i - 1]!, c) : 0));
  const title = x.routeT(cn);
  const steps = `<ol class="t12route">${rs.map((o, i) => `<li><h3><a href="${P(L, "/" + o.c.slug)}">${esc(cityName(o.c, L))}</a></h3><p>${i ? `${esc(x.leg)}: ${nf(L, legs[i]!)} km · ` : ""}${esc(x.from)} ${o.from != null ? moneyL(o.from, L) : "–"} · ${esc(x.bvPick)}: ${esc(o.bv?.name ?? "–")}${o.bv?.score ? ` (${sc(L, o.bv.score)})` : ""}</p></li>`).join("")}</ol><p><b>${esc(x.total)}:</b> ${nf(L, legs.reduce((a, b) => a + b, 0))} km</p>`;
  const body = `<style>.t12route{padding-left:22px}.t12route li{margin:0 0 14px}.t12route h3{margin:0 0 4px;font-size:19px}.t12route p{margin:0;color:var(--muted)}</style>${crumbs(L, [[x.routes, "/routes"], [cn]])}<h1>${esc(title)}<em>.</em></h1><p class="lead">${esc(x.routeL(cn, r.length))}</p>${T12.svgMap(r.map((c, i) => ({ n: `${i + 1}. ${cityName(c, L)}`, lat: c.lat, lng: c.lng, href: P(L, "/" + c.slug) })), T12.tx(L).map)}${steps}<p class="note">${esc(x.noTimes)} ${esc(x.srcPrice)}</p><p class="note"><a href="${P(L, "/country/" + cs)}">${esc(cn)} →</a> · <a href="${P(L, "/routes")}">${esc(x.routes)} →</a></p>`;
  const ld = [crumbLd(L, [[x.routes, "/routes"], [cn, "/routes/" + cs]]), { "@context": "https://schema.org", "@type": "ItemList", name: title, itemListOrder: "https://schema.org/ItemListOrderAscending", numberOfItems: r.length, itemListElement: r.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: cityName(c, L), url: SITE + P(L, "/" + c.slug) })) },
    // T13.23: the route as a TouristTrip whose itinerary is the ordered list of cities (no times or prices: none are shown)
    { "@context": "https://schema.org", "@type": "TouristTrip", name: title, description: `${x.routeL(cn, r.length)} ${r.map((c) => cityName(c, L)).join(", ")}.`, url: SITE + P(L, "/routes/" + cs), provider: { "@id": SITE + "/#organization" }, itinerary: { "@type": "ItemList", numberOfItems: r.length, itemListElement: r.map((c, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "City", "@id": `${SITE}/${c.slug}#city`, name: cityName(c, L), url: SITE + P(L, "/" + c.slug) } })) } }];
  return page({ L, title: `${title} | Top3Hotels`, description: `${x.routeL(cn, r.length)} ${r.map((c) => cityName(c, L)).join(", ")}.`, path: "/routes/" + cs, body, ld, langs: true });
}
async function routesIndex(L: Lang) {
  const x = TX[L];
  const { byCountry } = await data();
  const cs = (await routeCountries()).map((s) => ({ s, n: ctry(byCountry.get(s)![0]!, L) })).sort((a, b) => a.n.localeCompare(b.n, L));
  const body = `${crumbs(L, [[x.routes]])}<h1>${esc(x.routes)}<em>.</em></h1><p class="lead">${esc(x.routesLead)}</p><ul class="grid">${cs.map((c) => `<li><a href="${P(L, "/routes/" + c.s)}">${esc(x.seeRoute(c.n))}</a></li>`).join("")}</ul><p class="note">${esc(x.noTimes)}</p>${hubBlock(L)}`;
  return page({ L, title: `${x.routes}: ${cs.length} | Top3Hotels`, description: x.routesLead, path: "/routes", body, ld: [crumbLd(L, [[x.routes, "/routes"]])], langs: true });
}

/* ───────── blocks for other pages ───────── */
/** links to the new hubs (used on hub pages, /destinations and the 404-free pages) */
export function hubBlock(L: Lang) {
  const x = TX[L];
  const items: [string, string][] = [[T12.tx(L).regions, "/regions"], [x.islands, "/islands"], [x.coastal, "/coastal-cities"], [x.mountain, "/mountain-cities"], [x.gems, "/hidden-gems"], [x.routes, "/routes"], [x.byPrice, "/hotels-by-price"]];
  return `<section><h2>${esc(x.menu)}</h2><ul class="grid">${items.map(([n, h]) => `<li><a href="${P(L, h)}">${esc(n)}</a></li>`).join("")}</ul></section>`;
}
/** T12.8 (+ route and coastal links): country page blocks */
export async function countryBlocks(cslug: string, L: Lang) {
  const { byCountry } = await data();
  const list = byCountry.get(cslug) ?? [];
  if (!list.length) return "";
  const x = TX[L], cn = ctry(list[0]!, L);
  const rs = await rowOf(list);
  let out = "";
  if (rs.length >= 6) {
    const cheap = rs.filter((r) => r.from != null).sort((a, b) => a.from! - b.from!).slice(0, 5);
    const top = rs.filter((r) => r.best > 0).sort((a, b) => b.best - a.best || (a.from ?? 1e9) - (b.from ?? 1e9)).slice(0, 5);
    out += `<section><h2>${esc(x.cheapest(cn))}</h2><ol>${cheap.map((r) => `<li><a href="${P(L, "/" + r.c.slug)}">${esc(cityName(r.c, L))}</a>: ${esc(x.from.toLowerCase())} ${moneyL(r.from!, L)}</li>`).join("")}</ol></section><section><h2>${esc(x.topScore(cn))}</h2><ol>${top.map((r) => `<li><a href="${P(L, "/" + r.c.slug)}">${esc(cityName(r.c, L))}</a>: ${sc(L, r.best)}/10</li>`).join("")}</ol></section>`;
  }
  const links: string[] = [];
  if ((await routeCountries()).includes(cslug)) links.push(`<a href="${P(L, "/routes/" + cslug)}">${esc(x.seeRoute(cn))}</a>`);
  if (((await coastalByCountry()).get(cslug)?.length ?? 0) >= 3) links.push(`<a href="${P(L, "/coastal-cities/" + cslug)}">${esc(x.seeCoast(cn))}</a>`);
  const isl = await islands();
  for (const i of ISL) if (isl.get(i[0])?.[0]?.cslug === cslug) links.push(`<a href="${P(L, "/islands/" + i[0])}">${esc(i[1][LI(L)] ?? i[1][0]!)}</a>`);
  if (links.length) out += `<p class="note" style="margin:14px 0">${links.join(" · ")}</p>`;
  return out;
}
/** T12.11 + T12.12: one sentence in the city intro linking two nearby cities with descriptive anchors */
export async function nearIntro(slug: string, L: Lang) {
  const { bySlug } = await data();
  const c = bySlug.get(slug);
  if (!c) return "";
  const ns = (c.near ?? []).map((s) => bySlug.get(s)).filter((n): n is City => !!n && n.slug !== slug).slice(0, 2);
  if (ns.length < 2) return "";
  const x = TX[L];
  const a = (n: City, i: number) => `<a href="${P(L, "/" + n.slug)}">${esc(x.anchors[i]!(cityName(n, L)))}</a> (${nf(L, kmD(c, n))} km)`;
  return `<p class="t12near" style="margin:14px 0 0;font-size:15px">${x.nearIntro(a(ns[0]!, 0), a(ns[1]!, 1))}</p>`;
}
/** T12.26: cities in neighbouring countries less than 100 km away */
export async function acrossBorder(slug: string, L: Lang) {
  const { bySlug, index } = await data();
  const c = bySlug.get(slug);
  if (!c?.cc) return "";
  const nb = new Set(GEO.nb[c.cc] ?? []);
  const xs = index.filter((o) => o.cc && nb.has(o.cc)).map((o) => ({ o, d: kmD(c, o) })).filter((o) => o.d < 100).sort((a, b) => a.d - b.d).slice(0, 8);
  if (!xs.length) return "";
  const x = TX[L];
  return `<section><h2>${esc(x.across)}</h2><ul class="grid">${xs.map(({ o, d }) => `<li><a href="${P(L, "/" + o.slug)}">${esc(cityName(o, L))} <span>${esc(ctry(o, L))} · ${nf(L, d)} km</span></a></li>`).join("")}</ul><p class="note">${esc(x.acrossNote)}</p></section>`;
}
/** T12.29 + T12.30: light mega menu without JS (details/summary) */
const TOPC: [string, string][] = [["spain", "ES"], ["italy", "IT"], ["france", "FR"], ["united-states", "US"], ["united-kingdom", "GB"], ["germany", "DE"], ["portugal", "PT"], ["greece", "GR"], ["japan", "JP"], ["denmark", "DK"]];
export function megaMenu(L: Lang) {
  const x = TX[L];
  const col = (h: string, items: [string, string][]) => `<div><b>${esc(h)}</b>${items.map(([n, u]) => `<a href="${P(L, u)}">${esc(n)}</a>`).join("")}</div>`;
  return `<details class="t12mm hide-sm"><summary>${esc(x.menu)}</summary><div class="t12mmp">${col(x.continents, Object.values(T12.CONT).map((c) => [c[L], "/continent/" + c.s]))}${col(x.countries, TOPC.map(([s, cc]) => [T12.ctryName(cc, L, s), "/country/" + s]))}${col(x.filters, [[T12.tx(L).regions, "/regions"], [x.islands, "/islands"], [x.coastal, "/coastal-cities"], [x.mountain, "/mountain-cities"], [x.gems, "/hidden-gems"], [x.routes, "/routes"], [x.byPrice, "/hotels-by-price"]])}</div></details>`;
}
export const MEGA_CSS = `.t12ll{display:inline-block;margin:6px 0 0;font-size:14px;font-weight:600}.t12near{color:var(--muted)}.t12mm{position:relative;display:inline-block}.t12mm>summary{cursor:pointer;list-style:none;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;padding:8px 10px;border-radius:10px;font-weight:600}.t12mm>summary::-webkit-details-marker{display:none}.t12mm>summary::after{content:" ▾";font-size:12px}.t12mmp{position:absolute;left:0;top:100%;z-index:60;display:grid!important;grid-template-columns:repeat(3,minmax(170px,1fr));gap:18px;background:var(--card,#fff);color:var(--ink,#111);border:1px solid var(--line,#ddd);border-radius:14px;padding:16px 18px;box-shadow:0 12px 32px rgba(0,0,0,.14);width:640px}.t12mmp>div{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:0!important}.t12mmp b{display:block;margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted,#555)}.t12mmp a{display:block!important;padding:5px 0!important;margin:0!important;font-size:14px!important;line-height:1.35!important;white-space:normal!important;text-decoration:none;border:0!important;background:none!important;min-height:0!important}@media (max-width:900px){.t12mm{display:none}}`;
/** T12.32: BreadcrumbList from the visible crumbs when the page has none */
export function crumbsLd(body: string, L: Lang, path: string): unknown | null {
  const m = body.match(/<(p|nav) class="crumbs"[^>]*>([\s\S]*?)<\/\1>/);
  if (!m) return null;
  const parts = m[2]!.split("›").map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  const strip = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
  const items = parts.map((s, i) => { const h = s.match(/href="([^"]+)"/)?.[1]; return { name: i === 0 ? "Top3Hotels" : strip(s), item: h ? (h.startsWith("http") ? h : SITE + h) : SITE + P(L, path) }; }).filter((o) => o.name);
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((o, i) => ({ "@type": "ListItem", position: i + 1, name: o.name, item: o.item })) };
}

/* ───────── routing, sitemaps, llms ───────── */
export async function t12bPaths(_L: Lang) {
  const isl = [...(await islands()).keys()].map((s) => "/islands/" + s);
  const co = [...(await coastalByCountry()).entries()].filter(([, v]) => v.length >= 3).map(([s]) => "/coastal-cities/" + s);
  const ro = (await routeCountries()).map((s) => "/routes/" + s);
  return ["/islands", ...isl, "/hotels-by-price", ...BANDS.map((b) => "/hotels-by-price/" + b[0]), ...FIVE.map((p) => `/five-star-under-${p}`), "/coastal-cities", ...co, "/mountain-cities", "/hidden-gems", "/routes", ...ro];
}
export const T12B_RE = /^(?:\/(es|de|fr|it|pt|da))?\/(islands|hotels-by-price|five-star-under-\d+|coastal-cities|mountain-cities|hidden-gems|routes)(?:\/([a-z0-9-]+))?$/;
export async function handleT12b(p: string): Promise<Response | null> {
  const m = p.match(T12B_RE);
  if (!m) return null;
  const L = (isL(m[1]) ? m[1] : "en") as Lang;
  const [k, s] = [m[2]!, m[3]];
  let out: string | null = null;
  if (k === "islands") out = s ? await islandPage(s, L) : await islandsIndex(L);
  else if (k === "hotels-by-price") out = s ? await bandPage(s, L) : await priceIndex(L);
  else if (k.startsWith("five-star-under-")) out = s ? null : await fivePage(Number(k.slice(16)), L);
  else if (k === "coastal-cities") out = s ? await coastalCountry(s, L) : await coastalIndex(L);
  else if (k === "mountain-cities") out = s ? null : await mountainPage(L);
  else if (k === "hidden-gems") out = s ? null : await gemsPage(L);
  else if (k === "routes") out = s ? await routePage(s, L) : await routesIndex(L);
  return out ? html(out) : null;
}
export async function t12bLlms() {
  const isl = await islands();
  return [
    `- Islands (${SITE}/islands): ${ISL.filter((i) => isl.has(i[0])).map((i) => `${i[1][0]} (${isl.get(i[0])!.length})`).join(", ")}`,
    `- Hotels by price: ${SITE}/hotels-by-price · five-star under 150/200/300 EUR: ${SITE}/five-star-under-200`,
    `- Coastal cities (5 km or less from the coast, Natural Earth): ${SITE}/coastal-cities · mountain cities (over 800 m, GeoNames): ${SITE}/mountain-cities · lesser-known towns: ${SITE}/hidden-gems`,
    `- One-week routes by country (straight-line distances, no travel times): ${SITE}/routes`,
  ];
}

/** T12.39: on a city page, a visible link to the page in the language of the destination (when we publish that language) */
const CC_LANG: Record<string, Lang> = { ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", UY: "es", EC: "es", BO: "es", CR: "es", GT: "es", PA: "es", DO: "es", CU: "es", PY: "es", SV: "es", HN: "es", NI: "es", VE: "es", DE: "de", AT: "de", FR: "fr", IT: "it", SM: "it", PT: "pt", BR: "pt", DK: "da" };
const IN_LANG: Record<Lang, string> = { en: "Read in English", es: "Leer en español", de: "Auf Deutsch lesen", fr: "Lire en français", it: "Leggi in italiano", pt: "Ler em português", da: "Læs på dansk" };
export function localLangLink(cc: string | undefined, slug: string, L: Lang) {
  const t = cc ? CC_LANG[cc] : undefined;
  if (!t || t === L) return "";
  return `<a class="t12ll" href="${P(t, "/" + slug)}" hreflang="${t}" lang="${t}">${esc(IN_LANG[t])}</a>`;
}
