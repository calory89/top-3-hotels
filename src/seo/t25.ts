// T25 (ronda 2, 7-dic 22:15): city page v2, origin side only (the Worker is out of scope while W is en_curso).
// T25.3 whole card opens Booking.com (save/share stay separate), T25.5 sticky bar marks the pick on screen,
// T25.6 tag chips with icons, T25.8 walking icon, T25.13 focusable scroll tables, T25.21 nearby cities carousel,
// T25.22 FAQ accordion with anchors, T25.23 reading bar, T25.25 empty photo state, T25.30 entrance animation,
// T25.36 print, T25.41 save micro-interaction, T25.42 score tooltip, T25.43 44 px targets, T25.47 image radius.

type L7 = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
const pick = <T>(m: Record<L7, T>, L: string): T => m[(L in m ? L : "en") as L7];

export const TAG_ICON25: Record<string, string> = { pool: "🏊", beach: "🏖", pets: "🐾", family: "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}", spa: "💆", breakfast: "🍳", ac: "❄" };

export const tip25 = (L: string) =>
  pick(
    {
      en: "Average guest score on Booking.com, from 0 to 10",
      es: "Nota media de los huéspedes en Booking.com, de 0 a 10",
      de: "Durchschnittliche Gästebewertung auf Booking.com, von 0 bis 10",
      fr: "Note moyenne des clients sur Booking.com, de 0 à 10",
      it: "Voto medio degli ospiti su Booking.com, da 0 a 10",
      pt: "Nota média dos hóspedes no Booking.com, de 0 a 10",
      da: "Gæsternes gennemsnitlige bedømmelse på Booking.com, fra 0 til 10",
    },
    L,
  );

export const noPhoto25 = (L: string) =>
  pick({ en: "No photo yet", es: "Sin foto por ahora", de: "Noch kein Foto", fr: "Pas encore de photo", it: "Nessuna foto per ora", pt: "Ainda sem foto", da: "Intet foto endnu" }, L);

export const nearAria25 = (L: string) =>
  pick({ en: "Nearby cities, scroll sideways", es: "Ciudades cercanas, desliza de lado", de: "Städte in der Nähe, seitlich scrollen", fr: "Villes proches, faites défiler", it: "Città vicine, scorri di lato", pt: "Cidades próximas, deslize para o lado", da: "Byer i nærheden, rul til siden" }, L);

export const tableAria25 = (L: string) =>
  pick({ en: "Table, scroll sideways", es: "Tabla, desliza de lado", de: "Tabelle, seitlich scrollen", fr: "Tableau, faites défiler", it: "Tabella, scorri di lato", pt: "Tabela, deslize para o lado", da: "Tabel, rul til siden" }, L);

