import srv from '../ssr/ssr.mjs';
import {cities as SEO} from '../ssr/seo-data-CPbDnV-9.mjs';
import ce from '../ssr/city-extras-CheXXdIB.mjs';
import fs from 'fs';
const ctx={waitUntil(){},passThroughOnException(){}};
const env={ASSETS:{fetch:()=>new Response('x',{status:404})}};
const out={};
for(const c of SEO){const r=await srv.fetch(new Request('https://www.top3hotels.com/api/catalogue/'+c.id),env,ctx); if(r.status!==200){out[c.id]={err:r.status};continue} out[c.id]=await r.json();}
fs.writeFileSync('cat_all.json',JSON.stringify(out)); fs.writeFileSync('seo_cities.json',JSON.stringify(SEO)); fs.writeFileSync('city_extras.json',JSON.stringify(ce));
console.log(Object.keys(out).length, Object.values(out).filter(x=>x.err).length);
