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
};
export const BKX: Record<BL, BX> = {
  en: {
    btn: "See price on Booking.com", avail: "Check availability on Booking.com", newTab: "(opens Booking.com in a new tab)",
    stars: (n) => `${n} stars`, aria: (n, x) => `See price on Booking.com: ${n}${x ? `, ${x}` : ""} (opens in a new tab)`,
    quick: "Quick booking", quickLead: "The same three hotels in one place. Each button opens the hotel on Booking.com; you choose the dates there.",
    map: "See on the map", glance: "Open on Booking.com", none: (c) => `None of the three fits? Other hotel lists for ${c}:`,
    shortcut: "Shortcut: press B", short: "Booking.com",
  },
  es: {
    btn: "Ver precio en Booking.com", avail: "Ver disponibilidad en Booking.com", newTab: "(abre Booking.com en otra pestaña)",
    stars: (n) => `${n} estrellas`, aria: (n, x) => `Ver precio en Booking.com: ${n}${x ? `, ${x}` : ""} (abre en otra pestaña)`,
    quick: "Reserva rápida", quickLead: "Los mismos tres hoteles en un solo sitio. Cada botón abre el hotel en Booking.com; allí eliges las fechas.",
    map: "Ver en el mapa", glance: "Abrir en Booking.com", none: (c) => `¿Ninguna de las tres te encaja? Otras listas de hoteles en ${c}:`,
    shortcut: "Atajo: pulsa B", short: "Booking.com",
  },
  de: {
    btn: "Preis auf Booking.com ansehen", avail: "Verfügbarkeit auf Booking.com prüfen", newTab: "(öffnet Booking.com in einem neuen Tab)",
    stars: (n) => `${n} Sterne`, aria: (n, x) => `Preis auf Booking.com ansehen: ${n}${x ? `, ${x}` : ""} (öffnet in einem neuen Tab)`,
    quick: "Schnell buchen", quickLead: "Die drei Hotels auf einen Blick. Jeder Button öffnet das Hotel auf Booking.com; dort wählst du die Daten.",
    map: "Auf der Karte zeigen", glance: "Auf Booking.com öffnen", none: (c) => `Keines der drei passt? Weitere Hotellisten für ${c}:`,
    shortcut: "Tastenkürzel: B", short: "Booking.com",
  },
  fr: {
    btn: "Voir le prix sur Booking.com", avail: "Voir les disponibilités sur Booking.com", newTab: "(ouvre Booking.com dans un nouvel onglet)",
    stars: (n) => `${n} étoiles`, aria: (n, x) => `Voir le prix sur Booking.com : ${n}${x ? `, ${x}` : ""} (nouvel onglet)`,
    quick: "Réservation rapide", quickLead: "Les trois mêmes hôtels au même endroit. Chaque bouton ouvre l'hôtel sur Booking.com ; vous y choisissez les dates.",
    map: "Voir sur la carte", glance: "Ouvrir sur Booking.com", none: (c) => `Aucun des trois ne vous convient ? Autres listes d'hôtels à ${c} :`,
    shortcut: "Raccourci : touche B", short: "Booking.com",
  },
  it: {
    btn: "Vedi il prezzo su Booking.com", avail: "Vedi disponibilità su Booking.com", newTab: "(apre Booking.com in una nuova scheda)",
    stars: (n) => `${n} stelle`, aria: (n, x) => `Vedi il prezzo su Booking.com: ${n}${x ? `, ${x}` : ""} (nuova scheda)`,
    quick: "Prenotazione rapida", quickLead: "Gli stessi tre hotel in un unico posto. Ogni pulsante apre l'hotel su Booking.com; lì scegli le date.",
    map: "Vedi sulla mappa", glance: "Apri su Booking.com", none: (c) => `Nessuno dei tre fa per te? Altre liste di hotel a ${c}:`,
    shortcut: "Scorciatoia: tasto B", short: "Booking.com",
  },
  pt: {
    btn: "Ver preço no Booking.com", avail: "Ver disponibilidade no Booking.com", newTab: "(abre o Booking.com num novo separador)",
    stars: (n) => `${n} estrelas`, aria: (n, x) => `Ver preço no Booking.com: ${n}${x ? `, ${x}` : ""} (novo separador)`,
    quick: "Reserva rápida", quickLead: "Os mesmos três hotéis num só lugar. Cada botão abre o hotel no Booking.com; aí escolhe as datas.",
    map: "Ver no mapa", glance: "Abrir no Booking.com", none: (c) => `Nenhum dos três serve? Outras listas de hotéis em ${c}:`,
    shortcut: "Atalho: tecla B", short: "Booking.com",
  },
  da: {
    btn: "Se pris på Booking.com", avail: "Se ledighed på Booking.com", newTab: "(åbner Booking.com i en ny fane)",
    stars: (n) => `${n} stjerner`, aria: (n, x) => `Se pris på Booking.com: ${n}${x ? `, ${x}` : ""} (ny fane)`,
    quick: "Hurtig booking", quickLead: "De samme tre hoteller samlet ét sted. Hver knap åbner hotellet på Booking.com; der vælger du datoer.",
    map: "Se på kortet", glance: "Åbn på Booking.com", none: (c) => `Passer ingen af de tre? Flere hotellister for ${c}:`,
    shortcut: "Genvej: tast B", short: "Booking.com",
  },
};
export const bkx = (L: string): BX => (BKX as Record<string, BX>)[L] ?? BKX.en;

const escA = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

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
.mapgo{background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}`;
