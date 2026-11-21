/* ── home3: fast home (lazy city index, deferred scripts, one style block, fixed CJ dates) ── */
const H3V='h3c';
const H3SEED=['rome','paris','london','barcelona','tokyo','dubai','bali-indonesia','amsterdam-netherlands','copenhagen-denmark','new-york-unitedstates','lisbon-portugal','madrid','prague-czechrepublic','vienna-austria','berlin-germany','istanbul-turkey','athens-greece','florence-italy','venice-italy','milan-italy','budapest-hungary','singapore-singapore','bangkok-thailand','seville-spain','porto-portugal','edinburgh-unitedkingdom','dublin-ireland','munich-germany','zurich-switzerland','reykjavik-iceland'];
const H3MEM={};
const H3SIZES='(max-width:760px) calc(100vw - 72px), 400px';
function h3ss(u){u=String(u).replace(/&amp;/g,'&');if(!/^https:\/\/cf\.bstatic\.com\/xdata\/images\/hotel\/max1024x768\//.test(u))return '';const a=u.replace('/max1024x768/','/max600/').replace(/&/g,'&amp;'),b=u.replace(/&/g,'&amp;');return ' srcset="'+a+' 600w, '+b+' 1024w" sizes="'+H3SIZES+'"'}
const H3PH='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function h3img(u,later,esc){const ss=h3ss(u),v=esc?String(u).replace(/&/g,'&amp;'):u;if(!later||(typeof window!=='undefined'&&window.__t3hyd))return 'src="'+v+'"'+ss;return 'src="'+H3PH+'" data-t3src="'+v+'"'+ss.replace(' srcset=',' data-t3srcset=').replace(' sizes=',' data-t3sizes=')}
const H3HY='function t3HY(){if(window.__t3hyd)return;window.__t3hyd=1;[].forEach.call(document.querySelectorAll("img[data-t3src]"),function(i){var s=i.getAttribute("data-t3srcset");if(s){i.sizes=i.getAttribute("data-t3sizes")||"";i.srcset=s}i.src=i.getAttribute("data-t3src");i.removeAttribute("data-t3src")})}addEventListener("load",function(){setTimeout(t3HY,matchMedia("(max-width:760px)").matches?1500:30)});["pointerdown","touchstart","keydown","wheel"].forEach(function(e){addEventListener(e,t3HY,{once:true,passive:true,capture:true})});';
const H3SS_JS='function t3SS(u){'+h3ss.toString().replace(/^function h3ss\(u\)\{/,'').replace(/H3SIZES/g,JSON.stringify(H3SIZES))+'\nvar H3PH='+JSON.stringify(H3PH)+';function t3IMG(u,later,esc){'+h3img.toString().replace(/^function h3img\(u,later,esc\)\{/,'').replace(/h3ss\(/g,'t3SS(')+'\n';
function h3Seg(src,start,endMark,from){const i=src.indexOf(start,from||0);if(i<0)return null;const j=src.indexOf(endMark,i+start.length);if(j<0)return null;return {i,j,body:src.slice(i+start.length,j)}}
function h3Split(src){
 const D=h3Seg(src,'const DESTINATIONS=','];\n');if(!D)return null;const dest=JSON.parse(D.body+']');
 const HI_END='].flatMap(([cityId,city,hs])=>hs.map(([id,name,category])=>[cityId+":"+id,{cityId,city,hotel:{id,name,category}}])));';
 const H=h3Seg(src,'const hotelIndex=new Map(',HI_END);if(!H)return null;const hi=JSON.parse(H.body+']');
 const S=h3Seg(src,'const SLUGS=','};\n');if(!S)return null;const slugs=JSON.parse(S.body+'}');
 const T=h3Seg(src,'var T3DEST=','};function altURL');if(!T)return null;const t3d=JSON.parse((T.body+'}').replace(/'([^'\\"]*)'/g,'"$1"'));
 const ST='const searchText=';const si=src.indexOf(ST);if(si<0)return null;const se=src.indexOf(';\n',si);const stExpr=src.slice(si+ST.length,se);
 const SAVED='savedHotels=new Set(raw.filter(k=>typeof k===\'string\'&&hotelIndex.has(k)).slice(0,500));';if(src.indexOf(SAVED)<0)return null;
 const UPD='const x=hotelIndex.get(key);return `';if(src.indexOf(UPD)<0)return null;
 const IMG='<img src="${g.src}" alt=';
 const seedSet=new Set(H3SEED);dest.slice().sort((a,b)=>(b.p||0)-(a.p||0)).slice(0,40).forEach(c=>seedSet.add(c.id));
 const pick=o=>{const r={};for(const k in o)if(seedSet.has(k))r[k]=o[k];return r};
 const seed={dest:dest.filter(c=>seedSet.has(c.id)),hi:[],slugs:pick(slugs),t3d:pick(t3d)};
 // replace the big literals (last first so offsets stay valid)
 let js=src;
 js=js.slice(0,T.i)+'var T3DEST=__T3D.t3d'+js.slice(T.j+1);
 js=js.slice(0,S.i)+'const SLUGS=__T3D.slugs'+js.slice(S.j+1);
 js=js.slice(0,H.i)+'const hotelIndex=new Map(__T3D.hi'+js.slice(H.j+1);
 js=js.slice(0,D.i)+'const DESTINATIONS=__T3D.dest'+js.slice(D.j+1);
 js=js.replace(SAVED,'savedHotels=new Set(raw.filter(k=>typeof k===\'string\'&&(!__T3D.full||hotelIndex.has(k))).slice(0,500));')
      .replace(UPD,'const x=hotelIndex.get(key);if(!x)return \'\';return `');
 if(js.indexOf(IMG)>=0)js=js.replace(IMG,'<img ${t3IMG(g.src,i||j)} alt=');
 js=js.replace(`(i?'decoding="async"':'fetchpriority="high"')`,`(i?'loading="lazy"':'fetchpriority="high"')`);
 const tail=`
;(function(){var F=!!__T3D.full,P=null;
function up(d){if(F)return;F=true;__T3D.full=1;DESTINATIONS.length=0;d.dest.forEach(function(c){DESTINATIONS.push(c)});
 var m=${stExpr};searchText.clear();m.forEach(function(v,k){searchText.set(k,v)});
 d.hi.forEach(function(r){r[2].forEach(function(h){var k=r[0]+':'+h[0];if(!hotelIndex.has(k))hotelIndex.set(k,{cityId:r[0],city:r[1],hotel:{id:h[0],name:h[1],category:h[2]}})})});
 Object.assign(SLUGS,d.slugs);Object.assign(T3DEST,d.t3d);
 try{if(savedHotels.size){savedHotels=new Set([...savedHotels].filter(function(k){return hotelIndex.has(k)}));updateSaved()}}catch(e){}
 var a=document.activeElement;if(a&&a.tagName==='INPUT'&&a.value)a.dispatchEvent(new Event('input',{bubbles:true}));}
window.t3Full=function(){if(F)return Promise.resolve();return P||(P=fetch(__T3D.src,{credentials:'omit'}).then(function(r){if(!r.ok)throw Error(r.status);return r.json()}).then(up).catch(function(e){P=null;throw e}))};
var rc=renderCity;renderCity=function(id,announce){if(!F&&!destinationById(id)){var A=arguments;t3Full().then(function(){renderCity.apply(null,A)}).catch(function(){});return}return rc.apply(this,arguments)};
function warm(e){var t=e.target;if(t&&t.tagName==='INPUT'&&!/date|checkbox|radio|number|hidden/.test(t.type))t3Full().catch(function(){})}
document.addEventListener('focusin',warm,true);document.addEventListener('pointerdown',warm,true);
document.addEventListener('click',function(e){if(F)return;var g=e.target.closest&&e.target.closest('#v5-go');if(!g)return;e.preventDefault();e.stopImmediatePropagation();t3Full().then(function(){g.click()},function(){})},true);
document.addEventListener('keydown',function(e){if(F||e.key!=='Enter')return;var t=e.target;if(!t||t.tagName!=='INPUT'||/date/.test(t.type))return;e.preventDefault();e.stopImmediatePropagation();t3Full().then(function(){t.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))},function(){})},true);
if(!F&&savedHotels.size)t3Full().catch(function(){});
try{var Q=new URLSearchParams(location.search),WQ=(Q.get('city')||Q.get('q')||'').trim();if(!F&&WQ)t3Full().then(function(){var w=WQ.toLowerCase(),n=normalize(WQ),hit=DESTINATIONS.find(function(c){return c.id===w||citySlug(c.id)===w})||DESTINATIONS.find(function(c){return normalize(c.city)===n})||DESTINATIONS.find(function(c){return searchText.get(c.id).includes(n)});if(hit&&hit.id!==currentCity){deepLinked=true;renderCity(hit.id,false)}},function(){})}catch(e){}
})();
/* CJ links: never send a past check-in date */
;(function(){function wk(){var d=new Date();d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()+21);while(d.getUTCDay()!==5)d.setUTCDate(d.getUTCDate()+1);var ci=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()+2);return [ci,d.toISOString().slice(0,10)]}
var today=new Date().toISOString().slice(0,10),W=wk(),L=(document.documentElement.lang||'en').slice(0,2),BL={en:'en-gb',es:'es',de:'de',fr:'fr',it:'it',pt:'pt-pt',da:'da'};
function fix(root){root=root||document;[].forEach.call(root.querySelectorAll('a[href*="anrdoezrs.net/click-101900239"]'),function(a){try{var o=new URL(a.href),u=new URL(o.searchParams.get('url'));if(!/(^|\\.)booking\\.com$/.test(u.hostname))return;var c=u.searchParams.get('checkin');if(!c||c>=today)return;u.searchParams.set('checkin',W[0]);u.searchParams.set('checkout',W[1]);if(!u.searchParams.get('lang'))u.searchParams.set('lang',BL[L]||'en-gb');o.searchParams.set('url',u.toString());a.href=o.toString()}catch(e){}});
[].forEach.call(root.querySelectorAll('a.image-fallback[href^="https://www.booking.com/hotel/"]'),function(a){try{var u=new URL(a.href);u.searchParams.delete('aid');u.searchParams.delete('label');var c=u.searchParams.get('checkin');if(c&&c<today){u.searchParams.set('checkin',W[0]);u.searchParams.set('checkout',W[1])}if(!u.searchParams.get('lang'))u.searchParams.set('lang',BL[L]||'en-gb');a.href='https://www.anrdoezrs.net/click-101900239-17293132?sid=t3home&url='+encodeURIComponent(u.toString())}catch(e){}})}
window.t3FixCJ=fix;try{fix(document.getElementById('cards'))}catch(e){}if(typeof afterCity==='function'){var p=afterCity;afterCity=function(){var r=p.apply(this,arguments);try{fix(document.getElementById('cards'))}catch(e){}return r}}})();
`;
 return {js:js+tail,seed,full:{dest,hi,slugs,t3d}};
}
async function h3Get(env,ctx,origin,hash){
 if(H3MEM[hash])return H3MEM[hash];
 const r=await fetch(origin+'/assets/t3-home-'+hash+'.js');if(!r.ok)return null;const src=await r.text();
 let out=null;try{out=h3Split(src)}catch(e){out=null}
 if(!out){H3MEM[hash]={js:src,bad:1};return H3MEM[hash]}
 const res={js:H3SS_JS+'window.__T3D=window.__T3D||'+JSON.stringify(Object.assign({src:'/_t3/h/'+hash+'.'+H3V+'.json'},out.seed))+';\n'+out.js,json:JSON.stringify(out.full)};
 H3MEM[hash]=res;return res;
}
async function h3Route(p,req,env,ctx){
 const m=p.match(/^\/_t3\/h\/([0-9a-f]{6,20})\.(h3[a-z0-9]+)\.(js|json)$/);if(!m)return null;
 if(m[2]!==H3V)return new Response('gone',{status:404});
 const ct=m[3]==='js'?'application/javascript; charset=utf-8':'application/json; charset=utf-8';
 const hd={'content-type':ct,'cache-control':'public, max-age=31536000, immutable','access-control-allow-origin':'*','x-t3-h3':H3V};
 const key='h3/'+m[1]+'.'+H3V+'.'+m[3];
 try{const v=env.T3KV&&await env.T3KV.get(key);if(v)return new Response(v,{headers:hd})}catch(e){}
 const origin=new URL(req.url).origin;const r=await h3Get(env,ctx,origin,m[1]);
 if(!r)return new Response('not found',{status:404});
 if(m[3]==='json'&&r.bad)return new Response('{}',{status:404,headers:{'content-type':'application/json'}});
 const body=m[3]==='js'?r.js:r.json;
 if(!r.bad&&env.T3KV&&ctx&&ctx.waitUntil){ctx.waitUntil(Promise.all([env.T3KV.put('h3/'+m[1]+'.'+H3V+'.js',r.js,{expirationTtl:180*86400}),env.T3KV.put('h3/'+m[1]+'.'+H3V+'.json',r.json,{expirationTtl:180*86400})]).catch(()=>{}))}
 return new Response(body,{headers:hd});
}
/* HTML: one head style block, Fraunces optional, deferred app scripts (EN home), past CJ dates fixed */
function h3Html(t,url,opts){
 opts=opts||{};
 // 1. merge every <style> block (document order) into one block in <head>
 const styles=[];t=t.replace(/<style(?:\s+id="[^"]*")?>([\s\S]*?)<\/style>/g,(m,c)=>{styles.push(c);return ''});
 if(styles.length){let css=styles.join('\n');if(opts.fontOptional)css=css.replace(/(font-family:Fraunces;[^}]*?)font-display:swap/g,'$1font-display:optional');
  let ff='';if(opts.lateFonts){css=css.replace(/@font-face\{font-family:(?:Fraunces|Inter);[^}]*url\(\/fonts\/[^}]*\}/g,m=>{ff+=m;return ''});
   if(ff){t=t.replace(/<link rel="preload" href="\/fonts\/[^"]+" as="font"[^>]*>/g,'');css+='\n';}}
  t=t.replace('</head>','<style>'+css+'</style>'+(ff?'<script>addEventListener("load",function(){setTimeout(function(){var s=document.createElement("style");s.textContent='+JSON.stringify(ff).replace(/</g,'\\u003c')+';document.head.appendChild(s)},0)})</script>':'')+'</head>')}
 if(opts.lite)return t;
 t=t.replace('<link rel="preconnect" href="https://cf.bstatic.com" crossorigin>','<link rel="preconnect" href="https://cf.bstatic.com">');
 // below-the-fold sections: skip layout/paint until near the viewport
 t=t.replace('</head>','<style>.why,.map-section,.how,.directory,.v3-band,.press,footer.v3{content-visibility:auto;contain-intrinsic-size:auto 900px}</style></head>');
 // 1b. responsive card photos (same srcset the app renders, so re-render hits the cache)
 t=t.replace(/(<div class="gallery-slide"[^>]*>)<img src="([^"]+)"([^>]*)>/g,(m,pre,u,rest)=>{const raw=u.replace(/&amp;/g,'&');if(/fetchpriority="high"/.test(rest))return pre+'<img '+h3img(raw,false,1)+rest+'>';if(!/loading=/.test(rest))rest=' loading="lazy"'+rest;return pre+'<img '+h3img(raw,true,1)+rest+'>'});
 if(t.indexOf('data-t3src=')>0)t=t.replace(/<body([^>]*)>/,m=>m+'<script>'+H3HY+'</script>');
 t=t.replace(/<link rel="preload" as="image" href="(https:\/\/cf\.bstatic\.com\/xdata\/images\/hotel\/max1024x768\/[^"]+)"/,(m,u)=>{const x=h3ss(u);if(!x)return m;return m.replace(' href=',' imagesrcset="'+x.match(/srcset="([^"]*)"/)[1]+'" imagesizes="'+H3SIZES+'" href=')});
 // 2. app scripts after the main bundle: run after first paint, in the same order
 const sm=t.match(/<script src="\/assets\/t3-home-([0-9a-f]+)\.js"><\/script>/);
 if(sm&&opts.slim!==false){const hash=sm[1],at=t.indexOf(sm[0]);let head=t.slice(0,at),rest=t.slice(at+sm[0].length);
  rest=rest.replace(/<script(\s+id="[^"]*")?>/g,(m,id)=>'<script type="t3/later"'+(id||'')+'>');
  const deep=/[?&](city|q)=/.test(url.search);
  const main=deep?'/assets/t3-home-'+hash+'.js':'/_t3/h/'+hash+'.'+H3V+'.js';
  const loader='<script>(function(){var d=document,n=0;function run(){if(n++)return;[].forEach.call(d.querySelectorAll(\'script[type="t3/later"]\'),function(o){var s=d.createElement("script");if(o.id){var i=o.id;o.removeAttribute("id");s.id=i}s.text=o.text;o.parentNode.replaceChild(s,o)})}function ld(u,f){var s=d.createElement("script");s.src=u;s.onload=run;s.onerror=f;d.body.appendChild(s)}ld("'+main+'",function(){ld("/assets/t3-home-'+hash+'.js",run)})})()</script>';
  rest=rest.replace('</body>',loader+'</body>');
  t=head+rest;
  t=t.replace('</head>','<link rel="preload" as="script" href="'+main+'"></head>');
 }
 return t;
}

const H3HOME=/^\/(?:(?:es|de|fr|it|pt|da)\/?)?$/;
function h3Page(t,p,url){if(!H3HOME.test(p))return t;try{return h3Html(t,url,{fontOptional:true,lite:p!=='/'})}catch(e){return t}}
function h3Link(t){const m=t.match(/<link rel="preload" as="image" imagesrcset="([^"]+)" imagesizes="([^"]+)" href="([^"]+)"/);if(!m)return '';const d=x=>x.replace(/&amp;/g,'&');return '<https://cf.bstatic.com>; rel=preconnect, <'+d(m[3])+'>; rel=preload; as=image; fetchpriority=high; imagesrcset="'+d(m[1])+'"; imagesizes="'+m[2]+'"'}

/* home3 edge cache: first-visit homes (no query, no css cookie) are cached 5 min per colo */
function h3Cacheable(req,url,p){return req.method==='GET'&&H3HOME.test(p)&&!url.search&&!/(^|;\s*)t3css=/.test(req.headers.get('cookie')||'')}
function h3CKey(p){return new Request('https://www.top3hotels.com/__h3c'+(p==='/'?'/root':p.replace(/\/$/,''))+'?v='+H3V+'&d='+new Date().toISOString().slice(0,10))}
async function h3CacheGet(req,url,p){if(!h3Cacheable(req,url,p))return null;try{const r=await caches.default.match(h3CKey(p));if(!r)return null;const h=new Headers(r.headers);const c=h.get('x-t3c');h.delete('x-t3c');h.set('cache-control','public, max-age=0, must-revalidate');h.set('x-t3-h3c','hit');if(c)h.append('set-cookie',c);return new Response(r.body,{status:200,headers:h})}catch(e){return null}}
async function h3CachePut(p,t,h,setc){try{const hh=new Headers(h);hh.delete('set-cookie');if(setc&&setc.v)hh.set('x-t3c',setc.v);hh.set('cache-control','public, max-age=300');await caches.default.put(h3CKey(p),new Response(t,{status:200,headers:hh}))}catch(e){}}
