/**
 * Niche pages, second batch (1-Jan-2027), English and Spanish: tattoo-friendly onsen, private onsen, swim-up rooms, private pools, water slides,
 * heated pools, lazy rivers, rooms with a balcony, a kitchen, for 5 people, and rooms with a view of a landmark.
 * Data: src/generated/niche2-index.json (tools/niche2). Every hotel is there because of a named room type, a listed facility, the house rules or
 * the number of recent guests who mention it. A place with fewer than three confirmed hotels has no page.
 */
import N2 from "../generated/niche2-index.json";
import BKD from "../generated/booking-dest.json";
import { bkName, BK_NEAR_TX, CJ_BOOKING, data, esc, fbAttr, noPhotoBox, P, page, SITE } from "./site";
import { bkCityUrl } from "./bk";
import { cityName } from "./organic";
import { CSS_GYM } from "./pools";
import { hasSpaPage, spaHref } from "./filters";
import { CSS, dec, nicheLinks, num, stars } from "./niche";
import type { Lang } from "./i18n";

type LL = "en" | "es";
type Tier = "luxury" | "standard" | "budget";
type Pk = { n: string; s: number; r: number; c: number; o: number; g?: [number, number]; a?: string; cy?: string; p: string[]; rm?: string[]; rn?: number; m: number; t: Tier; q?: "ok" | "private"; pr?: number; park?: boolean; warm?: number; cold?: number; tot?: number; wash?: boolean; mx?: number; sz?: number; k?: number; b?: string };
type Row = [string, number, number, number, string, number | string, [number, number] | null, string];
type Pg = { p: Pk[]; x: Row[]; n: number; city?: string; en?: string; es?: string; ch?: string[] };
type Th = "tattoo" | "onsen" | "swimup" | "privpool" | "slides" | "heated" | "lazy" | "balcony" | "kitchen" | "fam5" | "view";
const D = (N2 as unknown as { d: Record<Th, Record<string, Pg>> }).d;
const NM = (N2 as unknown as { n: Record<string, [string, string, string, string]> }).n;
const CHECKED = "2027-01-01";
/** What Booking.com needs for the "all hotels" button when our page name is not one of its destinations: a region id ("#..."), a country page ("/..."), or a cleaner search text.
 *  Without it "Mallorca" opened Palma only, and double names ("Atami and Izu") matched nothing useful (1 Jan 2027). */
const BK_PLACE: Record<string, string> = {
  mallorca: "#767", santorini: "#1513", crete: "#811", mykonos: "#2813",
  spain: "/country/es", greece: "/country/gr", turkey: "/country/tr", egypt: "/country/eg", cyprus: "/country/cy", mexico: "/country/mx", thailand: "/country/th", malta: "/country/mt",
  "canary-islands": "Canary Islands", arima: "Kobe, Japan", atami: "Atami, Japan", fethiye: "Fethiye, Turkey", kinosaki: "Toyooka, Japan", kusatsu: "Kusatsu, Gunma, Japan",
  "mount-fuji": "Fujikawaguchiko, Japan", takayama: "Takayama, Japan", zante: "Zakynthos, Greece", kos: "Kos, Greece", okinawa: "Okinawa, Japan",
};

/** The index above is in the bundle; the hotels of every page are one static file, fetched on first use (tools/niche2/split.py). */
let loaded: Promise<void> | null = null;
const load = () =>
  (loaded ??= fetch(`${SITE}${(N2 as unknown as { file: string }).file}`)
    .then((r) => {
      if (!r.ok) throw new Error(`niche2 ${r.status}`);
      return r.json() as Promise<Record<Th, Record<string, Pick<Pg, "p" | "x">>>>;
    })
    .then((j) => {
      for (const t of Object.keys(j) as Th[]) for (const k of Object.keys(j[t])) if (D[t]?.[k]) Object.assign(D[t][k]!, j[t][k]);
    })
    .catch((e) => {
      loaded = null;
      throw e;
    }));
const IMG = "https://static.cupid.travel/hotels/";
const COUNTRY = new Set(["spain", "canary-islands", "greece", "turkey", "egypt", "cyprus", "mexico", "thailand", "japan"]);

