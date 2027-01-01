/* Tanda 11: /events (7 languages), /events.ics, /events/<slug>.ics, /events.atom, /api/events.json,
   and climate pages from NASA POWER normals (src/generated/climate.json, tools/t11/climate_fetch.py):
   /winter-sun, /cool-summer, /northern-lights (English and Spanish). */
import { EVENTS, nextEd, evState, ics, today, type Ev, type Ed } from "./events";
import { SITE, P, esc, page, data, html } from "./site";
import { cityName } from "./organic";
import type { Lang } from "./i18n";
import CLIM from "../generated/climate.json";

const CL = CLIM as unknown as Record<string, { hi: number[]; lo: number[]; mm: number[] }> & { _src: string; _fetched: string };
import { NLOC } from "./fmt"; // T40.5
const dt = (s: string, L: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) => new Date(s + "T12:00:00Z").toLocaleDateString(NLOC[L] ?? "en-GB", { ...o, timeZone: "UTC" });
export const evRange = (ed: Ed, L: string) => (ed.start === ed.end ? dt(ed.start, L) : `${dt(ed.start, L)} – ${dt(ed.end, L)}`);

type ES = { title: string; h1: string; lead: string; home: string; events: string; noDate: string; usual: string; on: string; soon: string; src: string; ics: string; feeds: string; how: string; city: string };
export const EVS: Record<Lang, ES> = {
  en: { title: "Events calendar: dates and where to stay", h1: "Events in the next 12 months", lead: "Festivals, Christmas markets, fairs and races with the dates published by the organiser or the city, and our three hotels in each city.", home: "Home", events: "Events", noDate: "Usual season (official dates not yet published)", usual: "Usual season", on: "On now", soon: "This week", src: "Official dates", ics: "Add every event to your calendar (.ics)", feeds: "Feeds", how: "We only show a date when the organiser, the city or the official tourism board publishes it, with a link. Each event page says when we checked it.", city: "Hotels in" },
  es: { title: "Calendario de eventos: fechas y dónde dormir", h1: "Eventos de los próximos 12 meses", lead: "Fiestas, mercados de Navidad, ferias y carreras con las fechas que publica el organizador o la ciudad, y nuestros tres hoteles en cada ciudad.", home: "Inicio", events: "Eventos", noDate: "Temporada habitual (fechas oficiales aún sin publicar)", usual: "Temporada habitual", on: "Ahora", soon: "Esta semana", src: "Fechas oficiales", ics: "Añadir todos los eventos a tu calendario (.ics)", feeds: "Canales", how: "Solo mostramos una fecha cuando la publica el organizador, la ciudad o la oficina de turismo oficial, con enlace. La página de cada evento dice cuándo lo revisamos.", city: "Hoteles en" },
  de: { title: "Veranstaltungskalender: Termine und Unterkünfte", h1: "Veranstaltungen der nächsten 12 Monate", lead: "Feste, Weihnachtsmärkte, Messen und Läufe mit den Terminen, die Veranstalter oder Stadt veröffentlichen, und unseren drei Hotels in jeder Stadt.", home: "Start", events: "Veranstaltungen", noDate: "Übliche Saison (offizielle Termine noch nicht veröffentlicht)", usual: "Übliche Saison", on: "Läuft gerade", soon: "Diese Woche", src: "Offizielle Termine", ics: "Alle Termine in den Kalender (.ics)", feeds: "Feeds", how: "Wir zeigen ein Datum nur, wenn Veranstalter, Stadt oder das offizielle Tourismusamt es veröffentlichen, mit Link. Auf jeder Veranstaltungsseite steht, wann wir geprüft haben.", city: "Hotels in" },
  fr: { title: "Calendrier des événements : dates et où dormir", h1: "Événements des 12 prochains mois", lead: "Fêtes, marchés de Noël, salons et courses avec les dates publiées par l'organisateur ou la ville, et nos trois hôtels dans chaque ville.", home: "Accueil", events: "Événements", noDate: "Saison habituelle (dates officielles pas encore publiées)", usual: "Saison habituelle", on: "En ce moment", soon: "Cette semaine", src: "Dates officielles", ics: "Ajouter tous les événements à votre agenda (.ics)", feeds: "Flux", how: "Nous n'affichons une date que si l'organisateur, la ville ou l'office de tourisme officiel la publie, avec un lien. La page de chaque événement indique la date de vérification.", city: "Hôtels à" },
  it: { title: "Calendario eventi: date e dove dormire", h1: "Eventi dei prossimi 12 mesi", lead: "Feste, mercatini di Natale, fiere e maratone con le date pubblicate dall'organizzatore o dalla città, e i nostri tre hotel in ogni città.", home: "Home", events: "Eventi", noDate: "Stagione abituale (date ufficiali non ancora pubblicate)", usual: "Stagione abituale", on: "In corso", soon: "Questa settimana", src: "Date ufficiali", ics: "Aggiungi tutti gli eventi al calendario (.ics)", feeds: "Feed", how: "Mostriamo una data solo quando la pubblica l'organizzatore, la città o l'ente turistico ufficiale, con link. La pagina di ogni evento indica quando l'abbiamo verificata.", city: "Hotel a" },
  pt: { title: "Calendário de eventos: datas e onde ficar", h1: "Eventos dos próximos 12 meses", lead: "Festas, mercados de Natal, feiras e corridas com as datas publicadas pelo organizador ou pela cidade, e os nossos três hotéis em cada cidade.", home: "Início", events: "Eventos", noDate: "Época habitual (datas oficiais ainda não publicadas)", usual: "Época habitual", on: "A decorrer", soon: "Esta semana", src: "Datas oficiais", ics: "Adicionar todos os eventos ao calendário (.ics)", feeds: "Feeds", how: "Só mostramos uma data quando o organizador, a cidade ou o turismo oficial a publica, com ligação. A página de cada evento diz quando a verificámos.", city: "Hotéis em" },
  da: { title: "Begivenhedskalender: datoer og hvor du skal bo", h1: "Begivenheder de næste 12 måneder", lead: "Festivaler, julemarkeder, messer og løb med de datoer, arrangøren eller byen offentliggør, og vores tre hoteller i hver by.", home: "Forside", events: "Begivenheder", noDate: "Normal sæson (officielle datoer endnu ikke offentliggjort)", usual: "Normal sæson", on: "I gang nu", soon: "Denne uge", src: "Officielle datoer", ics: "Føj alle begivenheder til din kalender (.ics)", feeds: "Feeds", how: "Vi viser kun en dato, når arrangøren, byen eller det officielle turistkontor offentliggør den, med link. Hver begivenhedsside viser, hvornår vi tjekkede den.", city: "Hoteller i" },
};

