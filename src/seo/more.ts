/** UX pass (Oct 2026): live-price badge, 3-button sticky bar, curator box, map, press, PWA, share-as-image, voice search, saved dates. */
import type { Lang } from "./i18n";

export type More = {
  live: (d: string) => string;
  report: string;
  curatorT: string;
  curatorB: string;
  money: string;
  map: string;
  shareImg: string;
  voice: string;
  mapTitle: string;
  mapLead: string;
  from: string;
  open: string;
  how: string;
  deal: string;
};

export const M: Record<Lang, More> = {
  en: {
    live: (d) => `Price checked on Booking.com · ${d}`,
    report: "Report an error",
    curatorT: "Picked by Carlos de Ory",
    curatorB: "Founder of Top3Hotels. Every pick follows the same public rules, and no hotel can pay to be included.",
    money: "How we make money",
    map: "Map",
    shareImg: "Share as image",
    voice: "Search by voice",
    mapTitle: "Every city on one map",
    mapLead: "Tap a dot to see the starting price for two and open the three picks.",
    from: "from",
    open: "See the 3 hotels",
    how: "How we choose",
    deal: "Luxury for less: cheaper than our best-value pick right now",
  },
  es: {
    live: (d) => `Precio comprobado en Booking.com · ${d}`,
    report: "Avisar de un error",
    curatorT: "Elegido por Carlos de Ory",
    curatorB: "Fundador de Top3Hotels. Cada elección sigue las mismas reglas públicas y ningún hotel puede pagar por aparecer.",
    money: "Cómo ganamos dinero",
    map: "Mapa",
    shareImg: "Compartir como imagen",
    voice: "Buscar por voz",
    mapTitle: "Todas las ciudades en un mapa",
    mapLead: "Toca un punto para ver el precio desde y abrir los tres hoteles.",
    from: "desde",
    open: "Ver los 3 hoteles",
    how: "Cómo elegimos",
    deal: "Lujo por menos: ahora más barato que nuestra opción calidad-precio",
  },
  de: {
    live: (d) => `Preis auf Booking.com geprüft · ${d}`,
    report: "Fehler melden",
    curatorT: "Ausgewählt von Carlos de Ory",
    curatorB: "Gründer von Top3Hotels. Jede Auswahl folgt denselben öffentlichen Regeln, und kein Hotel kann für einen Platz bezahlen.",
    money: "Wie wir Geld verdienen",
    map: "Karte",
    shareImg: "Als Bild teilen",
    voice: "Per Sprache suchen",
    mapTitle: "Alle Städte auf einer Karte",
    mapLead: "Tippen Sie auf einen Punkt für den Startpreis und die drei Hotels.",
    from: "ab",
    open: "Die 3 Hotels ansehen",
    how: "So wählen wir",
    deal: "Luxus für weniger: gerade günstiger als unser Preis-Leistungs-Tipp",
  },
  fr: {
    live: (d) => `Prix vérifié sur Booking.com · ${d}`,
    report: "Signaler une erreur",
    curatorT: "Sélectionné par Carlos de Ory",
    curatorB: "Fondateur de Top3Hotels. Chaque choix suit les mêmes règles publiques et aucun hôtel ne peut payer pour y figurer.",
    money: "Comment nous gagnons de l'argent",
    map: "Carte",
    shareImg: "Partager en image",
    voice: "Rechercher à la voix",
    mapTitle: "Toutes les villes sur une carte",
    mapLead: "Touchez un point pour voir le prix de départ et les trois hôtels.",
    from: "dès",
    open: "Voir les 3 hôtels",
    how: "Notre méthode",
    deal: "Le luxe pour moins : moins cher que notre meilleur rapport qualité-prix",
  },
  it: {
    live: (d) => `Prezzo verificato su Booking.com · ${d}`,
    report: "Segnala un errore",
    curatorT: "Scelto da Carlos de Ory",
    curatorB: "Fondatore di Top3Hotels. Ogni scelta segue le stesse regole pubbliche e nessun hotel può pagare per esserci.",
    money: "Come guadagniamo",
    map: "Mappa",
    shareImg: "Condividi come immagine",
    voice: "Cerca con la voce",
    mapTitle: "Tutte le città su una mappa",
    mapLead: "Tocca un punto per il prezzo di partenza e i tre hotel.",
    from: "da",
    open: "Vedi i 3 hotel",
    how: "Come scegliamo",
    deal: "Lusso per meno: ora costa meno della scelta qualità-prezzo",
  },
  pt: {
    live: (d) => `Preço verificado no Booking.com · ${d}`,
    report: "Reportar um erro",
    curatorT: "Escolhido por Carlos de Ory",
    curatorB: "Fundador da Top3Hotels. Cada escolha segue as mesmas regras públicas e nenhum hotel pode pagar para aparecer.",
    money: "Como ganhamos dinheiro",
    map: "Mapa",
    shareImg: "Partilhar como imagem",
    voice: "Pesquisar por voz",
    mapTitle: "Todas as cidades num mapa",
    mapLead: "Toque num ponto para ver o preço inicial e os três hotéis.",
    from: "desde",
    open: "Ver os 3 hotéis",
    how: "Como escolhemos",
    deal: "Luxo por menos: agora mais barato que a melhor relação qualidade-preço",
  },
  da: {
    live: (d) => `Pris tjekket på Booking.com · ${d}`,
    report: "Meld en fejl",
    curatorT: "Udvalgt af Carlos de Ory",
    curatorB: "Stifter af Top3Hotels. Alle valg følger de samme offentlige regler, og intet hotel kan betale for at komme med.",
    money: "Sådan tjener vi penge",
    map: "Kort",
    shareImg: "Del som billede",
    voice: "Søg med stemmen",
    mapTitle: "Alle byer på ét kort",
    mapLead: "Tryk på et punkt for at se startprisen og de tre hoteller.",
    from: "fra",
    open: "Se de 3 hoteller",
    how: "Sådan vælger vi",
    deal: "Luksus for mindre: lige nu billigere end vores bedste værdi",
  },
};