/** T25.22: city FAQ as an accordion; each question keeps its #faq-N anchor and opens when linked. */
export function faq25(items: [string, string][], esc: (s: string) => string) {
  return `<div class="faq faq25">${items.map(([q, a], i) => `<details id="faq-${i + 1}"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`;
}

export const CSS25 = `.t25bar{position:fixed;top:0;left:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:var(--coral,#d83b51);z-index:60;pointer-events:none}
.card[data-t25]{cursor:pointer}.card[data-t25] .body{cursor:pointer}
.why li.w25:before{content:"🚶";font-weight:400}
.chips li .i25{margin-right:4px}
.c4ph,.rep .btn{min-height:44px}.cmp a,.cmp button,.mapgo{min-height:44px}
.ring[data-tip]{position:relative;cursor:help}.ring[data-tip]:hover:after,.ring[data-tip]:focus:after{content:attr(data-tip);position:absolute;left:0;bottom:calc(100% + 8px);width:max-content;max-width:220px;padding:6px 9px;border-radius:8px;background:#0b1122;color:#fff;font:500 12px/1.35 var(--sans,system-ui);white-space:normal;z-index:5;box-shadow:0 4px 14px #0004}
.nophoto{flex-direction:column;gap:6px;background:linear-gradient(135deg,var(--soft,#eef2f6),var(--card,#fff))}.nophoto small{font:500 13px var(--sans,system-ui);color:var(--muted,#56677a)}
[data-fav][aria-pressed=true]{color:#d83b51}
@media (prefers-reduced-motion:no-preference){.cards .card{animation:t25in .45s ease-out both}.cards .card:nth-child(2){animation-delay:.07s}.cards .card:nth-child(3){animation-delay:.14s}[data-fav].t25pop{animation:t25pop .4s ease-out}}
@keyframes t25in{from{opacity:.001;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes t25pop{0%{transform:scale(1)}40%{transform:scale(1.3)}100%{transform:scale(1)}}
.faq25 details{border-bottom:1px solid var(--line,#e5e2dc);padding:4px 0}.faq25 summary{cursor:pointer;font-weight:600;font-size:16px;padding:10px 0;min-height:44px;display:flex;align-items:center;gap:12px;list-style:none}.faq25 summary::-webkit-details-marker{display:none}.faq25 summary:after{content:"+";margin-left:auto;font-size:20px;line-height:1;color:var(--muted,#56677a)}.faq25 details[open] summary:after{content:"\\2212"}.faq25 details p{margin:0 0 12px}.faq25 details:target{background:var(--soft,#fff7e0);border-radius:10px;padding:4px 10px}
figure img,.g4-map svg,.lb img{border-radius:var(--r-6,14px)}
@media (max-width:760px){.near25{overflow-x:auto;scroll-snap-type:x proximity;padding-bottom:6px}.near25 .grid{display:flex!important;gap:10px!important;width:max-content}.near25 li{flex:0 0 auto;width:min(62vw,240px);scroll-snap-align:start}.near25 a{border:1px solid var(--line,#e5e2dc);border-radius:12px;padding:12px!important;min-height:44px}}
.sticky3 a.on{outline:3px solid #0b1122;outline-offset:1px}
@media print{.t25bar,.hero img,.hero small,.acts,.c4ph,.c4ref,.curator,.sharebar,section[aria-labelledby=maph],section[aria-labelledby=near],section[aria-labelledby=more],section[aria-labelledby=how],.forhotels,.rep,.cmp,.alt,.disc,.c4fac,.c4kid,figure,.t16ch,.byline,.t12near,.t12ll,.notfit,.qbk,#ncnear,#where-to-stay-guide,#explore,.u14faq,#g3more,.t14qa,.m23,section[aria-labelledby=c23],section[aria-labelledby=c4pr],.c4fw,section[aria-labelledby=where],.g4-intro,.jump,.c4row,.top23,.t3dn,[data-recent],section[aria-labelledby=faq],section[aria-labelledby=c4sim],section[aria-labelledby=c4nx],section[aria-labelledby=src] .src23~*,.in1,.in1h,.trust,.price,.why,.ring:after,.mapgo,#best-time,.chips,.pc,.cnote,details{display:none!important}.cards{display:grid!important;grid-template-columns:repeat(3,1fr);gap:8px}.card{break-inside:avoid;box-shadow:none!important;animation:none!important}.card .media{max-height:110px}.hero{min-height:0!important;background:none!important}.hero:after{display:none}.hero .in,.hero h1{color:#000!important;text-shadow:none!important}}`;

/** Inline script (one per city page). */
export const JS25 = `<script>(function(){
var bar=document.createElement('div');bar.className='t25bar';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);var tk=0;function rd(){tk=0;var d=document.documentElement,h=d.scrollHeight-d.clientHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,d.scrollTop/h):0)+')'}addEventListener('scroll',function(){if(!tk){tk=1;requestAnimationFrame(rd)}},{passive:true});
document.querySelectorAll('.tablewrap').forEach(function(w){if(!w.hasAttribute('tabindex')){w.tabIndex=0;w.setAttribute('role','region');if(!w.hasAttribute('aria-label')){var g=(document.querySelector('[data-t25t]')||{getAttribute:function(){return ''}}).getAttribute('data-t25t')||'Table',cp=w.querySelector('caption'),sh=w.closest('section'),hh=sh&&sh.querySelector('h2,h3'),nm=(cp&&cp.textContent||hh&&hh.textContent||'').trim();w.setAttribute('aria-label',nm?nm+' · '+g:g)}}});
document.querySelectorAll('.cards .card').forEach(function(c){var b=c.querySelector('a.btn');if(!b)return;c.setAttribute('data-t25','');c.addEventListener('click',function(e){if(e.defaultPrevented)return;if(e.target.closest('a,button,summary,details,form,input,textarea,select,label,.ring,.chips'))return;var s=window.getSelection&&String(window.getSelection());if(s)return;b.click()})});
document.addEventListener('click',function(e){var f=e.target.closest&&e.target.closest('[data-fav]');if(!f)return;f.classList.remove('t25pop');void f.offsetWidth;f.classList.add('t25pop')});
function op(){var h=location.hash;if(!/^#faq-\\d+$/.test(h))return;var d=document.querySelector(h);if(d&&d.tagName==='DETAILS')d.open=true}op();addEventListener('hashchange',op);
var s3=document.querySelectorAll('.sticky3 a');if(s3.length&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;var k=x.target.id;s3.forEach(function(a){var on=a.classList.contains(k);a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})})},{threshold:.6});document.querySelectorAll('.cards .card').forEach(function(c){io.observe(c)})}
})();</script>`;

/** T26.20/T26.21 (adelantado en T25): save and share buttons on /hotel/* (same favourites list as the city cards). */
export function hpActs25(L: string, fav: Record<string, string>, url: string, esc: (s: string) => string) {
  const t = pick(
    {
      en: ["Save", "Copy link", "Link copied"],
      es: ["Guardar", "Copiar enlace", "Enlace copiado"],
      de: ["Merken", "Link kopieren", "Link kopiert"],
      fr: ["Enregistrer", "Copier le lien", "Lien copié"],
      it: ["Salva", "Copia link", "Link copiato"],
      pt: ["Guardar", "Copiar link", "Link copiado"],
      da: ["Gem", "Kopiér link", "Link kopieret"],
    },
    L,
  );
  return `<p class="hp25"><button type="button" class="btn ghost" data-fav="${esc(JSON.stringify(fav))}" aria-pressed="false">♡ ${esc(t[0])}</button><button type="button" class="btn ghost" data-copy="${esc(url)}" data-done="${esc(t[2])}">↗ ${esc(t[1])}</button></p>`;
}
export const CSS_HP25 = `.hp25{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 14px}.hp25 .btn{min-height:44px}[data-fav][aria-pressed=true]{color:#d83b51}`;
