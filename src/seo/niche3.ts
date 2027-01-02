/**
 * Special stays (2-Jan-2027), English and Spanish: castles, caves, treehouses, glass igloos, bubbles, capsules, overwater bungalows, cruise ports and golf.
 * Data: tools/niche3. Every hotel was checked one by one: its name or a room type, what recent guests say and its photos. Three hotels at least per page.
 * The bundle only holds the list of pages; the hotels are one static file, fetched on first use.
 */
import N3 from "../generated/niche3-index.json";
import { bkName, BK_NEAR_TX, CJ_BOOKING, data, esc, fbAttr, P, page, SITE } from "./site";
import { cityName } from "./organic";
import { CSS_GYM } from "./pools";
import { CSS, dec, num, stars } from "./niche";
import type { Lang } from "./i18n";

type LL = "en" | "es";
type Th = "castle" | "cave" | "tree" | "igloo" | "bubble" | "capsule" | "water" | "port" | "golf";
type Pk = { n: string; s: number; r: number; c: number; o: number; m: number; cy: string; cc: string; g?: [number, number]; y?: number; k?: number; p?: string[]; t?: 1; q?: string; rm?: string[]; a?: string; e?: [string, string] };
type Pg = { p: Pk[]; x: Pk[] };
const IX = N3 as unknown as { file: string; d: Record<Th, string[]>; h: Record<Th, string>; c: Record<Th, string[]>; n: Record<string, [string, string, string]> };
const IMG = "https://static.cupid.travel/hotels/";
const CHECKED = "2027-01-02";

let D: Record<Th, Record<string, Pg>> | null = null;
let loading: Promise<void> | null = null;
const load = () =>
  (loading ??= fetch(`${SITE}${IX.file}`)
    .then((r) => { if (!r.ok) throw new Error(`niche3 ${r.status}`); return r.json(); })
    .then((j) => { D = j as typeof D; })
    .catch((e) => { loading = null; throw e; }));

