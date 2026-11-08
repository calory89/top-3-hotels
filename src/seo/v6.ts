// v6 (8-nov-2026): new brand mark, one header for every page, mobile polish, accessibility and share images.
// Loaded last on the homepage (work/build-v6.py) and on every server-rendered page (page() in site.ts).
// The top3-live edge Worker only rewrites the old logo markup (<span>top3hotels<em>.</em></span>), so this one is left alone.

export const BRAND_V = "6";

/** Podium mark: Budget, Best Value (tallest, with the star) and Luxury. Same drawing as tools/brand/icon.svg. */
export const MARK = (size = 34, cls = "t3-mark") =>
  `<svg class="${cls}" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="15" fill="#0b1122"/><rect x=".75" y=".75" width="62.5" height="62.5" rx="14.25" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="1.5"/><g transform="translate(0 2.2)"><path d="M10.5 50V35Q10.5 32 13.5 32H21Q24 32 24 35V50Z" fill="#34d399"/><path d="M25.25 50V25Q25.25 22 28.25 22H35.75Q38.75 22 38.75 25V50Z" fill="#ff4d64"/><path d="M40 50V39Q40 36 43 36H50.5Q53.5 36 53.5 39V50Z" fill="#ffc25c"/><path d="M32 6.6L33.7 10.85L38.28 11.16L34.76 14.1L35.88 18.54L32 16.1L28.12 18.54L29.24 14.1L25.72 11.16L30.3 10.85Z" fill="#fff"/><rect x="8" y="51.5" width="48" height="2.6" rx="1.3" fill="#fff" fill-opacity=".22"/></g></svg>`;

export const WORD = `<span class="t3-word">top<b>3</b>hotels</span>`;

/** Logo link. `home` is the language home ("/", "/es", ...). */
export const BRAND_LINK = (home: string, label = "Top3Hotels, home", size = 34) =>
  `<a class="logo t3-brand" href="${home}" aria-label="${label}">${MARK(size)}${WORD}</a>`;

const OG_LANGS = ["en", "es", "de", "fr", "it", "pt", "da"];
export const ogImage = (L: string) => `https://www.top3hotels.com/og/${OG_LANGS.includes(L) ? L : "en"}.png?v=${BRAND_V}`;

/** Icons live under /brand/ because the edge Worker still answers /favicon.ico, /icon.svg and /apple-touch-icon.png itself. */
export const ICON_LINKS =
  `<link rel="icon" href="/brand/favicon.ico?v=${BRAND_V}" sizes="48x48"><link rel="icon" href="/brand/icon.svg?v=${BRAND_V}" type="image/svg+xml"><link rel="apple-touch-icon" href="/brand/apple-touch-icon.png?v=${BRAND_V}">`;

