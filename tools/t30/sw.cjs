// T29.49: register the SW, visit 45 pages, the page cache stays at <= 41 entries (40 + /offline)
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext();const p=await c.newPage();
await p.goto('http://localhost:8787/rome');
// SW only registers on https; register by hand on localhost (secure context)
await p.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready});
await p.reload();
const cities=await p.$$eval('a[href^="/"]',as=>[...new Set(as.map(a=>a.getAttribute('href')).filter(h=>/^\/[a-z-]+$/.test(h)))].slice(0,45));
for(const u of cities){await p.goto('http://localhost:8787'+u,{waitUntil:'domcontentloaded'}).catch(()=>{})}
await p.waitForTimeout(1500);
const n=await p.evaluate(async()=>{const o={};for(const k of await caches.keys()){o[k]=(await (await caches.open(k)).keys()).length}return o});
console.log(cities.length,'pages visited',JSON.stringify(n));await b.close()})();