type Tx = { h: string; hub: string; short: string; col: string; lead: string; rule: string; faq: [string, string][] };
const TH: Record<Th, { slug: string; en: Tx; es: Tx }> = {
  castle: { slug: "castle-hotels",
    en: { h: "Castle hotels {p}", hub: "Castle hotels you can sleep in", short: "Castles", col: "Guests who mention the castle", lead: "Real castles, châteaux and fortresses that rent rooms, from a medieval tower with a few bedrooms to a five-star estate.", rule: "A hotel is here if the building or its estate is a castle, château or fortress, and recent guests talk about it. We left out hotels that only have a castle view, or the word \"castle\" in the name.",
      faq: [["Do you sleep inside the castle itself?", "Not always. Many castles also rent rooms in a newer wing, the stables or cottages in the grounds. Read the room name and ask which building it is in before you pay."], ["Is it cold in winter?", "Thick stone walls take time to warm up. Look at reviews from December to February, and ask if the heating is on all day."], ["What should I check before booking?", "Stairs without a lift, weddings at weekends, and whether there is a restaurant or you need a car for dinner."]] },
    es: { h: "Hoteles en castillos {p}", hub: "Hoteles en castillos donde puedes dormir", short: "Castillos", col: "Huéspedes que hablan del castillo", lead: "Castillos, châteaux y fortalezas de verdad que alquilan habitaciones, desde una torre medieval con pocos dormitorios hasta una finca de cinco estrellas.", rule: "Un hotel sale aquí si el edificio o su finca es un castillo, un château o una fortaleza, y los huéspedes recientes hablan de él. Quitamos los que solo tienen vistas a un castillo o la palabra en el nombre.",
      faq: [["¿Se duerme dentro del propio castillo?", "No siempre. Muchos castillos también alquilan habitaciones en un ala nueva, en las cuadras o en casas de la finca. Lee el nombre de la habitación y pregunta en qué edificio está antes de pagar."], ["¿Hace frío en invierno?", "Los muros de piedra tardan en calentarse. Mira las reseñas de diciembre a febrero y pregunta si la calefacción está puesta todo el día."], ["¿Qué conviene mirar antes de reservar?", "Escaleras sin ascensor, bodas en fin de semana, y si hay restaurante o necesitas coche para cenar."]] } },
  cave: { slug: "cave-hotels",
    en: { h: "Cave hotels {p}", hub: "Cave hotels: rooms carved into the rock", short: "Caves", col: "Guests who mention the cave", lead: "Rooms inside old cave houses, cool in summer and quiet at night.", rule: "A hotel is here if it sells cave rooms or cave houses and recent guests confirm it. In many of them only some rooms are caves: book the one that says so.",
      faq: [["Are all the rooms real caves?", "No. Many cave hotels also have rooms built in stone with an arched ceiling. If you want the rock, look for \"cave\" in the room name and check the photos of that room."], ["Are cave rooms damp?", "Some are. The temperature barely changes and there may be only one small window. If you are sensitive to humidity, read the latest reviews and ask for a room with a window."], ["Are they suitable for people with reduced mobility?", "Often not: there are steps, slopes and low doors. Ask the hotel before you book."]] },
    es: { h: "Hoteles cueva {p}", hub: "Hoteles cueva: habitaciones excavadas en la roca", short: "Cuevas", col: "Huéspedes que hablan de la cueva", lead: "Habitaciones dentro de antiguas casas cueva, frescas en verano y silenciosas de noche.", rule: "Un hotel sale aquí si vende habitaciones o casas cueva y los huéspedes recientes lo confirman. En muchos solo algunas habitaciones son cueva: reserva la que lo diga.",
      faq: [["¿Todas las habitaciones son cuevas de verdad?", "No. Muchos hoteles cueva también tienen habitaciones de piedra con techo abovedado. Si quieres roca, busca \"cave\" o \"cueva\" en el nombre y mira las fotos de esa habitación."], ["¿Hay humedad?", "En algunas sí. La temperatura casi no cambia y a veces solo hay una ventana pequeña. Si te afecta, lee las últimas reseñas y pide habitación con ventana."], ["¿Son aptas para movilidad reducida?", "Muchas veces no: hay escalones, cuestas y puertas bajas. Pregunta al hotel antes de reservar."]] } },
  tree: { slug: "treehouse-hotels",
    en: { h: "Treehouse hotels {p}", hub: "Treehouse hotels and cabins on stilts", short: "Treehouses", col: "Guests who mention the treehouse or the trees", lead: "Wooden cabins among the branches or raised on stilts in the forest.", rule: "A place is here if it rents a treehouse or a raised cabin among trees, recent guests mention it and its photos show it. We removed places with \"tree house\" in the name and normal rooms.",
      faq: [["Is the cabin really up in a tree?", "Sometimes. Many \"treehouses\" stand on stilts next to the trunk, which is steadier. The photos show which kind it is."], ["Is there a bathroom up there?", "Not always. In simple places the shower is at ground level. Check it if you get up at night."], ["Is it safe with small children?", "There are ladders, balconies and gaps between rails. Ask the minimum age and the height of the railing."]] },
    es: { h: "Hoteles en casas del árbol {p}", hub: "Hoteles en casas del árbol y cabañas elevadas", short: "Casas del árbol", col: "Huéspedes que hablan de la casa del árbol o los árboles", lead: "Cabañas de madera entre las ramas o sobre pilotes en el bosque.", rule: "Un alojamiento sale aquí si alquila una casa del árbol o una cabaña elevada entre árboles, los huéspedes recientes la mencionan y se ve en sus fotos. Quitamos los que llevan \"tree house\" en el nombre y tienen habitaciones normales.",
      faq: [["¿La cabaña está de verdad en un árbol?", "A veces. Muchas están sobre pilotes junto al tronco, que es más estable. En las fotos se ve de qué tipo es."], ["¿Hay baño arriba?", "No siempre. En los sitios sencillos la ducha está abajo. Míralo si te levantas de noche."], ["¿Es seguro con niños pequeños?", "Hay escaleras, balcones y huecos entre barrotes. Pregunta la edad mínima y la altura de la barandilla."]] } },
  igloo: { slug: "glass-igloo-hotels",
    en: { h: "Glass igloo hotels {p}", hub: "Glass igloo hotels to see the northern lights", short: "Glass igloos", col: "City", lead: "Beds under a glass roof, for watching the sky without going outside. A few are made of snow instead, and we say so.", rule: "We checked the photos and room types of each one and say what you actually get: glass igloo, cabin with a glass roof, suite with a big window, or snow room. Many resorts sell several types at very different prices.",
      faq: [["Will I see the northern lights?", "Nobody can promise it. You need darkness and a clear sky, so roughly from September to March. Two or three nights give you more chances than one."], ["Is it cold in a glass igloo?", "Glass igloos are heated. Snow rooms are not: they stay below zero and you sleep in a thermal sleeping bag."], ["Which room should I book?", "The one that names the igloo or the glass roof. A resort called \"igloos\" also sells standard rooms."]] },
    es: { h: "Hoteles iglú de cristal {p}", hub: "Hoteles iglú de cristal para ver auroras boreales", short: "Iglús de cristal", col: "Ciudad", lead: "Camas bajo un techo de cristal, para mirar el cielo sin salir fuera. Unos pocos son de nieve, y lo decimos.", rule: "Miramos las fotos y los tipos de habitación de cada uno y te decimos qué es en realidad: iglú de cristal, cabaña con techo de cristal, suite con ventanal o habitación de nieve. Muchos complejos venden varios tipos a precios muy distintos.",
      faq: [["¿Veré auroras boreales?", "Nadie lo puede prometer. Hace falta oscuridad y cielo despejado, así que más o menos de septiembre a marzo. Con dos o tres noches tienes más opciones que con una."], ["¿Hace frío en un iglú de cristal?", "Los de cristal tienen calefacción. Las habitaciones de nieve no: están bajo cero y duermes en un saco térmico."], ["¿Qué habitación tengo que reservar?", "La que nombra el iglú o el techo de cristal. Un complejo llamado \"igloos\" también vende habitaciones normales."]] } },
  bubble: { slug: "bubble-hotels",
    en: { h: "Bubble hotels {p}", hub: "Bubble and dome hotels to sleep under the stars", short: "Bubbles and domes", col: "City", lead: "Transparent bubbles and domes with a clear panel over the bed.", rule: "We checked the photos of each one and say what it is: a transparent bubble, a dome with a clear panel or a solid dome. In hotels with normal rooms too, book the room that says bubble or dome.",
      faq: [["Can people see you inside?", "The best ones stand apart, with curtains or a fence. Look at the photos from outside and ask how far the next bubble is."], ["Is it too hot or too cold?", "A bubble heats up fast in the sun and cools down at night. Check that the one you book has air conditioning and heating."], ["Is the bathroom inside?", "In many, yes, in a closed pod next to the bed. In simple camps it can be outside or shared."]] },
    es: { h: "Hoteles burbuja {p}", hub: "Hoteles burbuja para dormir bajo las estrellas", short: "Burbujas y cúpulas", col: "Ciudad", lead: "Burbujas transparentes y cúpulas con un panel claro sobre la cama.", rule: "Miramos las fotos de cada uno y te decimos qué es: burbuja transparente, cúpula con panel transparente o cúpula opaca. Si el hotel también tiene habitaciones normales, reserva la que diga burbuja o cúpula.",
      faq: [["¿Te ven desde fuera?", "Las mejores están separadas, con cortinas o valla. Mira las fotos desde fuera y pregunta a qué distancia está la siguiente burbuja."], ["¿Hace mucho calor o mucho frío?", "Una burbuja se calienta rápido al sol y se enfría de noche. Comprueba que la que reservas tiene aire acondicionado y calefacción."], ["¿El baño está dentro?", "En muchas sí, en un módulo cerrado junto a la cama. En campamentos sencillos puede estar fuera o ser compartido."]] } },
  capsule: { slug: "capsule-hotels",
    en: { h: "Capsule hotels {p}", hub: "Capsule and pod hotels", short: "Capsules", col: "Stars", lead: "A private bunk with its own light and curtain or door, in cities where a normal room costs much more.", rule: "A hotel is here if it sells capsules, cabins or pods as a room type. They are rated 7.7 or more by recent guests, a lower bar than in our other lists, because shared bathrooms and noise bring every capsule hotel down.",
      faq: [["Can couples stay together?", "Often not. Many capsule hotels have separate floors for men and women, and some take only men or only women. A few sell double capsules. Check it in the room name."], ["Where does the luggage go?", "In a locker. Large suitcases may not fit, so ask if they keep them at reception."], ["Do I have to leave during the day?", "In some, yes: you check out every morning even if you stay several nights. Read the rules if you plan to rest at midday."]] },
    es: { h: "Hoteles cápsula {p}", hub: "Hoteles cápsula y pod", short: "Cápsulas", col: "Estrellas", lead: "Una litera privada con su luz y su cortina o puerta, en ciudades donde una habitación normal cuesta mucho más.", rule: "Un hotel sale aquí si vende cápsulas, cabinas o pods como tipo de habitación. Tienen una nota de 7,7 o más de huéspedes recientes, menos que en nuestras otras listas, porque el baño compartido y el ruido bajan la nota de todos.",
      faq: [["¿Puede dormir junta una pareja?", "Muchas veces no. Suele haber plantas separadas para hombres y mujeres, y algunos solo admiten a unos u otras. Unos pocos venden cápsulas dobles. Míralo en el nombre de la habitación."], ["¿Dónde se deja la maleta?", "En una taquilla. Las grandes pueden no caber: pregunta si las guardan en recepción."], ["¿Hay que salir durante el día?", "En algunos sí: haces la salida cada mañana aunque te quedes varias noches. Lee las normas si quieres descansar a mediodía."]] } },
  water: { slug: "overwater-bungalows",
    en: { h: "Overwater bungalows {p}", hub: "Hotels with overwater bungalows and water villas", short: "Overwater bungalows", col: "Guests who mention the overwater rooms", lead: "Villas on stilts over the lagoon, with steps down to the water.", rule: "A hotel is here if it sells a room type on stilts over the water. The same resort also has beach or garden rooms, which cost less: book the exact room type.",
      faq: [["Is a beach villa better?", "With small children, often yes: there is no open water at the door. For snorkelling from the room, choose the overwater one and ask which side has the reef."], ["What else do I pay besides the room?", "The seaplane or boat transfer, taxes and meals. On a private island there is nowhere else to eat, so compare the full-board price."], ["How many nights?", "Some couples split the stay: most nights in a beach room and the last two over the water."]] },
    es: { h: "Bungalows sobre el agua {p}", hub: "Hoteles con bungalows y villas sobre el agua", short: "Villas sobre el agua", col: "Huéspedes que hablan de las villas sobre el agua", lead: "Villas sobre pilotes en la laguna, con escalera directa al agua.", rule: "Un hotel sale aquí si vende un tipo de habitación sobre pilotes en el agua. El mismo resort también tiene habitaciones en la playa o el jardín, más baratas: reserva el tipo exacto.",
      faq: [["¿Es mejor una villa en la playa?", "Con niños pequeños, muchas veces sí: no hay agua abierta en la puerta. Para hacer snorkel desde la habitación, elige la del agua y pregunta en qué lado está el arrecife."], ["¿Qué se paga además de la habitación?", "El traslado en hidroavión o barco, los impuestos y las comidas. En una isla privada no hay otro sitio donde comer, así que compara el precio con pensión completa."], ["¿Cuántas noches?", "Hay parejas que reparten la estancia: casi todas las noches en la playa y las dos últimas sobre el agua."]] } },
  port: { slug: "cruise-port-hotels",
    en: { h: "Hotels near the cruise port {p}", hub: "Hotels near the cruise port, for the night before you sail", short: "Cruise port", col: "To the port", lead: "For the night before or after a cruise: close to the port and used by people who sail.", rule: "We measured the straight-line distance from each hotel to the main cruise terminal and counted how many recent guests mention a cruise or the port. Big ports have several terminals: check yours on the ticket, because the nearest hotel can change.",
      faq: [["Should I arrive the day before?", "It is the safe choice if you fly in. The ship does not wait for a delayed flight."], ["Is there a shuttle to the ship?", "Some hotels offer one, often paid and with fixed times. Ask the price per person: for two or more people a taxi can cost less."], ["Can I leave the car at the hotel?", "Some sell packages with parking for the days of the cruise. Ask for it in writing, with the total price."]] },
    es: { h: "Hoteles cerca del puerto de cruceros {p}", hub: "Hoteles cerca del puerto de cruceros", short: "Puerto de cruceros", col: "Hasta el puerto", lead: "Para la noche de antes o de después del crucero: cerca del puerto y con huéspedes que embarcan.", rule: "Medimos la distancia en línea recta de cada hotel a la terminal principal de cruceros y contamos cuántos huéspedes recientes hablan de un crucero o del puerto. Los puertos grandes tienen varias terminales: mira la tuya en el billete, porque el hotel más cercano puede cambiar.",
      faq: [["¿Conviene llegar el día antes?", "Es lo más seguro si vienes en avión. El barco no espera a un vuelo con retraso."], ["¿Hay transporte hasta el barco?", "Algunos hoteles lo ofrecen, casi siempre de pago y con horario fijo. Pregunta el precio por persona: para dos o más, un taxi puede salir más barato."], ["¿Puedo dejar el coche en el hotel?", "Algunos venden paquetes con aparcamiento durante el crucero. Pídelo por escrito y con el precio total."]] } },
  golf: { slug: "golf-hotels",
    en: { h: "Golf hotels {p}", hub: "Golf hotels and resorts", short: "Golf", col: "Guests who mention golf", lead: "Hotels on or next to a golf course, where recent guests do play.", rule: "A hotel is here if it is a golf hotel or resort and recent guests mention golf. Some own the course and others have an agreement with one nearby: ask which, and whether hotel guests pay less.",
      faq: [["Is the green fee included?", "Rarely in the room price. Look for stay-and-play packages and compare them with the room plus the green fee bought separately."], ["Do I need to book a tee time?", "Yes, at weekends and in high season. Ask the hotel to reserve it when you book the room."], ["What if my partner does not play?", "Most of these hotels have a pool or spa. We say what guests talk about, so read the full card."]] },
    es: { h: "Hoteles de golf {p}", hub: "Hoteles y resorts de golf", short: "Golf", col: "Huéspedes que hablan de golf", lead: "Hoteles en un campo de golf o al lado, donde los huéspedes recientes juegan de verdad.", rule: "Un hotel sale aquí si es hotel o resort de golf y los huéspedes recientes hablan de golf. Unos tienen campo propio y otros un acuerdo con uno cercano: pregunta cuál es y si los clientes pagan menos.",
      faq: [["¿El green fee está incluido?", "Pocas veces en el precio de la habitación. Busca paquetes de alojamiento y juego, y compáralos con la habitación más el green fee por separado."], ["¿Hay que reservar hora de salida?", "Sí, en fin de semana y en temporada alta. Pide al hotel que la reserve al hacer la reserva de la habitación."], ["¿Y si mi pareja no juega?", "La mayoría de estos hoteles tienen piscina o spa. Lee la ficha completa antes de elegir."]] } },
};
const KEYS = Object.keys(TH) as Th[];
const BY = Object.fromEntries(KEYS.map((k) => [TH[k].slug, k])) as Record<string, Th>;
export const NICHE3_RE = new RegExp(`^(?:/(es|de|fr|it|pt|da))?/(${KEYS.map((k) => TH[k].slug).join("|")})(?:/([a-z0-9-]+))?/?$`);
const nm = (k: string, L: LL) => IX.n[k]?.[L === "en" ? 0 : 1] ?? k;
const where = (t: Th, k: string, L: LL) => (L === "en" ? `in ${nm(k, L)}` : `${t === "port" ? "de" : "en"} ${nm(k, L)}`);
const clip = (s: string) => (s.length <= 158 ? s : `${s.slice(0, 155).replace(/\s+\S*$/, "")}...`);
const cap = (x: string) => x.replace(/^(the|la|el) /, (m) => m[0]!.toUpperCase() + m.slice(1));
const img = (f: string) => IMG + f;
const thumb = (f: string) => `${IMG}thumbnail/${f}`;
const ROM = (n: number) => ({ 9: "IX", 10: "X", 11: "XI", 12: "XII", 13: "XIII", 14: "XIV", 15: "XV", 16: "XVI", 17: "XVII", 18: "XVIII", 19: "XIX", 20: "XX" })[n] ?? String(n);
const ord = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;

