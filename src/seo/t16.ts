/* Tanda 16 (26-nov-2026, programada 23:15): design system.
   T16.1 colour tokens, T16.41/T16.42 spacing and radius tokens, T16.10 one SVG icon sprite instead of emojis
   (same drawings as the top3-live Worker's t3x icons, so the site looks the same while the page no longer
   waits for JavaScript), fluid type, hover/active states, sticky table heads, empty states. */
/** T16.1: hex colours of the shared CSS, as tokens. Same value in light and dark (the dark theme keeps redefining --ink, --paper...). Generated from the CSS of /rome, 26-nov-2026; near-identical tints merged. */
export const HEX16: Record<string, string> = {"#fff":"c-white","#10213a":"c-navy","#d83b51":"c-coral","#eef2f8":"c-gray-95","#16202e":"c-blue-13","#0003":"c-black-a20","#ff6b7f":"c-red-71","#eef2f7":"c-gray-95","#dfe7f1":"c-blue-91","#1f7a5a":"c-green","#0004":"c-black-a27","#e3e7ee":"c-gray-91","#4a5566":"c-blue-35","#141c28":"c-blue-12","#13417a":"c-blue","#000":"c-black","#f1f3f6":"c-gray-95-3","#2a3647":"c-blue-22","#0b1220":"c-blue-8","#e8eef6":"c-gray-94","#fffffff2":"c-white-a95","#b8860b":"c-amber-38","#e3c26a":"c-amber-65","#9a6b00":"c-gold","#ffffffe6":"c-white-a90","#9a6f0a":"c-gold","#ddd":"c-gray-87","#7a8594":"c-gray-53","#eef1f5":"c-gray-95","#ff4d64":"c-red-65","#233041":"c-blue-20","#08111e99":"c-blue-7-a60","#08111ea6":"c-blue-7-a65","#08111ee0":"c-blue-7-a88","#0006":"c-black-a40","#10213a12":"c-navy-a7","#10213a1f":"c-navy-a12","#525d6b":"c-slate","#000a":"c-black-a67","#b87737":"c-amber-47","#05090fe6":"c-gray-4-a90","#05090fb3":"c-gray-4-a70","#0007":"c-black-a47","#fffffff0":"c-white-a94","#ffffff40":"c-white-a25","#ff8a9a":"c-red-77","#c9971c":"c-amber-45","#167a4a":"c-green-28","#1fa463":"c-green-38","#1fa46333":"c-green-38-a20","#fff3e0":"c-amber-94","#9a4a00":"c-amber-30","#fff3":"c-white-a20","#eee":"c-gray-93","#1877f2":"c-blue-52","#1259c3":"c-blue-42","#4f5b6b":"c-blue-36","#9aa3af":"c-gray-65","#c3c9d2":"c-gray-79","#fde8eb":"c-red-95","#fdf1f3":"c-gray-97","#e9b9c1":"c-red-82","#1f2a3a":"c-blue-17","#3a2230":"c-violet-18","#22303f":"c-blue-19","#111":"c-gray-7","#555":"c-gray-33","#6a4c93":"c-violet-44","#c6a8ff":"c-violet-83","#0b112299":"c-blue-9-a60","#e8344d":"c-red-56","#a8b3c1":"c-blue-71","#8fb8ff":"c-blue-78","#131b27":"c-blue-12","#cfd8e6":"c-blue-86","#3a4a63":"c-blue-31","#0b1122":"c-blue-8","#ff4d6433":"c-red-65-a20","#f5f3ef":"c-gray-95-warm","#0f3d2e":"c-green-15","#7a3d00":"c-amber-24","#ffd27a":"c-amber-74","#ccc":"c-gray-80","#666":"c-gray-40","#d6dbe3":"c-gray-86","#15603f":"c-green-23","#a8213a":"c-red-39","#e3b55a":"c-amber-62","#e5e8ee":"c-gray-91","#fff6e5":"c-amber-95","#eef3fa":"c-gray-95"};
export const TOK16 = ":root{--c-coral-aa:#c3304a;--c-gold-lt:#f3dc96;--c-gold-md:#d9b350;--c-amber-24:#7a3d00;--c-amber-30:#9a4a00;--c-amber-38:#b8860b;--c-amber-45:#c9971c;--c-amber-47:#b87737;--c-amber-62:#e3b55a;--c-amber-65:#e3c26a;--c-amber-74:#ffd27a;--c-amber-94:#fff3e0;--c-amber-95:#fff6e5;--c-black:#000;--c-black-a20:#0003;--c-black-a27:#0004;--c-black-a40:#0006;--c-black-a47:#0007;--c-black-a67:#000a;--c-blue:#13417a;--c-blue-12:#141c28;--c-blue-13:#16202e;--c-blue-17:#1f2a3a;--c-blue-19:#22303f;--c-blue-20:#233041;--c-blue-22:#2a3647;--c-blue-31:#3a4a63;--c-blue-35:#4a5566;--c-blue-36:#4f5b6b;--c-blue-42:#1259c3;--c-blue-52:#1877f2;--c-blue-7-a60:#08111e99;--c-blue-7-a65:#08111ea6;--c-blue-7-a88:#08111ee0;--c-blue-71:#a8b3c1;--c-blue-78:#8fb8ff;--c-blue-8:#0b1220;--c-blue-86:#cfd8e6;--c-blue-9-a60:#0b112299;--c-blue-91:#dfe7f1;--c-coral:#d83b51;--c-gold:#9a6b00;--c-gray-33:#555;--c-gray-4-a70:#05090fb3;--c-gray-4-a90:#05090fe6;--c-gray-40:#666;--c-gray-53:#7a8594;--c-gray-65:#9aa3af;--c-gray-7:#111;--c-gray-79:#c3c9d2;--c-gray-80:#ccc;--c-gray-86:#d6dbe3;--c-gray-87:#ddd;--c-gray-91:#e3e7ee;--c-gray-93:#eee;--c-gray-94:#e8eef6;--c-gray-95:#eef2f8;--c-gray-95-3:#f1f3f6;--c-gray-95-warm:#f5f3ef;--c-gray-97:#fdf1f3;--c-green:#1f7a5a;--c-green-15:#0f3d2e;--c-green-23:#15603f;--c-green-28:#167a4a;--c-green-38:#1fa463;--c-green-38-a20:#1fa46333;--c-navy:#10213a;--c-navy-a12:#10213a1f;--c-navy-a7:#10213a12;--c-red-39:#a8213a;--c-red-56:#e8344d;--c-red-65:#ff4d64;--c-red-65-a20:#ff4d6433;--c-red-71:#ff6b7f;--c-red-77:#ff8a9a;--c-red-82:#e9b9c1;--c-red-95:#fde8eb;--c-slate:#525d6b;--c-violet-18:#3a2230;--c-violet-44:#6a4c93;--c-violet-83:#c6a8ff;--c-white:#fff;--c-white-a20:#fff3;--c-white-a25:#ffffff40;--c-white-a90:#ffffffe6;--c-white-a94:#fffffff0;--c-white-a95:#fffffff2;}";