export const CSS_MORE = `
.live{color:#167a4a;font-weight:600}.live:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#1fa463;margin-right:6px;box-shadow:0 0 0 3px #1fa46333;vertical-align:1px}
.pick.deal{background:#fff3e0;color:#9a4a00}
.report{font-size:12px;color:var(--muted);text-decoration:underline}
.ico{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#fff3;margin-right:6px;font-size:12px;line-height:1}
.curator{display:flex;gap:16px;align-items:center;border:1px solid var(--line);border-radius:18px;padding:18px 20px;background:var(--card,#fff);margin:22px 0}
.curator .av{flex:0 0 52px;height:52px;border-radius:50%;display:grid;place-items:center;font:600 18px var(--serif);color:#fff;background:linear-gradient(135deg,#1f7a5a,#d83b51 55%,#b8860b)}
.curator h3{margin:0 0 4px;font-size:17px}.curator p{margin:0;font-size:14px;color:var(--muted)}.curator a{font-size:13px;margin-right:12px}
.sticky3{display:none}
@media (max-width:760px){.sticky{display:none!important}.sticky3{display:flex;position:fixed;left:8px;right:8px;bottom:10px;z-index:50;gap:6px;padding:6px;border-radius:18px;background:#fffffff2;box-shadow:0 10px 30px #0003;backdrop-filter:blur(8px)}
.sticky3 a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:52px;border-radius:13px;color:#fff;text-decoration:none;font:600 12px/1.15 var(--sans)}.sticky3 a b{font-size:15px}
.sticky3 .budget{background:#1f7a5a}.sticky3 .value{background:#d83b51}.sticky3 .lux{background:#9a6f0a}
body{padding-bottom:84px}.card .body{font-size:16px}.card .hname{font-size:24px;line-height:1.15}.card .btn{min-height:52px;font-size:16px}
section[aria-labelledby="cmp"] table{font-size:13px}section[aria-labelledby="cmp"] th:nth-child(3),section[aria-labelledby="cmp"] td:nth-child(3){display:none}}
.pal .mic{position:absolute;right:14px;top:14px;border:0;background:var(--line,#eee);border-radius:50%;width:36px;height:36px;font-size:17px;cursor:pointer}.pal .mic.on{background:#d83b51;color:#fff;animation:pop .8s infinite}
.pal>div{position:relative}
#wmap{height:70vh;min-height:420px;border-radius:18px;overflow:hidden;border:1px solid var(--line)}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}.stats div{border:1px solid var(--line);border-radius:16px;padding:16px}.stats b{display:block;font:500 34px var(--serif)}
@media (max-width:700px){.stats{grid-template-columns:1fr 1fr}}
`;