type Tx = { h: string; hub: string; short: string; col: string; lead: string; rule: string };
/** {p} = "in Rhodes" / "en Rodas" (or the view). */
const TH: Record<Th, { slug: string; en: Tx; es: Tx }> = {
  tattoo: { slug: "tattoo-friendly-onsen-hotels",
    en: { h: "Tattoo-friendly onsen hotels {p}", hub: "Tattoo-friendly onsen hotels in Japan", short: "Tattoo-friendly onsen", col: "Tattoos", lead: "Many Japanese hotels can turn you away from the bath if you have a tattoo. These are the ones where tattooed guests say they got in, or where you can bathe in private.", rule: "We read the house rules of each hotel with a bath and the latest guest reviews. \"Allowed\" means recent guests with tattoos used the shared bath and the listed rules do not exclude them. \"Private bath\" means you can avoid the shared bath: some rooms have their own, or there are baths you use alone. Rules change and can depend on the size of the tattoo: write to the hotel before you book." },
    es: { h: "Hoteles con onsen que aceptan tatuajes {p}", hub: "Hoteles con onsen que aceptan tatuajes en Japón", short: "Onsen con tatuajes", col: "Tatuajes", lead: "Muchos hoteles japoneses pueden negarte la entrada al baño si llevas un tatuaje. Estos son los que dejaron entrar a huéspedes tatuados, según cuentan ellos, o donde puedes bañarte en privado.", rule: "Leímos las normas de cada hotel con baño y las últimas reseñas. \"Permitidos\" significa que huéspedes recientes con tatuajes usaron el baño común y las normas publicadas no los excluyen. \"Baño privado\" significa que puedes evitar el baño común: algunas habitaciones tienen el suyo o hay baños que usas a solas. Las normas cambian y pueden depender del tamaño del tatuaje: escribe al hotel antes de reservar." } },
  onsen: { slug: "private-onsen-hotels",
    en: { h: "Hotels with a private onsen {p}", hub: "Hotels and ryokans with a private onsen in Japan", short: "Private onsen", col: "Room with its own bath", lead: "Rooms with their own open-air or hot spring bath, so you do not share it with anyone.", rule: "A hotel is here only if it sells a room type with its own open-air or hot spring bath. Not every room has one, and an open-air bath is not always fed by a natural spring: read the room description before you pay." },
    es: { h: "Hoteles con onsen privado {p}", hub: "Hoteles y ryokan con onsen privado en Japón", short: "Onsen privado", col: "Habitación con baño propio", lead: "Habitaciones con su propio baño al aire libre o de aguas termales, sin compartirlo con nadie.", rule: "Un hotel solo sale aquí si vende un tipo de habitación con su propio baño al aire libre o termal. No todas lo tienen, y un baño al aire libre no siempre es de manantial natural: lee la descripción de la habitación antes de pagar." } },
  swimup: { slug: "swim-up-rooms",
    en: { h: "Hotels with swim-up rooms {p}", hub: "Hotels with swim-up rooms", short: "Swim-up rooms", col: "Room type", lead: "Step from your terrace straight into the pool. These hotels sell a room type with that access.", rule: "A hotel is here only if one of its room types is sold as swim-up or with direct pool access. The pool is often shared with the rooms next door, and only ground-floor rooms have it: book that exact room type, not a standard one." },
    es: { h: "Hoteles con habitaciones swim-up {p}", hub: "Hoteles con habitaciones swim-up", short: "Habitaciones swim-up", col: "Tipo de habitación", lead: "De tu terraza directamente a la piscina. Estos hoteles venden un tipo de habitación con ese acceso.", rule: "Un hotel solo sale aquí si uno de sus tipos de habitación se vende como swim-up o con acceso directo a la piscina. Esa piscina suele compartirse con las habitaciones de al lado y solo la tienen las de planta baja: reserva ese tipo exacto, no una estándar." } },
  privpool: { slug: "private-pool-hotels",
    en: { h: "Hotels with a private pool {p}", hub: "Hotels with a private pool in the room", short: "Private pool", col: "Room type", lead: "Rooms, suites and villas with a pool that is only yours.", rule: "A hotel is here only if it sells a room, suite or villa whose name says it has a private pool. Sizes vary a lot, from a plunge pool to one you can swim in, and not all are heated: check both before you pay." },
    es: { h: "Hoteles con piscina privada {p}", hub: "Hoteles con piscina privada en la habitación", short: "Piscina privada", col: "Tipo de habitación", lead: "Habitaciones, suites y villas con una piscina solo para ti.", rule: "Un hotel solo sale aquí si vende una habitación, suite o villa cuyo nombre indica piscina privada. El tamaño cambia mucho, desde una pileta hasta una en la que se nada, y no todas están climatizadas: comprueba las dos cosas antes de pagar." } },
  slides: { slug: "water-slide-hotels",
    en: { h: "Hotels with water slides {p}", hub: "Hotels with water slides", short: "Water slides", col: "Guests who mention the slides", lead: "Hotels where recent guests talk about the slides, not just a splash area in a photo.", rule: "We kept hotels with slides or a water park that recent guests mention, and dropped those where most mentions are complaints. Slides often close out of season and have height limits: ask for dates and minimum height before you book." },
    es: { h: "Hoteles con toboganes {p}", hub: "Hoteles con toboganes", short: "Toboganes", col: "Huéspedes que hablan de los toboganes", lead: "Hoteles en los que los huéspedes recientes hablan de los toboganes, no solo una zona de chorros en una foto.", rule: "Nos quedamos con hoteles con toboganes o parque acuático que los huéspedes recientes mencionan, y quitamos aquellos en los que casi todo son quejas. Los toboganes suelen cerrar fuera de temporada y tienen altura mínima: pregunta fechas y altura antes de reservar." } },
  heated: { slug: "heated-pool-hotels",
    en: { h: "Hotels with a heated outdoor pool {p}", hub: "Hotels with a heated outdoor pool", short: "Heated pool", col: "Guests who mention the water temperature", lead: "A hotel can list a heated pool and still have cold water. We checked what guests say about the temperature.", rule: "A hotel is here if it lists a heated pool and an outdoor pool, and at least twice as many guests call the water warm or heated as call it cold. Hotels may heat one pool only, or just in winter: ask which one and between which dates." },
    es: { h: "Hoteles con piscina climatizada exterior {p}", hub: "Hoteles con piscina climatizada exterior", short: "Piscina climatizada", col: "Huéspedes que hablan de la temperatura", lead: "Un hotel puede anunciar piscina climatizada y tener el agua fría. Miramos qué dicen los huéspedes de la temperatura.", rule: "Un hotel sale aquí si anuncia piscina climatizada y piscina exterior, y al menos el doble de huéspedes dice que el agua está caliente o climatizada que los que la encuentran fría. A veces solo climatizan una piscina, o solo en invierno: pregunta cuál y entre qué fechas." } },
  lazy: { slug: "lazy-river-hotels",
    en: { h: "Hotels with a lazy river {p}", hub: "Hotels with a lazy river", short: "Lazy river", col: "Guests who mention the lazy river", lead: "Hotels where recent guests mention floating down the lazy river.", rule: "A hotel is here if at least three of its latest reviews mention its lazy river. They can close in winter or on windy days, and some hotels share one with a sister resort: ask before you book." },
    es: { h: "Hoteles con río lento {p}", hub: "Hoteles con río lento (lazy river)", short: "Río lento", col: "Huéspedes que hablan del río lento", lead: "Hoteles en los que los huéspedes recientes hablan de dejarse llevar por el río lento.", rule: "Un hotel sale aquí si al menos tres de sus últimas reseñas mencionan el río lento. Pueden cerrar en invierno o con viento, y algunos hoteles lo comparten con otro del mismo grupo: pregunta antes de reservar." } },
  balcony: { slug: "balcony-hotels",
    en: { h: "Hotels with a balcony {p}", hub: "City hotels with a balcony", short: "Balcony", col: "Room type", lead: "City hotels that sell rooms with a balcony or terrace by name, so you know which one to book.", rule: "A hotel is here only if at least one room type has a balcony or terrace in its name. Other rooms in the same hotel may not have one: book that exact type. Some balconies are only big enough to stand on." },
    es: { h: "Hoteles con balcón o terraza {p}", hub: "Hoteles de ciudad con balcón o terraza", short: "Balcón", col: "Tipo de habitación", lead: "Hoteles de ciudad que venden habitaciones con balcón o terraza en el nombre, para que sepas cuál reservar.", rule: "Un hotel solo sale aquí si al menos un tipo de habitación lleva balcón o terraza en el nombre. Otras habitaciones del mismo hotel pueden no tenerlo: reserva ese tipo exacto. En algunos balcones solo cabes de pie." } },
  kitchen: { slug: "hotels-with-kitchen",
    en: { h: "Hotels with a kitchen {p}", hub: "Aparthotels and hotels with a kitchen", short: "Kitchen", col: "Room types with a kitchen", lead: "Aparthotels and hotels with a kitchen or kitchenette in the room, to cook or heat up dinner.", rule: "We counted how many room types of each hotel list a kitchen or kitchenette. A kitchenette can be a hob and a fridge, or only a microwave: check the equipment, and whether pans and plates are included." },
    es: { h: "Hoteles con cocina {p}", hub: "Apartahoteles y hoteles con cocina", short: "Cocina", col: "Tipos de habitación con cocina", lead: "Apartahoteles y hoteles con cocina o cocina pequeña en la habitación, para cocinar o calentar la cena.", rule: "Contamos cuántos tipos de habitación de cada hotel indican cocina o cocina pequeña. Una cocina pequeña puede ser placa y nevera, o solo un microondas: comprueba el equipamiento y si hay sartenes y platos." } },
  fam5: { slug: "hotels-for-5-people",
    en: { h: "Hotels for 5 people {p}", hub: "Hotels for a family of 5 in one room", short: "Rooms for 5", col: "Biggest room sleeps", lead: "Hotels that sell one room for five or more people, so a family of five does not need two rooms.", rule: "A hotel is here only if it sells a room type for five or more people. That number can include children and sofa beds: tell the hotel the children's ages and ask which beds you get." },
    es: { h: "Hoteles para 5 personas {p}", hub: "Hoteles para familias de 5 en una habitación", short: "Habitaciones para 5", col: "La más grande es para", lead: "Hoteles que venden una habitación para cinco o más personas, para que una familia de cinco no necesite dos.", rule: "Un hotel solo sale aquí si vende un tipo de habitación para cinco o más personas. Esa cifra puede incluir niños y sofás cama: dile al hotel las edades y pregunta qué camas son." } },
  view: { slug: "hotels-with-view",
    en: { h: "Hotels with a view of {p}", hub: "Hotels with a view", short: "View", col: "Room type", lead: "Hotels that sell a room with this view by name, or where several guests describe it from the room.", rule: "A hotel is here if it sells a room type named after this view, or if at least four recent guests describe it. Only some rooms have it, and a partial view also counts as a view: book the room type that names it and ask for a high floor." },
    es: { h: "Hoteles con vistas {p}", hub: "Hoteles con vistas", short: "Vistas", col: "Tipo de habitación", lead: "Hoteles que venden una habitación con estas vistas en el nombre, o en los que varios huéspedes las describen.", rule: "Un hotel sale aquí si vende un tipo de habitación con el nombre de estas vistas, o si al menos cuatro huéspedes recientes las describen. Solo las tienen algunas habitaciones, y una vista parcial también se vende como vista: reserva la que lo dice y pide planta alta." } },
};
const KEYS = Object.keys(TH) as Th[];
const BY = Object.fromEntries(KEYS.map((k) => [TH[k].slug, k])) as Record<string, Th>;
export const NICHE2_RE = new RegExp(`^(?:/(es|de|fr|it|pt|da))?/(${KEYS.map((k) => TH[k].slug).join("|")})(?:/([a-z0-9-]+))?/?$`);