/** T16.42: every border-radius of the shared CSS (12 values in the T15 inventory) as a token. */
const RAD16: Record<string, string> = { "3px": "r-1", "5px": "r-2", "6px": "r-2b", "9px": "r-3", "10px": "r-4", "12px": "r-5", "14px": "r-6", "16px": "r-7", "18px": "r-8", "20px": "r-9", "22px": "r-10", "26px": "r-11", "999px": "r-pill" };
/** T16.41: spacing scale of 4 and 8. */
const SP16: Record<string, string> = { "4px": "s-1", "8px": "s-2", "12px": "s-3", "16px": "s-4", "24px": "s-6", "32px": "s-8" };
/** T16.35: 11 near-duplicate shadows folded into 4 elevations. */
const SH16: Record<string, string> = {
  "0 2px 10px var(--c-black-a20)": "sh-1", "0 3px 12px var(--c-black-a20)": "sh-1", "0 4px 14px var(--c-black-a20)": "sh-1",
  "0 4px 14px var(--c-black-a27)": "sh-2", "0 8px 24px var(--c-black-a27)": "sh-2",
  "0 10px 30px var(--c-black-a20)": "sh-3", "0 12px 32px rgba(0,0,0,.14)": "sh-3", "0 18px 40px rgba(0,0,0,.18)": "sh-3", "0 18px 50px var(--c-black-a27)": "sh-3",
  "0 30px 80px var(--c-black-a47)": "sh-4", "0 30px 80px rgba(0,0,0,.35)": "sh-4",
};
export const ROOT16 =
  TOK16.slice(0, -1) +
  Object.entries(RAD16).map(([v, k]) => `--${k}:${v};`).join("") +
  Object.entries(SP16).map(([v, k]) => `--${k}:${v};`).join("") +
  "--sh-1:0 3px 12px #0003;--sh-2:0 6px 20px #0004;--sh-3:0 14px 40px #0000002e;--sh-4:0 30px 80px #0000005a}";