export const V6_CSS = `
/* ---------- v6 brand ---------- */
a.t3-brand{display:inline-flex!important;align-items:center!important;gap:10px!important;flex:none;text-decoration:none!important;color:inherit!important;letter-spacing:0!important;margin-right:clamp(18px,3vw,44px)!important;border-radius:12px}
a.t3-brand:focus-visible{outline:3px solid #ff4d64;outline-offset:4px}
.t3-mark{flex:none;display:block;border-radius:9px;box-shadow:0 6px 16px -8px #0b112299;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
a.t3-brand:hover .t3-mark{transform:translateY(-1px) rotate(-5deg)}
.t3-word{font:650 23px/1 Fraunces,"Fraunces Fallback",Georgia,serif;letter-spacing:-.035em;color:var(--ink,#0b1220);white-space:nowrap}
.t3-word b{font-weight:800;color:#e8344d;padding:0 .015em}
footer a.t3-brand .t3-word{font-size:21px}footer a.t3-brand{margin-right:0!important}
@media (prefers-color-scheme:dark){.t3-word{color:#eef2f8}.t3-word b{color:#ff6b7f}
 .t3-citybar{background:rgba(19,27,39,.96)!important;border-color:#233041!important;color:#eef2f8!important}.t3-citybar .t,.t3-citybar small{color:#a8b3c1!important}.t3-citybar input,.cityq{color:#eef2f8!important;background:transparent!important}
 .city-page-link,#city-page-link{color:#8fb8ff!important}
 .cbar{background:#131b27!important;color:#eef2f8!important;border-color:#233041!important}.cbar a{color:#cfd8e6!important}
 .cbar button{background:transparent!important;color:#eef2f8!important;border:1px solid #3a4a63!important}.cbar button:last-of-type{background:#eef2f8!important;color:#0b1122!important;border-color:#eef2f8!important}}
/* ---------- v6 header: room between the logo and the menu, nothing glued, nothing cut off ---------- */
header.top,.shell>header{gap:12px!important;min-width:0}
header.top nav,.shell>header nav{min-width:0;margin-left:auto;gap:clamp(10px,1.6vw,22px)!important}
header nav>a:not(.tbtn):not(.t3x-ib):not(.v3-cta):not(.cta){font-weight:550;color:var(--ink,#0b1220);opacity:.82;transition:opacity .15s}
header nav>a:not(.tbtn):not(.t3x-ib):hover{opacity:1}
header nav select,#v3-lang-sel{min-height:40px}
@media (max-width:980px){header nav>a.hide-md,header nav>a[href$="/map"],header nav>a[href="/guides"]{display:none!important}}
@media (max-width:760px){
 header.top,.shell>header{height:64px!important;min-height:64px}
 header nav>a:not(.tbtn):not(.t3x-ib){display:none!important}
 header nav{gap:8px!important}
 .t3-word{font-size:20.5px}.t3-mark{width:30px;height:30px}
 a.t3-brand{gap:8px!important;margin-right:8px!important}
 header nav select,label.lang select,#v3-lang-sel{width:76px!important;max-width:76px!important;padding-left:30px!important;padding-right:12px!important;background-position:9px 50%!important;text-overflow:clip}
 header .tbtn .lbl,header .tbtn kbd{display:none!important}
}
@media (max-width:360px){.t3-word{font-size:18.5px}header nav .tbtn[href$="/saved"],header nav a.t3x-ib[href="/saved"]{display:none!important}}
/* ---------- v6 cookie bar: one compact row on phones ---------- */
@media (max-width:620px){
 .cbar{font-size:13px!important;line-height:1.45!important;padding:12px 14px!important;gap:8px 10px!important;border-radius:16px!important;left:10px!important;right:10px!important}
 .cbar p{flex:1 1 100%!important}
 .cbar button{flex:1 1 0;min-height:42px!important;font-size:14px!important}
}
/* ---------- v6 city hero: shorter on phones (the full answer stays for search and screen readers) ---------- */
@media (max-width:620px){
 .hero .lead{font-size:16px!important;line-height:1.5!important}
 .hero .lead.answer{font-size:14px!important;opacity:.78;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
 .hero .eyebrow{letter-spacing:.14em!important}
}
/* ---------- v6 destination lists: a compact grid instead of 30 full-width rows ---------- */
@media (max-width:620px){
 ul.dir-popular{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}
 ul.dir-popular li{margin:0!important}
 ul.dir-popular a{padding:11px 12px!important;font-size:13.5px!important;line-height:1.3!important;min-height:44px;display:flex!important;align-items:center}
}
/* ---------- v6 accessibility and comfort ---------- */
footer li a{display:inline-block;padding:5px 0}
@media (max-width:620px){footer li a{padding:9px 0}.crumbs a,nav[aria-label*="readcrumb"] a{display:inline-block;padding:8px 2px}}
[id]{scroll-margin-top:84px}
a{text-underline-offset:.18em}
::selection{background:#ff4d6433}
@media print{header,footer,.cbar,.skip,#v2-sticky,.sticky3,[data-pal]{display:none!important}body{background:#fff!important;color:#000!important}a{text-decoration:underline}}
.skip{position:fixed;left:12px;top:-90px;z-index:2147483646;background:#fff;color:#0b1220;padding:12px 16px;border-radius:12px;box-shadow:0 10px 30px #0003;font-weight:600;text-decoration:none}.skip:focus{top:12px}
main:focus{outline:none}
:where(a,button,select,input,summary):focus-visible{outline:3px solid #ff4d64!important;outline-offset:3px!important}
.skip:focus{z-index:2147483646!important}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased}
img{max-width:100%}
h2,h3,main h1:not(#headline){text-wrap:balance}p{text-wrap:pretty}
button,a,summary,select,label{touch-action:manipulation}
@media (prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
@supports (padding:max(0px)){footer{padding-bottom:max(24px,env(safe-area-inset-bottom))}}
`;

/** Language menu: phones show "EN", "ES"... in the closed menu (full names when it opens), so it never overflows. */
export const V6_JS = `(function(){
function code(v){var m=String(v||'').match(/^\\/(es|de|fr|it|pt|da)(?:\\/|$)/);return (m?m[1]:'en').toUpperCase()}
var mq=window.matchMedia?matchMedia('(max-width:760px)'):null;
function sel(){return document.querySelectorAll('header select')}
function short(s){for(var i=0;i<s.options.length;i++){var o=s.options[i];if(!o.getAttribute('data-full'))o.setAttribute('data-full',o.textContent);o.textContent=(mq&&mq.matches&&o.selected)?code(o.value||location.pathname):o.getAttribute('data-full')}}
function full(s){for(var i=0;i<s.options.length;i++){var o=s.options[i];if(o.getAttribute('data-full'))o.textContent=o.getAttribute('data-full')}}
function all(){sel().forEach(function(s){short(s);if(s.__t3v6)return;s.__t3v6=1;s.addEventListener('focus',function(){full(s)});s.addEventListener('mousedown',function(){full(s)});s.addEventListener('blur',function(){short(s)})})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all();
if(mq&&mq.addEventListener)mq.addEventListener('change',all);
/* external links opened in a new tab never get access to this page */
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[target=_blank]'):null;if(a){var r=(a.getAttribute('rel')||'');if(!/noopener/.test(r))a.setAttribute('rel',(r+' noopener').trim())}},true);
})();`;