/** Client-side extras. Plain ES5, no template placeholders. */
export const JS_MORE = `(function(){
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(_){return null}}
/* 1. remember dates and guests across cities */
var f=document.querySelector('form.plan'),ci=f&&f.querySelector('[name=checkin]');
if(ci){var co=f.querySelector('[name=checkout]'),ad=f.querySelector('[name=adults]'),ro=f.querySelector('[name=rooms]'),sv=ls('t3-plan'),today=new Date().toISOString().slice(0,10);
if(sv&&sv.ci>=today&&sv.co>sv.ci&&!ci.value){ci.value=sv.ci;co.value=sv.co;if(ad&&sv.ad)ad.value=sv.ad;if(ro&&sv.ro)ro.value=sv.ro;ci.dispatchEvent(new Event('change',{bubbles:true}))}
f.addEventListener('change',function(){ls('t3-plan',{ci:ci.value,co:co.value,ad:ad?ad.value:'2',ro:ro?ro.value:'1'})});
/* T2.13: quiet note above the cards once dates are chosen (the cards themselves never show dates) */
var dn=document.querySelector('[data-datesnote]');function dnu(){if(dn)dn.hidden=!(ci.value&&co.value&&co.value>ci.value)}dnu();f.addEventListener('change',dnu);f.addEventListener('input',dnu);document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-quick]'))setTimeout(dnu,0)})}
/* T2.14: pages without the date form still pass the saved guests, rooms and dates to Booking.com */
else{var sp=ls('t3-plan'),td=new Date().toISOString().slice(0,10);if(sp&&(sp.ad||sp.ro)){var okd=sp.ci>=td&&sp.co>sp.ci;document.querySelectorAll('a[href*="booking.com"],a[href*="anrdoezrs.net"]').forEach(function(a){try{var u=new URL(a.href),cj=null;if(/anrdoezrs/.test(u.hostname)){cj=u;u=new URL(cj.searchParams.get('url'))}if(!/booking\.com$/.test(u.hostname))return;if(sp.ad)u.searchParams.set('group_adults',sp.ad);if(sp.ro)u.searchParams.set('no_rooms',sp.ro);if(okd){u.searchParams.set('checkin',sp.ci);u.searchParams.set('checkout',sp.co)}if(cj){cj.searchParams.set('url',u.toString());a.href=cj.toString()}else a.href=u.toString()}catch(_){}})}}
/* 2. voice search inside the search palette */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR&&'MutationObserver' in window){new MutationObserver(function(){var p=document.querySelector('.pal');if(!p||p.querySelector('.mic'))return;var inp=p.querySelector('input');if(!inp)return;var b=document.createElement('button');b.type='button';b.className='mic';b.textContent='🎤';b.setAttribute('aria-label',window.T3V||'Voice');inp.parentNode.appendChild(b);
b.addEventListener('click',function(){try{var r=new SR();r.lang=document.documentElement.lang||'en';r.interimResults=false;b.classList.add('on');r.onresult=function(e){inp.value=e.results[0][0].transcript.replace(/^(hotels? in|hoteles en|hotel en|hotels in)\\s+/i,'');inp.dispatchEvent(new Event('input',{bubbles:true}))};r.onend=function(){b.classList.remove('on')};r.start()}catch(_){b.classList.remove('on')}})}).observe(document.body,{childList:true})}
/* 3. share the three picks as an image (1080x1350) */
document.addEventListener('click',function(e){var b=e.target.closest('[data-shareimg]');if(!b)return;e.preventDefault();var d=JSON.parse(b.getAttribute('data-shareimg'));
var W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0e1520');g.addColorStop(1,'#1b2a3d');x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle='#fff';x.font='600 34px Inter, Arial, sans-serif';x.fillText('top3hotels.',72,110);x.font='400 76px Georgia, serif';x.fillText(d.t1,72,250);x.fillStyle='#f3c969';x.fillText(d.city,72,340);
var col={budget:'#1f7a5a',value:'#d83b51',lux:'#b8860b'};d.h.forEach(function(h,i){var y=440+i*270;x.fillStyle='#ffffff14';x.fillRect(72,y,W-144,230);x.fillStyle=col[h.k]||'#888';x.fillRect(72,y,14,230);
x.fillStyle=col[h.k]||'#fff';x.font='600 28px Inter, Arial, sans-serif';x.fillText(h.l.toUpperCase(),116,y+56);x.fillStyle='#fff';x.font='600 46px Inter, Arial, sans-serif';var n=h.n.length>30?h.n.slice(0,29)+'…':h.n;x.fillText(n,116,y+122);x.font='400 32px Inter, Arial, sans-serif';x.fillStyle='#c9d4e2';x.fillText(h.s,116,y+180)});
x.fillStyle='#fff';x.font='600 32px Inter, Arial, sans-serif';x.fillText(d.url,72,H-80);
c.toBlob(function(bl){var file=new File([bl],'top3hotels-'+d.slug+'.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:d.t1+' '+d.city,text:d.url}).catch(function(){})}else{var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=file.name;document.body.appendChild(a);a.click();a.remove()}if(window.t3track)t3track('share_image',{c:d.slug})},'image/png')});
/* 3b. date fields open the calendar */

/* 4. installable app */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});
})();`;