const memo16 = new Map<string, string>();
/** Rewrites a block of CSS so colours, radii and gaps point at the tokens. Values stay the same, so nothing moves. */
export function tok16(css: string): string {
  const hit = memo16.get(css);
  if (hit != null) return hit;
  // keep the token definitions themselves (:root{...}) as they are
  const parts = css.split(/(:root\s*\{[^}]*\})/);
  const out = parts
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/(?<=[:\s,(])#([0-9a-fA-F]{3,8})(?=[;\s,)}!])/g, (m) => (HEX16[m.toLowerCase()] ? `var(--${HEX16[m.toLowerCase()]})` : m))
            .replace(/border-radius:(\d+px)(?=[;}!])/g, (m, v: string) => (RAD16[v] ? `border-radius:var(--${RAD16[v]})` : m))
            .replace(/box-shadow:([^;}!]+)/g, (m, v: string) => (SH16[v.trim()] ? `box-shadow:var(--${SH16[v.trim()]})` : m))
            .replace(/([;{]gap:)(\d+px)(?=[;}!])/g, (m, a: string, v: string) => (SP16[v] ? `${a}var(--${SP16[v]})` : m)),
    )
    .join("");
  if (memo16.size < 64) memo16.set(css, out);
  return out;
}

const I16: Record<string, string> = {"map":"<path d=\"M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3z\"/><path d=\"M9 3v15M15 6v15\"/>","search":"<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/>","heart":"<path d=\"M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 12 5a5.5 5.5 0 0 0-10 3.5c0 2.3 1.5 4 3 5.5l7 7z\"/>","shuffle":"<path d=\"M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5\"/>","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/>","waves":"<path d=\"M2 7c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 13c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 19c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2\"/>","paw":"<circle cx=\"11\" cy=\"4.5\" r=\"2\"/><circle cx=\"18\" cy=\"8\" r=\"2\"/><circle cx=\"4\" cy=\"8\" r=\"2\"/><path d=\"M8 14a4 4 0 0 1 7 0l2 3a3 3 0 0 1-3 4H9a3 3 0 0 1-3-4z\"/>","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8\"/>","sparkles":"<path d=\"M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z\"/><path d=\"M19 16v4M17 18h4\"/>","up":"<path d=\"M7 10v11M15 5.9 14 10h5.8a2 2 0 0 1 2 2.3l-1.4 7a2 2 0 0 1-2 1.7H7V10l4.3-7.4A2 2 0 0 1 15 4z\"/>","down":"<g transform=\"rotate(180 12 12)\"><path d=\"M7 10v11M15 5.9 14 10h5.8a2 2 0 0 1 2 2.3l-1.4 7a2 2 0 0 1-2 1.7H7V10l4.3-7.4A2 2 0 0 1 15 4z\"/></g>","camera":"<path d=\"M14.5 4h-5L7.5 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.5z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>","mail":"<rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/><path d=\"m22 7-10 6L2 7\"/>","crown":"<path d=\"M2 19h20M3 7l5 5 4-7 4 7 5-5-2 11H5z\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20\"/>","coffee":"<path d=\"M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z\"/><path d=\"M6 2v2M10 2v2M14 2v2\"/>","flame":"<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.1.1 1.6 1.2 2.6 2.5 2.6z\"/>","plane":"<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z\"/>","mic":"<rect x=\"9\" y=\"2\" width=\"6\" height=\"12\" rx=\"3\"/><path d=\"M19 10a7 7 0 0 1-14 0M12 17v5\"/>","pin":"<path d=\"M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z\"/><circle cx=\"12\" cy=\"9.5\" r=\"2.5\"/>","train":"<rect x=\"5\" y=\"3\" width=\"14\" height=\"14\" rx=\"3\"/><path d=\"M5 11h14M9 21l1.5-4M15 21l-1.5-4\"/>","clipboard":"<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 4V3h6v1M9 10h6M9 14h6M9 18h3\"/>","flag":"<path d=\"M5 21V4h11l-2 4 2 4H5\"/>","wifi":"<path d=\"M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19h.01\"/>","snow":"<path d=\"M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.5l3 2 3-2M9 20.5l3-2 3 2\"/>","bell":"<path d=\"M3 19h18M12 7a7 7 0 0 0-7 7v5h14v-5a7 7 0 0 0-7-7zM12 4v3\"/>","print":"<path d=\"M6 9V3h12v6M6 18H4v-7h16v7h-2\"/><rect x=\"6\" y=\"14\" width=\"12\" height=\"7\"/>"};
const E16: Record<string, string> = {"🗺":"map","🔍":"search","♡":"heart","♥":"heart*","🎲":"shuffle","🏖":"sun","🏊":"waves","🐾":"paw","👨":"users","💆":"sparkles","👍":"up","👎":"down","📸":"camera","✉":"mail","♛":"crown","🌐":"globe","🍳":"coffee","🔥":"flame","✈":"plane","🎤":"mic","📷":"camera","📍":"pin","🚆":"train","📋":"clipboard","⚑":"flag","📶":"wifi","❄":"snow","🛎":"bell","🖨":"print","👧":"users","👩":"users"};
const RE16 = /(\u{1F468}(?:\u200D[\u{1F466}-\u{1F469}])+|[\u{1F5FA}\u{1F50D}\u2661\u2665\u{1F3B2}\u{1F3D6}\u{1F3CA}\u{1F43E}\u{1F486}\u{1F44D}\u{1F44E}\u{1F4F8}\u2709\u265B\u{1F310}\u{1F373}\u{1F525}\u2708\u{1F3A4}\u{1F4F7}\u{1F4CD}\u{1F686}\u{1F4CB}\u2691\u{1F4F6}\u2744\u{1F6CE}\u{1F5A8}\u{1F467}\u{1F469}])\uFE0F?[ \u00A0]?/gu;
const SKIP16 = /^(script|style|textarea|option|title|noscript|svg)$/i;

