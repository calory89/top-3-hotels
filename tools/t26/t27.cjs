// T27 (adelantados en T26): prueba en navegador de favoritos, CSV, deshacer, contador, búsqueda con "/" y enlace #value.
// Uso: NODE_PATH=$(npm root -g) node tools/t26/t27.cjs [base]
const { chromium } = require('playwright');
const BASE = process.argv.find((a) => /^https?:/.test(a)) || 'http://localhost:8787';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage(); const out = {}; const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 140)));
  await p.goto(BASE + '/rome', { waitUntil: 'networkidle' });
  const favs = await p.$$('[data-fav]'); for (const f of favs.slice(0, 2)) await f.click();
  out.counter = await p.evaluate(() => [...document.querySelectorAll('[data-savedn]')].map((e) => e.textContent).join(','));
  await p.keyboard.press('/'); await p.waitForTimeout(300); out.palette = !!(await p.$('.pal input'));
  await p.keyboard.type('lisb'); await p.waitForTimeout(600); out.paletteHits = await p.$$eval('.pal li a', (a) => a.slice(0, 3).map((x) => x.textContent));
  await p.keyboard.press('Escape');
  await p.goto(BASE + '/rome#value', { waitUntil: 'networkidle' }); out.hashTarget = await p.evaluate(() => { const e = document.getElementById('value'); return e ? getComputedStyle(e).outlineStyle + '|' + e.className : 'none'; });
  await p.goto(BASE + '/saved', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  out.savedItems = await p.$$eval('[data-savedpage] .it', (x) => x.length);
  out.bar = await p.$$eval('.t19bar button', (x) => x.map((b) => b.textContent.trim()));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-csv27]')]);
  out.csv = (await require('fs').promises.readFile(await dl.path(), 'utf8')).split('\n').slice(0, 2);
  await p.click('[data-rm="0"]'); await p.waitForTimeout(300); out.afterRemove = await p.$$eval('[data-savedpage] .it', (x) => x.length);
  out.undoText = await p.$eval('.u27', (e) => e.textContent);
  await Promise.all([p.waitForNavigation(), p.click('.u27 button')]); await p.waitForTimeout(400);
  out.afterUndo = await p.$$eval('[data-savedpage] .it', (x) => x.length);
  await p.goto(BASE + '/trip-cost', { waitUntil: 'networkidle' });
  out.webapp = await p.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].some((s) => s.textContent.includes('WebApplication')));
  out.errs = errs; console.log(JSON.stringify(out, null, 1)); await b.close();
})();
