/* Tanda 2 (conversion): one shared way to build Booking.com links and buttons.
   - sid per template and position (docs/booking-links.md has the table)
   - lang parameter so Booking opens in the page language
   - localized button text, screen-reader text and "opens in a new tab" notice
   Nothing here shows prices or dates: cards never carry dates (Carlos's rule). */
export type BL = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";

/** Booking.com language codes for each site language. */
export const BK_LANG: Record<string, string> = { en: "en-gb", es: "es", de: "de", fr: "fr", it: "it", pt: "pt-pt", da: "da" };

/** Same CJ deep link as CJ_BOOKING in site.ts (kept here to avoid an import cycle). */
export function cjLink(u: string, sid: string) {
  try {
    const x = new URL(u);
    x.searchParams.delete("aid");
    x.searchParams.delete("label");
    return `https://www.anrdoezrs.net/click-101900239-17293132?sid=${encodeURIComponent(sid)}&url=${encodeURIComponent(x.toString())}`;
  } catch {
    return u;
  }
}

/** Booking URL with page language, 2 adults and 1 room, no dates. */
export function bkUrl(u: string | undefined, L: string) {
  if (!u) return null;
  try {
    const x = new URL(String(u));
    if (!/booking\.com$/.test(x.hostname)) return null;
    x.searchParams.delete("checkin");
    x.searchParams.delete("checkout");
    x.searchParams.set("group_adults", "2");
    x.searchParams.set("no_rooms", "1");
    x.searchParams.set("lang", BK_LANG[L] ?? "en-gb");
    return x.toString();
  } catch {
    return null;
  }
}