const TIER: Record<LL, Record<Tier, string>> = { en: { luxury: "Luxury", standard: "Best value", budget: "Budget" }, es: { luxury: "Lujo", standard: "Calidad-precio", budget: "Económico" } };
const and = (a: string[], L: LL) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")}${L === "en" ? " and " : " y "}${a[a.length - 1]}`);
const aEs = (s: string) => (s.startsWith("el ") ? `al ${s.slice(3)}` : `a ${s}`);

type City = { id: string; slug: string; city: string; cc: string; country: string; lat: number; lng: number };
async function ctx(t: Th, key: string, L: LL) {
  const pg = D[t]?.[key];
  if (!pg) return null;
  const { bySlug } = await data();
  const cs = t === "view" ? pg.city! : key;
  const c = bySlug.get(cs) as City | undefined;
  const nm = t === "view" ? (L === "en" ? pg.en! : pg.es!) : c ? cityName(c as never, L) : NM[key]![L === "en" ? 0 : 1];
  const where = t === "view" ? (L === "en" ? nm : aEs(nm)) : L === "en" ? `${/^(Crete|Rhodes|Kos|Corfu|Zante|Santorini|Mykonos|Tenerife|Gran Canaria|Lanzarote|Fuerteventura|Mallorca|Menorca|Ibiza|Koh Samui|Madeira)$/.test(nm) ? "in" : "in"} ${nm}` : `en ${nm}`;
  return { pg, c, nm, where };
}

