// Tanda 17 (rendimiento), retoma del 27-nov-2026: helpers shared by the page shell in site.ts.

/** FNV-1a 32-bit hash as 8 hex chars (sync, no crypto needed in the isolate). */
export function hash17(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** T17.23: drop earlier exact copies of a top-level CSS block (rule or @-block); the last copy keeps its place, so the cascade does not change. */
export function dedupeCss17(css: string): string {
  const blocks: string[] = [];
  let depth = 0, start = 0, q = "";
  for (let i = 0; i < css.length; i++) {
    const c = css[i]!;
    if (q) { if (c === "\\") { i++; continue; } if (c === q) q = ""; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === "/" && css[i + 1] === "*") { const e = css.indexOf("*/", i + 2); i = e < 0 ? css.length : e + 1; continue; }
    if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth === 0) { blocks.push(css.slice(start, i + 1)); start = i + 1; } }
    else if (c === ";" && depth === 0) { blocks.push(css.slice(start, i + 1)); start = i + 1; }
  }
  if (depth !== 0) return css; // unbalanced: leave untouched
  if (start < css.length) blocks.push(css.slice(start));
  const norm = blocks.map((b) => b.trim());
  const last = new Map<string, number>();
  norm.forEach((b, i) => { if (b && !b.startsWith("@import") && !b.startsWith("@charset")) last.set(b, i); });
  return norm.filter((b, i) => b && (last.get(b) === undefined || last.get(b) === i)).join("\n");
}

/** T17.45: light CSS minifier (comments and spaces around punctuation; strings and url() kept). */
export function minCss17(css: string): string {
  const keep: string[] = [];
  const s = css
    .replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|url\([^)]*\))/g, (m) => { keep.push(m); return `\u0000${keep.length - 1}\u0000`; })
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,>])\s*/g, "$1")
    .replace(/:\s+/g, ":")
    .replace(/;}/g, "}")
    .trim();
  return s.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => keep[Number(i)]!);
}

/** T17.45: collapse blank lines and indentation between tags outside pre, textarea, script and style. */
export function minHtml17(h: string): string {
  const keep: string[] = [];
  return h
    .replace(/<(pre|textarea|script|style)\b[\s\S]*?<\/\1>/gi, (m) => { keep.push(m); return `\u0001${keep.length - 1}\u0001`; })
    .replace(/>[ \t]*\n[\s]*</g, ">\n<")
    .replace(/\n{2,}/g, "\n")
    .replace(/\u0001(\d+)\u0001/g, (_m, i: string) => keep[Number(i)]!);
}

/** T17.7: preload the first high-priority image of the body (the LCP photo) with its srcset. */
export function lcpPreload17(body: string): string {
  const m = body.match(/<img\b[^>]*\bfetchpriority="high"[^>]*>/);
  if (!m) return "";
  const tag = m[0];
  const a = (n: string) => tag.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1];
  const src = a("src");
  if (!src || src.startsWith("data:")) return "";
  const ss = a("srcset"), sz = a("sizes");
  return `<link rel="preload" as="image" href="${src}"${ss ? ` imagesrcset="${ss}"` : ""}${ss && sz ? ` imagesizes="${sz}"` : ""} fetchpriority="high">`;
}

/** T17.36: prefetch same-site pages on hover or focus (moderate), never redirects, APIs or tools. */
export const SPEC17 = `<script type="speculationrules">${JSON.stringify({
  prefetch: [{ source: "document", where: { and: [{ href_matches: "/*" }, { not: { href_matches: ["/go/*", "/api/*", "/_t3/*", "/out/*", "/random", "/saved", "/*\\?*", "/*.xml", "/*.csv", "/*.json", "/*.pdf"] } }, { not: { selector_matches: "[rel~=nofollow],[download],[target=_blank]" } }] }, eagerness: "moderate" }],
})}</script>`;

/** T17.1: country and list pages: cards below the fold skip layout and paint until near the viewport. */
export const CSS17 = `.tiles>*:nth-child(n+13),.areas>*:nth-child(n+13),.clist>li:nth-child(n+25){content-visibility:auto;contain-intrinsic-size:auto 260px}
footer{content-visibility:auto;contain-intrinsic-size:auto 520px}`;