/** T16.10/T16.45: emojis in the page text become <svg><use> icons from one sprite at the top of <body>. */
export function icons16(doc: string): string {
  const b = doc.indexOf("<body");
  if (b < 0) return doc;
  const used = new Set<string>();
  let skip = 0;
  let skipTag = "";
  let body = doc.slice(b).replace(/(<[^>]*>)|([^<]+)/g, (m, tag: string | undefined, text: string | undefined) => {
    if (tag) {
      const t = /^<(\/?)([a-zA-Z0-9]+)/.exec(tag);
      if (t) {
        const name = t[2]!.toLowerCase();
        if (!skip && !t[1] && SKIP16.test(name) && !tag.endsWith("/>")) { skip = 1; skipTag = name; }
        else if (skip && t[1] && name === skipTag) { skip = 0; skipTag = ""; }
      }
      // T17.47/T17.8: every image decodes off the main thread; lazy ones also ask for low priority
      if (!skip && tag.startsWith("<img")) {
        let g = tag;
        if (!/\bdecoding=/.test(g)) g = g.replace("<img", '<img decoding="async"');
        if (/\bloading="lazy"/.test(g) && !/\bfetchpriority=/.test(g)) g = g.replace("<img", '<img fetchpriority="low"');
        return g;
      }
      return tag;
    }
    if (skip || !text) return m;
    RE16.lastIndex = 0;
    if (!RE16.test(text)) return text;
    RE16.lastIndex = 0;
    return text.replace(RE16, (_s, ch: string) => {
      let k = E16[ch.codePointAt(0) === 0x1f468 ? "\u{1F468}" : ch] ?? "";
      const f = k.endsWith("*");
      k = k.replace("*", "");
      if (!I16[k]) return _s;
      used.add(k);
      return `<span class="t3i-w${f ? " f" : ""}" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#t3i-${k}"/></svg></span>`;
    });
  });
  if (!used.size) return doc.slice(0, b) + body;
  const sprite = `<svg class="t16sp" width="0" height="0" aria-hidden="true" focusable="false"><defs>${[...used].map((k) => `<symbol id="t3i-${k}" viewBox="0 0 24 24">${I16[k]}</symbol>`).join("")}</defs></svg>`;
  // T32.45: the filter sprite (filters.ts) also defines some of these ids (t3i-plane): the first one in the page already won,
  // so the later duplicate is dropped and every id appears once.
  for (const k of used) body = body.replace(new RegExp(`<symbol id="t3i-${k}" [^>]*>(?:(?!</symbol>).)*</symbol>`, "s"), "");
  return doc.slice(0, b) + body.replace(/(<body[^>]*>)/, `$1${sprite}`);
}