/** The one-line proof for a hotel: only counts, room names and listed facts. */
function say(x: Pk, t: Th, L: LL): string {
  const en = L === "en", N = (n: number) => num(n, L), of = en ? `of its last ${N(x.o)} guest reviews` : `de sus últimas ${N(x.o)} reseñas`;
  const ro = x.rm?.[0] ? (en ? `It sells "${x.rm[0]}"${(x.rn ?? 0) > 1 ? ` and ${x.rn! - 1} more room type${x.rn! > 2 ? "s" : ""} like it` : ""}.` : `Vende "${x.rm[0]}"${(x.rn ?? 0) > 1 ? ` y ${x.rn! - 1} tipo${x.rn! > 2 ? "s" : ""} más de habitación así` : ""}.`) : "";
  switch (t) {
    case "tattoo":
      return x.q === "ok"
        ? en ? `Allowed: recent guests with tattoos say they used the bath, and the listed house rules do not exclude them.` : `Permitidos: huéspedes recientes con tatuajes cuentan que usaron el baño, y las normas publicadas no los excluyen.`
        : en ? `Private bath: ${x.rm?.[0] ? `some rooms have their own ("${x.rm[0]}")` : `about ${N(x.pr ?? 0)} ${of} mention a private bath`}. Do not count on the shared bath.` : `Baño privado: ${x.rm?.[0] ? `algunas habitaciones tienen el suyo ("${x.rm[0]}")` : `unas ${N(x.pr ?? 0)} ${of} hablan de un baño privado`}. No cuentes con el baño común.`;
    case "slides": return en ? `${N(x.m)} ${of} mention the slides.${x.park ? " It lists a water park." : ""}` : `${N(x.m)} ${of} hablan de los toboganes.${x.park ? " Anuncia parque acuático." : ""}`;
    case "lazy": return en ? `${N(x.m)} ${of} mention the lazy river.` : `${N(x.m)} ${of} hablan del río lento.`;
    case "heated": return en ? `${N(x.m)} ${of} mention the water temperature. In the sample we read about the pool, ${x.warm} call it warm or heated and ${x.cold ? x.cold : "none"} call${x.cold === 1 || !x.cold ? "s" : ""} it cold.` : `${N(x.m)} ${of} hablan de la temperatura del agua. En la muestra que leímos sobre la piscina, ${x.warm} dicen que está caliente o climatizada y ${x.cold ? x.cold : "ninguna"} que está fría.`;
    case "kitchen": return en ? `${x.rn} of its ${x.tot} room types list a kitchen or kitchenette.${x.wash ? " Some also have a washing machine." : ""}` : `${x.rn} de sus ${x.tot} tipos de habitación indican cocina o cocina pequeña.${x.wash ? " Algunos también tienen lavadora." : ""}`;
    case "fam5": return en ? `One room for up to ${x.mx} people: "${x.rm?.[0] ?? ""}"${x.sz ? `. Its biggest room for five or more is ${x.sz} m²` : ""}.` : `Una habitación para hasta ${x.mx} personas: "${x.rm?.[0] ?? ""}"${x.sz ? `. La mayor para cinco o más mide ${x.sz} m²` : ""}.`;
    case "view": return [ro, x.m ? (en ? `${x.m} recent guest${x.m > 1 ? "s" : ""} describe${x.m > 1 ? "" : "s"} the view.` : `${x.m} ${x.m > 1 ? "huéspedes recientes describen" : "huésped reciente describe"} las vistas.`) : ""].filter(Boolean).join(" ");
    case "swimup": return `${ro}${x.m ? (en ? ` ${x.m} recent guest${x.m > 1 ? "s" : ""} mention${x.m > 1 ? "" : "s"} it.` : ` ${x.m} ${x.m > 1 ? "huéspedes recientes lo mencionan" : "huésped reciente lo menciona"}.`) : ""}`;
    default: return ro;
  }
}
const rowVal = (r: Row, t: Th, L: LL) => {
  if (t === "tattoo") return r[5] === "ok" ? (L === "en" ? "Allowed" : "Permitidos") : L === "en" ? "Private bath" : "Baño privado";
  if (t === "fam5") return `${r[5]} ${L === "en" ? "people" : "personas"}`;
  if (t === "slides" || t === "heated" || t === "lazy") return String(r[5]);
  return r[4] || (L === "en" ? "Guest reviews" : "Reseñas de huéspedes");
};
const pkVal = (x: Pk, t: Th, L: LL) => (t === "kitchen" ? `${x.rn} ${L === "en" ? "of" : "de"} ${x.tot}` : rowVal([x.n, x.s, x.r, x.c, x.rm?.[0] ?? "", t === "tattoo" ? x.q! : t === "fam5" ? x.mx! : x.m, null, ""], t, L));
const img = (f: string) => IMG + f;
const thumb = (f: string) => `${IMG}thumbnail/${f}`;

function cta(x: Pk, t: Th, key: string, city: string, L: LL) {
  const at = `rel="sponsored nofollow noopener" target="_blank" data-city="${esc(key)}" data-cat="${x.t}" data-p="booking" data-t="check_availability"`;
  const sid = `t3n2-${t}-${x.t[0]}`;
  if (x.b) { const l = L === "en" ? "Check price & availability" : "Ver precio y disponibilidad"; return `<div class="ctas"><a class="btn" href="${esc(CJ_BOOKING(x.b, sid))}" ${at} aria-label="${esc(`${l}: ${x.n}`)}">${esc(l)} ↗</a></div>`; }
  const [l, nt] = BK_NEAR_TX[L]!;
  return `<div class="ctas"><a class="btn" href="${esc(bkName(x.n, x.cy || city, sid))}" ${at} aria-label="${esc(`${l}: ${x.n}`)}">${esc(l)} ↗</a></div><p class="note" style="margin:0;font-size:12.5px">${esc(nt)}</p>`;
}
const titleOf = (t: Th, where: string, L: LL) => { const h = TH[t][L].h.replace("{p}", where); return h.length > 62 ? h : `${h} (2027)`; };

