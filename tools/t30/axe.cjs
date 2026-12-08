// T30.14: axe (contrast, link and button names, target size) on city, pools, gyms and hotel page, light and dark, after animations. BASE=http://localhost:8787 node tools/t30/axe.cjs (needs axe-core)
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch();const out={};
for(const scheme of ['light','dark']){const c=await b.newContext({...devices['iPhone 13'],colorScheme:scheme,reducedMotion:'reduce'});await c.addInitScript(()=>{try{localStorage.setItem('t3-consent','no')}catch(_){}});const p=await c.newPage();
for(const u of ['/rome','/es/rome','/pools/bordeaux','/gyms/pau','/hotel/hotel-elide-rome']){await p.goto((process.env.BASE||'http://localhost:8787')+u,{waitUntil:'load'});await p.waitForTimeout(2500);await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
const r=await p.evaluate(async()=>{const x=await axe.run(document,{runOnly:{type:'rule',values:['color-contrast','link-name','button-name','target-size']}});return x.violations.map(v=>({id:v.id,n:v.nodes.length,ex:v.nodes.slice(0,2).map(n=>n.target.join(' '))}))});
out[scheme+' '+u]=r}await c.close()}
console.log(JSON.stringify(out,null,1));require('fs').writeFileSync('docs/tandas/t30-axe.json',JSON.stringify(out,null,1));await b.close()})();
