// Tanda 18 (accesibilidad, WCAG 2.2 AA), 27-nov-2026: body transforms, CSS and one small script shared by every page of the origin.

type L7 = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
const W18: Record<L7, { night: string; of10: string; km: string; min: string; saved: string; removed: string; next: string; prev: string; req: string; stars: string; data: string }> = {
  en: { night: "per night", of10: "out of 10", km: "kilometres", min: "minutes", saved: "Saved", removed: "Removed from saved", next: "Next photo", prev: "Previous photo", req: "Please fill in this field.", stars: "stars", data: "Data of the chart" },
  es: { night: "por noche", of10: "de 10", km: "kilómetros", min: "minutos", saved: "Guardado", removed: "Quitado de guardados", next: "Foto siguiente", prev: "Foto anterior", req: "Rellena este campo.", stars: "estrellas", data: "Datos del gráfico" },
  de: { night: "pro Nacht", of10: "von 10", km: "Kilometer", min: "Minuten", saved: "Gespeichert", removed: "Aus der Merkliste entfernt", next: "Nächstes Foto", prev: "Vorheriges Foto", req: "Bitte fülle dieses Feld aus.", stars: "Sterne", data: "Daten des Diagramms" },
  fr: { night: "par nuit", of10: "sur 10", km: "kilomètres", min: "minutes", saved: "Enregistré", removed: "Retiré des favoris", next: "Photo suivante", prev: "Photo précédente", req: "Veuillez remplir ce champ.", stars: "étoiles", data: "Données du graphique" },
  it: { night: "a notte", of10: "su 10", km: "chilometri", min: "minuti", saved: "Salvato", removed: "Rimosso dai salvati", next: "Foto successiva", prev: "Foto precedente", req: "Compila questo campo.", stars: "stelle", data: "Dati del grafico" },
  pt: { night: "por noite", of10: "em 10", km: "quilómetros", min: "minutos", saved: "Guardado", removed: "Removido dos guardados", next: "Foto seguinte", prev: "Foto anterior", req: "Preencha este campo.", stars: "estrelas", data: "Dados do gráfico" },
  da: { night: "pr. nat", of10: "ud af 10", km: "kilometer", min: "minutter", saved: "Gemt", removed: "Fjernet fra gemte", next: "Næste foto", prev: "Forrige foto", req: "Udfyld dette felt.", stars: "stjerner", data: "Diagrammets data" },
};
const w18 = (L: string) => W18[(L.slice(0, 2) as L7)] ?? W18.en;

/** Apply fn to text nodes only (never inside tags, scripts, styles, svg text, titles or existing abbr). */
function textOnly18(b: string, fn: (t: string) => string): string {
  const keep: string[] = [];
  const s = b.replace(/<(script|style|svg|textarea|abbr|title|option|select)\b[\s\S]*?<\/\1>/gi, (m) => { keep.push(m); return `\u0002${keep.length - 1}\u0002`; });
  return s.replace(/>([^<]+)</g, (_m, t: string) => `>${fn(t)}<`).replace(/\u0002(\d+)\u0002/g, (_m, i: string) => keep[Number(i)]!);
}

