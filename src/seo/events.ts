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
    ed: [{ start: "2026-12-06", end: "2026-12-06", src: "https://www.visitvalencia.com/en/events-valencia/enjoy-trinidad-alfonso-zurich-marathon", place: "Start and finish: City of Arts and Sciences, Valencia", checked: C }],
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
