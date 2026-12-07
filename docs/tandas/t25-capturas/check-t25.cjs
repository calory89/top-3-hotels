const {chromium,devices}=require('playwright');const fs=require('fs');
const AXE=fs.readFileSync(__dirname+'/node_modules/axe-core/axe.min.js','utf8');
const B='http://localhost:8787';const P=['/rome','/es/dubai','/de/vienna','/prague','/lisbon'];
(async()=>{const br=await chromium.launch();const out={};
for(const [nm,ctxo] of [['m',{...devices['iPhone 13']}],['d',{viewport:{width:1280,height:900}}]]){
 const ctx=await br.newContext(ctxo);
 for(const p of P){const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto(B+p,{waitUntil:'load'});await pg.waitForTimeout(800);
  const r=await pg.evaluate(()=>({hs:document.documentElement.scrollWidth>innerWidth+1,cards:document.querySelectorAll('.card[data-t25]').length,tw:[...document.querySelectorAll('.tablewrap')].filter(w=>!w.hasAttribute('tabindex')).length,small:[...document.querySelectorAll('.card button,.card .cmp a,.acts button')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.height<44)}).map(e=>e.className||e.textContent.slice(0,15))}));
  await pg.addScriptTag({content:AXE});const ax=await pg.evaluate(async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa']});return r.violations.map(v=>v.id+':'+v.nodes.length)});
  if(p==='/rome')await pg.screenshot({path:`after-${nm}-rome.png`,fullPage:false});
  // card body click opens booking
  if(p==='/rome'){const [pop]=await Promise.all([ctx.waitForEvent('page',{timeout:5000}).catch(()=>null),pg.locator('#value .bestfor').click()]);r.click=pop?pop.url().slice(0,40):'none';if(pop)await pop.close();
   const [pop2]=await Promise.all([ctx.waitForEvent('page',{timeout:2500}).catch(()=>null),pg.locator('#value [data-fav]').click()]);r.favOpens=!!pop2;r.fav=await pg.locator('#value [data-fav]').getAttribute('aria-pressed');
   await pg.goto(B+p+'#faq-2');await pg.waitForTimeout(300);r.faqOpen=await pg.evaluate(()=>document.getElementById('faq-2').open);
   await pg.focus('#value .ring');r.tipShown=await pg.evaluate(()=>getComputedStyle(document.querySelector('#value .ring'),'::after').content.slice(0,40));
   if(nm==='d'){await pg.emulateMedia({media:'print'});await pg.pdf({path:'rome.pdf',format:'A4'});}
  }
  out[nm+p]={...r,ax,errs:errs.slice(0,3)};await pg.close()}
 await ctx.close()}
console.log(JSON.stringify(out,null,1));await br.close()})();