export function a11y18(b: string, L: string): string {
  const w = w18(L);
  // T18.26: the price pill reads "€40 per night" instead of "€40 slash night"
  b = b.replace(/<span class="v">([^<]*)<\/span><small>( \/ [^<]{2,12})<\/small>/g, (_m, v: string, s: string) => `<span class="v">${v}</span><small aria-hidden="true">${s}</small><span class="vh16"> ${w.night}</span>`);
  // T18.28: the score ring reads "Booking.com: 8.1 out of 10"
  b = b.replace(/<span class="ring"([^>]*?) title="Booking\.com ([0-9.,]+)\/10"><b>\2<\/b><\/span>/g, (_m, a: string, v: string) => `<span class="ring"${a} title="Booking.com ${v}/10" role="img" aria-label="Booking.com: ${v} ${w.of10}"><b aria-hidden="true">${v}</b></span>`);
  // T18.27: star spans with a label are announced as an image ("4 stars")
  b = b.replace(/<span class="stars" aria-label="(\d) stars?"/g, (_m, n: string) => `<span class="stars" role="img" aria-label="${n} ${w.stars}"`);
  // T18.4 (regions): a map drawn as role="img" that holds links becomes a group, so the links stay reachable
  b = b.replace(/<svg\b[^>]*role="img"[^>]*>[\s\S]*?<\/svg>/g, (m) => (/<a\b/.test(m) ? m.replace(/^(<svg\b[^>]*)role="img"/, '$1role="group"') : m));
  // T18.41: km and min in running text get their expansion (first 40 of each)
  let nk = 0, nm = 0;
  b = textOnly18(b, (t) => t
    .replace(/(\d)(\s|&nbsp;)km\b/g, (m, d: string, sp: string) => (nk++ < 40 ? `${d}${sp}<abbr title="${w.km}">km</abbr>` : m))
    .replace(/(\d)(\s|&nbsp;)min\b(?!\.)/g, (m, d: string, sp: string) => (nm++ < 40 ? `${d}${sp}<abbr title="${w.min}">min</abbr>` : m)));
  // T18.5: every bar chart gets the same numbers as a table for screen readers
  b = b.replace(/<figure class="t16ch">([\s\S]*?)<\/figure>/g, (m, inner: string) => {
    if (inner.includes("<table")) return m;
    const cap = inner.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1] ?? w.data;
    const ls = [...inner.matchAll(/<text[^>]*class="l"[^>]*>([^<]*)<\/text>/g)].map((x) => x[1]!);
    const vs = [...inner.matchAll(/<text[^>]*class="v"[^>]*>([^<]*)<\/text>/g)].map((x) => x[1]!);
    if (!ls.length || ls.length !== vs.length) return m;
    const t = `<div class="vh16"><table><caption>${cap}</caption><tbody>${ls.map((l, i) => `<tr><th scope="row">${l}</th><td>${vs[i]}</td></tr>`).join("")}</tbody></table></div>`;
    return `<figure class="t16ch">${inner}${t}</figure>`;
  });
  // T18.4: the country map svg gets a title and a description (every city inside is a named link)
  b = b.replace(/<svg([^>]*) role="group" aria-label="([^"]+)">(?!<title>)/g, (_m, a: string, lab: string) => `<svg${a} role="group" aria-label="${lab}"><title>${lab}</title><desc>${lab}.</desc>`);
  // T18.3: the lightbox arrows on city pages had "›" and "‹" as their names
  b = b.replace(/aria-label="›"/g, `aria-label="${w.next}"`).replace(/aria-label="‹"/g, `aria-label="${w.prev}"`);
  // T18.34: date fields never offer autofill history
  b = b.replace(/<input type="date"(?![^>]*autocomplete)/g, '<input type="date" autocomplete="off"');
  return b;
}

