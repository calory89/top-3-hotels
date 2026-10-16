// ── home v3: magazine hero, near you, quick dates, language hint, "best for" ──
(function(){
  // Rotating full-bleed hero (city photos served first-party)
  const bg=document.getElementById('v3-bg');
  if(bg){const ids=['london','paris','amsterdam-netherlands','barcelona','copenhagen-denmark','rome'];const names=['London','Paris','Amsterdam','Barcelona','Copenhagen','Rome'];const size=innerWidth<700?'small':'mid';let k=0;const credit=document.getElementById('v3-credit');
    const show=i=>{let im=bg.querySelector(`img[data-i="${i}"]`);if(!im){im=new Image();im.alt='';im.decoding='async';im.dataset.i=i;im.src=`/api/img/${ids[i]}/${size}`;bg.appendChild(im);}
      const go=()=>{bg.querySelectorAll('img.on').forEach(x=>x.classList.remove('on'));im.classList.add('on');if(credit)credit.textContent=names[i]+' · Wikimedia Commons';};if(im.complete&&im.naturalWidth)go();else im.onload=go;};
    show(0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(document.hidden)return;k=(k+1)%ids.length;show(k);},7000);}
  // Quick dates
  document.addEventListener('click',e=>{const b=e.target.closest('[data-v3q]');if(!b)return;e.preventDefault();const n=+b.dataset.v3q,d0=new Date();let a;if(n<0){a=new Date(d0.getTime()+((5-d0.getDay()+7)%7+(n===-2?7:0))*864e5);}else a=new Date(d0.getTime()+n*864e5);const c=new Date(a.getTime()+2*864e5),iso=x=>x.toISOString().slice(0,10);
    const ci=$('checkin'),co=$('checkout');ci.value=iso(a);co.value=iso(c);[ci,co].forEach(x=>{x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));});
    try{validateDates();updateSearchLinks();document.querySelectorAll('.quote-change').forEach(n=>n.hidden=false);}catch(_){}t3track('quick_dates',{when:n});});
  // Near you (Cloudflare geo)
  fetch('/api/geo').then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.near||!j.near.length)return;const box=document.querySelector('.hero .popular');if(!box)return;const s=document.createElement('span');s.className='v3-near';
    s.innerHTML='<span>Near you:</span>'+j.near.slice(0,4).map(c=>`<button class="city-chip" type="button" data-v3city="${escapeHTML(c.id)}">${escapeHTML(c.city)}</button>`).join('');box.appendChild(s);}).catch(()=>{});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-v3city]');if(!b)return;renderCity(b.dataset.v3city);const r=$('results');if(r)r.scrollIntoView({behavior:'smooth'});t3track('near_you',{city:b.dataset.v3city});});
  // Language hint (no automatic redirect)
  const LBL={es:['Ver Top3Hotels en español','/es'],de:['Top3Hotels auf Deutsch','/de'],fr:['Top3Hotels en français','/fr'],it:['Top3Hotels in italiano','/it'],pt:['Top3Hotels em português','/pt'],da:['Se Top3Hotels på dansk','/da']};
  let dismissed=false;try{dismissed=localStorage.getItem('t3-lang')==='1';}catch(_){}
  const want=(navigator.languages||[navigator.language||'']).map(x=>String(x).slice(0,2).toLowerCase()).find(x=>LBL[x]);
  if(want&&!dismissed&&!/[?&]lang=/.test(location.search)){const d=document.createElement('div');d.className='v3-lang';d.setAttribute('role','note');d.innerHTML=`<span aria-hidden="true">🌐</span><a href="${LBL[want][1]}">${LBL[want][0]} →</a><button type="button" aria-label="Dismiss">×</button>`;d.querySelector('button').onclick=()=>{d.remove();try{localStorage.setItem('t3-lang','1');}catch(_){}};const showL=()=>{if(document.querySelector('.cbar'))return setTimeout(showL,1500);document.body.appendChild(d)};setTimeout(showL,1800);}
})();
// "Best for" line on each card
function v3BestFor(h,i,data){const ex=h.extras||{};const tags=typeof tagsOf==='function'?tagsOf(h):(ex.tags||[]);const out=[['Smart-budget trips','Most travellers','Special occasions'][i]];const M={family:'Families',spa:'Wellness breaks',beach:'Beach holidays',pool:'Pool days',pets:'Travelling with a dog'};
  for(const k in M)if(tags.includes(k))out.push(M[k]);const w=typeof walkText==='function'?walkText(h,data):'';const m=/≈ (\d+) min/.exec(w);if(m&&+m[1]<=15)out.push('Sightseeing on foot');return [...new Set(out)].slice(0,3).join(' · ');}