export async function niche2Page(t: Th, key: string, L: LL) {
  const C = await ctx(t, key, L);
  if (!C) return null;
  const { pg, c, nm, where } = C;
  const T = TH[t], X = T[L], en = L === "en", path = `/${T.slug}/${key}`;
  const { bySlug } = await data();
  const h1 = X.h.replace("{p}", where);
  const B = BKD as unknown as Record<string, number>;
  const tail = `group_adults=${t === "fam5" ? 5 : 2}&no_rooms=1&group_children=0&lang=${en ? "en-gb" : "es"}`, bp = BK_PLACE[key];
  const base =
    (c && bkCityUrl(B[c.id] ?? B[c.slug], L)) ||
    (bp?.startsWith("/")
      ? `https://www.booking.com${bp}${en ? ".en-gb" : ".es"}.html`
      : bp?.startsWith("#")
        ? `https://www.booking.com/searchresults.html?dest_id=${bp.slice(1)}&dest_type=region&${tail}`
      : `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(bp ?? (t === "view" ? NM[pg.city!]?.[0] ?? c?.city ?? nm : NM[key]?.[0] ?? nm))}&${tail}`);
  const u = new URL(base);
  if (t === "fam5") u.searchParams.set("group_adults", "5");
  const all = CJ_BOOKING(u.toString(), `t3n2-${t}-all`);
  const ps = pg.p;
  const top = [...ps].sort((a, b) => (a.q === "ok" ? 0 : 1) - (b.q === "ok" ? 0 : 1) || b.r - a.r || b.c - a.c)[0]!;
  const island = !c && t !== "view";
  const seen = new Set<Tier>();
  const card = (x: Pk, i: number) => {
    const lab = seen.has(x.t) ? (en ? "Also good" : "También bueno") : TIER[L][x.t];
    seen.add(x.t);
    return `<article class="gcard ${x.t}" id="${i === 0 ? "a" : i === 1 ? "b" : "c"}"><div class="ph"><div class="gchips"><span>${esc(lab)}</span>${x === top ? `<span class="top">${en ? "Our pick" : "Nuestro elegido"}</span>` : ""}</div>${x.p[0] ? `<img src="${esc(img(x.p[0]))}" srcset="${esc(thumb(x.p[0]))} 400w, ${esc(img(x.p[0]))} 1000w" sizes="(max-width: 700px) 92vw, 400px" alt="${esc(`${x.n}, ${x.cy || nm}`)}" width="640" height="480" loading="${i ? "lazy" : "eager"}"${i ? "" : ' fetchpriority="high"'} decoding="async" referrerpolicy="no-referrer"${fbAttr(x.p.slice(1).map(img))}>` : noPhotoBox(x.n, L)}<small>${en ? "Hotel photo via LiteAPI" : "Foto del hotel vía LiteAPI"}</small></div>
<div class="bd"><h2>${esc(x.n)}</h2><div class="meta">${stars(x.s)} · <b>${dec(x.r, L)}/10</b> (${num(x.c, L)} ${en ? "reviews" : "reseñas"})${island && x.cy ? ` · ${esc(x.cy)}` : x.k != null && t !== "view" ? ` · ${dec(x.k, L)} km ${en ? "from the centre" : "del centro"}` : ""}</div>
<p class="say">${esc(say(x, t, L))}</p>${(x.rm?.length ?? 0) > 1 ? `<div class="meta"><b>${en ? "Room types to look for:" : "Habitaciones que debes buscar:"}</b></div><ul class="tg">${x.rm!.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
${x.a ? `<div class="meta">${esc(x.a)}</div>` : ""}${cta(x, t, key, c?.city ?? NM[t === "view" ? pg.city! : key]?.[0] ?? "", L)}</div></article>`;
  };
  const rowH = (n: string, s: number, r: number, cc: number, v: string, cy?: string) => `<tr><th scope="row">${esc(n)}${island && cy ? `<br><small>${esc(cy)}</small>` : ""}</th><td>${stars(s)}</td><td>${dec(r, L)}/10 <small>(${num(cc, L)})</small></td><td>${esc(v)}</td></tr>`;
  const table = `<h2 class="s">${en ? "Side by side" : "Comparados"}</h2><div class="tw" tabindex="0" role="region" aria-label="${en ? "Comparison" : "Comparación"}"><table><thead><tr><th>Hotel</th><th>${en ? "Stars" : "Estrellas"}</th><th>${en ? "Guest rating" : "Nota"}</th><th>${esc(X.col)}</th></tr></thead><tbody>${ps.map((x) => rowH(x.n, x.s, x.r, x.c, pkVal(x, t, L), x.cy)).join("")}${pg.x.map((r) => rowH(r[0], r[1], r[2], r[3], rowVal(r, t, L), r[7])).join("")}</tbody></table></div>${pg.n > 3 ? `<p class="note">${en ? `We confirmed ${num(pg.n, L)} hotels ${esc(t === "view" ? "with this view" : where)}. These are the best rated.` : `Confirmamos ${num(pg.n, L)} hoteles ${esc(t === "view" ? "con estas vistas" : where)}. Estos son los mejor valorados.`}</p>` : ""}`;
  const bg = ps.find((x) => x.t === "budget") ?? [...ps].sort((a, b) => a.s - b.s)[0]!;
  const faq: [string, string][] = [
    [en ? `Which is the best of the ${h1[0]!.toLowerCase()}${h1.slice(1)}?` : `¿Cuál es el mejor de los ${h1[0]!.toLowerCase()}${h1.slice(1)}?`, `${top.n}${en ? `, rated ${dec(top.r, L)}/10. ` : `, con un ${dec(top.r, L)}/10. `}${say(top, t, L)}`],
    ...(t === "tattoo" ? [[en ? "Can I cover my tattoo with a patch?" : "¿Puedo tapar el tatuaje con un parche?", en ? "Some hotels accept a small tattoo if it is covered with a waterproof patch, others do not. Ask the hotel before you travel." : "Algunos hoteles aceptan un tatuaje pequeño si va tapado con un parche resistente al agua, y otros no. Pregunta al hotel antes de viajar."] as [string, string]] : []),
    ...(t === "swimup" ? [[en ? "Is the pool of a swim-up room private?" : "¿La piscina de una habitación swim-up es privada?", en ? "Usually not. You have direct access from your terrace, but the pool is often shared with the rooms next to yours. For one of your own, look for \"private pool\" in the room name." : "Normalmente no. Tienes acceso directo desde la terraza, pero la piscina suele compartirse con las habitaciones de al lado. Si la quieres solo para ti, busca \"private pool\" en el nombre de la habitación."] as [string, string]] : []),
    ...(bg !== top ? [[en ? "And with fewer stars?" : "¿Y con menos estrellas?", `${bg.n} (${stars(bg.s)}, ${dec(bg.r, L)}/10). ${say(bg, t, L)}`] as [string, string]] : []),
  ];
  const label = (k: string) => { if (t === "view") { const v = D.view[k]!; return en ? v.en! : v.es!; } const cc = bySlug.get(k); return cc ? cityName(cc, L) : NM[k]![en ? 0 : 1]; };
  const par = NM[key]?.[3], sib = (pg.ch ?? Object.keys(D[t]).filter((k) => k !== key && (par ? NM[k]?.[3] === par || k === par : !COUNTRY.has(k)))).slice(0, 14);
  const rest = pg.ch || sib.length >= 6 ? [] : Object.keys(D[t]).filter((k) => k !== key && !sib.includes(k)).slice(0, 8);
  const other = KEYS.filter((k) => k !== t && k !== "view" && D[k][t === "view" ? pg.city! : key]);
  const views = Object.keys(D.view).filter((k) => k !== key && D.view[k]!.city === (t === "view" ? pg.city : key));
  const ck = t === "view" ? pg.city! : key;
  const old = nicheLinks(ck, L as Lang);
  const moreHere = `${c ? `<li><a href="${P(L, `/${c.slug}`)}">${en ? `The 3 best hotels in ${esc(cityName(c as never, L))}` : `Los 3 mejores hoteles de ${esc(cityName(c as never, L))}`}</a></li>` : ""}${other.map((k) => `<li><a href="${P(L, `/${TH[k].slug}/${ck}`)}">${esc(TH[k][L].short)}</a></li>`).join("")}${views.map((k) => `<li><a href="${P(L, `/hotels-with-view/${k}`)}">${en ? "View of" : "Vistas"} ${esc(en ? D.view[k]!.en! : aEs(D.view[k]!.es!))}</a></li>`).join("")}${old}${c && hasSpaPage(c.slug) ? `<li><a href="${spaHref(c.slug, L)}">Spa</a></li>` : ""}`;
  const gd = GUIDE[t]?.[L];
  const body = `<style>${CSS_GYM}${CSS}</style><div class="gym ni"><nav class="crumbs" aria-label="${en ? "Breadcrumb" : "Ruta"}"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, `/${T.slug}`)}">${esc(X.hub)}</a> › ${esc(nm)}</nav>
<h1>${esc(h1)}<em>.</em></h1>
<p class="ans"><b>${en ? "Short answer:" : "Respuesta corta:"}</b> ${esc(top.n)} (${dec(top.r, L)}/10). ${esc(say(top, t, L))}</p>
<p class="lead">${esc(X.lead)}</p><p class="upd">${en ? "Checked on 1 January 2027" : "Comprobado el 1 de enero de 2027"}</p>
<div class="gcards">${ps.map(card).join("")}</div>
<p class="allb"><a class="bkb" style="white-space:normal;text-align:center;padding:10px 18px;max-width:100%" href="${esc(all)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(key)}" data-p="niche-all">${t === "fam5" ? (en ? `Search ${esc(nm)} on Booking.com for 5 people` : `Buscar en ${esc(nm)} en Booking.com para 5 personas`) : en ? `All hotels in ${esc(c && t === "view" ? cityName(c as never, L) : t === "view" ? NM[pg.city!]?.[0] ?? nm : nm)} on Booking.com` : `Todos los hoteles en ${esc(c && t === "view" ? cityName(c as never, L) : t === "view" ? NM[pg.city!]?.[1] ?? nm : nm)} en Booking.com`} ↗</a></p>
${table}
<h2 class="s">${en ? "Questions" : "Preguntas"}</h2>${faq.map(([q, a], i) => `<details${i < 2 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
<div class="method"><b>${en ? "How we chose." : "Cómo elegimos."}</b> ${esc(X.rule)} ${en ? "Ratings are the average of each hotel's latest reviews (up to 500). Hotel data and reviews come from LiteAPI. We have not stayed in these hotels. We earn a commission if you book, at no cost to you; no hotel pays to be here." : "Las notas son la media de las últimas reseñas de cada hotel (hasta 500). Los datos y las reseñas vienen de LiteAPI. No nos hemos alojado en estos hoteles. Ganamos una comisión si reservas, sin coste para ti; ningún hotel paga por salir aquí."} <a href="${P(L, "/how-we-choose")}">${en ? "Our rules" : "Nuestras reglas"} →</a></div>
${gd ? `<p><b>${en ? "Read first:" : "Lee antes:"}</b> <a href="${P(L, `/guides/${gd[0]}`)}">${esc(gd[1])}</a></p>` : ""}
${moreHere ? `<h2 class="s">${en ? "More here" : "Más aquí"}</h2><ul class="pill">${moreHere}</ul>` : ""}
<h2 class="s">${esc(X.hub)}</h2><ul class="pill">${[...sib, ...rest].map((k) => `<li><a href="${P(L, `/${T.slug}/${k}`)}">${esc(label(k))}</a></li>`).join("")}<li><a href="${P(L, `/${T.slug}`)}">${en ? "All" : "Todos"} →</a></li></ul></div>`;
  return page({
    L, title: titleOf(t, where, L), path, body, alts: ["en", "es"] as Lang[],
    description: clip(`${ps.map((x) => `${x.n} (${dec(x.r, L)})`).join(", ")}. ${X.lead}`),
    ...(top.p[0] ? { image: img(top.p[0]) } : {}),
    ld: [
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Top3Hotels", "/"], [X.hub, `/${T.slug}`], [nm, path]].map(([n, h], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + P(L, h!) })) },
      { "@context": "https://schema.org", "@type": "ItemList", name: h1, url: SITE + P(L, path), itemListElement: ps.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Hotel", name: x.n, ...(x.s ? { starRating: { "@type": "Rating", ratingValue: x.s } } : {}), address: { "@type": "PostalAddress", ...(x.a ? { streetAddress: x.a } : {}), addressLocality: x.cy || nm }, ...(x.g ? { geo: { "@type": "GeoCoordinates", latitude: x.g[0], longitude: x.g[1] } } : {}), ...(x.p[0] ? { image: img(x.p[0]) } : {}), description: say(x, t, L) } })) },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  });
}
const clip = (s: string) => (s.length <= 158 ? s : `${s.slice(0, 155).replace(/\s+\S*$/, "")}...`);

export async function niche2Index(t: Th, L: LL) {
  const { bySlug } = await data();
  const T = TH[t], X = T[L], en = L === "en";
  const lab = (k: string) => { if (t === "view") { const v = D.view[k]!; const cc = bySlug.get(v.city!); return `${en ? v.en! : v.es!} (${cc ? cityName(cc, L) : NM[v.city!]?.[en ? 0 : 1] ?? v.city})`; } const cc = bySlug.get(k); return cc ? cityName(cc, L) : NM[k]![en ? 0 : 1]; };
  const ks = Object.keys(D[t]), co = ks.filter((k) => COUNTRY.has(k)), pl = ks.filter((k) => !COUNTRY.has(k)).sort((a, b) => lab(a).localeCompare(lab(b), L));
  const best = pl.flatMap((k) => D[t][k]!.p.map((x) => ({ k, x }))).sort((a, b) => (a.x.q === "ok" ? 0 : 1) - (b.x.q === "ok" ? 0 : 1) || b.x.r - a.x.r || b.x.c - a.x.c);
  const sn = new Set<string>(), bt = best.filter((z) => z.x.c >= 300 && !sn.has(z.x.n) && sn.add(z.x.n)).slice(0, 10);
  const gd = GUIDE[t]?.[L];
  const ul = (a: string[]) => `<ul class="pill">${a.map((k) => `<li><a href="${P(L, `/${T.slug}/${k}`)}">${esc(lab(k))}</a></li>`).join("")}</ul>`;
  const body = `<style>${CSS_GYM}${CSS}</style><div class="gym ni"><nav class="crumbs"><a href="${P(L, "/")}">Top3Hotels</a> › ${esc(X.hub)}</nav><h1>${esc(X.hub)}<em>.</em></h1><p class="lead">${esc(X.lead)}</p><p class="upd">${en ? "Checked on 1 January 2027" : "Comprobado el 1 de enero de 2027"}</p>
${gd ? `<p><b>${en ? "Read first:" : "Lee antes:"}</b> <a href="${P(L, `/guides/${gd[0]}`)}">${esc(gd[1])}</a></p>` : ""}${co.length ? `<h2 class="s">${en ? "By country" : "Por país"}</h2>${ul(co)}` : ""}<h2 class="s">${t === "view" ? (en ? "Choose a view" : "Elige las vistas") : en ? "Choose a place" : "Elige destino"}</h2>${ul(pl)}
<h2 class="s">${en ? "The 10 best rated" : "Los 10 mejor valorados"}</h2><ol>${bt.map(({ k, x }) => `<li><a href="${P(L, `/${T.slug}/${k}`)}"><b>${esc(x.n)}</b></a>, ${esc(lab(k))} · ${stars(x.s)} · ${dec(x.r, L)}/10<br><small>${esc(say(x, t, L))}</small></li>`).join("")}</ol>
<div class="method"><b>${en ? "How we chose." : "Cómo elegimos."}</b> ${esc(X.rule)}</div>
<h2 class="s">${en ? "Other ideas" : "Otras ideas"}</h2><ul class="pill">${KEYS.filter((k) => k !== t).map((k) => `<li><a href="${P(L, `/${TH[k].slug}`)}">${esc(TH[k][L].hub)}</a></li>`).join("")}</ul></div>`;
  return page({ L, title: `${X.hub} (2027)`, description: clip(X.lead), path: `/${T.slug}`, body, alts: ["en", "es"] as Lang[], ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: X.hub, url: SITE + P(L, `/${T.slug}`), dateModified: CHECKED }] });
}

/** Guide to read before booking: [slug, title]. */
const GUIDE: Partial<Record<Th, Record<LL, [string, string]>>> = {
  "tattoo": {
    "en": [
      "onsen-with-tattoos-japan-hotel-rules",
      "Can you use an onsen with a tattoo?"
    ],
    "es": [
      "onsen-con-tatuajes-normas-hoteles-japon",
      "¿Puedes entrar en un onsen con tatuajes?"
    ]
  },
  "onsen": {
    "en": [
      "private-onsen-in-japan-guide",
      "How to book a private onsen in Japan"
    ],
    "es": [
      "onsen-privado-en-japon-guia",
      "Cómo reservar un onsen privado en Japón"
    ]
  },
  "swimup": {
    "en": [
      "what-is-a-swim-up-room",
      "What is a swim-up room, and is the pool private?"
    ],
    "es": [
      "que-es-una-habitacion-swim-up",
      "Qué es una habitación swim-up y si la piscina es privada"
    ]
  },
  "privpool": {
    "en": [
      "what-is-a-swim-up-room",
      "What is a swim-up room, and is the pool private?"
    ],
    "es": [
      "que-es-una-habitacion-swim-up",
      "Qué es una habitación swim-up y si la piscina es privada"
    ]
  },
  "slides": {
    "en": [
      "hotels-with-water-slides-where-to-go",
      "Where to find hotels with water slides"
    ],
    "es": [
      "hoteles-con-toboganes-donde-ir",
      "Dónde hay hoteles con toboganes"
    ]
  },
  "lazy": {
    "en": [
      "hotels-with-water-slides-where-to-go",
      "Where to find hotels with water slides"
    ],
    "es": [
      "hoteles-con-toboganes-donde-ir",
      "Dónde hay hoteles con toboganes"
    ]
  },
  "heated": {
    "en": [
      "heated-pools-canary-islands-winter",
      "Are heated hotel pools really warm in winter?"
    ],
    "es": [
      "piscinas-climatizadas-canarias-invierno",
      "¿Las piscinas climatizadas están calientes en invierno?"
    ]
  },
  "balcony": {
    "en": [
      "hotels-with-a-balcony-by-city",
      "Which cities have hotels with balconies?"
    ],
    "es": [
      "hoteles-con-balcon-por-ciudad",
      "¿En qué ciudades hay hoteles con balcón?"
    ]
  },
  "kitchen": {
    "en": [
      "hotels-with-a-kitchen-by-city",
      "Hotels with a kitchen: where to find them and what is inside"
    ],
    "es": [
      "hoteles-con-cocina-por-ciudad",
      "Hoteles con cocina: dónde encontrarlos y qué traen"
    ]
  },
  "fam5": {
    "en": [
      "hotel-rooms-for-a-family-of-5",
      "Where can a family of five sleep in one hotel room?"
    ],
    "es": [
      "habitaciones-de-hotel-para-5-personas",
      "¿Dónde cabe una familia de cinco en una sola habitación?"
    ]
  },
  "view": {
    "en": [
      "how-to-get-a-hotel-room-with-a-view",
      "How to get a hotel room with a real view"
    ],
    "es": [
      "como-conseguir-habitacion-con-vistas",
      "Cómo conseguir una habitación de hotel con vistas de verdad"
    ]
  }
};

export async function handleNiche2(p: string): Promise<string | Response | null> {
  const m = p.match(NICHE2_RE);
  if (!m) return null;
  const t = BY[m[2]!]!;
  if (m[3] === "japan" && (t === "tattoo" || t === "onsen")) return Response.redirect(`${SITE}${m[1] === "es" ? "/es" : ""}/${m[2]}`, 301);
  if (m[1] && m[1] !== "es") return Response.redirect(`${SITE}/${m[2]}${m[3] ? `/${m[3]}` : ""}`, 301);
  const L: LL = m[1] === "es" ? "es" : "en";
  if (!m[3] || D[t][m[3]]) await load();
  if (!m[3]) return niche2Index(t, L);
  const out = await niche2Page(t, m[3], L);
  if (out) return out;
  return (await data()).bySlug.get(m[3]) ? Response.redirect(`${SITE}${P(L, `/${m[3]}`)}`, 302) : null;
}
/** Links for the city page. */
export const niche2Links = (slug: string, Lx: Lang) => {
  const L: LL = Lx === "es" ? "es" : "en", hl = L !== Lx ? ` hreflang="${L}"` : "";
  return KEYS.filter((t) => t !== "view" && D[t][slug]).map((t) => `<li><a href="${P(L, `/${TH[t].slug}/${slug}`)}" data-t="filter_chip" data-p="${t}"${hl}>${esc(TH[t][L].short)}</a></li>`).join("") + Object.keys(D.view).filter((k) => D.view[k]!.city === slug).map((k) => `<li><a href="${P(L, `/hotels-with-view/${k}`)}" data-t="filter_chip" data-p="view"${hl}>${L === "en" ? "View of" : "Vistas"} ${esc(L === "en" ? D.view[k]!.en! : aEs(D.view[k]!.es!))}</a></li>`).join("");
};
export const niche2Hubs = (L: LL) => `<ul class="grid">${KEYS.map((t) => `<li><a href="${P(L, `/${TH[t].slug}`)}">${esc(TH[t][L].hub)}</a></li>`).join("")}</ul>`;
export const niche2Paths = () => KEYS.flatMap((t) => [`/${TH[t].slug}`, ...Object.keys(D[t]).map((s) => `/${TH[t].slug}/${s}`)]);
export const niche2Llms = async (site: string) => { await load().catch(() => {}); return KEYS.flatMap((t) => Object.entries(D[t]).map(([s, d]) => `- ${TH[t].en.short}, ${t === "view" ? d.en : NM[s]?.[0] ?? s} (${site}/${TH[t].slug}/${s}): ${(d.p ?? []).map((x) => `${x.n} (${x.r}/10)`).join(" · ")}`)); };
