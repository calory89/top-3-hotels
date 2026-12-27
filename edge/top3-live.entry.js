// top3-live entry (27 Dec 2026, Cloudflare spend). Loading worker.js (1 MB) costs about 50 ms of CPU each time an isolate starts, also for
// pages that were already finished. This small entry serves the finished copy (h4 cache) and loads worker.js only for everything else:
// pages not kept, a copy that has to be redone, APIs, HEAD, POST and the cron. Any error here falls back to worker.js.
// The lines between the marks are copied from worker.js; jobs/t3g_deploy.py checks that they are identical and, if not, deploys worker.js
// alone as before. After changing any of them in worker.js, copy them here too. Undo: delete this file and run jobs/t3g_deploy.py.
/* same as worker.js: start */
const H3HOME=/^\/(?:(?:es|de|fr|it|pt|da)\/?)?$/;
const H4V='h4d';
function h4Ok(req,url,p){return req.method==='GET'&&!url.search&&!/^\/(api|_t3|find|assets|fonts|brand|cdn-cgi|data)(\/|$)/.test(p)&&!/\.(xml|txt|json|js|css|png|jpe?g|webp|gif|svg|ico|webmanifest|woff2?|csv|pdf|zip)$/i.test(p)}
function h4Ck(req){const m=(req.headers.get('cookie')||'').match(/(?:^|;\s*)t3css=([a-z0-9]{4,40})/i);return m?m[1].toLowerCase():''}
function h4Key(p,c){return new Request('https://www.top3hotels.com/__h4c'+(p==='/'?'/root':p)+'?v='+H4V+(c?'&c='+c:''))}
function h4Ttl(p){return H3HOME.test(p)?1800:21600}
function h4Bot(req){try{return !!(req.cf&&req.cf.verifiedBotCategory)||/bot|crawl|spider|externalhit|externalagent|externalfetcher|preview/i.test(req.headers.get('user-agent')||'')}catch(e){return false}}
function h4Inm(req,et){const inm=req.headers.get('if-none-match');return !!(et&&inm&&inm.split(/\s*,\s*/).includes(et))}
function h4Day(ms){return new Date(ms).toISOString().slice(0,10)}
/* same as worker.js: end */
let app=null;
const load=async()=>app||(app=(await import('./worker.js')).default);
async function fast(req,env,ctx){
 const url=new URL(req.url),p=url.pathname;if(!h4Ok(req,url,p))return null;
 const r=await caches.default.match(h4Key(p,h4Ck(req)));if(!r)return null;
 const at=+(r.headers.get('x-t3-at')||0),now=Date.now(),age=Math.max(0,Math.round((now-at)/1000));
 const stale=!at||age>h4Ttl(p)||h4Day(at)!==h4Day(now);
 // worker.js redoes a stale copy in the background when it sees the request (once every 90 s per page)
 if(stale&&!h4Bot(req))ctx.waitUntil(load().then(a=>a.fetch(new Request(req.url,{method:'GET',headers:req.headers}),env,ctx)).then(x=>{if(x&&x.body)x.body.cancel().catch(()=>{})}).catch(()=>{}));
 const h=new Headers(r.headers),sc=h.get('x-t3sc');h.delete('x-t3sc');h.delete('x-t3-at');
 h.set('cache-control','public, max-age=0, must-revalidate');h.set('x-t3-h3c',stale?'stale':'hit');h.set('x-t3-age',String(age));h.set('x-t3-fast','1');
 if(sc){try{for(const v of JSON.parse(sc))h.append('set-cookie',v)}catch(e){}}
 if(h4Inm(req,h.get('etag'))){h.delete('content-length');return new Response(null,{status:304,headers:h})}
 return new Response(r.body,{status:200,headers:h})}
// /contact?page=/es/rome: the server page is the same with or without `page` (the browser keeps the address), so the kept copy answers
function clean(req){if(req.method!=='GET')return null;const u=new URL(req.url);if(!u.search||!/^\/(?:(?:es|de|fr|it|pt|da)\/)?contact$/.test(u.pathname))return null;
 for(const k of u.searchParams.keys())if(k!=='page')return null;return new Request(u.origin+u.pathname,req)}
export default {
 async fetch(req,env,ctx){try{const c=clean(req);if(c)req=c}catch(e){}try{const r=await fast(req,env,ctx);if(r)return r}catch(e){}return (await load()).fetch(req,env,ctx)},
 async scheduled(ev,env,ctx){return (await load()).scheduled(ev,env,ctx)}
};