/** T18.13/T18.20 live region, T18.2/T18.23/T19.44 dialogs (focus trap, Escape, focus return), T18.10 accessible form errors. */
const JW18 = Object.fromEntries(Object.entries(W18).map(([k, w]) => [k, { s: w.saved, r: w.removed, q: w.req }]));
export const JS18 = `(function(){var WW=${JSON.stringify(JW18)},W=WW[(document.documentElement.lang||'en').slice(0,2)]||WW.en;var lv=document.createElement('div');lv.id='t3live18';lv.className='vh16';lv.setAttribute('role','status');lv.setAttribute('aria-live','polite');document.body.appendChild(lv);function say(t){lv.textContent='';setTimeout(function(){lv.textContent=t},30)}window.t3say=say;
document.addEventListener('click',function(e){var f=e.target.closest&&e.target.closest('[data-fav]');if(f&&!document.querySelector('.c4live')){setTimeout(function(){say(f.getAttribute('aria-pressed')==='true'?W.s:W.r)},60)}});
var last=null;document.addEventListener('focusin',function(e){if(!e.target.closest('[aria-modal=true]'))last=e.target});
function dlg(){var d=[].filter.call(document.querySelectorAll('[role=dialog][aria-modal=true]'),function(n){return !n.hidden&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'});return d.length?d[d.length-1]:null}
function settle(d){setTimeout(function(){var v=d.isConnected&&d.getClientRects().length&&!d.hidden;if(!v&&last&&document.contains(last)&&!dlg()){try{last.focus()}catch(_){}}},150)}
function firstIn(d){return [].filter.call(d.querySelectorAll('button:not([disabled]),a[href],input:not([type=hidden]),select,textarea'),function(n){return n.getClientRects().length})[0]}
document.addEventListener('click',function(e){var d=e.target.closest&&e.target.closest('[role=dialog][aria-modal=true]');if(d){settle(d);return}setTimeout(function(){var x=dlg();if(x&&!x.contains(document.activeElement)){var f=firstIn(x);if(f)f.focus()}},150)},true);
document.addEventListener('keydown',function(e){var d=dlg();if(!d)return;if(e.key==='Escape'){settle(d);if(d.classList.contains('pal')){d.remove();e.preventDefault()}return}if(e.key!=='Tab')return;var f=[].filter.call(d.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])'),function(n){return n.offsetParent!==null||getComputedStyle(n).position==='fixed'});if(!f.length){e.preventDefault();return}var a=f[0],z=f[f.length-1];if(!d.contains(document.activeElement)){e.preventDefault();a.focus()}else if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}},true);
new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.removedNodes,function(n){if(n.nodeType===1&&n.getAttribute('aria-modal')==='true'&&last&&document.contains(last)&&!dlg()){try{last.focus()}catch(_){}}});[].forEach.call(m.addedNodes,function(n){if(n.nodeType===1&&n.classList&&n.classList.contains('cbar')){n.setAttribute('role','region');var s=document.querySelector('.skip');if(s&&s.nextSibling&&n.previousSibling!==s)s.parentNode.insertBefore(n,s.nextSibling)}})})}).observe(document.body,{childList:true});
document.addEventListener('invalid',function(e){var f=e.target;if(!f.name)return;f.setAttribute('aria-invalid','true');var id='err18-'+f.name,m=document.getElementById(id);if(!m){m=document.createElement('span');m.id=id;m.className='err18';(f.closest('label')||f).insertAdjacentElement('afterend',m);var db=(f.getAttribute('aria-describedby')||'').split(' ').filter(Boolean);db.push(id);f.setAttribute('aria-describedby',db.join(' '))}m.textContent=f.validationMessage||W.q},true);
document.addEventListener('input',function(e){var f=e.target;if(f.getAttribute&&f.getAttribute('aria-invalid')==='true'&&f.checkValidity&&f.checkValidity()){f.removeAttribute('aria-invalid');var m=document.getElementById('err18-'+f.name);if(m)m.textContent=''}})})();`;

/** T18.45 links in paragraphs underlined, T18.33 focus ring visible in dark mode, T18.42 chips, T18.10 error text, T18.43 notes at 14 px or more. */
export const CSS18 = `main p a:not([class]),main li>a:not([class]):not(:only-child),.prose a:not([class]){text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
:focus-visible{outline:3px solid var(--c-coral,#d83b51);outline-offset:2px}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) :focus-visible{outline-color:#ffb3a6}}
:root[data-theme=dark] :focus-visible{outline-color:#ffb3a6}
.c16-chips>a,.c16-chips>button,.c16-chips>label{cursor:pointer}.c16-chips>a:focus-visible,.c16-chips>button:focus-visible{outline-offset:3px}
.err18{display:block;color:#b3261e;font-size:14px;margin:4px 0 0}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .err18{color:#ffb4ab}}
[aria-invalid=true]{border-color:#b3261e!important}
abbr[title]{text-decoration:none;cursor:help}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .hp-badge{background:#22324a;color:#ecf1f7}}:root[data-theme=dark] .hp-badge{background:#22324a;color:#ecf1f7}
main .note,main p.note,main figcaption.note,main .in1h{font-size:max(14px,.875rem)}
.prose a,main p a{overflow-wrap:anywhere}
@media (max-width:400px){.t3-social{white-space:normal!important}.t3-social .pre{display:none}}`;
