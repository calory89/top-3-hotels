// Social cards (1080x1350) for the top cities, data only (no hotel photos), plus caption queues.
import fs from 'fs';
const w = (await import(process.cwd()+'/dist/_worker.js/index.js')).default;
const env={ASSETS:{fetch:async()=>new Response('',{status:404})}};
const res = await w.fetch(new Request('https://www.top3hotels.com/data/top3hotels.json'),env,{waitUntil(){},passThroughOnException(){}});
const data = await res.json();
const idx = JSON.parse(fs.readFileSync('src/generated/seo-data.json','utf8')).cities;
const pop = new Map(idx.map(c=>[c.city+'|'+c.country,{pop:c.pop||0,slug:c.slug}]));
const by = new Map();
for (const r of data.rows){ const k=r.city+'|'+r.country; if(!by.has(k)) by.set(k,{city:r.city,country:r.country,...(pop.get(k)||{pop:0}),picks:{}}); by.get(k).picks[r.cat]={hotel:r.name,guest_score:r.score,reviews:r.reviews,stars:r.stars,reference_eur_per_night:r.nightly}; by.get(k).slug=r.slug; }
const top=[...by.values()].filter(c=>c.picks.Budget&&c.picks['Best Value']&&c.picks.Luxury).sort((a,b)=>b.pop-a.pop).slice(0,100);
const T={en:{b:'Budget',v:'Best Value',l:'Luxury',n:'night',sub:'The 3 best hotels in',foot:'Reference prices for a Nov 2026 stay. Public rules, no paid placements.'},es:{b:'Económico',v:'Calidad-precio',l:'Lujo',n:'noche',sub:'Los 3 mejores hoteles de',foot:'Precios de referencia para una estancia en nov. 2026. Reglas públicas, sin pagos de hoteles.'}};
const eur=(n,L)=>n==null?'':(L==='es'?Math.round(n)+' €':'€'+Math.round(n));
const sc=(n,L)=>n==null?'':(L==='es'?n.toFixed(1).replace('.',','):n.toFixed(1));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const html=(c,L)=>{const t=T[L];const row=(k,lab,col)=>{const p=c.picks[k];return `<div class="r"><div class="tag" style="background:${col}">${lab}</div><div class="nm">${esc(p.hotel)}</div><div class="mt"><b>${sc(p.guest_score,L)}</b>/10 · ${(p.reviews||0).toLocaleString(L==='es'?'es-ES':'en-GB')} ${L==='es'?'reseñas':'reviews'}${p.stars?' · '+'★'.repeat(p.stars):''}</div><div class="pr">${eur(p.reference_eur_per_night,L)}<span>/${t.n}</span></div></div>`};
return `<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;width:1080px;height:1350px;font-family:Georgia,'Times New Roman',serif;background:#f6f1e7;color:#14213d}.w{padding:70px 72px;height:100%;display:flex;flex-direction:column}.sub{font-family:Arial,sans-serif;font-size:30px;letter-spacing:.12em;text-transform:uppercase;opacity:.7}.city{font-size:${c.city.length>14?92:118}px;font-weight:700;line-height:1;margin:14px 0 8px}.cty{font-family:Arial,sans-serif;font-size:30px;opacity:.65;margin-bottom:34px}.r{background:#fff;border-radius:28px;padding:30px 34px;margin:0 0 24px;box-shadow:0 6px 22px rgba(20,33,61,.08);position:relative}.tag{display:inline-block;font-family:Arial,sans-serif;font-weight:700;font-size:24px;color:#fff;padding:7px 18px;border-radius:999px;margin-bottom:12px}.nm{font-size:40px;font-weight:700;line-height:1.15;max-width:640px}.mt{font-family:Arial,sans-serif;font-size:26px;opacity:.75;margin-top:10px}.pr{position:absolute;right:34px;top:30px;font-family:Arial,sans-serif;font-size:50px;font-weight:800}.pr span{font-size:24px;font-weight:600;opacity:.6}.f{margin-top:auto;font-family:Arial,sans-serif;font-size:24px;color:#5a6378;display:flex;flex-direction:column;gap:8px}.f b{opacity:1;color:#0b3b8c;font-size:30px}</style></head><body><div class="w"><div class="sub">${t.sub}</div><div class="city">${esc(c.city)}</div><div class="cty">${esc(c.country)}</div>${row('Budget',t.b,'#2a9d8f')}${row('Best Value',t.v,'#0b3b8c')}${row('Luxury',t.l,'#b08d57')}<div class="f"><b>top3hotels.com/${L==='es'?'es/':''}${c.slug}</b><span>${t.foot}</span></div></div></body></html>`};
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch(); const pg = await br.newPage({viewport:{width:1080,height:1350}});
const caps={en:[],es:[]};
for (const L of ['en','es']) for (const c of top){
  await pg.setContent(html(c,L)); await pg.screenshot({path:`marketing/cards/${L}/${c.slug}.png`, type:'png'});
  const b=c.picks.Budget,v=c.picks['Best Value'],l=c.picks.Luxury;
  const link=`https://www.top3hotels.com/${L==='es'?'es/':''}${c.slug}`;
  caps[L].push(L==='es'
    ? `${c.city} en 3 hoteles 🏨\n\nEconómico: ${b.hotel} (${sc(b.guest_score,L)}/10, ${eur(b.reference_eur_per_night,L)}/noche)\nCalidad-precio: ${v.hotel} (${sc(v.guest_score,L)}/10, ${eur(v.reference_eur_per_night,L)}/noche)\nLujo: ${l.hotel} (${sc(l.guest_score,L)}/10, ${eur(l.reference_eur_per_night,L)}/noche)\n\nElegidos con reglas públicas, sin pagos de hoteles. Precios de referencia (nov. 2026): mira el de hoy.\n${link}\n#viajes #hoteles #${c.city.replace(/[^A-Za-zÀ-ÿ]/g,'')}`
    : `${c.city} in 3 hotels 🏨\n\nBudget: ${b.hotel} (${sc(b.guest_score,L)}/10, ${eur(b.reference_eur_per_night,L)}/night)\nBest Value: ${v.hotel} (${sc(v.guest_score,L)}/10, ${eur(v.reference_eur_per_night,L)}/night)\nLuxury: ${l.hotel} (${sc(l.guest_score,L)}/10, ${eur(l.reference_eur_per_night,L)}/night)\n\nChosen by public rules, no paid placements. Reference prices (Nov 2026 stay): check today's.\n${link}\n#travel #hotels #${c.city.replace(/[^A-Za-zÀ-ÿ]/g,'')}`);
}
await br.close();
const csv=(rows)=>'day,city,image,caption\n'+rows.map((t,i)=>[i+1,JSON.stringify(top[i].city),`marketing/cards/${rows===caps.es?'es':'en'}/${top[i].slug}.png`,JSON.stringify(t)].join(',')).join('\n')+'\n';
fs.writeFileSync('marketing/social/queue-en.csv',csv(caps.en)); fs.writeFileSync('marketing/social/queue-es.csv',csv(caps.es));
// Pinterest pins for every city (title, description, link), no images needed beyond the cards
const pins=['title,description,link'];
for (const c of [...by.values()].filter(x=>x.slug)) { const v=c.picks['Best Value']; if(!v) continue; pins.push([JSON.stringify(`Where to stay in ${c.city}: the 3 best hotels`),JSON.stringify(`Budget, best value and luxury picks in ${c.city}, ${c.country}. Best value: ${v.hotel}, rated ${sc(v.guest_score,'en')}/10. Public rules, no paid placements.`),`https://www.top3hotels.com/${c.slug}`].join(',')); }
fs.writeFileSync('marketing/social/pinterest-pins-en.csv',pins.join('\n')+'\n');
console.log('cards',top.length*2,'pins',pins.length-1);
