// T31.27, T31.41-43, T31.46, T31.50: capturas por idioma (iPhone 13 y escritorio), sin scroll horizontal ni errores,
// y prueba del aviso de idioma (sugerencia sin redirección, descartable, recuerda la elección).
const { chromium, devices } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8787';
const OUT = process.argv[3] || 'docs/tandas/t31-capturas';
const pages = [['en', '/copenhagen'], ['es', '/es/zurich'], ['de', '/de/malmo'], ['fr', '/fr/oslo'], ['it', '/it/gothenburg'], ['pt', '/pt/aarhus'], ['da', '/da/odense'], ['de', '/de/hotel/hotel-carlton-ferrara'], ['fr', '/fr/best-value/morocco'], ['it', '/it/country/egypt']];
(async () => {
  const b = await chromium.launch();
  const res = [];
  for (const [kind, ctxo] of [['movil', devices['iPhone 13']], ['escritorio', { viewport: { width: 1280, height: 900 } }]]) {
    for (const [L, p] of pages) {
      const ctx = await b.newContext({ ...ctxo, locale: L === 'en' ? 'en-GB' : L });
      const pg = await ctx.newPage(); const errs = [];
      pg.on('pageerror', (e) => errs.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::|ERR_/.test(m.text())) errs.push(m.text()); });
      const r = await pg.goto(BASE + p, { waitUntil: 'load', timeout: 90000 }).catch((e) => null);
      await pg.waitForTimeout(800);
      const m = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, lang: document.documentElement.lang, dir: document.documentElement.dir,
        font: getComputedStyle(document.body).fontFamily, special: /[åøæßüöäéèçãõ]/i.test(document.body.innerText) }));
      const f = `${OUT}/${kind}-${L}-${p.replace(/\W+/g, '_')}.png`;
      await pg.screenshot({ path: f, fullPage: false });
      res.push({ kind, L, p, status: r && r.status(), hscroll: m.sw > m.cw + 1, errs, lang: m.lang, dir: m.dir, special: m.special, shot: f });
      await ctx.close();
    }
  }
  // language suggestion: Danish browser on an English page
  const ctx = await b.newContext({ locale: 'da-DK', viewport: { width: 1280, height: 900 } });
  const pg = await ctx.newPage();
  await pg.goto(BASE + '/copenhagen', { waitUntil: 'load' }); await pg.waitForTimeout(800);
  const t = {};
  t.url_kept = new URL(pg.url()).pathname === '/copenhagen';
  t.banner = await pg.locator('.t19lang').count();
  t.banner_href = t.banner ? await pg.locator('.t19lang a').getAttribute('href') : null;
  if (t.banner) { await pg.locator('.t19lang button').click(); t.dismissed = (await pg.locator('.t19lang').count()) === 0; }
  await pg.goto(BASE + '/rome', { waitUntil: 'load' }); await pg.waitForTimeout(600);
  t.remembered_no_banner = (await pg.locator('.t19lang').count()) === 0;
  await ctx.close(); await b.close();
  const out = { pages: res, suggestion: t, fails: res.filter((x) => x.status !== 200 || x.hscroll || x.errs.length).length };
  require('fs').writeFileSync(`${OUT}/../t31-capturas.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ fails: out.fails, suggestion: t, bad: res.filter((x) => x.status !== 200 || x.hscroll || x.errs.length).map((x) => [x.kind, x.p, x.status, x.hscroll, x.errs.slice(0, 2)]) }, null, 1));
})();