/** One line per hotel: counts of guest reviews, room names, distances and what we saw in the photos. Nothing else. */
function say(x: Pk, t: Th, L: LL): string {
  const en = L === "en", N = (n: number) => num(n, L), of = en ? `of its last ${N(x.o)} guest reviews` : `de sus últimas ${N(x.o)} reseñas`;
  const ro = x.rm?.[0] ? (en ? ` Look for the room "${x.rm[0]}".` : ` Busca la habitación "${x.rm[0]}".`) : "";
  if (x.e) return `${x.e[en ? 0 : 1]}`;
  switch (t) {
    case "castle": return `${en ? `${N(x.m)} ${of} mention the castle.` : `${N(x.m)} ${of} hablan del castillo.`}${x.y ? (en ? ` The hotel dates it to the ${ord(x.y)} century.` : ` Según el hotel, es del siglo ${ROM(x.y)}.`) : ""}`;
    case "cave": return `${en ? `${N(x.m)} ${of} mention the cave.` : `${N(x.m)} ${of} hablan de la cueva.`}${ro}`;
    case "tree": return `${en ? `${N(x.m)} ${of} mention the treehouse or the trees around it.` : `${N(x.m)} ${of} hablan de la casa del árbol o de los árboles.`}${ro}`;
    case "water": return `${en ? `${N(x.m)} ${of} mention the overwater rooms.` : `${N(x.m)} ${of} hablan de las villas sobre el agua.`}${ro}`;
    case "port": return en ? `About ${dec(x.k!, L)} km from the cruise port in a straight line. ${N(x.m)} ${of} mention a cruise or the port.` : `A unos ${dec(x.k!, L)} km del puerto de cruceros en línea recta. ${N(x.m)} ${of} hablan de un crucero o del puerto.`;
    case "golf": return en ? `${N(x.m)} ${of} mention golf.` : `${N(x.m)} ${of} hablan de golf.`;
    case "capsule": return x.rm?.length ? (en ? `Room types it sells: ${x.rm.map((r) => `"${r}"`).join(", ")}.` : `Tipos que vende: ${x.rm.map((r) => `"${r}"`).join(", ")}.`) : en ? "It sells capsules in shared rooms. See the photos for the type." : "Vende cápsulas en sala compartida. Mira el tipo en las fotos.";
    default: return ro.trim();
  }
}
const val = (x: Pk, t: Th, L: LL) => (t === "port" ? `${dec(x.k!, L)} km` : t === "igloo" || t === "bubble" ? x.cy : t === "capsule" ? (x.s ? String(x.s) : "-") : `${num(x.m, L)} ${L === "en" ? "of" : "de"} ${num(x.o, L)}`);