// "/" focuses the search; surprise chip; recently viewed cities (shared with the city pages)
(function(){
  document.addEventListener('keydown',function(e){var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){var i=document.getElementById('destination');if(i){e.preventDefault();i.focus();i.select&&i.select()}}});
  var box=document.querySelector('.hero .popular');if(!box)return;
  var a=document.createElement('a');a.className='city-chip';a.href='/random';a.textContent='🎲 Surprise me';a.style.textDecoration='none';box.appendChild(a);
  var r=[];try{r=JSON.parse(localStorage.getItem('t3-recent')||'[]')}catch(_){}
  if(r.length){var s=document.createElement('span');s.className='v3-near';s.innerHTML='<span>Recently viewed:</span>'+r.slice(0,4).map(function(x){return '<a class="city-chip" style="text-decoration:none" href="/'+encodeURIComponent(x.s)+'">'+escapeHTML(x.c)+'</a>'}).join('');box.appendChild(s)}
})();

function t3cj(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;try{var u=new URL(a.href);if(!/(^|\.)booking\.com$/.test(u.hostname))return;u.searchParams.delete('aid');u.searchParams.delete('label');a.href='https://www.anrdoezrs.net/click-101900239-17293132?sid=t3web&url='+encodeURIComponent(u.toString())}catch(_){}}['mousedown','touchstart','keydown','click'].forEach(function(t){document.addEventListener(t,t3cj,true)});
/* UX pass: quick filters, remembered dates, installable app */
(function(){
  function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(_){return null}}
  var chips=document.querySelector('a.city-chip[href="/random"]');
  if(chips&&chips.parentNode){var box=chips.parentNode;[['🏖 Beach','/lists/beach'],['🏊 Pool','/lists/pool'],['🐾 Pets','/lists/pets'],['👨‍👩‍👧 Family','/lists/family'],['💆 Spa','/lists/spa'],['🗺 Map','/map']].forEach(function(x){var a=document.createElement('a');a.className='city-chip';a.href=x[1];a.textContent=x[0];a.style.textDecoration='none';box.appendChild(a)});
    if(/^da/i.test(navigator.language||'')){[['✈ Fra Billund','/da/from/billund'],['✈ Fra Aalborg','/da/from/aalborg'],['✈ Fra Aarhus','/da/from/aarhus']].forEach(function(x){var a=document.createElement('a');a.className='city-chip';a.href=x[1];a.textContent=x[0];a.style.textDecoration='none';box.appendChild(a)})}}
  var ci=document.getElementById('checkin'),co=document.getElementById('checkout');
  if(ci&&co){var sv=ls('t3-plan'),today=new Date().toISOString().slice(0,10);
    if(sv&&sv.ci>=today&&sv.co>sv.ci&&!ci.value){ci.value=sv.ci;co.value=sv.co;ci.dispatchEvent(new Event('change',{bubbles:true}));co.dispatchEvent(new Event('change',{bubbles:true}))}
    var save=function(){if(ci.value&&co.value&&co.value>ci.value)ls('t3-plan',Object.assign(ls('t3-plan')||{},{ci:ci.value,co:co.value}))};ci.addEventListener('change',save);co.addEventListener('change',save)}
  if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});
})();