/** T16.40: per-city hero tint from the slug, darkened until white text passes 4.5:1. */
export function heroTint16(slug: string): { bg: string; ratio: number } {
  const h = parseInt(hash17(slug).slice(0, 4), 16) % 360;
  let l = 32;
  const lum = (r: number, g: number, b: number) => { const f = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const rgb = (H: number, S: number, Lg: number) => { S /= 100; Lg /= 100; const k = (n: number) => (n + H / 30) % 12; const a = S * Math.min(Lg, 1 - Lg); const f = (n: number) => Lg - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [255 * f(0), 255 * f(8), 255 * f(4)] as [number, number, number]; };
  let ratio = 0;
  for (; l >= 10; l -= 2) { const [r, g, b] = rgb(h, 35, l); ratio = 1.05 / (lum(r, g, b) + 0.05); if (ratio >= 4.5) break; }
  return { bg: `hsl(${h} 35% ${l}%)`, ratio: Math.round(ratio * 100) / 100 };
}

/** T16.17: one look for breadcrumbs, chips, tables and FAQ in every template (the shell adds the c16-* classes). */
export const CSS16B = `.c16-crumbs{font-size:13px;line-height:1.5;color:var(--c-slate)}@media (prefers-color-scheme:dark){.c16-crumbs{color:var(--muted)}}@media (max-width:820px){input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{font-size:16px!important}}.t12ll,.t15meth{display:inline-block;min-height:24px;line-height:24px}.t19ck input{width:24px;height:24px;vertical-align:middle}.c16-crumbs a{color:inherit;text-underline-offset:3px}
.c16-chips{display:flex;flex-wrap:wrap;gap:8px}.c16-chips>a,.c16-chips>span,.c16-chips>button{border-radius:999px;min-height:32px;display:inline-flex;align-items:center}
.c16-table{border-collapse:collapse;font-variant-numeric:tabular-nums}.c16-table th{text-align:start}
.c16-faq>summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}
.hp16-g{position:relative}.hp16-g>.hp16-a{display:none}
@media (min-width:760px) and (hover:hover){.hp16-g>.hp16-a{display:flex;position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;align-items:center;justify-content:center;font-size:26px;line-height:1;background:var(--c-white-a90);color:var(--c-navy);box-shadow:0 2px 10px var(--c-black-a27);cursor:pointer;z-index:2}.hp16-g>.hp16-p{left:12px}.hp16-g>.hp16-n{right:12px}.hp16-g>.hp16-a:focus-visible{outline:3px solid var(--c-coral);outline-offset:2px}}
.hp16-side{display:none}
@media (min-width:1100px){.hp16-side{display:block;position:fixed;right:20px;bottom:20px;width:260px;padding:14px 16px;border-radius:16px;background:var(--c-white);color:var(--c-navy);box-shadow:0 8px 28px var(--c-black-a27);z-index:40;transition:opacity .2s,transform .2s}.hp16-side[hidden]{display:none}.hp16-side b{display:block;font-size:15px;margin-bottom:2px}.hp16-side small{display:block;color:var(--c-slate);margin-bottom:10px}.hp16-side .hp-cta{display:block;text-align:center;margin:0}.hp16-side .x{position:absolute;top:6px;right:8px;border:0;background:none;font-size:18px;cursor:pointer;color:var(--c-slate);min-width:32px;min-height:32px}}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .hp16-side{background:var(--c-blue-13);color:var(--c-gray-94)}}
.vh16{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}\n@media (forced-colors:active){.btn,.hp-cta,.bkb,.tbtn,.hp16-a,.hp16-side,.sc16,.c16-chips>a{border:1px solid ButtonText;forced-color-adjust:auto}.hero:after{background:none}.hero{background:Canvas}}\nfooter h2.fh{font:600 12px/1 var(--sans);letter-spacing:1.2px;text-transform:uppercase;color:var(--ink);margin:4px 0 12px}
.hero[style*="--hero16"]{background:var(--hero16)}@supports (background:color-mix(in srgb,red 50%,transparent)){.hero[style*="--hero16"]:after{background:linear-gradient(180deg,color-mix(in srgb,var(--hero16) 60%,transparent) 0%,color-mix(in srgb,var(--hero16) 65%,transparent) 45%,color-mix(in srgb,var(--hero16) 90%,transparent) 100%)}}`;

/** T16.24 and T16.39: arrows on the hotel photo (desktop) and a side booking card that shows while no other booking button is on screen. */
export const JS16B = `(function(){var L=document.documentElement.lang||'en',W={en:['Previous photo','Next photo','Close'],es:['Foto anterior','Foto siguiente','Cerrar'],de:['Vorheriges Foto','Nächstes Foto','Schließen'],fr:['Photo précédente','Photo suivante','Fermer'],it:['Foto precedente','Foto successiva','Chiudi'],pt:['Foto anterior','Foto seguinte','Fechar'],da:['Forrige foto','Næste foto','Luk']},w=W[L.slice(0,2)]||W.en;
var h=document.querySelector('img.hp-hero'),bs=[].slice.call(document.querySelectorAll('.hp5-th [data-hpth]'));if(h&&bs.length>1&&h.parentNode){var g=document.createElement('div');g.className='hp16-g';h.parentNode.insertBefore(g,h);g.appendChild(h);[0,1].forEach(function(i){var b=document.createElement('button');b.type='button';b.className='hp16-a '+(i?'hp16-n':'hp16-p');b.setAttribute('aria-label',w[i]);b.textContent=i?'\\u203a':'\\u2039';b.addEventListener('click',function(){var c=0;bs.forEach(function(x,k){if(x.getAttribute('aria-current')==='true')c=k});bs[(c+(i?1:-1)+bs.length)%bs.length].click()});g.appendChild(b)})}
var cs=[].slice.call(document.querySelectorAll('main a.hp-cta'));if(!cs.length||!('IntersectionObserver' in window)||!matchMedia('(min-width:1100px)').matches)return;try{if(sessionStorage.getItem('hp16x'))return}catch(_){}
var t=document.querySelector('main h1'),px=document.querySelector('.hp-px b'),s=document.createElement('aside');s.className='hp16-side';s.hidden=true;s.setAttribute('aria-label',(t&&t.textContent||'').trim());var nb=document.createElement('b');nb.textContent=(t&&t.textContent||'').trim();s.appendChild(nb);if(px&&px.textContent.trim()){var sm=document.createElement('small');sm.textContent=(px.closest('p')||px).textContent.trim();s.appendChild(sm)}var a=cs[0].cloneNode(true);a.removeAttribute('aria-keyshortcuts');a.removeAttribute('title');a.setAttribute('data-p','hotel-page-side');s.appendChild(a);var x=document.createElement('button');x.type='button';x.className='x';x.setAttribute('aria-label',w[2]);x.textContent='\\u00d7';x.addEventListener('click',function(){s.remove();try{sessionStorage.setItem('hp16x','1')}catch(_){}});s.appendChild(x);document.body.appendChild(s);
var vis=new Set(),seen=false;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){vis.add(e.target);seen=true}else vis.delete(e.target)});s.hidden=!(seen&&vis.size===0&&scrollY>400)},{threshold:0});cs.forEach(function(c){io.observe(c)});addEventListener('scroll',function(){s.hidden=!(seen&&vis.size===0&&scrollY>400)},{passive:true})})();`;

/** T16.17: tag the shared components so CSS16B styles them the same way everywhere. */
export function comp16(b: string): string {
  return b
    .replace(/class="(chips|chipsrow|t3fchips|gchips|hp5-chips)"/g, 'class="$1 c16-chips"')
    .replace(/<nav class="crumbs"/g, '<nav class="crumbs c16-crumbs"')
    .replace(/<table class="/g, '<table class="c16-table ')
    .replace(/<table(?=[\s>])(?![^>]*\bclass=)/g, '<table class="c16-table"')
    .replace(/<details(?=[\s>])(?![^>]*\bclass=)/g, '<details class="c16-faq"');
}

/** T18.9 (adelantado en T16 retoma 2): header cells get scope, and a table without caption takes the text of the heading right before it as a hidden caption. */
export function tables18(b: string): string {
  b = b.replace(/<thead>([\s\S]*?)<\/thead>/g, (_m, x: string) => `<thead>${x.replace(/<th(?=[\s>])(?![^>]*\bscope=)/g, '<th scope="col"')}</thead>`)
    .replace(/<tbody>([\s\S]*?)<\/tbody>/g, (_m, x: string) => `<tbody>${x.replace(/<th(?=[\s>])(?![^>]*\bscope=)/g, '<th scope="row"')}</tbody>`);
  let out = "", last = 0;
  const re = /<table\b[^>]*>(?!\s*<caption)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(b))) {
    const before = b.slice(Math.max(0, m.index - 4000), m.index);
    const hs = [...before.matchAll(/<h([2-4])\b[^>]*>([\s\S]*?)<\/h\1>/g)];
    const raw = hs[hs.length - 1]?.[2] ?? b.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "";
    const txt = raw.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    out += b.slice(last, m.index + m[0].length) + (txt ? `<caption class="vh16">${txt}</caption>` : "");
    last = m.index + m[0].length;
  }
  return out + b.slice(last);
}

/** T18 (adelantado en T16 retoma 2): pages that bring their own <main> (growth pages) get a <div> instead, so there is one main landmark. */
export function oneMain17(b: string): string {
  const i = b.search(/<main\b/);
  if (i < 0) return b;
  const j = b.lastIndexOf("</main>");
  if (j < i) return b;
  return b.slice(0, i) + b.slice(i, j).replace(/^<main\b/, "<div") + "</div>" + b.slice(j + 7);
}