/** Shared CSS of tanda 16. */
export const CSS16 = `
.t16sp{position:absolute;width:0;height:0;overflow:hidden}
.t3i-w{display:inline-flex;vertical-align:-.16em;margin-right:.4em}
.t3i-w svg{width:1.05em;height:1.05em;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.t3i-w.f svg{fill:currentColor}
.t3i-w:only-child,a.tbtn>.t3i-w:first-child{margin-right:0}
:where(main) :where(p,li,dd){font-size:clamp(16px,15.4px + .2vw,17.5px)}
:where(h3){font-size:clamp(17px,16px + .35vw,20px);line-height:1.25}
:where(main) :where(h1){font-size:clamp(30px,22px + 2.6vw,58px)}
:where(main) :where(h2){font-size:clamp(23px,19px + 1.2vw,36px)}
h3.serif,.faq dt{font-family:var(--sans);letter-spacing:-.01em}
:where(a.btn,.btn,a.cta,button.btn,.bk,a.go){transition:filter .15s,transform .15s,box-shadow .15s}
:where(a.btn,.btn,a.cta,button.btn,.bk,a.go):hover{filter:brightness(1.06)}
:where(a.btn,.btn,a.cta,button.btn,.bk,a.go,.tbtn,.chip):active{transform:translateY(1px);filter:brightness(.96)}
:where(.card,.hcard):hover{box-shadow:var(--shadow)}
.card.value .badge span:first-child{background:var(--c-coral-aa)}.badge .pick{color:var(--c-coral-aa)}
.card.lux .badge span:first-child{background:linear-gradient(135deg,var(--c-amber-65),var(--c-gold-lt) 50%,var(--c-gold-md))}
td.t16t{background:linear-gradient(90deg,hsl(var(--h) 85% 55% / .28) var(--t),transparent var(--t));font-variant-numeric:tabular-nums}
.t16chs{display:flex;flex-wrap:wrap;gap:10px 28px;margin:14px 0 0}.t16chs .note{flex:1 1 100%;margin:0}.t16ch{margin:0;flex:1 1 300px;max-width:470px}.t16ch figcaption{font-size:13px;font-weight:600;color:var(--muted);margin:0 0 4px}.t16ch svg{width:100%;height:auto;overflow:visible}.t16ch text{font:12.5px var(--sans);fill:var(--ink)}.t16ch .v{font-weight:700}
html body header.top nav{gap:clamp(8px,1.2vw,18px)!important}
.t16map{margin:16px 0;padding:10px;border:1px solid var(--line);border-radius:var(--r-7);background:var(--soft)}.t16map svg{width:100%;height:auto;max-height:420px;overflow:visible}.t16map circle{fill:var(--value);stroke:var(--card);stroke-width:1.5}.t16map a:hover circle,.t16map a:focus circle{fill:var(--ink)}.t16map text{font:600 12px var(--sans);fill:var(--ink);paint-order:stroke;stroke:var(--soft);stroke-width:3px}.t16map figcaption{font-size:13px;color:var(--muted);margin-top:4px}
.t16clr{flex:1 1 100%;margin:8px 0 0}
@media (min-width:981px){footer .cols{grid-template-columns:1.6fr repeat(5,1fr)}}@media (min-width:621px) and (max-width:980px){footer .cols{grid-template-columns:repeat(3,1fr)}footer .cols>div:first-child{grid-column:1/-1}}
@media (max-width:1600px){html:is([lang^=fr],[lang^=it],[lang^=pt],[lang^=da],[lang^=de]) header nav>a.hide-md{display:none!important}}
@media (max-width:1180px){html:is([lang^=fr],[lang^=it],[lang^=pt]) header nav>a[href$="/guides"]{display:none!important}}
.t16empty{margin:14px 0;padding:14px 16px;border:1px dashed var(--line);border-radius:var(--r-5);color:var(--muted);background:var(--soft)}
@media (min-width:900px){.tablewrap{max-height:78vh;overflow:auto}.tablewrap thead th,.tablewrap tr:first-child>th{position:sticky;top:0;z-index:1;background:var(--card)}}
@media print{.tablewrap{max-height:none!important;overflow:visible!important}}
`;