/** Events with a dated edition in the next 12 months, by start date. */
export function upcoming(d = today()) {
  const lim = `${Number(d.slice(0, 4)) + 1}${d.slice(4)}`;
  return EVENTS.map((e) => ({ e, ed: nextEd(e, d) })).filter((x): x is { e: Ev; ed: Ed } => !!x.ed && x.ed.start <= lim).sort((a, b) => a.ed.start.localeCompare(b.ed.start));
}

async function eventsIndex(L: Lang) {
  const s = EVS[L];
  const d = today();
  const { bySlug } = await data();
  const up = upcoming(d);
  const cn = (e: Ev) => { const c = bySlug.get(e.city); return c ? cityName(c, L) : e.city; };
  // T32.15: the city of each event links to its city page (same language) when we cover it
  const cl = (e: Ev) => (bySlug.get(e.city) ? `<a href="${P(L, "/" + e.city)}">${esc(cn(e))}</a>` : esc(cn(e)));
  const tag = (ed: Ed) => { const st = evState(ed, d); return st ? ` <b class="evtag">${esc(st === "on" ? s.on : s.soon)}</b>` : ""; };
  // group by month of the start date (ongoing events sit in the current month)
  const groups = new Map<string, { e: Ev; ed: Ed }[]>();
  for (const x of up) { const k = (x.ed.start < d ? d : x.ed.start).slice(0, 7); groups.set(k, [...(groups.get(k) ?? []), x]); }
  const months = [...groups.entries()].map(([k, xs]) => `<section><h2>${esc(dt(k + "-01", L, { month: "long", year: "numeric" }).replace(/^./, (c) => c.toUpperCase()))}</h2><ul class="evl">${xs.map(({ e, ed }) => `<li><a href="/lists/${e.slug}">${esc(e.name)}</a>${tag(ed)}<br><span>${esc(evRange(ed, L))} · ${cl(e)}</span> · <a href="${esc(ed.src)}" target="_blank" rel="nofollow noopener">${esc(s.src)}<span aria-hidden="true"> ↗</span></a></li>`).join("")}</ul></section>`).join("");
  const rest = EVENTS.filter((e) => !up.some((x) => x.e.slug === e.slug));
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(s.home)}</a> › ${esc(s.events)}</p><h1>${esc(s.h1)}<em>.</em></h1><p class="lead">${esc(s.lead)}</p>
<p class="note">${esc(s.how)}</p>${months}
<section><h2>${esc(s.noDate)}</h2><ul class="evl">${rest.map((e) => `<li><a href="/lists/${e.slug}">${esc(e.name)}</a><br><span>${esc(s.usual)}: ${esc(e.when)} · ${cl(e)}</span></li>`).join("")}</ul></section>
<section><h2>${esc(s.feeds)}</h2><p><a class="btn" href="/events.ics" download>${esc(s.ics)}</a></p><p class="note"><a href="/events.atom">Atom</a> · <a href="/api/events.json">JSON</a></p></section>
<style>.evl{list-style:none;padding:0;display:grid;gap:12px}.evl li{padding:12px 14px;border:1px solid var(--line,#e3e8ef);border-radius:12px}.evl span{color:var(--muted,#5b6b7f);font-size:14px}.evtag{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:#ffe3e7;color:#8a1730;font-size:12px}</style>`;
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") }, { "@type": "ListItem", position: 2, name: s.events, item: SITE + P(L, "/events") }] },
    // T33.34: each event of the list is an Event with the official dates and the city (no invented venue or offers)
    { "@context": "https://schema.org", "@type": "ItemList", name: s.h1, itemListElement: up.map(({ e, ed }, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Event", name: `${e.name} ${ed.start.slice(0, 4)}`, url: `${SITE}/lists/${e.slug}`, startDate: ed.start, endDate: ed.end, eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", location: { "@type": "Place", name: e.venue?.name ?? cn(e), address: { "@type": "PostalAddress", addressLocality: cn(e), ...(bySlug.get(e.city)?.cc ? { addressCountry: bySlug.get(e.city)!.cc } : {}) } } } })) },
  ];
  return page({ L, title: `${s.title} | Top3Hotels`, description: `${s.lead} ${up.slice(0, 4).map(({ e, ed }) => `${e.name} (${dt(ed.start, L, { day: "numeric", month: "short" })})`).join(", ")}.`, path: "/events", body, ld, langs: true });
}

