/* Tanda 13 (26-nov-2026): one place that finishes the JSON-LD of every page rendered by page().
 * T13.45: every template keeps building its own nodes; ld13() is the single generator step that runs last
 * and applies the shared rules, so the rules live in one function (tests in tools/t13/ld13.test.mjs).
 * Rules (docs/tandas/t13-entidades.md):
 *  - no AggregateRating or Review anywhere: guest scores are Booking.com's, shown as visible text with their source (T13.6)
 *  - one Organization (@id /#organization, 512 px logo, no invented profiles) and one WebSite (@id /#website) per page (T13.7, T13.8)
 *  - stable @id per entity: /<city>#city, /country/<slug>#country, /hotel/<slug>#hotel, same id in every language (T13.33)
 *  - City and Country with sameAs Wikidata only when the QID was verified (tools/t13/wikidata.py, coordinates within 40 km) (T13.25, T13.26)
 *  - Hotel: photos as ImageObject crediting Booking.com (T13.19), petsAllowed only when "pets allowed" is listed (T13.4),
 *    checkinTime/checkoutTime only as HH:MM (T13.3)
 *  - FAQPage keeps only questions whose text is visible on the page, and is dropped if none is (T13.11)
 *  - Event with eventStatus and eventAttendanceMode when it has a start date (T13.15)
 *  - ListItem positions 1..n (T13.10), no empty strings, nulls or empty arrays (T13.39)
 */
import WD from "../generated/wd13.json";
import SEO from "../generated/seo-data.json";
import C4J from "../generated/city4.json";
import STJ from "../generated/stations.json";

