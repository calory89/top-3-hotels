/* Tanda 27 (ronda 2, 8-dic-2026): country filters and sort, map zoom, last country, city summary to share, trips and empty state on /saved. Everything stays in the browser. */
(function(){
var L=(document.documentElement.lang||'en').slice(0,2),pre=L==='en'?'':'/'+L;
var X={
en:{last:'Last country you looked at',sum:'Copy summary',wa:'Send by WhatsApp',sumH:'Our 3 picks in',per:'per night, reference price',trips:'My trips',tripN:function(n){return n+(n===1?' hotel saved':' hotels saved')},cost:'Trip cost',month:'Best month',ok:'Copied'},
es:{last:'Último país que miraste',sum:'Copiar resumen',wa:'Enviar por WhatsApp',sumH:'Nuestras 3 picks en',per:'por noche, precio de referencia',trips:'Mis viajes',tripN:function(n){return n+(n===1?' hotel guardado':' hoteles guardados')},cost:'Coste del viaje',month:'Mejor mes',ok:'Copiado'},
de:{last:'Zuletzt angesehenes Land',sum:'Zusammenfassung kopieren',wa:'Per WhatsApp senden',sumH:'Unsere 3 Hotels in',per:'pro Nacht, Referenzpreis',trips:'Meine Reisen',tripN:function(n){return n+(n===1?' Hotel gespeichert':' Hotels gespeichert')},cost:'Reisekosten',month:'Beste Reisezeit',ok:'Kopiert'},
fr:{last:'Dernier pays consulté',sum:'Copier le résumé',wa:'Envoyer par WhatsApp',sumH:'Nos 3 choix à',per:'par nuit, prix de référence',trips:'Mes voyages',tripN:function(n){return n+(n===1?' hôtel enregistré':' hôtels enregistrés')},cost:'Coût du séjour',month:'Meilleur mois',ok:'Copié'},
it:{last:'Ultimo paese visto',sum:'Copia il riepilogo',wa:'Invia con WhatsApp',sumH:'Le nostre 3 scelte a',per:'a notte, prezzo di riferimento',trips:'I miei viaggi',tripN:function(n){return n+(n===1?' hotel salvato':' hotel salvati')},cost:'Costo del viaggio',month:'Mese migliore',ok:'Copiato'},
pt:{last:'Último país que viu',sum:'Copiar resumo',wa:'Enviar por WhatsApp',sumH:'As nossas 3 escolhas em',per:'por noite, preço de referência',trips:'As minhas viagens',tripN:function(n){return n+(n===1?' hotel guardado':' hotéis guardados')},cost:'Custo da viagem',month:'Melhor mês',ok:'Copiado'},
da:{last:'Sidste land du så',sum:'Kopiér oversigt',wa:'Send med WhatsApp',sumH:'Vores 3 valg i',per:'pr. nat, referencepris',trips:'Mine rejser',tripN:function(n){return n+(n===1?' hotel gemt':' hoteller gemt')},cost:'Rejseomkostninger',month:'Bedste måned',ok:'Kopieret'}
}[L];if(!X)return;
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(_){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function eur(v){try{return new Intl.NumberFormat(document.documentElement.lang||'en',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(v)}catch(_){return Math.round(v)+' €'}}
function J(el,a){try{return JSON.parse(el.getAttribute(a))}catch(_){return null}}
var st=document.createElement('style');st.textContent='.t27bar{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:12px 0}.t27bar label{display:inline-flex;flex-direction:column;gap:4px;font-size:14px}.t27bar select,.t27bar button{min-height:44px;font:inherit;font-size:16px;padding:6px 10px;border:1px solid var(--line);border-radius:10px;background:var(--card,transparent);color:inherit}.t27bar .ck{flex-direction:row;align-items:center;min-height:44px}.t27bar .ck input{width:24px;height:24px}.t27bar output{align-self:center;color:var(--muted)}.t27z{display:flex;gap:6px;margin:6px 0}.t27z button{min-width:44px;min-height:44px;font:inherit;font-size:18px;border:1px solid var(--line);border-radius:10px;background:var(--card,transparent);color:inherit}.t16map svg{touch-action:none}.t27trip{border:1px solid var(--line);border-radius:14px;padding:12px 16px;margin:10px 0}.t27trip h3{margin:0 0 6px}.t27trip p{margin:4px 0}@media (prefers-reduced-motion:no-preference){.t16map svg{transition:none}}';document.head.appendChild(st);

/* T27.3, T27.4, T27.46: country page, filter and sort the city table without reloading (stable order on ties) */
var tb=document.querySelector('table[data-t27c]');
if(tb&&tb.tBodies[0]){var lb=J(tb,'data-t27c')||{},body=tb.tBodies[0],rows=[].slice.call(body.rows);rows.forEach(function(r,i){r.__i=i});
 var op=function(v,t,s){return '<option value="'+v+'"'+(s?' selected':'')+'>'+esc(t)+'</option>'};
 var hasPool=rows.some(function(r){return r.getAttribute('data-pool')==='1'}),hasSpa=rows.some(function(r){return r.getAttribute('data-spa')==='1'});
 var f=document.createElement('form');f.className='t27bar';f.setAttribute('aria-label',lb.fSort||'Sort');
 f.innerHTML='<label>'+esc(lb.fSort)+'<select name="s">'+op('n',lb.sName,1)+op('p',lb.sPrice)+op('sc',lb.sScore)+'</select></label><label>'+esc(lb.fType)+'<select name="k">'+op('b',lb.b)+op('v',lb.v,1)+op('l',lb.l)+'</select></label><label>'+esc(lb.fMax)+'<select name="mx">'+op('',lb.any,1)+[50,75,100,150,200,300].map(function(n){return op(n,'≤ '+eur(n))}).join('')+'</select></label>'+(hasPool?'<label class="ck"><input type="checkbox" name="pool"> '+esc(lb.pool)+'</label>':'')+(hasSpa?'<label class="ck"><input type="checkbox" name="spa"> '+esc(lb.spa)+'</label>':'')+'<button type="reset">'+esc(lb.reset)+'</button><output role="status" aria-live="polite"></output>';
 var wrap=tb.closest('.tablewrap')||tb;wrap.parentNode.insertBefore(f,wrap);
 var num=function(r,a){var v=parseFloat(r.getAttribute(a));return isFinite(v)?v:null};
 var apply=function(){var k=f.k.value,s=f.s.value,mx=+f.mx.value||0,pa='data-p'+k,n=0;
  var vis=rows.filter(function(r){var p=num(r,pa),ok=(!mx||(p!=null&&p<=mx))&&(!f.pool||!f.pool.checked||r.getAttribute('data-pool')==='1')&&(!f.spa||!f.spa.checked||r.getAttribute('data-spa')==='1');r.hidden=!ok;if(ok)n++;return ok});
  var sorted=rows.slice().sort(function(a,b){var d=0;if(s==='n')d=(a.getAttribute('data-n')||'').localeCompare(b.getAttribute('data-n')||'',L);else if(s==='p'){var x=num(a,pa),y=num(b,pa);d=(x==null?1e9:x)-(y==null?1e9:y)}else{var u=num(a,'data-sc'),v=num(b,'data-sc');d=(v||0)-(u||0)}return d||a.__i-b.__i});
  sorted.forEach(function(r){body.appendChild(r)});
  f.querySelector('output').textContent=String(lb.shown||'').replace('9991',n).replace('9992',rows.length)};
 f.addEventListener('change',apply);f.addEventListener('submit',function(e){e.preventDefault()});f.addEventListener('reset',function(){setTimeout(apply,0)});apply()}

/* T27.9: country map, zoom and pan (buttons, wheel with Ctrl, drag, keyboard +/-/0) */
[].slice.call(document.querySelectorAll('.t16map svg')).forEach(function(sv){var vb=(sv.getAttribute('viewBox')||'').split(/\s+/).map(Number);if(vb.length!==4)return;var o=vb.slice(),cur=vb.slice(),lb=tb?J(tb,'data-t27c')||{}:{};
 var set=function(){sv.setAttribute('viewBox',cur.map(function(x){return Math.round(x*10)/10}).join(' '))};
 var zoom=function(k,cx,cy){var w=cur[2]*k,h=cur[3]*k;if(w>o[2]){cur=o.slice();set();return}if(w<o[2]/8)return;cx=cx==null?cur[0]+cur[2]/2:cx;cy=cy==null?cur[1]+cur[3]/2:cy;cur=[cx-(cx-cur[0])*k,cy-(cy-cur[1])*k,w,h];set()};
 var z=document.createElement('div');z.className='t27z';z.innerHTML='<button type="button" data-z="in" aria-label="'+esc(lb.zIn||'Zoom in')+'" title="'+esc(lb.zIn||'Zoom in')+'">+</button><button type="button" data-z="out" aria-label="'+esc(lb.zOut||'Zoom out')+'" title="'+esc(lb.zOut||'Zoom out')+'">−</button><button type="button" data-z="0" aria-label="'+esc(lb.zReset||'Reset')+'" title="'+esc(lb.zReset||'Reset')+'">⟲</button>';
 sv.parentNode.insertBefore(z,sv);
 z.addEventListener('click',function(e){var b=e.target.closest('[data-z]');if(!b)return;var a=b.getAttribute('data-z');if(a==='in')zoom(0.6);else if(a==='out')zoom(1/0.6);else{cur=o.slice();set()}});
 sv.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();var r=sv.getBoundingClientRect();zoom(e.deltaY<0?0.8:1.25,cur[0]+(e.clientX-r.left)/r.width*cur[2],cur[1]+(e.clientY-r.top)/r.height*cur[3])},{passive:false});
 var drag=null;sv.addEventListener('pointerdown',function(e){if(cur[2]>=o[2])return;drag={x:e.clientX,y:e.clientY,c:cur.slice(),m:false}});
 sv.addEventListener('pointermove',function(e){if(!drag)return;var r=sv.getBoundingClientRect(),dx=(e.clientX-drag.x)/r.width*cur[2],dy=(e.clientY-drag.y)/r.height*cur[3];if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>4)drag.m=true;cur=[drag.c[0]-dx,drag.c[1]-dy,cur[2],cur[3]];set()});
 var end=function(){setTimeout(function(){drag=null},0)};sv.addEventListener('pointerup',end);sv.addEventListener('pointerleave',end);
 sv.addEventListener('click',function(e){if(drag&&drag.m){e.preventDefault();e.stopPropagation()}},true)});

/* T27.28: remember the last country page, offer it on /destinations */
var cm=location.pathname.match(/^(?:\/[a-z]{2})?\/country\/([a-z0-9-]+)\/?$/),h1=document.querySelector('main h1');
if(cm&&h1)ls('t3-lastc',{u:location.pathname,n:h1.textContent.replace(/\.$/,'').trim(),l:L});
if(/^(?:\/[a-z]{2})?\/destinations\/?$/.test(location.pathname)&&h1){var lc=ls('t3-lastc');if(lc&&lc.u&&lc.l===L&&/^\/[a-z0-9\/-]+$/.test(lc.u)){var p=document.createElement('p');p.className='note';p.innerHTML=esc(X.last)+': <a href="'+esc(lc.u)+'">'+esc(lc.n)+' →</a>';h1.parentNode.insertBefore(p,h1.nextSibling)}}

/* T27.19: city page, copy a short summary or send it by WhatsApp (the reader sends it, nothing goes through us) */
var me=document.querySelector('[data-track]'),slug=null;try{slug=me&&JSON.parse(me.getAttribute('data-track')).s}catch(_){}
var bar=document.querySelector('.t19bar [data-compact]');bar=bar&&bar.parentNode;
if(slug&&bar){var cards=[].slice.call(document.querySelectorAll('article.card[id]')).filter(function(a){return /^(budget|value|lux)$/.test(a.id)});
 var city=(document.querySelector('main h1')||{}).textContent||'';
 var text=function(){var lines=cards.map(function(a){var n=a.querySelector('h3,h2');var k=a.querySelector('.cat,.k,.badge');var pr=(a.textContent.match(/[€£$]\s?\d[\d.,]*|\d[\d.,]*\s?€/)||[''])[0];return '• '+(k?k.textContent.trim()+': ':'')+(n?n.textContent.trim():'')+(pr?' ('+pr+' '+X.per+')':'')});return X.sumH+' '+city.replace(/\.$/,'').trim()+':\n'+lines.join('\n')+'\n'+location.origin+location.pathname};
 var b=document.createElement('button');b.type='button';b.className='btn ghost';b.setAttribute('data-t','share_summary');b.textContent='⧉ '+X.sum;
 b.addEventListener('click',function(){var t=text(),done=function(){var o=b.textContent;b.textContent='✓ '+X.ok;setTimeout(function(){b.textContent=o},1800)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,function(){prompt('',t)});else prompt('',t)});
 var a=document.createElement('a');a.className='btn ghost';a.setAttribute('data-t','share_whatsapp');a.rel='noopener';a.target='_blank';a.textContent=X.wa+' ↗';a.href='https://wa.me/?text='+encodeURIComponent(text());a.addEventListener('click',function(){a.href='https://wa.me/?text='+encodeURIComponent(text())});
 bar.appendChild(b);bar.appendChild(a)}

/* T27.23, T27.25: /saved, trips grouped by city and a useful empty state */
var sv=document.querySelector('[data-savedpage]');
if(sv){var em=document.querySelector('[data-empty27]'),tr=document.createElement('section');tr.setAttribute('aria-labelledby','t27trh');tr.hidden=true;sv.parentNode.parentNode.insertBefore(tr,sv.parentNode.nextSibling);
 var draw=function(){var f=ls('t3-fav')||[];if(em)em.hidden=f.length>0;var by={},order=[];f.forEach(function(x){if(!x||!x.s)return;if(!by[x.s]){by[x.s]={c:x.c,s:x.s,h:[]};order.push(x.s)}by[x.s].h.push(x.n)});
  if(!order.length){tr.hidden=true;return}tr.hidden=false;
  tr.innerHTML='<h2 id="t27trh">'+esc(X.trips)+'</h2>'+order.map(function(s){var g=by[s];return '<div class="t27trip"><h3><a href="'+esc(pre+'/'+s)+'">'+esc(g.c)+'</a></h3><p><small>'+esc(X.tripN(g.h.length))+': '+esc(g.h.join(' · '))+'</small></p><p><a href="'+esc(pre+'/trip-cost?city='+encodeURIComponent(s))+'">'+esc(X.cost)+'</a> · <a href="'+esc(pre+'/best-month?city='+encodeURIComponent(s))+'">'+esc(X.month)+'</a></p></div>'}).join('')};
 draw();document.addEventListener('click',function(){setTimeout(draw,80)});window.addEventListener('storage',draw)}

/* T27.18: city page, the facility chips of the 3 cards filter the cards in place (only facilities that some cards have and others do not) */
if(slug&&bar){var cs=[].slice.call(document.querySelectorAll('article.card[id]')).filter(function(a){return /^(budget|value|lux)$/.test(a.id)}),tags={},TL={en:'Show only picks with',es:'Mostrar solo picks con',de:'Nur Hotels mit',fr:'Seulement les choix avec',it:'Solo scelte con',pt:'Só escolhas com',da:'Kun valg med'}[L];
 cs.forEach(function(a,i){[].slice.call(a.querySelectorAll('ul.chips li')).forEach(function(li){var t=li.textContent.trim();if(!t)return;(tags[t]=tags[t]||{})[i]=1})});
 var useful=Object.keys(tags).filter(function(t){var n=Object.keys(tags[t]).length;return n>0&&n<cs.length}).slice(0,8);
 if(useful.length&&cs.length>1){var fb=document.createElement('div');fb.className='t27bar';fb.setAttribute('role','group');fb.setAttribute('aria-label',TL);fb.innerHTML='<span style="align-self:center">'+esc(TL)+':</span>'+useful.map(function(t){return '<button type="button" aria-pressed="false" data-t="city_chip_filter" data-tag="'+esc(t)+'">'+esc(t)+'</button>'}).join('');bar.parentNode.insertBefore(fb,bar.nextSibling);
  var stc=document.createElement('style');stc.textContent='article.card.t27dim{opacity:.4}.t27bar button[aria-pressed=true]{background:var(--ink,#111);color:var(--bg,#fff)}';document.head.appendChild(stc);
  fb.addEventListener('click',function(e){var b=e.target.closest('[data-tag]');if(!b)return;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');var on=[].slice.call(fb.querySelectorAll('[aria-pressed=true]')).map(function(x){return x.getAttribute('data-tag')});cs.forEach(function(a,i){var hit=on.every(function(t){return tags[t]&&tags[t][i]});a.classList.toggle('t27dim',!hit)})})}}

/* T27.27: the currency choice follows you between pages and open tabs (language stays in the address; internal links keep it) */
window.addEventListener('storage',function(e){if(e.key!=='t3-cur'||!e.newValue)return;var v;try{v=JSON.parse(e.newValue)}catch(_){return}[].slice.call(document.querySelectorAll('select[data-cur]')).forEach(function(s,i){if(s.value!==v){s.value=v;if(!i)s.dispatchEvent(new Event('change',{bubbles:true}))}})});

/* T28.21: on phones, Booking.com opens in the same tab (no new window; the back button returns here) */
try{if(matchMedia('(max-width:820px) and (pointer:coarse)').matches)document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[target=_blank][href]'):null;if(!a)return;var h=a.getAttribute('href')||'';if(/booking\.com|anrdoezrs\.net|\/go\//.test(h))a.removeAttribute('target')},true)}catch(_){}
})();