function eventsJson() {
  const d = today();
  const out = EVENTS.map((e) => { const ed = nextEd(e, d); return { slug: e.slug, name: e.name, city: e.city, kind: e.kind, usual_season: e.when, next_edition: ed ? { start: ed.start, end: ed.end, place: ed.place, official_source: ed.src, checked: ed.checked } : null, venue: e.venue ? { name: e.venue.name, lat: e.venue.lat, lng: e.venue.lng, source: `OpenStreetMap ${e.venue.osm}` } : null, url: `${SITE}/lists/${e.slug}`, ics: ed ? `${SITE}/events/${e.slug}.ics` : null }; });
  return new Response(JSON.stringify({ updated: "2027-01-01", license: "CC BY 4.0 (Top3Hotels); dates from the official sources linked", events: out }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=21600", "access-control-allow-origin": "*" } });
}

function eventsAtom() {
  const up = upcoming();
  const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const body = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>Top3Hotels: upcoming events</title><id>${SITE}/events</id><link rel="self" href="${SITE}/events.atom"/><link href="${SITE}/events"/><updated>2027-01-01T00:00:00Z</updated><author><name>Top3Hotels</name></author>
${up.map(({ e, ed }) => `<entry><title>${x(`${e.name} ${ed.start.slice(0, 4)}: ${evRange(ed, "en")}`)}</title><id>${SITE}/lists/${e.slug}#${ed.start}</id><link href="${SITE}/lists/${e.slug}"/><updated>${ed.checked}T00:00:00Z</updated><summary>${x(`${evRange(ed, "en")}, ${ed.place}. Official dates: ${ed.src}`)}</summary></entry>`).join("\n")}
</feed>
`;
  return new Response(body, { headers: { "content-type": "application/atom+xml; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=21600" } });
}

const icsResp = (body: string, name: string) => new Response(body, { headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": `attachment; filename=${name}`, "cache-control": "public, max-age=3600, s-maxage=21600" } });

/** T16.23: a colour bar behind each temperature (blue cold, red hot); the number stays as text. */
const tbar16 = (t: number | undefined) => {
  if (t == null || !isFinite(t)) return "";
  const f = Math.max(0, Math.min(1, (t + 10) / 50));
  return ` class="t16t" style="--t:${Math.round(f * 100)}%;--h:${Math.round(220 - f * 220)}"`;
};
/* ───────── climate pages ───────── */
type CK = "winter-sun" | "cool-summer" | "northern-lights";
const CT: Record<"en" | "es", Record<CK, { t: string; h1: string; lead: string; rule: string }> & { src: string; hi: string; lo: string; mm: string; jan: string; jul: string; home: string; lists: string; lat: string; none: string; also: string }> = {
  en: {
    "winter-sun": { t: "Winter sun: cities above 18 °C in January", h1: "Winter sun: warm cities in January", lead: "Cities we cover where the average daily high in January is above 18 °C.", rule: "Rule: average daily high in January above 18 °C (1991-2020 normals). Sorted from warmest." },
    "cool-summer": { t: "Cool summer escapes: cities under 25 °C in July", h1: "Cool summer escapes", lead: "Cities in the northern hemisphere where the average daily high in July stays below 25 °C.", rule: "Rule: northern hemisphere, average daily high in July below 25 °C (1991-2020 normals). Sorted from the most visited." },
    "northern-lights": { t: "Where to see the northern lights: cities above 65° N", h1: "Northern lights: cities above 65° N", lead: "The cities we cover north of latitude 65°. Auroras need dark, clear skies, so the season runs roughly from September to March.", rule: "Rule: city centre north of 65° N. Sorted from the furthest north." },
    src: "Climate: NASA POWER climatology, 1991-2020 normals (MERRA-2 reanalysis, grid of about 50 km), downloaded on", hi: "Avg high", lo: "Avg low", mm: "Rain", jan: "January", jul: "July", home: "Home", lists: "Lists", lat: "Latitude", none: "No city meets the rule.", also: "Other climate lists",
  },
  es: {
    "winter-sun": { t: "Sol de invierno: ciudades con más de 18 °C en enero", h1: "Sol de invierno: ciudades cálidas en enero", lead: "Ciudades que cubrimos donde la máxima media de enero supera los 18 °C.", rule: "Regla: máxima media diaria de enero mayor de 18 °C (normales 1991-2020). De más cálida a menos." },
    "cool-summer": { t: "Escapadas de verano frescas: ciudades por debajo de 25 °C en julio", h1: "Escapadas de verano frescas", lead: "Ciudades del hemisferio norte donde la máxima media de julio no llega a 25 °C.", rule: "Regla: hemisferio norte, máxima media diaria de julio menor de 25 °C (normales 1991-2020). De más visitada a menos." },
    "northern-lights": { t: "Dónde ver auroras boreales: ciudades por encima de 65° N", h1: "Auroras boreales: ciudades por encima de 65° N", lead: "Las ciudades que cubrimos al norte del paralelo 65. Las auroras necesitan cielo oscuro y despejado, así que la temporada va más o menos de septiembre a marzo.", rule: "Regla: centro de la ciudad al norte de 65° N. De más al norte a menos." },
    src: "Clima: climatología NASA POWER, normales 1991-2020 (reanálisis MERRA-2, malla de unos 50 km), descargada el", hi: "Máx. media", lo: "Mín. media", mm: "Lluvia", jan: "enero", jul: "julio", home: "Inicio", lists: "Listas", lat: "Latitud", none: "Ninguna ciudad cumple la regla.", also: "Otras listas de clima",
  },
};
const CKS: CK[] = ["winter-sun", "cool-summer", "northern-lights"];
async function climatePage(k: CK, L: "en" | "es") {
  const s = CT[L], t = s[k];
  const { index } = await data();
  const n1 = (x: number) => x.toLocaleString(NLOC[L], { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const dn = new Intl.DisplayNames([L], { type: "region" });
  const ctry = (c: { cc?: string; country: string }) => { try { return c.cc ? dn.of(c.cc) ?? c.country : c.country; } catch { return c.country; } };
  type R = { c: (typeof index)[number]; v: { hi: number[]; lo: number[]; mm: number[] } };
  let rows: R[] = index.filter((c) => CL[c.id] || CL[c.slug]).map((c) => ({ c, v: (CL[c.id] ?? CL[c.slug])! }));
  const mi = k === "cool-summer" ? 6 : 0;
  if (k === "winter-sun") rows = rows.filter((r) => r.v.hi[0]! > 18).sort((a, b) => b.v.hi[0]! - a.v.hi[0]!);
  else if (k === "cool-summer") rows = rows.filter((r) => r.c.lat > 0 && r.v.hi[6]! < 25).sort((a, b) => (b.c.pop ?? 0) - (a.c.pop ?? 0));
  else rows = index.filter((c) => c.lat > 65).map((c) => ({ c, v: (CL[c.id] ?? CL[c.slug]) ?? { hi: [], lo: [], mm: [] } })).sort((a, b) => b.c.lat - a.c.lat);
  rows = rows.slice(0, 120);
  const mon = k === "cool-summer" ? s.jul : s.jan;
  const table = rows.length ? `<div style="overflow-x:auto"><table class="cltab"><thead><tr><th scope="col">${L === "es" ? "Ciudad" : "City"}</th>${k === "northern-lights" ? `<th scope="col">${s.lat}</th>` : ""}<th scope="col">${s.hi} (${mon})</th><th scope="col">${s.lo} (${mon})</th><th scope="col">${s.mm} (${mon})</th></tr></thead><tbody>${rows.map(({ c, v }) => `<tr><th scope="row"><a href="${P(L, "/" + c.slug)}">${esc(cityName(c, L))}</a>, ${esc(ctry(c))}</th>${k === "northern-lights" ? `<td>${c.lat.toFixed(1)}° N</td>` : ""}<td${tbar16(v.hi[mi])}>${v.hi.length ? n1(v.hi[mi]!) + " °C" : "–"}</td><td${tbar16(v.lo[mi])}>${v.lo.length ? n1(v.lo[mi]!) + " °C" : "–"}</td><td>${v.mm.length ? v.mm[mi] + " mm" : "–"}</td></tr>`).join("")}</tbody></table></div>` : `<p>${esc(s.none)}</p>`;
  const aur = k === "northern-lights" ? `<p><a href="/lists/northern-lights-tromso">${L === "es" ? "Temporada de auroras en Tromsø" : "Northern lights season in Tromsø"} →</a></p>` : "";
  const body = `<p class="crumbs"><a href="${P(L, "/")}">${esc(s.home)}</a> › <a href="${P(L, "/lists")}">${esc(s.lists)}</a> › ${esc(t.h1)}</p><h1>${esc(t.h1)}<em>.</em></h1><p class="lead">${esc(t.lead)}</p><p class="note"><b>${esc(t.rule)}</b></p>${table}${aur}
<p class="note">${esc(s.src)} ${esc(CL._fetched)}. ${L === "es" ? "Los valores locales pueden variar algo (costa, altitud)." : "Local values can differ slightly (coast, altitude)."}</p>
<section><h2>${esc(s.also)}</h2><ul class="grid">${CKS.filter((x) => x !== k).map((x) => `<li><a href="${P(L, "/" + x)}">${esc(s[x].h1)}</a></li>`).join("")}<li><a href="${P(L, "/events")}">${esc(EVS[L].events)}</a></li></ul></section>
<style>.cltab{border-collapse:collapse;width:100%;font-size:14px}.cltab th,.cltab td{padding:8px;border-bottom:1px solid var(--line,#e3e8ef);text-align:left}.cltab td{white-space:nowrap}</style>`;
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: SITE + P(L, "/") }, { "@type": "ListItem", position: 2, name: s.lists, item: SITE + P(L, "/lists") }, { "@type": "ListItem", position: 3, name: t.h1, item: SITE + P(L, "/" + k) }] },
    { "@context": "https://schema.org", "@type": "ItemList", name: t.h1, itemListElement: rows.slice(0, 50).map(({ c }, i) => ({ "@type": "ListItem", position: i + 1, name: `${c.city}, ${c.country}`, url: SITE + P(L, "/" + c.slug) })) },
  ];
  return page({ L, title: `${t.t} | Top3Hotels`, description: `${t.lead} ${rows.slice(0, 5).map(({ c }) => cityName(c, L)).join(", ")}.`, path: "/" + k, body, ld, alts: ["en", "es"] });
}

/** Paths for the sitemaps. */
export function t11Paths(L: Lang) {
  return ["/events", ...(L === "en" || L === "es" ? CKS.map((k) => "/" + k) : [])];
}

export async function handleT11(p: string): Promise<Response | null> {
  if (p === "/events.ics") return icsResp(ics(upcoming(), SITE), "top3hotels-events.ics");
  const one = p.match(/^\/events\/([a-z0-9-]+)\.ics$/);
  if (one) { const e = EVENTS.find((x) => x.slug === one[1]); const ed = e && nextEd(e); return e && ed ? icsResp(ics([{ e, ed }], SITE), `${e.slug}.ics`) : new Response("not found", { status: 404 }); }
  if (p === "/events.atom") return eventsAtom();
  if (p === "/api/events.json") return eventsJson();
  const m = p.match(/^(?:\/(es|de|fr|it|pt|da))?\/(events|winter-sun|cool-summer|northern-lights)$/);
  if (!m) return null;
  const L = (m[1] ?? "en") as Lang;
  if (m[2] === "events") return html(await eventsIndex(L));
  if (L !== "en" && L !== "es") return Response.redirect(`${SITE}/${m[2]}`, 301);
  return html(await climatePage(m[2] as CK, L));
}