/** T16.25: footer column titles (Destinations, Filters, Data) and two filter hubs. */
export const FT16: Record<string, [string, string, string, string, string]> = {
  en: ["Destinations", "Filters", "Data", "Hotels by price", "Coastal cities"],
  es: ["Destinos", "Filtros", "Datos", "Hoteles por precio", "Ciudades de costa"],
  de: ["Reiseziele", "Filter", "Daten", "Hotels nach Preis", "Städte an der Küste"],
  fr: ["Destinations", "Filtres", "Données", "Hôtels par prix", "Villes côtières"],
  it: ["Destinazioni", "Filtri", "Dati", "Hotel per prezzo", "Città costiere"],
  pt: ["Destinos", "Filtros", "Dados", "Hotéis por preço", "Cidades costeiras"],
  da: ["Destinationer", "Filtre", "Data", "Hoteller efter pris", "Kystbyer"],
};

const CH16: Record<string, [string, string, string]> = {
  en: ["Guest score on Booking.com (out of 10)", "Distance to the centre (km)", "Same figures as the table above."],
  es: ["Nota de los huéspedes en Booking.com (sobre 10)", "Distancia al centro (km)", "Las mismas cifras que la tabla de arriba."],
  de: ["Gästebewertung auf Booking.com (von 10)", "Entfernung zum Zentrum (km)", "Dieselben Zahlen wie in der Tabelle oben."],
  fr: ["Note des clients sur Booking.com (sur 10)", "Distance du centre (km)", "Les mêmes chiffres que le tableau ci-dessus."],
  it: ["Voto degli ospiti su Booking.com (su 10)", "Distanza dal centro (km)", "Gli stessi dati della tabella qui sopra."],
  pt: ["Nota dos hóspedes no Booking.com (de 10)", "Distância ao centro (km)", "Os mesmos números da tabela acima."],
  da: ["Gæstebedømmelse på Booking.com (ud af 10)", "Afstand til centrum (km)", "De samme tal som i tabellen ovenfor."],
};
const LOC16: Record<string, string> = { en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT", pt: "pt-PT", da: "da-DK" };
const COL16: Record<string, string> = { budget: "var(--budget)", value: "var(--value)", lux: "var(--lux)" };

/** T16.13: two small SVG bar charts (guest score and distance) under the comparison table. Drawn from the same numbers. */
export function chart16(rows: [string, string, number | undefined][], dist: number[] | null, L: string): string {
  const t = CH16[L] ?? CH16["en"]!;
  const f1 = (n: number) => n.toLocaleString(LOC16[L] ?? "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const one = (title: string, vals: (number | undefined)[], max: number) => {
    if (vals.filter((v) => v != null && isFinite(v)).length < 2) return "";
    const H = rows.length * 30 + 4;
    const bars = rows
      .map(([lab, k], i) => {
        const v = vals[i];
        const w = v == null || !isFinite(v) ? 0 : Math.max(2, Math.round((v / max) * 300));
        return `<text x="0" y="${i * 30 + 19}" class="l">${lab.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text><rect x="110" y="${i * 30 + 6}" width="${w}" height="18" rx="4" style="fill:${COL16[k] ?? "var(--ink)"}"/><text x="${116 + w}" y="${i * 30 + 19}" class="v">${v == null ? "–" : f1(v)}</text>`;
      })
      .join("");
    return `<figure class="t16ch"><figcaption>${title}</figcaption><svg viewBox="0 0 460 ${H}" width="460" height="${H}" aria-hidden="true" focusable="false">${bars}</svg></figure>`;
  };
  const a = one(t[0], rows.map((r) => r[2]), 10);
  const b = dist ? one(t[1], dist, Math.max(...dist, 1)) : "";
  return a || b ? `<div class="t16chs">${a}${b}<p class="note">${t[2]}</p></div>` : "";
}

const MP16: Record<string, (c: string, n: number) => string> = {
  en: (c, n) => `Map of the ${n} cities in ${c} with a top 3`,
  es: (c, n) => `Mapa de las ${n} ciudades de ${c} con top 3`,
  de: (c, n) => `Karte der ${n} Städte in ${c} mit Top 3`,
  fr: (c, n) => `Carte des ${n} villes de ${c} avec un top 3`,
  it: (c, n) => `Mappa delle ${n} città di ${c} con una top 3`,
  pt: (c, n) => `Mapa das ${n} cidades de ${c} com top 3`,
  da: (c, n) => `Kort over de ${n} byer i ${c} med top 3`,
};
const ex16 = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** T16.16: country header map. One dot per city from its coordinates (equirectangular, scaled by latitude); each dot links to the city. */
export function countryMap16(cities: { slug: string; name: string; lat: number; lng: number; href: string; w?: number }[], cname: string, L: string): string {
  const pts = cities.filter((c) => isFinite(c.lat) && isFinite(c.lng));
  if (pts.length < 2) return "";
  const lat0 = pts.reduce((a, c) => a + c.lat, 0) / pts.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const xs = pts.map((c) => c.lng * k), ys = pts.map((c) => -c.lat);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const span = Math.max(x1 - x0, y1 - y0, 0.5);
  const W = 640, pad = 24;
  const sc = (W - 2 * pad) / span;
  const w = Math.round((x1 - x0) * sc + 2 * pad), h = Math.max(120, Math.round((y1 - y0) * sc + 2 * pad));
  const cx = (i: number) => Math.round(((xs[i]! - x0) * sc + pad + (W - w) / 2) * 10) / 10;
  const cy = (i: number) => Math.round(((ys[i]! - y0) * sc + pad) * 10) / 10;
  // label the biggest cities (most hotels to choose from) that do not crowd an earlier label
  const order = pts.map((_c, i) => i).sort((a, b) => (pts[b]!.w ?? 0) - (pts[a]!.w ?? 0));
  const lab = new Set<string>();
  const placed: [number, number][] = [];
  for (const i of order) {
    if (lab.size >= 10) break;
    if (placed.some(([x, y]) => Math.abs(x - cx(i)) < 90 && Math.abs(y - cy(i)) < 18)) continue;
    placed.push([cx(i), cy(i)]);
    lab.add(pts[i]!.slug);
  }
  const dots = pts
    .map((c, i) => `<a href="${ex16(c.href)}"><title>${ex16(c.name)}</title><circle cx="${cx(i)}" cy="${cy(i)}" r="${lab.has(c.slug) ? 5 : 3.5}"/>${lab.has(c.slug) ? `<text x="${cx(i) + 8}" y="${cy(i) + 4}">${ex16(c.name)}</text>` : ""}</a>`)
    .join("");
  const t = (MP16[L] ?? MP16["en"]!)(cname, pts.length);
  return `<figure class="t16map"><svg viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="group" aria-label="${ex16(t)}">${dots}</svg><figcaption>${ex16(t)}</figcaption></figure>`;
}

/** T16.29: "clear all" on /saved. */
export const CLR16: Record<string, string> = { en: "Clear all", es: "Vaciar todo", de: "Alle entfernen", fr: "Tout effacer", it: "Svuota tutto", pt: "Limpar tudo", da: "Ryd alle" };
