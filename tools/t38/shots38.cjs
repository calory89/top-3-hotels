// T38.49 (8-dic): captures of the T38 tools, iPhone 13 and desktop, plus the route plan printed to PDF (T38.9, T38.44). Checks horizontal scroll and page errors.
// Uso: NODE_PATH=$(npm root -g) node tools/t38/shots38.cjs [base] [dir]
const { chromium, devices } = require('playwright'); const fs = require('fs');
const base = process.argv[2] || 'http://localhost:8787'; const dir = process.argv[3] || 'docs/tandas/t38-capturas'; fs.mkdirSync(dir, { recursive: true });
const U = ['/city-prices?cc=PT', '/es/price-map', '/route-planner?s=rome:3,florence:2,venice:2&d=2027-04-01', '/de/city-distance?a=berlin&b=munich', '/budget-finder?max=90&m=5&r=EU&mild=1', '/fr/which-area?city=paris', '/hotels-with?tag=spa&cc=AT', '/hotel-search?q=ibis', '/missing-cities?q=Timbuktu', '/it/widget', '/tools', '/rome'];
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const [k, opt] of [['m', { ...devices['iPhone 13'] }], ['d', { viewport: { width: 1280, height: 900 } }]]) {
    const ctx = await b.newContext(opt);
    for (const u of U) {
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
      const r = await p.goto(base + u, { waitUntil: 'load' }); await p.waitForTimeout(300);
      const hs = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const n = u.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 60);
      await p.screenshot({ path: `${dir}/${k}-${n}.png`, fullPage: false });
      out.push({ u, k, status: r.status(), hscroll: hs, errs }); await p.close();
    }
    await ctx.close();
  }
  const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(base + '/route-planner?s=rome:3,florence:2,venice:2&d=2027-04-01'); await p.emulateMedia({ media: 'print' });
  await p.screenshot({ path: `${dir}/print-route-planner.png`, fullPage: true }); await p.pdf({ path: `${dir}/route-planner.pdf` });
  out.push({ print: await p.evaluate(() => ({ form: getComputedStyle(document.querySelector('.t19f')).display, bar: getComputedStyle(document.querySelector('.t38bar')).display, rows: document.querySelectorAll('.t19 table tbody tr').length })) });
  console.log(JSON.stringify(out, null, 1)); await b.close();
})();