function card(x: Pk, i: number, t: Th, key: string, L: LL, chip: string) {
  const en = L === "en", sid = `t3n3-${t}-${i + 1}`;
  const [l, nt] = BK_NEAR_TX[L]!;
  const ps = x.p ?? [];
  return `<article class="gcard standard"${i < 3 ? ` id="${"abc"[i]}"` : ""}><div class="ph"><div class="gchips"><span>${esc(chip)}</span>${i === 0 ? `<span class="top">${en ? "Our pick" : "Nuestro elegido"}</span>` : ""}</div><img src="${esc(img(ps[0]!))}" ${x.t ? "" : `srcset="${esc(thumb(ps[0]!))} 400w, ${esc(img(ps[0]!))} 1000w" sizes="(max-width: 700px) 92vw, 400px"`} alt="${esc(`${x.n}, ${x.cy}`)}" width="640" height="480" loading="${i ? "lazy" : "eager"}"${i ? "" : ' fetchpriority="high"'} decoding="async" referrerpolicy="no-referrer"${fbAttr(ps.slice(1).map(img))}><small>${en ? "Hotel photo via LiteAPI" : "Foto del hotel vía LiteAPI"}</small></div>
<div class="bd"><h2>${esc(x.n)}</h2><div class="meta">${x.s ? `${stars(x.s)} · ` : ""}<b>${dec(x.r, L)}/10</b> (${num(x.c, L)} ${en ? "reviews" : "reseñas"}) · ${esc(x.cy)}</div>
<p class="say">${esc(say(x, t, L))}</p>${x.a ? `<div class="meta">${esc(x.a)}</div>` : ""}
<div class="ctas"><a class="btn" href="${esc(bkName(x.q ?? x.n, x.cy, sid))}" rel="sponsored nofollow noopener" target="_blank" data-city="${esc(key)}" data-cat="standard" data-p="booking" data-t="check_availability" aria-label="${esc(`${l}: ${x.n}`)}">${esc(l)} ↗</a></div><p class="note" style="margin:0;font-size:12.5px">${esc(nt)}</p></div></article>`;
}
const TILE = `.n3t{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;list-style:none;padding:0;margin:12px 0 26px}.n3t a{display:block;text-decoration:none;color:inherit;border:1px solid var(--line);border-radius:14px;overflow:hidden;height:100%}.n3t img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;display:block}.n3t b{display:block;padding:10px 12px 2px;font-size:16px}.n3t span{display:block;padding:0 12px 11px;font-size:13.5px;opacity:.8}@media(max-width:520px){.n3t{grid-template-columns:1fr 1fr;gap:10px}.n3t b{font-size:14.5px;padding:8px 10px 2px}.n3t span{padding:0 10px 9px;font-size:12.5px}}`;
const tile = (href: string, f: string, t1: string, t2: string) => `<li><a href="${href}"><img src="${esc(f.startsWith("!") ? img(f.slice(1)) : thumb(f))}" alt="" width="300" height="200" loading="lazy" decoding="async" referrerpolicy="no-referrer"><b>${esc(t1)}</b><span>${esc(t2)}</span></a></li>`;
const faqH = (f: [string, string][]) => f.map(([q, a], i) => `<details${i < 2 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
const method = (X: Tx, L: LL) => `<div class="method"><b>${L === "en" ? "How we chose." : "Cómo elegimos."}</b> ${esc(X.rule)} ${L === "en" ? "Ratings are the average of each hotel's latest reviews (up to 500). Hotel data, photos and reviews come from LiteAPI. We have not stayed in these hotels. We earn a commission if you book, at no cost to you; no hotel pays to be here." : "Las notas son la media de las últimas reseñas de cada hotel (hasta 500). Los datos, las fotos y las reseñas vienen de LiteAPI. No nos hemos alojado en estos hoteles. Ganamos una comisión si reservas, sin coste para ti; ningún hotel paga por salir aquí."} <a href="${P(L, "/how-we-choose")}">${L === "en" ? "Our rules" : "Nuestras reglas"} →</a></div>`;
const upd = (L: LL) => `<p class="upd">${L === "en" ? "Checked on 2 January 2027" : "Comprobado el 2 de enero de 2027"}</p>`;
const others = (t: Th, L: LL) => `<h2 class="s">${L === "en" ? "More unusual places to sleep" : "Más sitios especiales para dormir"}</h2><ul class="n3t">${KEYS.filter((k) => k !== t).map((k) => tile(P(L, `/${TH[k].slug}`), IX.h[k], TH[k][L].short, `${IX.d[k].length} ${L === "en" ? "destinations" : "destinos"}`)).join("")}</ul>`;
const ldList = (name: string, path: string, L: LL, ps: Pk[], t: Th) => ({ "@context": "https://schema.org", "@type": "ItemList", name, url: SITE + P(L, path), itemListElement: ps.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Hotel", name: x.n, ...(x.s ? { starRating: { "@type": "Rating", ratingValue: x.s } } : {}), address: { "@type": "PostalAddress", ...(x.a ? { streetAddress: x.a } : {}), addressLocality: x.cy, addressCountry: x.cc }, ...(x.g ? { geo: { "@type": "GeoCoordinates", latitude: x.g[0], longitude: x.g[1] } } : {}), ...(x.p?.[0] ? { image: img(x.p[0]) } : {}), description: say(x, t, L) } })) });
const ldFaq = (f: [string, string][]) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: f.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
const ldCr = (a: [string, string][], L: LL) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: a.map(([n, h], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + P(L, h) })) });

async function niche3Page(t: Th, key: string, L: LL) {
  const pg = D![t][key];
  if (!pg) return null;
  const T = TH[t], X = T[L], en = L === "en", path = `/${T.slug}/${key}`, place = nm(key, L), w = where(t, key, L);
  const h1 = X.h.replace("{p}", w), top = pg.p[0]!;
  const c = (await data()).bySlug.get(key) as { slug: string } | undefined;
  const bq = IX.n[key]?.[2] ?? place;
  const all = CJ_BOOKING(bq.startsWith("/") ? `https://www.booking.com${bq}${en ? ".en-gb" : ".es"}.html` : `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(bq)}&group_adults=2&no_rooms=1&group_children=0&lang=${en ? "en-gb" : "es"}`, `t3n3-${t}-all`);
  const faq: [string, string][] = [[en ? `Which one would we look at first ${w.replace(/^de /, "en ")}?` : `¿Cuál miraríamos primero ${w.replace(/^de /, "en ")}?`, `${top.n}, ${dec(top.r, L)}/10. ${say(top, t, L)}`], ...X.faq];
  const row = (x: Pk) => `<tr><th scope="row">${esc(x.n)}<br><small>${esc(x.cy)}</small></th><td>${dec(x.r, L)}/10 <small>(${num(x.c, L)})</small></td><td>${esc(val(x, t, L))}</td></tr>`;
  const body = `<style>${CSS_GYM}${CSS}${TILE}</style><div class="gym ni"><nav class="crumbs" aria-label="${en ? "Breadcrumb" : "Ruta"}"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, `/${T.slug}`)}">${esc(X.short)}</a> › ${esc(cap(place))}</nav>
<h1>${esc(h1)}<em>.</em></h1>
<p class="ans"><b>${en ? "Short answer:" : "Respuesta corta:"}</b> ${esc(top.n)} (${dec(top.r, L)}/10). ${esc(say(top, t, L))}</p>
<p class="lead">${esc(X.lead)}</p>${upd(L)}
<div class="gcards">${pg.p.map((x, i) => card(x, i, t, key, L, x.cy)).join("")}</div>
<p class="allb"><a class="bkb" style="white-space:normal;text-align:center;padding:10px 18px;max-width:100%" href="${esc(all)}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-city="${esc(key)}" data-p="niche-all">${en ? `All hotels in ${esc(place)} on Booking.com` : `Todos los hoteles en ${esc(place)} en Booking.com`} ↗</a></p>
<h2 class="s">${en ? "Side by side" : "Comparados"}</h2><div class="tw" tabindex="0" role="region" aria-label="${en ? "Comparison" : "Comparación"}"><table><thead><tr><th>Hotel</th><th>${en ? "Guest rating" : "Nota"}</th><th>${esc(X.col)}</th></tr></thead><tbody>${[...pg.p, ...pg.x].map(row).join("")}</tbody></table></div>
<h2 class="s">${en ? "Questions" : "Preguntas"}</h2>${faqH(faq)}
${method(X, L)}
${c ? `<h2 class="s">${en ? "More here" : "Más aquí"}</h2><ul class="pill"><li><a href="${P(L, `/${c.slug}`)}">${en ? `The 3 best hotels in ${esc(cityName(c as never, L))}` : `Los 3 mejores hoteles de ${esc(cityName(c as never, L))}`}</a></li></ul>` : ""}
<h2 class="s">${esc(X.hub)}</h2><ul class="pill">${IX.d[t].filter((k) => k !== key).map((k) => `<li><a href="${P(L, `/${T.slug}/${k}`)}">${esc(cap(nm(k, L)))}</a></li>`).join("")}<li><a href="${P(L, `/${T.slug}`)}">${en ? "All" : "Todos"} →</a></li></ul>${others(t, L)}</div>`;
  return page({
    L, title: h1.length > 62 ? h1 : `${h1} (2027)`, path, body, alts: ["en", "es"] as Lang[],
    description: clip(`${pg.p.slice(0, 3).map((x) => `${x.n} (${dec(x.r, L)})`).join(", ")}. ${X.lead}`),
    image: img(top.p![0]!),
    ld: [ldCr([["Top3Hotels", "/"], [X.short, `/${T.slug}`], [place, path]], L), ldList(h1, path, L, pg.p, t), ldFaq(faq)],
  });
}