const SITE = "https://www.top3hotels.com";
const W = WD as unknown as { city: Record<string, string>; country: Record<string, string>; sight?: Record<string, string> };
/** T13.24: Wikidata item of a sight, by its coordinates (tools/t13/wikidata_sights.py) */
export const wdSight = (lat?: number, lng?: number) => { const q = lat != null && lng != null ? W.sight?.[`${Number(lat).toFixed(4)},${Number(lng).toFixed(4)}`] : undefined; return q ? `https://www.wikidata.org/wiki/${q}` : undefined; };
export const wdCity = (slug: string) => (W.city[slug] ? `https://www.wikidata.org/wiki/${W.city[slug]}` : undefined);
export const wdCountry = (cc?: string) => (cc && W.country[cc.toUpperCase()] ? `https://www.wikidata.org/wiki/${W.country[cc.toUpperCase()]}` : undefined);
export const idCity = (slug: string) => `${SITE}/${slug}#city`;
export const idCountry = (cslug: string) => `${SITE}/country/${cslug}#country`;
export const idHotel = (slug: string) => `${SITE}/hotel/${slug}#hotel`;
export const ORG_ID = `${SITE}/#organization`;
export const SITE_ID = `${SITE}/#website`;
export const ORG = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Top3Hotels",
  url: SITE,
  logo: { "@type": "ImageObject", "@id": `${SITE}/#logo`, url: `${SITE}/icon-512.png`, contentUrl: `${SITE}/icon-512.png`, width: 512, height: 512, caption: "Top3Hotels" },
};
const CITIES = (SEO as unknown as { cities: { slug: string; cslug: string; cc?: string }[] }).cities;
const CITY_SET = new Set(CITIES.map((c) => c.slug));
const CC_OF = new Map(CITIES.map((c) => [c.cslug, c.cc ?? ""] as [string, string]));
/** city slug of an absolute or relative city URL ("/es/rome" -> "rome") */
export const cityOfUrl = (u: string) => { const p = u.replace(SITE, "").replace(/^\/(es|de|fr|it|pt|da)(?=\/|$)/, "").replace(/[#?].*$/, ""); const m = p.match(/^\/([a-z0-9-]+)$/); return m && CITY_SET.has(m[1]!) ? m[1] : undefined; };
const countryOfUrl = (u: string) => { const m = u.replace(SITE, "").replace(/^\/(es|de|fr|it|pt|da)(?=\/|$)/, "").match(/^\/country\/([a-z0-9-]+)$/); return m && CC_OF.has(m[1]!) ? m[1] : undefined; };
const CS_OF = new Map(CITIES.filter((c) => c.cc).map((c) => [c.cc!.toUpperCase(), c.cslug] as [string, string]));
const LANG_PREFIX = /^\/(es|de|fr|it|pt|da)(?=\/|$)/;

/** Booking.com amenity tags (declared by the property) as schema.org amenity names. "beach" is left out: the tag does not say beachfront. */
export const TAG_AMENITY: Record<string, string> = { ac: "Air conditioning", breakfast: "Breakfast available", family: "Family rooms", gym: "Fitness centre", pets: "Pets allowed", spa: "Spa", parking: "Parking", pool: "Swimming pool" };

/** "14:00", "From 14:00", "14:00 - 23:00", "2:00 PM" -> "14:00"; anything else -> undefined */
export function hhmm(v: unknown): string | undefined {
  const s = String(v ?? "").trim();
  const m = s.match(/(\d{1,2})[:.h](\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/i);
  if (!m) return undefined;
  let h = Number(m[1]);
  const mi = Number(m[2]);
  const ap = (m[3] ?? "").toLowerCase().replace(/\./g, "");
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  if (h > 23 || mi > 59) return undefined;
  return `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}`;
}

const decode = (s: string) =>
  s.replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;|&#34;/g, '"').replace(/&#39;|&apos;|&#x27;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
export const norm = (s: string) => decode(s).replace(/[  ]/g, " ").replace(/\s+/g, " ").replace(/\s*([;:!?])/g, "$1").trim().toLowerCase();
/** visible text of a body (no scripts, styles or tags) */
export const visibleText = (body: string) => norm(body.replace(/<(script|style|template)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " "));

const isBk = (u: unknown) => typeof u === "string" && /^https:\/\/cf\.bstatic\.com\//.test(u);
const bkImage = (u: string) => ({ "@type": "ImageObject", url: u, contentUrl: u, creditText: "Booking.com", copyrightNotice: "Photo supplied by the property on Booking.com" });

type N = Record<string, any>;
const typeOf = (x: N) => (Array.isArray(x["@type"]) ? x["@type"] : [x["@type"]]).map(String);

/** T13.29: a first-hand review by the founder (real stay, real date) is the only Review that survives ld13(). */
export const FOUNDER_ID = `${SITE}/about#founder`;
const isOwnReview = (r: N) => !!r && r["@type"] === "Review" && r["author"]?.["@id"] === FOUNDER_ID && /^\d{4}-\d{2}-\d{2}$/.test(String(r["datePublished"] ?? "")) && String(r["reviewBody"] ?? "").length > 40;
/** Template for a first-hand review. Returns undefined unless every field is real and present: no invented stays, dates or ratings. */
export function ownReviewLd(o: { stayed?: string; published?: string; body?: string; rating?: number }) {
  if (!o.stayed || !o.published || !o.body || !/^\d{4}-\d{2}(-\d{2})?$/.test(o.stayed) || !/^\d{4}-\d{2}-\d{2}$/.test(o.published)) return undefined;
  return { "@type": "Review", author: { "@type": "Person", "@id": FOUNDER_ID, name: "Carlos de Ory" }, datePublished: o.published, reviewBody: o.body, ...(o.rating ? { reviewRating: { "@type": "Rating", ratingValue: o.rating, bestRating: 10, worstRating: 1 } } : {}), publisher: { "@id": ORG_ID } };
}

function clean(v: any): any {
  if (Array.isArray(v)) {
    const a = v.map(clean).filter((x) => x !== undefined);
    return a.length ? a : undefined;
  }
  if (v && typeof v === "object") {
    const o: N = {};
    for (const [k, x] of Object.entries(v)) {
      if (k === "aggregateRating" || k === "reviews" || (k === "review" && !(Array.isArray(x) ? x.every((r) => isOwnReview(r as N)) : isOwnReview(x as N)))) continue; // T13.6
      if (x && typeof x === "object" && !Array.isArray(x) && ["AggregateRating", "Review"].includes(String((x as N)["@type"])) && !isOwnReview(x as N)) continue;
      const c = clean(x);
      if (c !== undefined) o[k] = c;
    }
    return Object.keys(o).length ? o : undefined;
  }
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "") || (typeof v === "number" && !Number.isFinite(v))) return undefined;
  return v;
}

function fix(n: any, ctx: { cityByUrl: (u: string) => string | undefined }): any {
  if (Array.isArray(n)) return n.map((x) => fix(x, ctx));
  if (!n || typeof n !== "object") return n;
  const o: N = { ...n };
  for (const k of Object.keys(o)) if (k !== "@context") o[k] = fix(o[k], ctx);
  const ty = typeOf(o);
  if (ty.includes("Hotel") || ty.includes("LodgingBusiness")) {
    if (o["image"]) o["image"] = (Array.isArray(o["image"]) ? o["image"] : [o["image"]]).map((u: unknown) => (isBk(u) ? bkImage(u as string) : u));
    if (Array.isArray(o["image"]) && o["image"].length === 1) o["image"] = o["image"][0];
    for (const k of ["checkinTime", "checkoutTime"]) if (k in o) { const h = hhmm(o[k]); if (h) o[k] = h; else delete o[k]; }
    const am = (Array.isArray(o["amenityFeature"]) ? o["amenityFeature"] : []) as N[];
    if (!("petsAllowed" in o) && am.some((a) => /pets? (are )?allowed|pet friendly/i.test(String(a?.["name"] ?? "")) && a?.["value"] !== false)) o["petsAllowed"] = true;
    if (o["petsAllowed"] !== true) delete o["petsAllowed"];
    delete o["priceRange"]; // T13.22/T13.41: the visible price is refreshed at the edge, so a frozen price in JSON-LD could disagree with it // only a listed "yes"; absence is not a "no"
    if (typeof o["url"] === "string" && !o["@id"]) { const m = o["url"].replace(SITE, "").replace(LANG_PREFIX, "").match(/^\/hotel\/([a-z0-9-]+)$/); if (m) o["@id"] = idHotel(m[1]!); }
  }
  if (ty.includes("City") && !o["@id"] && typeof o["url"] === "string") {
    const slug = ctx.cityByUrl(o["url"]);
    if (slug) { o["@id"] = idCity(slug); if (!o["sameAs"] && wdCity(slug)) o["sameAs"] = wdCity(slug); }
  }
  if (ty.includes("Country") && !o["@id"] && typeof o["identifier"] === "string" && CS_OF.has(o["identifier"].toUpperCase())) {
    const cs = CS_OF.get(o["identifier"].toUpperCase())!;
    o["@id"] = idCountry(cs); if (!o["sameAs"] && wdCountry(o["identifier"])) o["sameAs"] = wdCountry(o["identifier"]);
  }
  if (ty.includes("Country") && !o["@id"] && typeof o["url"] === "string") {
    const cs = countryOfUrl(o["url"]);
    if (cs) { o["@id"] = idCountry(cs); if (!o["sameAs"] && wdCountry(CC_OF.get(cs))) o["sameAs"] = wdCountry(CC_OF.get(cs)); }
  }
  if (ty.includes("Event") && o["startDate"]) {
    o["eventStatus"] ??= "https://schema.org/EventScheduled";
    o["eventAttendanceMode"] ??= "https://schema.org/OfflineEventAttendanceMode";
  }
  // T13.44: properties that schema.org does not define for ItemList (the WebPage of the page carries date, author and topic)
  if (ty.includes("ItemList") && !ty.some((t) => ["HowTo", "CreativeWork", "WebPage", "CollectionPage"].includes(t))) for (const k of ["inLanguage", "author", "dateModified", "datePublished", "about", "publisher"]) delete o[k];
  if (ty.includes("ItemList") && Array.isArray(o["itemListElement"])) {
    o["itemListElement"] = o["itemListElement"].map((x: N, i: number) => (x && typeof x === "object" && (x["@type"] === "ListItem" || !x["@type"]) ? { ...x, "@type": "ListItem", position: i + 1 } : x));
    if (typeof o["numberOfItems"] === "number" && o["numberOfItems"] < o["itemListElement"].length) o["numberOfItems"] = o["itemListElement"].length;
  }
  return o;
}

/** The single last step for every page's JSON-LD (called from page() in site.ts). */
export function ld13(ld: unknown[], o: { L: string; path: string; body: string; noindex?: boolean; cityByUrl?: (u: string) => string | undefined }): unknown[] {
  const ctx = { cityByUrl: o.cityByUrl ?? cityOfUrl };
  const vis = visibleText(o.body);
  // a topic set on an ItemList (not valid there) moves to the page's WebPage
  const listAbout = (ld as N[]).find((x) => x && typeOf(x).includes("ItemList") && x["about"])?.["about"];
  let out = (ld.map((x) => clean(fix(x, ctx))).filter(Boolean) as N[]).flatMap((x) => {
    if (!typeOf(x).includes("FAQPage")) return [x];
    // T13.11: FAQ in JSON-LD only with the questions visible on the page (question and the start of the answer)
    const qs = ((Array.isArray(x["mainEntity"]) ? x["mainEntity"] : [x["mainEntity"]]) as N[]).filter((q) => {
      const name = norm(String(q?.["name"] ?? ""));
      const ans = norm(String(q?.["acceptedAnswer"]?.text ?? "")).slice(0, 60);
      return name && vis.includes(name) && (!ans || vis.includes(ans));
    });
    return qs.length ? [{ ...x, mainEntity: qs }] : [];
  });
  if (o.noindex) return out;
  if (listAbout) out = out.map((x) => (typeOf(x).includes("WebPage") && !x["about"] ? { ...x, about: clean(fix(listAbout, ctx)) } : x));
  // T13.28: a city WebPage lists the filter pages linked from its "Filter by facility" chips
  const chips = [...o.body.matchAll(/<a href="([^"]+)" data-t="filter_chip" data-p="([a-z]+)"[^>]*>[\s\S]*?<\/a>/g)].map((m) => ({ "@type": "WebPage", url: (m[1]!.startsWith("http") ? "" : SITE) + m[1], name: decode(m[0].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim() }));
  // T13.14: the airport and railway stations named on a city or hotel page, as Airport / TrainStation mentions (OurAirports, Wikidata)
  const cityNode = out.find((x) => typeOf(x).includes("WebPage") && x["about"]?.["@id"]?.endsWith("#city"))?.["about"]?.["@id"] ?? out.find((x) => typeOf(x).includes("Hotel"))?.["containedInPlace"]?.["@id"];
  const cslug = typeof cityNode === "string" ? cityNode.replace(SITE + "/", "").replace(/#city$/, "") : "";
  if (cslug) {
    const raw = o.body;
    const shown = (n: string) => raw.includes(n) || raw.includes(n.replace(/&/g, "&amp;").replace(/'/g, "&#39;"));
    const ap = (C4J as unknown as { airports: Record<string, { i: string; n: string; la: number; lo: number }> }).airports[cslug];
    const st = ((STJ as unknown as Record<string, [string, number, number][]>)[cslug] ?? []).filter(([n]) => shown(n.replace(/ (railway|train) station$/i, "")));
    const men = [
      ...(ap && shown(ap.n) ? [{ "@type": "Airport", name: ap.n, iataCode: ap.i, geo: { "@type": "GeoCoordinates", latitude: ap.la, longitude: ap.lo } }] : []),
      ...st.slice(0, 5).map(([n, la, lo]) => ({ "@type": "TrainStation", name: n.replace(/ (railway|train) station$/i, ""), geo: { "@type": "GeoCoordinates", latitude: la, longitude: lo } })),
    ];
    if (men.length) out = out.map((x) => (typeOf(x).includes("WebPage") && (x["about"] || x["mainEntity"]) && !x["mentions"] ? { ...x, mentions: men } : x));
  }
  if (chips.length) out = out.map((x) => (typeOf(x).includes("WebPage") && x["about"] && typeOf(x["about"]).includes("City") && !x["hasPart"] ? { ...x, hasPart: chips } : x));
  // T13.7: one Organization per page with a stable @id; an existing top-level Organization becomes that node
  const orgI = out.findIndex((x) => typeOf(x).includes("Organization") && (x["name"] === "Top3Hotels" || x["@id"] === ORG_ID));
  if (orgI >= 0) out[orgI] = { ...ORG, ...out[orgI], "@id": ORG_ID, logo: ORG.logo, "@context": "https://schema.org" };
  else out.push({ "@context": "https://schema.org", ...ORG });
  // T13.8: one WebSite per page; the search box only on the home pages
  const home = o.path === "/";
  const siteI = out.findIndex((x) => typeOf(x).includes("WebSite"));
  const site = { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE_ID, name: "Top3Hotels", url: SITE, publisher: { "@id": ORG_ID }, inLanguage: ["en", "es", "de", "fr", "it", "pt", "da"], ...(home ? { potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE}/find?q={search_term_string}` }, "query-input": "required name=search_term_string" } } : {}) };
  if (siteI >= 0) out[siteI] = { ...site, ...out[siteI], "@id": SITE_ID };
  else out.push(site);
  // T13.26: a country page is about the Country (stable @id, Wikidata when verified)
  const cm = o.path.match(/^\/country\/([a-z0-9-]+)$/);
  if (cm && CC_OF.has(cm[1]!)) {
    const bc = out.find((x) => typeOf(x).includes("BreadcrumbList"))?.["itemListElement"] as N[] | undefined;
    const nm = bc?.length ? String(bc[bc.length - 1]!["name"] ?? "") : "";
    const cc = CC_OF.get(cm[1]!)!;
    const country = { "@type": "Country", "@id": idCountry(cm[1]!), ...(nm ? { name: nm } : {}), url: SITE + (o.L === "en" ? "" : "/" + o.L) + o.path, ...(cc ? { identifier: cc } : {}), ...(wdCountry(cc) ? { sameAs: wdCountry(cc) } : {}) };
    out = out.map((x) => (typeOf(x).includes("WebPage") && !x["about"] ? { ...x, about: country } : x));
  }
  // T13.18: articles name their publisher by @id
  out = out.map((x) => (typeOf(x).some((t) => ["Article", "BlogPosting", "NewsArticle"].includes(t)) ? { ...x, publisher: { "@id": ORG_ID } } : x));
  // WebPage nodes point to the WebSite and the publisher by @id
  out = out.map((x) => (typeOf(x).some((t) => ["WebPage", "CollectionPage", "AboutPage", "ContactPage"].includes(t)) ? { ...x, isPartOf: x["isPartOf"] ?? { "@id": SITE_ID }, publisher: { "@id": ORG_ID } } : x));
  // T13.48: under 15 KB per page; long ItemLists keep position and url (enough for Google) and drop the repeated names
  const size = () => JSON.stringify(out).length;
  if (size() > 15000) out = out.map((x) => (typeOf(x).includes("ItemList") && Array.isArray(x["itemListElement"]) && x["itemListElement"].length > 60 && x["itemListElement"].every((i: N) => i?.["url"]) ? { ...x, numberOfItems: x["itemListElement"].length, itemListElement: x["itemListElement"].map((i: N) => ({ "@type": "ListItem", position: i["position"], url: i["url"] })) } : x));
  if (size() > 15000) out = out.map((x) => (typeOf(x).includes("ItemList") && Array.isArray(x["itemListElement"]) && x["itemListElement"].length > 100 ? { ...x, numberOfItems: x["numberOfItems"] ?? x["itemListElement"].length, itemListElement: x["itemListElement"].slice(0, 100) } : x));
  return out;
}