/* Funnel: after choosing a city, show the three hotels straight away */
(function(){
  var res=document.getElementById('results');if(!res)return;
  var bar=document.createElement('div');bar.className='t3-citybar';bar.innerHTML='<span class="t"><small>Top 3 hotels in</small><input class="cityq" type="text" autocomplete="off" spellcheck="false" aria-label="Search another city" placeholder="Search a city" role="combobox" aria-expanded="false" aria-controls="t3-sug"><ul class="t3-sug" id="t3-sug" role="listbox" hidden></ul></span><span class="d"><label><small>Check in</small><input type="date" data-sync="checkin"></label><label><small>Check out</small><input type="date" data-sync="checkout"></label></span>';res.insertBefore(bar,res.firstChild);
  var today=new Date().toISOString().slice(0,10);
  bar.querySelectorAll('[data-sync]').forEach(function(x){var src=document.getElementById(x.dataset.sync);x.min=today;if(src)x.value=src.value;
    x.addEventListener('change',function(){var s=document.getElementById(x.dataset.sync);if(!s)return;s.value=x.value;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));
      if(x.dataset.sync==='checkin'){var co=bar.querySelector('[data-sync=checkout]');co.min=x.value;if(!co.value||co.value<=x.value){var d=new Date(x.value+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+2);co.value=d.toISOString().slice(0,10);co.dispatchEvent(new Event('change'))}}})});
  ['checkin','checkout'].forEach(function(id){var s=document.getElementById(id);if(s)s.addEventListener('change',function(){var t=bar.querySelector('[data-sync='+id+']');if(t)t.value=s.value;if(id==='checkout'&&s.value&&new URLSearchParams(location.search).get('city'))enter(true)})});
  /* the city name is the search box: click it and type another city */
  var cq=bar.querySelector('.cityq'),sug=bar.querySelector('.t3-sug'),hits=[],act=-1;
  function nrm(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
  function rank(q){if(typeof DESTINATIONS==='undefined')return[];q=nrm(q);if(!q)return[];return DESTINATIONS.filter(function(c){return nrm(c.city+' '+c.country+' '+(c.aliases||[]).join(' ')).indexOf(q)>=0}).sort(function(a,b){var r=function(c){var n=nrm(c.city);return(n===q?4:n.indexOf(q)===0?2:0)+((c.aliases||[]).indexOf(q)>=0?3:0)};return r(b)-r(a)||(b.p||0)-(a.p||0)}).slice(0,8)}
  function draw(){sug.innerHTML=hits.map(function(c,i){return '<li role="option" data-id="'+c.id+'" aria-selected="'+(i===act)+'"><b></b><small></small></li>'}).join('');[].forEach.call(sug.children,function(li,i){li.querySelector('b').textContent=hits[i].city;li.querySelector('small').textContent=hits[i].country});sug.hidden=!hits.length;cq.setAttribute('aria-expanded',String(!!hits.length))}
  function choose(id){sug.hidden=true;cq.blur();if(typeof renderCity==='function')renderCity(id);setTimeout(function(){enter(true)},350)}
  cq.addEventListener('focus',function(){cq.select()});
  cq.addEventListener('input',function(){hits=rank(cq.value);act=hits.length?0:-1;draw()});
  cq.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){act=Math.min(act+1,hits.length-1);draw();e.preventDefault()}else if(e.key==='ArrowUp'){act=Math.max(act-1,0);draw();e.preventDefault()}else if(e.key==='Enter'){if(hits[act])choose(hits[act].id);e.preventDefault()}else if(e.key==='Escape'){sug.hidden=true;var d=(typeof HOTELS!=='undefined')?HOTELS[currentCity]:null;cq.value=d?d.city:cq.value;cq.blur()}});
  cq.addEventListener('blur',function(){setTimeout(function(){if(!sug.hidden)return;var d=(typeof HOTELS!=='undefined'&&typeof currentCity!=='undefined')?HOTELS[currentCity]:null;if(d&&document.activeElement!==cq)cq.value=d.city},200)});
  sug.addEventListener('mousedown',function(e){var li=e.target.closest('li[data-id]');if(li){e.preventDefault();choose(li.dataset.id)}});
  document.addEventListener('click',function(e){if(!bar.contains(e.target)){sug.hidden=true}});
  function enter(scroll){var q=new URLSearchParams(location.search).get('city');if(!q)return;var d=(typeof HOTELS!=='undefined'&&typeof currentCity!=='undefined')?HOTELS[currentCity]:null;if(document.activeElement!==cq)cq.value=d?d.city:'';document.body.classList.add('t3-city');
    if(scroll){var y=res.getBoundingClientRect().top+scrollY-74;window.scrollTo({top:Math.max(0,y),behavior:'smooth'})}}
  /* picked a city in the hero: if there are no dates yet, open the calendar first; the hotels load right after */
  var pick=false;function heroNext(){if(!pick)return;pick=false;var a=document.getElementById('checkin'),b=document.getElementById('checkout');
    if(a&&b&&!(a.value&&b.value&&b.value>a.value)&&window.T3DP&&T3DP.openFor){T3DP.openFor(document.querySelector('.hero .search'),0)}else enter(true)}
  if(typeof afterCity==='function'){var prev=afterCity;afterCity=function(id,a){prev(id,a);if(pick)heroNext();else enter(true)}}
  document.addEventListener('click',function(e){if(e.target.closest('#city-options .option')||e.target.closest('.hero .popular .city-chip:not([href])')){pick=true;setTimeout(heroNext,450)}});
  var dst=document.getElementById('destination');if(dst){dst.addEventListener('keydown',function(e){if(e.key==='Enter'){pick=true;setTimeout(heroNext,450)}});
    var typed='';dst.addEventListener('input',function(){typed=dst.value});dst.addEventListener('focus',function(){typed=''});
    dst.addEventListener('blur',function(){var v=(typed||'').trim();typed='';var _x=0,cur=(typeof currentCity!=='undefined')?currentCity:null,c=(cur&&typeof destinationById==='function')?destinationById(cur):null;
      if(v&&c&&nrm(v)!==nrm(c.city+', '+c.country)&&nrm(v)!==nrm(c.city)){var h=rank(v.split(',')[0]);if(h[0]&&nrm(h[0].city).indexOf(nrm(v.split(',')[0]))===0&&typeof renderCity==='function'){setTimeout(function(){if(currentCity!==h[0].id){pick=true;renderCity(h[0].id);setTimeout(heroNext,450)}},180)}}
      setTimeout(function(){var o=document.getElementById('city-options');if(o&&document.activeElement!==dst){o.hidden=true;dst.setAttribute('aria-expanded','false')}},250)})}
  enter(true);
  /* dates chosen in the hero search: load the typed/selected city and jump to the three hotels */
  document.addEventListener('t3:dates',function(e){var r=e.detail&&e.detail.root;if(!r||!r.closest||!r.closest('.hero'))return;
    var dv=((document.getElementById('destination')||{}).value||'').trim(),cur=(typeof currentCity!=='undefined')?currentCity:null,
        c=(cur&&typeof destinationById==='function')?destinationById(cur):null,name=c?c.city+', '+c.country:'',id=cur;
    if(dv&&nrm(dv)!==nrm(name)&&nrm(dv)!==nrm(c?c.city:'')){var h=rank(dv.split(',')[0]);if(h[0])id=h[0].id}
    if(!id)return;
    if(id!==cur&&typeof renderCity==='function'){renderCity(id);setTimeout(function(){enter(true)},600)}
    else{try{var u=new URL(location.href);u.searchParams.set('city',typeof citySlug==='function'?citySlug(id):id);history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(_){}setTimeout(function(){enter(true)},60)}});
  /* save feedback */
  var toast=document.createElement('div');toast.className='t3-toast';toast.setAttribute('role','status');document.body.appendChild(toast);var tt;
  document.addEventListener('click',function(e){var b=e.target.closest('[data-save]');if(!b)return;setTimeout(function(){var on=b.getAttribute('aria-pressed')==='true';toast.innerHTML=on?'<span>♥ Saved on this device</span><button type="button">View saved</button>':'<span>Removed from saved</span>';var v=toast.querySelector('button');if(v)v.onclick=function(){var s=document.getElementById('saved-toggle');if(s){s.click();s.scrollIntoView({behavior:'smooth',block:'center'})}toast.classList.remove('on')};toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},3500)},30)});
})();

/* Save: register the current city's hotels before toggling (ids can change after a refresh) */
(function(){if(typeof toggleSaved!=='function'||typeof hotelIndex==='undefined')return;var _ts=toggleSaved;
toggleSaved=function(k){if(!hotelIndex.has(k)&&typeof HOTELS!=='undefined'){var d=HOTELS[currentCity];if(d)d.hotels.forEach(function(h){hotelIndex.set(currentCity+':'+h.id,{cityId:currentCity,city:d.city,hotel:{id:h.id,name:h.name,category:h.category}})})}return _ts(k)}})();