function niche3Index(t: Th, L: LL) {
  const T = TH[t], X = T[L], en = L === "en", path = `/${T.slug}`;
  const seen = new Set<string>(), best: { k: string; x: Pk }[] = [];
  // the pick of every destination first, then the next ones, up to 12
  for (let i = 0; i < 6 && best.length < 12; i++) for (const k of IX.d[t]) { const x = D![t][k]!.p[i]; if (x && !seen.has(x.n) && best.length < 12) { seen.add(x.n); best.push({ k, x }); } }
  const body = `<style>${CSS_GYM}${CSS}${TILE}</style><div class="gym ni"><nav class="crumbs"><a href="${P(L, "/")}">Top3Hotels</a> › ${esc(X.short)}</nav><h1>${esc(X.hub)}<em>.</em></h1><p class="lead">${esc(X.lead)}</p>${upd(L)}
<h2 class="s">${en ? "Choose a destination" : "Elige destino"}</h2><ul class="n3t">${IX.d[t].map((k) => { const g = D![t][k]!; return tile(P(L, `/${T.slug}/${k}`), IX.c[t][IX.d[t].indexOf(k)]!, cap(nm(k, L)), `${g.p.length + g.x.length} ${en ? "hotels checked" : "hoteles comprobados"}`); }).join("")}</ul>
<h2 class="s">${en ? "Our picks" : "Nuestros elegidos"}</h2><div class="gcards">${best.map(({ k, x }, i) => card(x, i, t, k, L, cap(nm(k, L)))).join("")}</div>
<h2 class="s">${en ? "Questions" : "Preguntas"}</h2>${faqH(X.faq)}
${method(X, L)}${others(t, L)}</div>`;
  return page({ L, title: X.hub.length > 55 ? X.hub : `${X.hub} (2027)`, description: clip(`${X.lead} ${IX.d[t].slice(0, 6).map((k) => nm(k, L)).join(", ")}.`), path, body, alts: ["en", "es"] as Lang[], image: img(best[0]!.x.p![0]!), ld: [ldCr([["Top3Hotels", "/"], [X.short, path]], L), { "@context": "https://schema.org", "@type": "CollectionPage", name: X.hub, url: SITE + P(L, path), dateModified: CHECKED }, ldList(X.hub, path, L, best.map((b) => b.x), t), ldFaq(X.faq)] });
}

