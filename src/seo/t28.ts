import { a37 } from "./t37"; // T37 (8-dic): a11y v2
// Tanda 28 (ronda 2, 8-dic-2026, programada 01:15): mobile, origin side only (the Worker is out of scope while W is en_curso).
// Client part in src/seo/t28-client.js (menu, picks dots, tables, cookie bar padding, 12 px notes, tap tooltips).
// Server part here, applied by page() in site.ts to every page:
//  T28.12 numeric keyboard on number fields (inputmode), T28.22 the three shared scripts load with defer,
//  T28.26 the language selector is announced in the page language, T28.5 body text at 16 px on phones (was 15.5 px).
import type { Lang } from "./i18n";

export const LANGL28: Record<Lang, string> = { en: "Language", es: "Idioma", de: "Sprache", fr: "Langue", it: "Lingua", pt: "Idioma", da: "Sprog" };

// T28.4: the last targets under 24 px found by tools/t28/mobile.cjs (back to top, country headings on /destinations,
// links in hotel-page boxes, tool selects, city links in comparison headers) get a 24 px (44 px where they stand alone) box.
const CSS28 =
  "@media (max-width:640px){body{font-size:16px}}" +
  "@media (max-width:900px){.top23{display:inline-flex;align-items:center;min-height:44px}.countries h2 a,nav.hp26-in a,.hp-badgebox a,main th a{display:inline-block;min-height:24px;min-width:24px;line-height:24px}.t19f select{min-height:44px}}";

// Cloudflare's email-decode script calls a.href.indexOf on every link; links inside SVG (the Worker's maps) have an
// SVGAnimatedString there and the script stopped with "o.href.indexOf is not a function" (smoke-browser failed on it).
const SVGFIX28 = "if(window.SVGAnimatedString&&!SVGAnimatedString.prototype.indexOf)SVGAnimatedString.prototype.indexOf=function(s){return String(this.baseVal).indexOf(s)};";

export function mob28(html: string): string {
  return a37(html)
    .replace("</head>", `<style>${CSS28}</style><script>${SVGFIX28}</script></head>`)
    .replace(/<input\b(?=[^>]*\btype="number")(?![^>]*\binputmode=)/g, (m) => `${m} inputmode="numeric"`)
    .replace(/<script src="(\/_t3\/js17\/[abc]\.[0-9a-f]{8}\.js)"><\/script>/g, '<script src="$1" defer></script>');
}
