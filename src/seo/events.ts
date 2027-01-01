/* Tanda 11: events and their next edition.
   Rules: a date appears only when the organiser, the city or the official tourism board publishes it (checked 26-nov-2026, links below);
   otherwise the page gives the usual season in words. When an edition has ended, it stops being shown as future (see nextEd).
   Venue coordinates: OpenStreetMap via Nominatim (tools/t11/venues.json), used for straight-line distances to the three picks. */

export type Ed = { start: string; end: string; src: string; place: string; checked: string; note?: string };
export type Ev = {
  slug: string;
  city: string;
  name: string;
  when: string; // usual season, in words
  m: number[]; // usual months (1-12), for the /events index when there is no official date yet
  kind: "festival" | "market" | "sport" | "fair" | "season" | "nye";
  ed?: Ed[];
  venue?: { name: string; lat: number; lng: number; osm: string };
};

const C = "2026-11-26";
const C2 = "2027-01-01";
export const EVENTS: Ev[] = [
  { slug: "oktoberfest", city: "munich", name: "Oktoberfest", when: "late September – early October", m: [9, 10], kind: "festival",
    ed: [{ start: "2027-09-18", end: "2027-10-03", src: "https://www.muenchen.de/veranstaltungen/oktoberfest.html", place: "Theresienwiese, Munich", checked: C }],
    venue: { name: "Theresienwiese", lat: 48.13567, lng: 11.55223, osm: "node/2660347912" } },
  { slug: "rio-carnival", city: "rio-de-janeiro", name: "Rio Carnival", when: "February / March", m: [2], kind: "festival",
    ed: [{ start: "2027-02-07", end: "2027-02-09", src: "https://riotur.rio/editorial/sorteio-define-ordem-dos-desfiles-do-grupo-especial-para-o-carnaval-2027/", place: "Sambódromo da Marquês de Sapucaí (Special Group parades)", checked: C, note: "Dates of the Special Group samba school parades; street parties start earlier." }] },
  { slug: "venice-carnival", city: "venice", name: "Venice Carnival", when: "February", m: [1, 2], kind: "festival",
    ed: [{ start: "2027-01-23", end: "2027-02-09", src: "https://www.carnevale.venezia.it/en/event/il-volo-dellaquila/", place: "Venice", checked: C }] },
  { slug: "christmas-markets-vienna", city: "vienna", name: "Vienna Christmas markets", when: "mid-November – December", m: [11, 12], kind: "market",
    ed: [{ start: "2026-11-13", end: "2026-12-26", src: "https://www.christkindlmarkt.at/", place: "Rathausplatz, Vienna", checked: C }],
    venue: { name: "Rathausplatz", lat: 48.20887, lng: 16.35861, osm: "way/217195737" } },
  { slug: "christmas-markets-prague", city: "prague", name: "Prague Christmas markets", when: "late November – early January", m: [11, 12], kind: "market",
    ed: [{ start: "2026-11-28", end: "2027-01-06", src: "https://prague.eu/en/akce-kategorie/markets/", place: "Old Town Square (Staroměstské náměstí), Prague", checked: C }],
    venue: { name: "Old Town Square", lat: 50.08745, lng: 14.42097, osm: "relation/2362716" } },
  { slug: "christmas-markets-strasbourg", city: "strasbourg", name: "Strasbourg Christmas market", when: "late November – December", m: [11, 12], kind: "market",
    ed: [{ start: "2026-11-27", end: "2026-12-24", src: "https://noel.strasbourg.eu/", place: "Strasbourg city centre", checked: C }],
    venue: { name: "Place Broglie (Christkindelsmärik)", lat: 48.58499, lng: 7.75032, osm: "way/15804731" } },
  { slug: "christkindlesmarkt-nuremberg", city: "nuremberg", name: "Nuremberg Christkindlesmarkt", when: "late November – December", m: [11, 12], kind: "market",
    ed: [{ start: "2026-11-27", end: "2026-12-24", src: "https://www.nuernberg.de/internet/stadtportal/christkindlesmarkt.html", place: "Hauptmarkt, Nuremberg", checked: C }],
    venue: { name: "Hauptmarkt", lat: 49.45368, lng: 11.07727, osm: "way/136698909" } },
  { slug: "cologne-carnival", city: "cologne", name: "Cologne Carnival", when: "February", m: [2], kind: "festival",
    ed: [{ start: "2027-02-04", end: "2027-02-10", src: "https://www.stadt-koeln.de/artikel/08212/index.html", place: "Cologne (Rosenmontag parade on 8 February 2027)", checked: C, note: "From Weiberfastnacht to Ash Wednesday." }] },
  { slug: "cadiz-carnival", city: "cadiz", name: "Cádiz Carnival", when: "February", m: [2], kind: "festival",
    ed: [{ start: "2027-02-04", end: "2027-02-14", src: "https://institucional.cadiz.es/evento/carnaval-de-c%C3%A1diz-2027", place: "Cádiz", checked: C }] },
  { slug: "tenerife-carnival", city: "santa-cruz-de-tenerife", name: "Carnival of Santa Cruz de Tenerife", when: "February", m: [1, 2], kind: "festival",
    ed: [{ start: "2027-01-22", end: "2027-02-28", src: "https://carnavaldetenerife.com/santa-cruz-aprueba-los-festivos-locales-de-2027-tras-ajustar-el-calendario-del-carnaval/", place: "Santa Cruz de Tenerife", checked: C, note: "From the opening gala; the street carnival runs 19 to 28 February 2027." }] },
  { slug: "cherry-blossom-tokyo", city: "tokyo", name: "Cherry blossom in Tokyo", when: "late March – early April", m: [3, 4], kind: "season" },
  { slug: "cherry-blossom-kyoto", city: "kyoto", name: "Cherry blossom in Kyoto", when: "early April", m: [4], kind: "season" },
  { slug: "las-fallas", city: "valencia-spain", name: "Las Fallas", when: "March (main days 15–19 March)", m: [3], kind: "festival" },
  { slug: "semana-santa-seville", city: "seville", name: "Holy Week in Seville", when: "March or April (Holy Week)", m: [3, 4], kind: "festival",
    ed: [{ start: "2027-03-21", end: "2027-03-28", src: "https://visitasevilla.es/wp-content/uploads/2026/09/ESP_SEMANA-SANTA-2027.pptx.pdf", place: "Seville", checked: C }] },
  { slug: "semana-santa-malaga", city: "malaga", name: "Holy Week in Málaga", when: "Holy Week (in 2027, Holy Thursday 25 March and Good Friday 26 March are public holidays)", m: [3, 4], kind: "festival" },
  { slug: "feria-de-abril", city: "seville", name: "Seville April Fair", when: "April", m: [4], kind: "festival",
    ed: [{ start: "2027-04-13", end: "2027-04-18", src: "https://visitasevilla.es/wp-content/uploads/2026/09/ESP_Feria-Sevilla-2027.pptx.pdf", place: "Real de la Feria, Seville", checked: C }] },
  { slug: "mwc-barcelona", city: "barcelona", name: "MWC Barcelona", when: "late February / early March", m: [3], kind: "fair",
    ed: [{ start: "2027-03-01", end: "2027-03-04", src: "https://www.gsma.com/get-involved/gsma-membership/gsma_events/gsma-membership-at-mwc-barcelona-2027/", place: "Fira Barcelona Gran Via, L'Hospitalet de Llobregat", checked: C }],
    venue: { name: "Fira Barcelona Gran Via", lat: 41.35687, lng: 2.12586, osm: "node/8118853260" } },
  { slug: "itb-berlin", city: "berlin", name: "ITB Berlin", when: "March", m: [3], kind: "fair",
    ed: [{ start: "2027-03-16", end: "2027-03-18", src: "https://www.itb.com/en/", place: "Messe Berlin, Messedamm 22", checked: C }],
    venue: { name: "Messe Berlin", lat: 52.50124, lng: 13.27421, osm: "way/7645925" } },
  { slug: "salone-del-mobile", city: "milan", name: "Salone del Mobile.Milano", when: "April", m: [4], kind: "fair",
    ed: [{ start: "2027-04-13", end: "2027-04-18", src: "https://www.salonemilano.it/en/exhibitions", place: "Fiera Milano, Rho", checked: C, note: "The fair is in Rho, outside the city: allow time for the metro." }] },
  { slug: "london-marathon", city: "london", name: "London Marathon", when: "April", m: [4], kind: "sport",
    ed: [{ start: "2027-04-24", end: "2027-04-25", src: "https://www.worldmarathonmajors.com/content-hub/tcs-london-marathon-will-expand-into-a-two-day-event-in-2027", place: "Greenwich to Westminster, London", checked: C, note: "A two-day event for the first time in 2027." }] },
  { slug: "berlin-marathon", city: "berlin", name: "Berlin Marathon", when: "late September", m: [9], kind: "sport",
    ed: [{ start: "2027-09-26", end: "2027-09-26", src: "https://www.visitberlin.de/en/event/generali-berlin-marathon-2027", place: "Berlin", checked: C }] },
  { slug: "valencia-marathon", city: "valencia-spain", name: "Valencia Marathon", when: "early December", m: [12], kind: "sport",
    venue: { name: "City of Arts and Sciences (start and finish)", lat: 39.45576, lng: -0.35255, osm: "way/513681817" } },
  { slug: "edinburgh-fringe", city: "edinburgh", name: "Edinburgh Festival Fringe", when: "August", m: [8], kind: "festival",
    ed: [{ start: "2027-08-06", end: "2027-08-30", src: "https://www.edfringe.com/", place: "Edinburgh", checked: C }] },
  { slug: "new-years-eve-sydney", city: "sydney", name: "New Year's Eve in Sydney", when: "31 December", m: [12], kind: "nye" },
  { slug: "new-years-eve-new-york", city: "new-york", name: "New Year's Eve in New York", when: "31 December", m: [12], kind: "nye" },
  { slug: "san-fermin", city: "pamplona", name: "San Fermín", when: "6–14 July", m: [7], kind: "festival" },
  { slug: "cannes-film-festival", city: "cannes", name: "Cannes Film Festival", when: "May", m: [5], kind: "festival",
    ed: [{ start: "2027-05-11", end: "2027-05-22", src: "https://www.festival-cannes.com/en/?p=238377", place: "Palais des Festivals, Cannes", checked: C }] },
  { slug: "salzburg-festival", city: "salzburg", name: "Salzburg Festival", when: "late July – August", m: [7, 8], kind: "festival",
    ed: [{ start: "2027-07-16", end: "2027-08-29", src: "https://www.salzburgerfestspiele.at/program", place: "Salzburg", checked: C }] },
  { slug: "legoland-billund", city: "billund", name: "LEGOLAND season", when: "April – October", m: [4, 5, 6, 7, 8, 9, 10], kind: "season" },
  { slug: "tivoli-christmas", city: "copenhagen", name: "Christmas at Tivoli", when: "mid-November – December", m: [11, 12], kind: "market",
    ed: [{ start: "2026-11-13", end: "2027-01-03", src: "https://tivoli.dk/en/haven-og-forlystelser/saesoner/jul", place: "Tivoli Gardens, Copenhagen", checked: C }] },
  { slug: "aarhus-festuge", city: "aarhus", name: "Aarhus Festuge", when: "late August – early September", m: [8, 9], kind: "festival",
    ed: [{ start: "2027-08-27", end: "2027-09-05", src: "https://via.ritzau.dk/pressemeddelelse/15285654/aarhus-festuge-abner-nu-for-ansogninger-om-pladser-i-byrummet-2027?publisherId=13560840", place: "Aarhus", checked: C, note: "Dates from the organiser's press release." }] },
  { slug: "aalborg-carnival", city: "aalborg", name: "Aalborg Carnival", when: "late May", m: [5], kind: "festival",
    ed: [{ start: "2027-05-29", end: "2027-05-29", src: "https://aalborgkarneval.dk/", place: "Aalborg", checked: C, note: "Main parade day; the Children's Carnival is on 22 May 2027." }] },
  { slug: "northern-lights-tromso", city: "tromso", name: "Northern lights season", when: "October – March", m: [10, 11, 12, 1, 2, 3], kind: "season" },
  { slug: "ski-salen", city: "salen", name: "Ski season in Sälen", when: "December – April", m: [12, 1, 2, 3, 4], kind: "season" },
  { slug: "winter-olympics-2030", city: "lyon", name: "2030 Winter Olympics (French Alps)", when: "February 2030", m: [2], kind: "sport",
    ed: [{ start: "2030-02-01", end: "2030-02-17", src: "https://www.olympics.com/ioc/news/alpes-2030-completes-sports-venue-masterplan-as-ioc-coordination-commission-meeting-ends", place: "French Alps and Lyon (ice hockey in Décines-Charpieu and at the Halle Tony Garnier)", checked: C, note: "The IOC venue plan puts ice hockey in Lyon; alpine skiing is in Courchevel and Val d'Isère, and other sports in Haute-Savoie and the Briançonnais." }] },
  // 1 Jan 2027: nineteen events with official 2027 dates
  { slug: "sapporo-snow-festival", city: "sapporo", name: "Sapporo Snow Festival", when: "early February", m: [2], kind: "festival",
    ed: [{ start: "2027-02-04", end: "2027-02-11", src: "https://www.snowfes.com/sites/", place: "Odori Park, Susukino and Tsudome, Sapporo", checked: C2 }] },
  { slug: "ise-barcelona", city: "barcelona", name: "ISE Barcelona", when: "early February", m: [2], kind: "fair",
    ed: [{ start: "2027-02-02", end: "2027-02-05", src: "https://iseurope.org/", place: "Fira Barcelona Gran Via, L'Hospitalet de Llobregat", checked: C2 }],
    venue: { name: "Fira Barcelona Gran Via", lat: 41.35687, lng: 2.12586, osm: "node/8118853260" } },
  { slug: "viareggio-carnival", city: "viareggio", name: "Viareggio Carnival", when: "late January – February", m: [1, 2], kind: "festival",
    ed: [{ start: "2027-01-30", end: "2027-02-20", src: "https://www.visittuscany.com/it/top-event/carnevale-di-viareggio/", place: "Seafront avenues, Viareggio", checked: C2, note: "Float parades on 30 January and 4, 7, 9, 14 and 20 February 2027." }] },
  { slug: "nice-carnival", city: "nice", name: "Nice Carnival", when: "February", m: [2], kind: "festival",
    ed: [{ start: "2027-02-09", end: "2027-02-28", src: "https://www.explorenicecotedazur.com/evenement/carnaval-de-nice-2027-vive-lamour/", place: "Place Masséna, Nice", checked: C2 }] },
  { slug: "mardi-gras-new-orleans", city: "new-orleans", name: "Mardi Gras in New Orleans", when: "February or March (Fat Tuesday)", m: [2], kind: "festival",
    ed: [{ start: "2027-02-09", end: "2027-02-09", src: "https://www.neworleans.com/mardigras", place: "New Orleans", checked: C2, note: "Fat Tuesday. The Carnival season starts on 6 January, so parades run before this date." }] },
  { slug: "basel-fasnacht", city: "basel", name: "Basel Fasnacht", when: "February or March", m: [2], kind: "festival",
    ed: [{ start: "2027-02-15", end: "2027-02-17", src: "https://www.basel.com/de/basler-fasnacht/Bummel-Sonntage", place: "Old town, Basel", checked: C2, note: "It starts with the Morgestraich at 4:00 on Monday 15 February, so arrive on Sunday." }] },
  { slug: "cheltenham-festival", city: "cheltenham", name: "Cheltenham Festival", when: "mid-March", m: [3], kind: "sport",
    ed: [{ start: "2027-03-16", end: "2027-03-19", src: "https://www.thejockeyclub.co.uk/cheltenham-festival/event-schedule", place: "Cheltenham Racecourse", checked: C2 }] },
  { slug: "grand-national", city: "liverpool", name: "Grand National", when: "April", m: [4], kind: "sport",
    ed: [{ start: "2027-04-08", end: "2027-04-10", src: "https://www.thejockeyclub.co.uk/the-grand-national/about-the-event", place: "Aintree Racecourse, Liverpool", checked: C2, note: "The Grand National itself is on Saturday 10 April 2027." }] },
  { slug: "feria-del-caballo-jerez", city: "jerez-de-la-frontera", name: "Jerez Horse Fair (Feria del Caballo)", when: "April or May", m: [4, 5], kind: "festival",
    ed: [{ start: "2027-04-24", end: "2027-05-01", src: "https://www.jerez.es/fileadmin/Documentos/Prensa/ANO_2026/06-JUNIO-2026/19-06-2026/NP_Mesa_del_Turismo_.docx", place: "Parque González Hontoria, Jerez de la Frontera", checked: C2, note: "Dates from the city council's press note." }] },
  { slug: "kings-day-amsterdam", city: "amsterdam", name: "King's Day in Amsterdam", when: "27 April", m: [4], kind: "festival",
    ed: [{ start: "2027-04-27", end: "2027-04-27", src: "https://www.iamsterdam.com/uit/agenda/festivals/events/koningsdag", place: "Across Amsterdam", checked: C2 }] },
  { slug: "patios-de-cordoba", city: "cordoba-spain", name: "Córdoba Patios Festival", when: "first half of May", m: [5], kind: "festival",
    ed: [{ start: "2027-05-03", end: "2027-05-16", src: "https://www.spain.info/ru/meropriiatiia/visita-patios-cordoba/", place: "Historic centre, Córdoba", checked: C2, note: "Dates from Spain's official tourism site." }] },
  { slug: "copenhagen-marathon", city: "copenhagen", name: "Copenhagen Marathon", when: "May", m: [5], kind: "sport",
    ed: [{ start: "2027-05-09", end: "2027-05-09", src: "https://aims-worldrunning.org/articles/3044-copenhagen-chooses-lottery-for-entries.html", place: "Copenhagen", checked: C2, note: "Date published by AIMS, the international association of marathons, with the organiser's news." }] },
  { slug: "roland-garros", city: "paris", name: "Roland-Garros", when: "late May – early June", m: [5, 6], kind: "sport",
    ed: [{ start: "2027-05-17", end: "2027-06-06", src: "https://parisjetaime.com/evenement/internationaux-de-france-de-tennis-de-roland-garros-e025", place: "Stade Roland-Garros, Paris", checked: C2, note: "The main draw starts on Sunday 23 May; qualifying is played the week before." }] },
  { slug: "primavera-sound-barcelona", city: "barcelona", name: "Primavera Sound Barcelona", when: "early June", m: [6], kind: "festival",
    ed: [{ start: "2027-06-03", end: "2027-06-05", src: "https://www.primaverasound.com/en/barcelona", place: "Parc del Fòrum, Barcelona", checked: C2, note: "Main festival days; there is also a closing event on Sunday 6 June." }] },
  { slug: "24-hours-of-le-mans", city: "le-mans", name: "24 Hours of Le Mans", when: "June", m: [6], kind: "sport",
    ed: [{ start: "2027-06-09", end: "2027-06-13", src: "https://www.24h-lemans.com/en/news/95th-24-hours-of-le-mans-see-you-on-9-13-june-2027-60819", place: "Circuit des 24 Heures, Le Mans", checked: C2, note: "The race itself is on 12 and 13 June 2027." }] },
  { slug: "arena-di-verona-opera-festival", city: "verona", name: "Arena di Verona Opera Festival", when: "June – September", m: [6, 7, 8, 9], kind: "festival",
    ed: [{ start: "2027-06-11", end: "2027-09-11", src: "https://www.arena.it/en/magazine/news/104-arena-di-verona-opera-festival-scopri-il-programma-2027/", place: "Arena di Verona", checked: C2 }] },
  { slug: "hogueras-alicante", city: "alicante", name: "Hogueras de San Juan in Alicante", when: "20–24 June", m: [6], kind: "festival",
    ed: [{ start: "2027-06-20", end: "2027-06-24", src: "https://www.comunitatvalenciana.com/en/festivities/hogueras-san-juan", place: "Alicante", checked: C2, note: "The regional tourism board gives the same dates every year; the bonfires burn on the night of 24 June." }] },
  { slug: "wimbledon", city: "london", name: "Wimbledon", when: "late June – July", m: [6, 7], kind: "sport",
    ed: [{ start: "2027-06-28", end: "2027-07-11", src: "https://www.wimbledon.com/en_GB/atoz/dates.html", place: "All England Club, Wimbledon, London", checked: C2 }] },
  { slug: "montreux-jazz-festival", city: "montreux", name: "Montreux Jazz Festival", when: "July", m: [7], kind: "festival",
    ed: [{ start: "2027-07-02", end: "2027-07-17", src: "https://www.montreuxriviera.com/en/P1075/montreux-jazz-festival", place: "Montreux", checked: C2 }] },
];