type BX = {
  btn: string; // main button text (T2.3)
  avail: string; // when there is no reference price (T2.24)
  newTab: string; // screen-reader notice (T2.46)
  stars: (n: number) => string;
  aria: (name: string, extra: string) => string; // T2.42
  quick: string; // T2.7
  quickLead: string;
  map: string; // T2.34
  glance: string; // T2.11
  none: (c: string) => string; // T2.21
  shortcut: string; // T2.41
  short: string; // compact button text in tables
  all: (c: string) => string; // T2.19: city search on Booking.com
  datesOn: string; // T2.13: shown only when dates are chosen
  more: string; // T2.45: "why pay more" heading on the Luxury card
  vs: string; // "vs"
  has: (x: string) => string; // facilities the other two picks lack
  stars2: (a: number, b: string) => string;
  score2: (a: string, b: string) => string;
  alsoTop: (c: string) => string; // T2.33
};
export const BKX: Record<BL, BX> = {
  en: {
    btn: "See price on Booking.com", avail: "Check availability on Booking.com", newTab: "(opens Booking.com in a new tab)",
    stars: (n) => `${n} stars`, aria: (n, x) => `See price on Booking.com: ${n}${x ? `, ${x}` : ""} (opens in a new tab)`,
    quick: "Quick booking", quickLead: "The same three hotels in one place. Each button opens the hotel on Booking.com; you choose the dates there.",
    map: "See on the map", glance: "Open on Booking.com", none: (c) => `None of the three fits? Other hotel lists for ${c}:`,
    shortcut: "Shortcut: press B", short: "Booking.com",
    all: (c) => `All hotels in ${c} on Booking.com`, datesOn: "Your dates and guests are applied to every Booking.com button below: Booking.com shows the price for your stay. The prices on the cards are reference prices.", more: "Why pay more", vs: "vs",
    has: (x) => `Listed facilities the other two do not show: ${x}.`, stars2: (a, b) => `${a} stars vs ${b} for the other two.`, score2: (a, b) => `Guest score ${a} vs ${b}.`, alsoTop: (c) => `Also in the top 3 for ${c}`,
  },
  es: {
    btn: "Ver precio en Booking.com", avail: "Ver disponibilidad en Booking.com", newTab: "(abre Booking.com en otra pestaña)",
    stars: (n) => `${n} estrellas`, aria: (n, x) => `Ver precio en Booking.com: ${n}${x ? `, ${x}` : ""} (abre en otra pestaña)`,
    quick: "Reserva rápida", quickLead: "Los mismos tres hoteles en un solo sitio. Cada botón abre el hotel en Booking.com; allí eliges las fechas.",
    map: "Ver en el mapa", glance: "Abrir en Booking.com", none: (c) => `¿Ninguna de las tres te encaja? Otras listas de hoteles en ${c}:`,
    shortcut: "Atajo: pulsa B", short: "Booking.com",
    all: (c) => `Todos los hoteles de ${c} en Booking.com`, datesOn: "Tus fechas y huéspedes se aplican a cada botón de Booking.com de abajo: Booking.com te muestra el precio de tu estancia. Los precios de las tarjetas son de referencia.", more: "Por qué pagar más", vs: "frente a",
    has: (x) => `Servicios que las otras dos no indican: ${x}.`, stars2: (a, b) => `${a} estrellas frente a ${b} de las otras dos.`, score2: (a, b) => `Nota de los clientes ${a} frente a ${b}.`, alsoTop: (c) => `También en el top 3 de ${c}`,
  },
  de: {
    btn: "Preis auf Booking.com ansehen", avail: "Verfügbarkeit auf Booking.com prüfen", newTab: "(öffnet Booking.com in einem neuen Tab)",
    stars: (n) => `${n} Sterne`, aria: (n, x) => `Preis auf Booking.com ansehen: ${n}${x ? `, ${x}` : ""} (öffnet in einem neuen Tab)`,
    quick: "Schnell buchen", quickLead: "Die drei Hotels auf einen Blick. Jeder Button öffnet das Hotel auf Booking.com; dort wählst du die Daten.",
    map: "Auf der Karte zeigen", glance: "Auf Booking.com öffnen", none: (c) => `Keines der drei passt? Weitere Hotellisten für ${c}:`,
    shortcut: "Tastenkürzel: B", short: "Booking.com",
    all: (c) => `Alle Hotels in ${c} auf Booking.com`, datesOn: "Deine Daten und Gäste gelten für jeden Booking.com-Button unten: Booking.com zeigt den Preis für deinen Aufenthalt. Die Preise auf den Karten sind Referenzpreise.", more: "Warum mehr zahlen", vs: "gegenüber",
    has: (x) => `Angegebene Ausstattung, die die anderen beiden nicht nennen: ${x}.`, stars2: (a, b) => `${a} Sterne gegenüber ${b} bei den anderen beiden.`, score2: (a, b) => `Gästebewertung ${a} gegenüber ${b}.`, alsoTop: (c) => `Auch in den Top 3 für ${c}`,
  },
  fr: {
    btn: "Voir le prix sur Booking.com", avail: "Voir les disponibilités sur Booking.com", newTab: "(ouvre Booking.com dans un nouvel onglet)",
    stars: (n) => `${n} étoiles`, aria: (n, x) => `Voir le prix sur Booking.com : ${n}${x ? `, ${x}` : ""} (nouvel onglet)`,
    quick: "Réservation rapide", quickLead: "Les trois mêmes hôtels au même endroit. Chaque bouton ouvre l'hôtel sur Booking.com ; vous y choisissez les dates.",
    map: "Voir sur la carte", glance: "Ouvrir sur Booking.com", none: (c) => `Aucun des trois ne vous convient ? Autres listes d'hôtels à ${c} :`,
    shortcut: "Raccourci : touche B", short: "Booking.com",
    all: (c) => `Tous les hôtels de ${c} sur Booking.com`, datesOn: "Vos dates et voyageurs sont appliqués à chaque bouton Booking.com ci-dessous : Booking.com affiche le prix de votre séjour. Les prix des cartes sont des prix de référence.", more: "Pourquoi payer plus", vs: "contre",
    has: (x) => `Services que les deux autres n\'indiquent pas : ${x}.`, stars2: (a, b) => `${a} étoiles contre ${b} pour les deux autres.`, score2: (a, b) => `Note des clients ${a} contre ${b}.`, alsoTop: (c) => `Aussi dans le top 3 de ${c}`,
  },
  it: {
    btn: "Vedi il prezzo su Booking.com", avail: "Vedi disponibilità su Booking.com", newTab: "(apre Booking.com in una nuova scheda)",
    stars: (n) => `${n} stelle`, aria: (n, x) => `Vedi il prezzo su Booking.com: ${n}${x ? `, ${x}` : ""} (nuova scheda)`,
    quick: "Prenotazione rapida", quickLead: "Gli stessi tre hotel in un unico posto. Ogni pulsante apre l'hotel su Booking.com; lì scegli le date.",
    map: "Vedi sulla mappa", glance: "Apri su Booking.com", none: (c) => `Nessuno dei tre fa per te? Altre liste di hotel a ${c}:`,
    shortcut: "Scorciatoia: tasto B", short: "Booking.com",
    all: (c) => `Tutti gli hotel di ${c} su Booking.com`, datesOn: "Le tue date e gli ospiti valgono per ogni pulsante Booking.com qui sotto: Booking.com mostra il prezzo del tuo soggiorno. I prezzi delle schede sono di riferimento.", more: "Perché pagare di più", vs: "contro",
    has: (x) => `Servizi che gli altri due non indicano: ${x}.`, stars2: (a, b) => `${a} stelle contro ${b} degli altri due.`, score2: (a, b) => `Voto degli ospiti ${a} contro ${b}.`, alsoTop: (c) => `Anche nella top 3 di ${c}`,
  },
  pt: {
    btn: "Ver preço no Booking.com", avail: "Ver disponibilidade no Booking.com", newTab: "(abre o Booking.com num novo separador)",
    stars: (n) => `${n} estrelas`, aria: (n, x) => `Ver preço no Booking.com: ${n}${x ? `, ${x}` : ""} (novo separador)`,
    quick: "Reserva rápida", quickLead: "Os mesmos três hotéis num só lugar. Cada botão abre o hotel no Booking.com; aí escolhe as datas.",
    map: "Ver no mapa", glance: "Abrir no Booking.com", none: (c) => `Nenhum dos três serve? Outras listas de hotéis em ${c}:`,
    shortcut: "Atalho: tecla B", short: "Booking.com",
    all: (c) => `Todos os hotéis de ${c} no Booking.com`, datesOn: "As suas datas e hóspedes aplicam-se a cada botão Booking.com abaixo: o Booking.com mostra o preço da sua estadia. Os preços dos cartões são de referência.", more: "Porquê pagar mais", vs: "contra",
    has: (x) => `Serviços que os outros dois não indicam: ${x}.`, stars2: (a, b) => `${a} estrelas contra ${b} dos outros dois.`, score2: (a, b) => `Nota dos hóspedes ${a} contra ${b}.`, alsoTop: (c) => `Também no top 3 de ${c}`,
  },
  da: {
    btn: "Se pris på Booking.com", avail: "Se ledighed på Booking.com", newTab: "(åbner Booking.com i en ny fane)",
    stars: (n) => `${n} stjerner`, aria: (n, x) => `Se pris på Booking.com: ${n}${x ? `, ${x}` : ""} (ny fane)`,
    quick: "Hurtig booking", quickLead: "De samme tre hoteller samlet ét sted. Hver knap åbner hotellet på Booking.com; der vælger du datoer.",
    map: "Se på kortet", glance: "Åbn på Booking.com", none: (c) => `Passer ingen af de tre? Flere hotellister for ${c}:`,
    shortcut: "Genvej: tast B", short: "Booking.com",
    all: (c) => `Alle hoteller i ${c} på Booking.com`, datesOn: "Dine datoer og gæster bruges på hver Booking.com-knap herunder: Booking.com viser prisen for dit ophold. Priserne på kortene er referencepriser.", more: "Hvorfor betale mere", vs: "mod",
    has: (x) => `Faciliteter, som de to andre ikke nævner: ${x}.`, stars2: (a, b) => `${a} stjerner mod ${b} for de to andre.`, score2: (a, b) => `Gæstekarakter ${a} mod ${b}.`, alsoTop: (c) => `Også i top 3 for ${c}`,
  },
};
export const bkx = (L: string): BX => (BKX as Record<string, BX>)[L] ?? BKX.en;

