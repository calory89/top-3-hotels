/* Tanda 28 (ronda 2, 8-dic-2026): mobile. T28.2 menu with trapped focus and Esc, T28.11 position dots for the swipeable picks,
   T28.12 numeric keyboard, T28.27 focusable scroll tables on every page, T28.29 nothing hides content under the cookie bar,
   T28.48 notes never under 12 px on small screens, T28.38 tooltips also open on tap. Nothing is stored or sent. */
(function(){
var L=(document.documentElement.lang||'en').slice(0,2),pre=L==='en'?'':'/'+L;
var X={
en:{reg:'Regions',menu:'Menu',close:'Close menu',tools:'Travel tools',map:'Map',saved:'Saved hotels',pick:'Pick',of:'of',tbl:'Table, scroll sideways'},
es:{reg:'Regiones',menu:'Menú',close:'Cerrar menú',tools:'Herramientas de viaje',map:'Mapa',saved:'Hoteles guardados',pick:'Pick',of:'de',tbl:'Tabla, desliza de lado'},
de:{reg:'Regionen',menu:'Menü',close:'Menü schließen',tools:'Reise-Tools',map:'Karte',saved:'Gespeicherte Hotels',pick:'Hotel',of:'von',tbl:'Tabelle, seitlich scrollen'},
fr:{reg:'Régions',menu:'Menu',close:'Fermer le menu',tools:'Outils de voyage',map:'Carte',saved:'Hôtels enregistrés',pick:'Choix',of:'sur',tbl:'Tableau, faites défiler'},
it:{reg:'Regioni',menu:'Menu',close:'Chiudi il menu',tools:'Strumenti di viaggio',map:'Mappa',saved:'Hotel salvati',pick:'Scelta',of:'di',tbl:'Tabella, scorri di lato'},
pt:{reg:'Regiões',menu:'Menu',close:'Fechar o menu',tools:'Ferramentas de viagem',map:'Mapa',saved:'Hotéis guardados',pick:'Escolha',of:'de',tbl:'Tabela, deslize para o lado'},
da:{reg:'Regioner',menu:'Menu',close:'Luk menuen',tools:'Rejseværktøjer',map:'Kort',saved:'Gemte hoteller',pick:'Valg',of:'af',tbl:'Tabel, rul til siden'}
}[L]||null;if(!X)return;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var st=document.createElement('style');st.textContent=
'.t28mb{display:none}.t28mb.on{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;min-height:44px}'+
'.t28m{position:fixed;inset:0;z-index:2147483000;background:rgba(8,12,22,.55);display:flex;justify-content:flex-end}.t28m[hidden]{display:none}'+
'.t28m .pn{background:var(--card,#fff);color:var(--ink,#16202e);width:min(86vw,340px);height:100%;overflow:auto;padding:max(14px,env(safe-area-inset-top)) 16px max(20px,env(safe-area-inset-bottom));box-shadow:-8px 0 30px #0005}'+
'.t28m .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-weight:700;font-size:17px}'+
'.t28m ul{list-style:none;margin:0;padding:0}.t28m li a{display:flex;align-items:center;min-height:48px;padding:0 6px;font-size:17px;color:inherit;text-decoration:none;border-bottom:1px solid var(--line,#e5e2dc)}'+
'.t28m li a:focus-visible,.t28m button:focus-visible,.t28d button:focus-visible{outline:3px solid #d83b51;outline-offset:2px;border-radius:6px}'+
'.t28m .x{all:unset;box-sizing:border-box;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;font-size:26px;cursor:pointer;border-radius:10px}'+
'html.t28lock,html.t28lock body{overflow:hidden}'+
'@media (max-width:400px){header.top nav.t28on .lang{display:none}}.t28m h3{font-size:13px;letter-spacing:.06em;text-transform:uppercase;margin:18px 6px 4px;color:var(--muted,#56677a)}.t28m .lg{display:flex;flex-wrap:wrap;gap:6px}.t28m .lg a{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border:1px solid var(--line,#e5e2dc);border-radius:10px;color:inherit;text-decoration:none}.t28m .lg a[aria-current]{font-weight:700;border-color:#d83b51}'+
'.t28d{display:none}@media (max-width:900px){.t28d{display:flex;justify-content:center;gap:2px;margin:4px 0 10px}.t28d button{all:unset;box-sizing:border-box;width:44px;height:32px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}.t28d button:before{content:"";width:10px;height:10px;border-radius:50%;background:var(--line,#c9ced6);transition:transform .2s}.t28d button[aria-current=true]:before{background:#d83b51;transform:scale(1.25)}}'+
'@media (prefers-color-scheme:dark){.t28m .pn{background:#141c2a;color:#e8edf4}.t28m li a{border-color:#2a3446}}'+
'@media (prefers-reduced-motion:no-preference){.t28m .pn{animation:t28in .2s ease-out}}@keyframes t28in{from{transform:translateX(30px);opacity:.4}to{transform:none;opacity:1}}';
document.head.appendChild(st);

/* T28.2: on small screens most header links are hidden; one Menu button opens them all in a panel that keeps focus inside and closes with Esc */
var nav=document.querySelector('header.top nav');
if(nav){
 var hidden=function(){return [].slice.call(nav.querySelectorAll('a:not(.tbtn)')).some(function(a){return getComputedStyle(a).display==='none'})};
 var items=[];[].slice.call(nav.children).filter(function(a){return a.tagName==='A'&&!a.classList.contains('tbtn')}).forEach(function(a){var t=(a.textContent||'').replace(/\s+/g,' ').trim();if(t&&!items.some(function(i){return i[0]===a.getAttribute('href')}))items.push([a.getAttribute('href'),t])});
 [[pre+'/regions',X.reg],[pre+'/tools',X.tools],[pre+'/map',X.map],[pre+'/saved',X.saved]].forEach(function(i){if(!items.some(function(j){return j[0]===i[0]}))items.push(i)});
 var b=document.createElement('button');b.type='button';b.className='tbtn t28mb';b.setAttribute('aria-label',X.menu);/* T30 (axe): on phones the text label is hidden, so the button had no name */b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','t28m');
 b.innerHTML='<span aria-hidden="true">☰</span><span class="lbl">'+X.menu+'</span>';
 nav.insertBefore(b,nav.querySelector('.tbtn')||null);
 var m=document.createElement('div');m.className='t28m';m.id='t28m';m.hidden=true;
 m.innerHTML='<div class="pn" role="dialog" aria-modal="true" aria-labelledby="t28mh"><div class="hd"><span id="t28mh">'+X.menu+'</span><button type="button" class="x" aria-label="'+X.close+'">×</button></div><ul>'+items.map(function(i){var h=String(i[0]).replace(/"/g,'&quot;'),t=String(i[1]).replace(/</g,'&lt;');return '<li><a href="'+h+'"'+(h===location.pathname?' aria-current="page"':'')+'>'+t+'</a></li>'}).join('')+'</ul>'+(function(){var sel=nav.querySelector('.lang select');if(!sel)return '';var lab=sel.getAttribute('aria-label')||'Language';return '<h3>'+lab.replace(/</g,'&lt;')+'</h3><div class="lg">'+[].slice.call(sel.options).map(function(o){return '<a href="'+String(o.value).replace(/"/g,'&quot;')+'"'+(o.selected?' aria-current="page"':'')+'>'+String(o.textContent).replace(/</g,'&lt;')+'</a>'}).join('')+'</div>'})()+'</div>';
 document.body.appendChild(m);nav.classList.add('t28on');
 var pn=m.querySelector('.pn'),last=null;
 var foc=function(){return [].slice.call(pn.querySelectorAll('a[href],button'))};
 var close=function(){if(m.hidden)return;m.hidden=true;document.documentElement.classList.remove('t28lock');b.setAttribute('aria-expanded','false');(last||b).focus()};
 var open=function(){last=document.activeElement;m.hidden=false;document.documentElement.classList.add('t28lock');b.setAttribute('aria-expanded','true');var f=foc();(f[1]||f[0]).focus()};
 b.addEventListener('click',function(){m.hidden?open():close()});
 m.querySelector('.x').addEventListener('click',close);
 m.addEventListener('click',function(e){if(e.target===m)close()});
 m.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();close();return}if(e.key!=='Tab')return;var f=foc(),i=f.indexOf(document.activeElement);if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}});
 var upd=function(){var h=hidden();b.classList.toggle('on',h);if(!h)close()};upd();addEventListener('resize',upd,{passive:true});
}

/* T28.11: the three picks already swipe sideways on phones (scroll snap); dots show which one is on screen and jump to the others */
var cards=document.querySelector('main .cards');
if(cards&&cards.children.length>1){
 var cs=[].slice.call(cards.children).filter(function(c){return c.classList.contains('card')});
 if(cs.length>1){var d=document.createElement('div');d.className='t28d';d.setAttribute('role','group');d.setAttribute('aria-label',X.pick+' 1 '+X.of+' '+cs.length);
  d.innerHTML=cs.map(function(c,i){return '<button type="button" aria-label="'+X.pick+' '+(i+1)+' '+X.of+' '+cs.length+'"'+(i?'':' aria-current="true"')+'></button>'}).join('');
  cards.parentNode.insertBefore(d,cards.nextSibling);
  var bs=[].slice.call(d.children);
  bs.forEach(function(x,i){x.addEventListener('click',function(){cards.scrollTo({left:cards.scrollLeft+cs[i].getBoundingClientRect().left-cards.getBoundingClientRect().left,behavior:RM?'auto':'smooth'})})});
  var tk=0;cards.addEventListener('scroll',function(){if(tk)return;tk=1;requestAnimationFrame(function(){tk=0;var x0=cards.getBoundingClientRect().left,k=0,bd=1e9;cs.forEach(function(c,i){var dd=Math.abs(c.getBoundingClientRect().left-x0);if(dd<bd){bd=dd;k=i}});bs.forEach(function(y,i){if(i===k)y.setAttribute('aria-current','true');else y.removeAttribute('aria-current')});d.setAttribute('aria-label',X.pick+' '+(k+1)+' '+X.of+' '+cs.length)})},{passive:true});
 }
}

/* T28.12: numeric keyboard on number fields, also in the ones the tools draw later */
var nk=function(r){[].slice.call((r||document).querySelectorAll('input[type=number]:not([inputmode])')).forEach(function(i){i.setAttribute('inputmode',/^\d+$/.test(i.step||'1')?'numeric':'decimal')})};
nk();if('MutationObserver' in window){var mo=new MutationObserver(function(){nk()});var mm=document.querySelector('main');if(mm)mo.observe(mm,{childList:true,subtree:true})}

/* T28.27: wide tables on every page can be focused and scrolled with the keyboard, and say so to screen readers */
[].slice.call(document.querySelectorAll('.tablewrap')).forEach(function(w){if(w.scrollWidth<=w.clientWidth+1||w.hasAttribute('tabindex'))return;w.tabIndex=0;w.setAttribute('role','region');if(!w.hasAttribute('aria-label'))w.setAttribute('aria-label',X.tbl)});

/* T28.29: while the cookie bar is open, the end of the page can still scroll above it */
var cbPad=function(){var cb=document.querySelector('.cbar');if(!cb){document.body.style.paddingBottom='';return}var t=innerHeight;[cb,document.querySelector('.sticky3')].forEach(function(e){if(!e||e.hidden||getComputedStyle(e).display==='none')return;var r=e.getBoundingClientRect();if(r.height>0&&r.top<innerHeight&&r.top>innerHeight*.4)t=Math.min(t,r.top)});document.body.style.paddingBottom=t<innerHeight?Math.ceil(innerHeight-t+8)+'px':''};
cbPad();addEventListener('load',cbPad);addEventListener('resize',cbPad,{passive:true});document.addEventListener('click',function(){setTimeout(cbPad,80)});
if('MutationObserver' in window)new MutationObserver(function(){cbPad()}).observe(document.body,{childList:true});

/* T28.48 / T28.5: on phones, notes and table headers never go under 12 px */
/* T29.13: all reads first, then all writes (a write between reads forced a style recalculation per element) */
if(innerWidth<=640){var mn=document.querySelector('main');if(mn){var sm=[].slice.call(mn.querySelectorAll('small,th,code,label,span,b,p,a,li')).filter(function(e){var f=parseFloat(getComputedStyle(e).fontSize);return f&&f<12&&!e.closest('svg')});sm.forEach(function(e){e.style.fontSize='12px'})}}

/* T28.38: tooltips that open on hover also open on tap (the score ring is focusable) */
document.addEventListener('touchstart',function(e){var r=e.target.closest&&e.target.closest('.ring[data-tip]');if(r&&document.activeElement!==r){if(!r.hasAttribute('tabindex'))r.tabIndex=0;r.focus()}},{passive:true});
})();