/** Today in UTC (YYYY-MM-DD). */
export const today = () => new Date().toISOString().slice(0, 10);
/** The next edition that has not ended yet; past editions are never shown as future. */
export const nextEd = (e: Ev, d = today()) => (e.ed ?? []).filter((x) => x.end >= d).sort((a, b) => a.start.localeCompare(b.start))[0];
export const addDays = (s: string, n: number) => new Date(Date.parse(s + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
/** "on" while it runs, "soon" when it starts in the next 7 days. */
export const evState = (ed: Ed | undefined, d = today()): "on" | "soon" | "" => (!ed ? "" : ed.start <= d && ed.end >= d ? "on" : ed.start > d && ed.start <= addDays(d, 7) ? "soon" : "");
/** Year in titles: the official edition, otherwise the next time the usual months come round. */
export const evYear = (e: Ev, d = today()) => {
  const ed = nextEd(e, d);
  if (ed) return Number(ed.start.slice(0, 4));
  const y = Number(d.slice(0, 4)), mo = Number(d.slice(5, 7));
  return e.m.some((x) => x >= mo) ? y : y + 1;
};
export const kmLine = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371, r = Math.PI / 180;
  const x = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

/** iCalendar (RFC 5545). All-day dates (VALUE=DATE) are floating: they show on the same calendar days in every time zone, so no TZID is needed. DTEND is exclusive. */
export function ics(list: { e: Ev; ed: Ed }[], site: string) {
  const f = (s: string) => s.replace(/-/g, "");
  const tx = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const fold = (l: string) => { const out: string[] = []; let s = l; while (s.length > 74) { out.push(s.slice(0, 74)); s = " " + s.slice(74); } out.push(s); return out.join("\r\n"); };
  const stamp = "20261126T000000Z";
  const ev = list.map(({ e, ed }) => [
    "BEGIN:VEVENT",
    `UID:${e.slug}-${ed.start.slice(0, 4)}@top3hotels.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${f(ed.start)}`,
    `DTEND;VALUE=DATE:${f(addDays(ed.end, 1))}`,
    `SUMMARY:${tx(`${e.name} ${ed.start.slice(0, 4)}`)}`,
    `LOCATION:${tx(ed.place)}`,
    `DESCRIPTION:${tx(`Official dates: ${ed.src}\nWhere to stay (three hotels): ${site}/lists/${e.slug}`)}`,
    `URL:${site}/lists/${e.slug}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ].map(fold).join("\r\n"));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Top3Hotels//Events//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Top3Hotels events", ...ev, "END:VCALENDAR", ""].join("\r\n");
}