const escA = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** T2.19: Booking.com search for the whole city (needs the city's Booking destination id). */
export function bkCityUrl(destId: number | undefined, L: string) {
  if (!destId) return null;
  const u = new URL("https://www.booking.com/searchresults.html");
  u.searchParams.set("dest_id", String(destId));
  u.searchParams.set("dest_type", "city");
  u.searchParams.set("group_adults", "2");
  u.searchParams.set("no_rooms", "1");
  u.searchParams.set("group_children", "0");
  u.searchParams.set("order", "bayesian_review_score");
  u.searchParams.set("lang", BK_LANG[L] ?? "en-gb");
  return u.toString();
}

/** Small Booking.com button for tables and lists (T2.10, T2.12, T2.27). */
export function bkBtn(u: string | undefined, sid: string, L: string, name: string, extra = "", text?: string) {
  const b = bkUrl(u, L);
  if (!b) return "";
  const x = bkx(L);
  return `<a class="bkb" href="${escA(cjLink(b, sid))}" rel="sponsored nofollow noopener" target="_blank" data-t="check_availability" data-p="${escA(sid)}" aria-label="${escA(x.aria(name, extra))}">${escA(text ?? x.short)}<span aria-hidden="true"> ↗</span></a>`;
}

/** Styles for the pieces above; included once per page that uses them. */
export const BK_CSS = `.sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.bkb{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 14px;border-radius:999px;background:#10213a;color:#fff!important;font-weight:700;font-size:14px;text-decoration:none!important;white-space:nowrap}
.bkb:hover{filter:brightness(1.15)}.bkb:focus-visible{outline:3px solid #ff6b7f;outline-offset:2px}
@media (prefers-color-scheme:dark){.bkb{background:#ff6b7f;color:#10213a!important}}
.card:target{outline:3px solid #ff6b7f;outline-offset:4px}.card{scroll-margin-top:90px}
.card .mlink{display:block;color:inherit;width:100%;height:100%;cursor:pointer}.card .media:has(.mlink){cursor:pointer}.card .hname a{color:inherit;text-decoration:none}.card .hname a:hover{text-decoration:underline;text-underline-offset:3px}
.in1b{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;font-size:13px;color:var(--muted)}.in1b .bkb{min-height:44px;font-size:13px;padding:0 12px}
.qbk{margin:28px 0}.qbk ul{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}.qbk li{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--card)}.qbk li div{min-width:0;flex:1 1 200px}.qbk small{display:block;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--muted);font-weight:700}.qbk strong{font:600 16px/1.3 var(--serif,serif)}.qbk span.m{display:block;font-size:13px;color:var(--muted)}
.notfit{margin:18px 0}.notfit p{margin:0 0 8px}
.tilew{display:flex;flex-direction:column;gap:8px;min-width:0}.tilew .tile{flex:1}.tilew .bkb{align-self:stretch}
.allbk{margin:10px 0 0;font-size:14px}.allbk a{color:inherit;text-decoration:underline;text-underline-offset:3px;display:inline-block;padding:10px 0}
.t3dn{margin:12px 0;padding:10px 14px;border-radius:12px;background:var(--soft);font-size:14px;color:var(--ink)}
.paymore{margin:12px 0 0;padding:10px 12px;border-radius:12px;border:1px solid var(--line);font-size:14px}.paymore b{display:block;font-size:12px;letter-spacing:1px;text-transform:uppercase;margin-bottom:4px;color:var(--muted)}.paymore p{margin:2px 0}
.cprev{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:18px 0;font-size:15px}.cprev a{display:inline-block;padding:10px 0}
.saved .it{flex-wrap:wrap}.saved .it>div{min-width:160px}
.bkb.budget{background:var(--budget,#1f7a5a)}.bkb.value{background:var(--value,#d83b51)}.bkb.lux{background:var(--lux,#9a6f0a)}
@media (prefers-color-scheme:dark){.bkb.budget,.bkb.value,.bkb.lux{color:#fff!important}}
.mapgo{background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}`;