export async function handleNiche3(p: string): Promise<string | Response | null> {
  const m = p.match(NICHE3_RE);
  if (!m) return null;
  const t = BY[m[2]!]!;
  if (m[1] && m[1] !== "es") return Response.redirect(`${SITE}/${m[2]}${m[3] ? `/${m[3]}` : ""}`, 301);
  const L: LL = m[1] === "es" ? "es" : "en";
  if (m[3] && !IX.d[t].includes(m[3])) return (await data()).bySlug.get(m[3]) ? Response.redirect(`${SITE}${P(L, `/${m[3]}`)}`, 302) : null;
  await load();
  return m[3] ? niche3Page(t, m[3], L) : niche3Index(t, L);
}
/** Links for the city page. */
export const niche3Links = (slug: string, Lx: Lang) => {
  const L: LL = Lx === "es" ? "es" : "en", hl = L !== Lx ? ` hreflang="${L}"` : "";
  return KEYS.filter((t) => IX.d[t].includes(slug)).map((t) => `<li><a href="${P(L, `/${TH[t].slug}/${slug}`)}" data-t="filter_chip" data-p="${t}"${hl}>${esc(TH[t][L].short)}</a></li>`).join("");
};
/** Photo tiles for the home page and the lists page. */
export const niche3Tiles = (L: LL) => `<style>${TILE}</style><ul class="n3t">${KEYS.map((k) => tile(P(L, `/${TH[k].slug}`), IX.h[k], TH[k][L].short, `${IX.d[k].length} ${L === "en" ? "destinations" : "destinos"}`)).join("")}</ul>`;
export const niche3Paths = () => KEYS.flatMap((t) => [`/${TH[t].slug}`, ...IX.d[t].map((s) => `/${TH[t].slug}/${s}`)]);
export const niche3Llms = async (site: string) => { await load().catch(() => {}); return D ? KEYS.flatMap((t) => IX.d[t].map((s) => `- ${TH[t].en.short}, ${nm(s, "en")} (${site}/${TH[t].slug}/${s}): ${D![t][s]!.p.map((x) => `${x.n} (${x.r}/10)`).join(" · ")}`)) : []; };