// T17.26: versioned scripts, the shared stylesheet and the fonts are served from the cache on repeat visits (cache first, no network)
// T29.49 (8-dic): both caches grew for ever (every deploy adds new hashed scripts, every visited page was kept); now the
// static cache keeps its newest 24 files and the page cache its newest 40 pages (the offline page always stays).
export const SW_JS = `const C='t3-v3',S='t3-static-v1';
const trim=(n,max)=>caches.open(n).then(c=>c.keys().then(ks=>{ks=ks.filter(k=>new URL(k.url).pathname!=='/offline');return ks.length>max?Promise.all(ks.slice(0,ks.length-max).map(k=>c.delete(k))):0})).catch(()=>{});
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.add('/offline')).catch(()=>{}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==S).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin===location.origin&&/^\\/(_t3\\/(js17|css)\\/|fonts\\/)/.test(u.pathname)){e.respondWith(caches.open(S).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone()).then(()=>trim(S,24));return res}))));return}});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.mode!=='navigate'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).then(()=>trim(C,40))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('/offline').then(o=>o||caches.match('/')))))});`;

export const MANIFEST = JSON.stringify({
  id: "/",
  name: "Top3Hotels: the 3 best hotels in any city",
  short_name: "Top3Hotels",
  description: "Three hotels per city, chosen by public rules: budget, best value and luxury.",
  lang: "en",
  dir: "ltr",
  start_url: "/?source=pwa",
  scope: "/",
  display: "standalone",
  orientation: "portrait",
  background_color: "#faf9f5",
  theme_color: "#0b1122",
  categories: ["travel", "lifestyle"],
  icons: [
    { src: "/brand/icon.svg?v=6", sizes: "any", type: "image/svg+xml" },
    { src: "/brand/icon-192.png?v=6", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/brand/icon-512.png?v=6", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/brand/icon-maskable-512.png?v=6", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
  shortcuts: [
    { name: "All destinations", url: "/destinations?source=pwa" },
    { name: "Saved hotels", url: "/saved?source=pwa" },
    { name: "Cheapest cities", url: "/cheap-cities?source=pwa" },
  ],
});
