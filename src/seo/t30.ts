// Tanda 30 (ronda 2, 8-dic-2026, programada 03:15): conversion and trust in the click, origin side.
// Applied by page() in site.ts (through perf29) to every page; the client part is src/seo/t30-client.js (inside JS19).
//  T30.16 a line on taxes and fees next to the reference price (true for every Booking.com rate: the final total is the
//         one Booking.com shows before payment). T30.17 every pick card says the price is per night for 2 adults.
//  T30.41 a short press effect on buttons (none with reduced motion), T30.42 the "opening" state set by the client.
import type { Lang } from "./i18n";

const TAX30: Record<Lang, string> = {
  en: "Taxes and fees can differ by date: Booking.com shows the final total before you pay.",
  es: "Los impuestos y tasas pueden variar según la fecha: Booking.com muestra el total final antes de pagar.",
  de: "Steuern und Gebühren können je nach Datum abweichen: Booking.com zeigt den Endpreis vor der Zahlung.",
  fr: "Les taxes et frais peuvent varier selon la date : Booking.com affiche le total final avant le paiement.",
  it: "Tasse e costi possono variare in base alla data: Booking.com mostra il totale finale prima del pagamento.",
  pt: "Os impostos e taxas podem variar consoante a data: o Booking.com mostra o total final antes de pagar.",
  da: "Skatter og gebyrer kan variere efter dato: Booking.com viser den endelige pris, før du betaler.",
};
const PN30: Record<Lang, string> = {
  en: "per night, 2 adults", es: "por noche, 2 adultos", de: "pro Nacht, 2 Erwachsene", fr: "par nuit, 2 adultes",
  it: "a notte, 2 adulti", pt: "por noite, 2 adultos", da: "pr. nat, 2 voksne",
};

// T30.21: the "Report an error" form links to the corrections policy (English page, the only one published)
const COR30: Record<Lang, string> = {
  en: "How we correct data", es: "Cómo corregimos los datos", de: "Wie wir Daten korrigieren", fr: "Comment nous corrigeons les données",
  it: "Come correggiamo i dati", pt: "Como corrigimos os dados", da: "Sådan retter vi data",
};

const CSS30 =
  ".btn,.bkb{transition:transform .12s ease}.btn:active,.bkb:active{transform:scale(.97)}" +
  ".btn.t30go{opacity:.85;cursor:progress}.btn.t30go::after{content:'';display:inline-block;width:.8em;height:.8em;margin-left:.45em;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;vertical-align:-.1em;animation:t30s .8s linear infinite}" +
  "@keyframes t30s{to{transform:rotate(360deg)}}" +
  "@media (prefers-reduced-motion:reduce){.btn,.bkb{transition:none}.btn:active,.bkb:active{transform:none}.btn.t30go::after{animation:none}}" +
  ".t30tx{display:block;margin-top:2px}.t30c{margin:6px 0 0;font-size:13px}" +
  // T30.44: long labels in the bottom bar ("Mejor calidad-precio", "Preis-Leistungs-Sieger") stayed on one line wider than
  // the button and spilled out of its left edge on phones; now they wrap inside the button, centred.
  ".sticky3 a{min-width:0;padding:0 4px}.sticky3 a>span{max-width:100%;text-align:center;overflow-wrap:anywhere}" +
  // T30.14 (axe, dark mode): white on the light gold Luxury button 1.9:1, "Add date" 2.3:1, "Price checked" 3.2:1 and the
  // "Our top 3" box of pools/gyms kept a light background under light text (1.04:1). All now pass AA.
  "@media (prefers-color-scheme:dark){.bkb.lux{color:#1a1405!important}.t3dp-btn.empty{color:#a3afbf}.trust .live{color:#5fd394}" +
  "aside.t3box{background:#1b2533!important;color:#ecf1f7}aside.t3box a{color:#8db8ff}" +
  ".hp5-chips>li{background:#243041!important;color:#ecf1f7}.hp-cmp [style*=fff6e5]{background:#3a2f12!important}.t3-social .fb{color:#8db8ff}}";

export function conv30(html: string): string {
  const L = ((html.match(/<html lang="([a-z]{2})/) || [])[1] || "en") as Lang;
  if (!TAX30[L]) return html;
  let out = html.replace("</head>", `<style>${CSS30}</style></head>`);
  // pick cards: "Reference rate" label gets "per night, 2 adults" (only once per card, only when it is not there already)
  out = out.replace(/<div class="price"><span>([^<]{2,60})<\/span>/g, (m, lab: string) =>
    /2\s/.test(lab) ? m : `<div class="price"><span>${lab} · ${PN30[L]}</span>`);
  // the note under each card price gets the line on taxes and fees
  out = out.replace(/<p class="cnote">([\s\S]*?)<\/p>/g, (_m, t: string) => `<p class="cnote">${t} <span class="t30tx">${TAX30[L]}</span></p>`);
  out = out.replace(/(<form data-report=[\s\S]*?<\/form>)/g, `$1<p class="t30c"><a href="/corrections"${L === "en" ? "" : ' hreflang="en"'}>${COR30[L]}</a></p>`);
  return out;
}