/** Country page: the special stays of that country (pages that are not named after the country itself included). */
const BY_COUNTRY: Record<string, string[]> = {
  spain: ["spain", "andalusia", "costa-del-sol", "tenerife", "barcelona", "palma", "malaga"], italy: ["italy", "matera", "civitavecchia", "genoa"], "united-kingdom": ["scotland", "england-wales", "uk", "southampton"],
  "united-states": ["usa", "new-york", "miami", "fort-lauderdale", "port-canaveral", "galveston", "seattle", "new-orleans", "tampa", "boston", "los-angeles", "florida"], portugal: ["algarve", "lisbon"], greece: ["santorini", "piraeus"],
  japan: ["japan", "tokyo", "osaka", "hiroshima"], turkiye: ["cappadocia"], finland: ["rovaniemi", "saariselka", "finland"], norway: ["norway-sweden"], sweden: ["norway-sweden"], jordan: ["wadi-rum"], canada: ["vancouver"], "puerto-rico": ["san-juan"], australia: ["sydney"], "french-polynesia": ["bora-bora", "tahiti-moorea"],
  germany: ["germany", "hamburg"],
};
export const niche3Country = (cs: string, Lx: Lang) => {
  if (Lx !== "en" && Lx !== "es") return "";
  const L: LL = Lx, ks = BY_COUNTRY[cs] ?? [cs];
  const li = KEYS.flatMap((t) => IX.d[t].filter((k) => ks.includes(k)).map((k) => tile(P(L, `/${TH[t].slug}/${k}`), IX.c[t][IX.d[t].indexOf(k)]!, TH[t][L].short, cap(nm(k, L))))).slice(0, 12);
  return li.length ? `<section><style>${TILE}</style><h2>${L === "en" ? "Unusual places to sleep" : "Sitios especiales para dormir"}</h2><ul class="n3t">${li.join("")}</ul></section>` : "";
};
