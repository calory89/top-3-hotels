// Tanda 37 (8-dic-2026): accessibility and text quality v2. Applied to every origin page through mob28() (t28.ts).
// Found by tools/t37/a11y37.cjs (10 templates x en/es/de) and fixed here:
// - T37.23: targets under 24 px on desktop (back to top 23 px, "Report an error" 21 px, breadcrumb links 16 px, the
//   "For hotels" link in the badge box 13 px text, "On this page" links) get a 24 px box; inline links in text keep the WCAG exception.
// - T37.44: "Back to top" was <a href="#"> (a link to nowhere): now points at #main, which takes focus (tabindex -1).
// - T37.12: forced colours (Windows high contrast): badges, rings and chips keep a visible border, focus uses the system colour.
// - T37.11: smooth scrolling only when the visitor has not asked for reduced motion.
// - T37.48: print shows link targets for external links in the main text and keeps tables whole.
// - T37.7/T37.38: form errors in 7 languages under the field (aria-describedby), see JS37.
// - T37.39: "min" and "km" without <abbr> in the city summaries get one (title in the page language).
const ABBR: Record<string, [string, string]> = {
  en: ["minutes", "kilometres"], es: ["minutos", "kilómetros"], de: ["Minuten", "Kilometer"], fr: ["minutes", "kilomètres"],
  it: ["minuti", "chilometri"], pt: ["minutos", "quilómetros"], da: ["minutter", "kilometer"],
};
// T37.7/T37.38: form errors in the page language (the browser's own message follows the browser, not the page), shown under
// the field, linked with aria-describedby and cleared on input.
const ERR37: Record<string, [string, string]> = {
  en: ["Please fill in this field.", "Enter a valid email address."], es: ["Rellena este campo.", "Escribe un email válido."],
  de: ["Bitte füllen Sie dieses Feld aus.", "Bitte geben Sie eine gültige E-Mail-Adresse ein."], fr: ["Veuillez remplir ce champ.", "Saisissez une adresse e-mail valide."],
  it: ["Compila questo campo.", "Inserisci un indirizzo email valido."], pt: ["Preencha este campo.", "Introduza um email válido."], da: ["Udfyld dette felt.", "Skriv en gyldig e-mailadresse."],
};
const JS37 = (m: [string, string]) =>
  `(function(){var M=${JSON.stringify(m)};document.addEventListener('invalid',function(e){var el=e.target;if(!el||!el.validity)return;var t=el.validity.valueMissing?M[0]:el.validity.typeMismatch?M[1]:'';if(!t)return;el.setCustomValidity(t);el.setAttribute('aria-invalid','true');var id=(el.name||el.id||'f')+'-err37',p=document.getElementById(id);if(!p){p=document.createElement('span');p.id=id;p.className='ferr37';el.insertAdjacentElement('afterend',p);var d=el.getAttribute('aria-describedby');el.setAttribute('aria-describedby',(d?d+' ':'')+id)}p.textContent=t},true);document.addEventListener('input',function(e){var el=e.target;if(el&&el.setCustomValidity){el.setCustomValidity('');if(el.validity&&el.validity.valid){el.removeAttribute('aria-invalid');var p=document.getElementById((el.name||el.id||'f')+'-err37');if(p)p.textContent=''}}},true)})();`;
export const CSS37 =
  ".top23,.t15foot a,nav.crumbs a,.hp5-toc a,.forhotels p a{display:inline-flex;align-items:center;min-height:24px}" +
  "nav.crumbs a{min-width:24px}.ferr37{display:block;color:#b3261e;font-size:14px;margin-top:4px}@media (prefers-color-scheme:dark){.ferr37{color:#ffb4ab}}" +
  "html{scroll-behavior:auto}@media (prefers-reduced-motion:no-preference){html:focus-within{scroll-behavior:smooth}}" +
  "@media (forced-colors:active){.pill,.pricetag,.ring,.badge,.chips li,.ok,.cat,.tag{border:1px solid CanvasText;forced-color-adjust:auto}" +
  "a:focus-visible,button:focus-visible,summary:focus-visible,[tabindex]:focus-visible{outline:3px solid Highlight!important;outline-offset:2px}}" +
  "@media print{table{page-break-inside:avoid}h2,h3{page-break-after:avoid}.post a[href^=\"http\"]:after{content:\" (\" attr(href) \")\";font-size:11px;word-break:break-all}}";

export function a37(html: string): string {
  const L = (html.match(/<html lang="([a-z]{2})/) || [, "en"])[1] as string;
  const [mi, km] = ABBR[L] ?? ABBR["en"]!;
  let out = html
    .replace("</head>", `<style>${CSS37}</style><script>${JS37(ERR37[L] ?? ERR37["en"]!)}</script></head>`)
    // T37.4: a script sat inside the message <label> (before the textarea); it goes after the field
    .replace(/(<label[^>]*>[^<]*)(<script>[\s\S]*?<\/script>)(<textarea[\s\S]*?<\/textarea>)<\/label>/g, "$1$3</label>$2")
    .replace(/<a class="top23" href="#">/g, '<a class="top23" href="#main">');
  // T37.39: only inside the "In short" summary list, where numbers are followed by a bare unit
  out = out.replace(/(<section class="s23"[\s\S]*?<\/section>)/, (s) =>
    s.replace(/(\d)\s(km|min)(?=[\s,.<])/g, (_m, d: string, u: string) => `${d} <abbr title="${u === "km" ? km : mi}">${u}</abbr>`));
  return out;
}
