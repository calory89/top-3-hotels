// T18.1/T18.7/T18.9/T18.25/T18.29/T18.30/T18.38 (adelantados en T16 retoma 2): axe-core and structural checks with Playwright.
// Usage: NODE_PATH=$(npm root -g) node tools/t17/a11y_audit.cjs [base] > informe.json   (needs playwright and axe-core)
const { chromium } = require('playwright');
const fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const base = process.argv[2] || 'http://localhost:8787';
const PAGES = ['/rome', '/es/rome', '/de/rome', '/fr/paris', '/hotel/hotel-elide-rome', '/country/italy', '/es/country/spain', '/lists/spa', '/faq', '/es/faq', '/winter-sun', '/gyms/rome', '/pools/rome', '/hotel-price-index', '/guides', '/how-we-choose', '/es/how-we-choose', '/accessibility', '/contact', '/saved', '/map', '/destinations', '/regions', '/it/rome'];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  const out = [];
  for (const p of PAGES) {
    const pg = await ctx.newPage();
    await pg.emulateMedia({ reducedMotion: 'reduce' });
    const r = await pg.goto(base + p, { waitUntil: 'load', timeout: 90000 }).catch((e) => null);
    if (!r || r.status() !== 200) { out.push({ p, status: r ? r.status() : 0 }); await pg.close(); continue; }
    // the reveal fade-in would be measured half way (false contrast errors): show everything first
    await pg.addStyleTag({ content: '*,*:before,*:after{transition:none!important;animation:none!important}.reveal{opacity:1!important;transform:none!important}' }).catch(() => {});
    await pg.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')));
    await pg.waitForTimeout(300);
    await pg.addScriptTag({ content: AXE });
    const ax = await pg.evaluate(async () => { const r = await axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }); return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, t: v.nodes.slice(0, 2).map((x) => x.target.join(' ')) })); });
    const st = await pg.evaluate(() => {
      const hs = [...document.querySelectorAll('main h1,main h2,main h3,main h4,main h5,main h6')].filter((h) => h.offsetParent !== null || getComputedStyle(h).position === 'fixed');
      const jumps = []; let prev = 0; hs.forEach((h) => { const l = +h.tagName[1]; if (prev && l > prev + 1) jumps.push(h.tagName + ': ' + h.textContent.trim().slice(0, 40)); prev = l; });
      const tables = [...document.querySelectorAll('main table')]; 
      return {
        title: document.title, h1: document.querySelectorAll('h1').length, jumps,
        tables: tables.length, noCaption: tables.filter((t) => !t.caption && !t.getAttribute('aria-label') && !t.getAttribute('aria-labelledby')).length,
        thNoScope: tables.reduce((n, t) => n + [...t.querySelectorAll('th')].filter((th) => !th.getAttribute('scope')).length, 0),
        imgNoAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
        skip: !!document.querySelector('a.skip[href="#main"]'),
        landmarks: ['header', 'nav', 'main', 'footer'].filter((s) => document.querySelector(s)).length,
        justify: [...document.querySelectorAll('main p,main li')].filter((e) => getComputedStyle(e).textAlign === 'justify').length,
        small: [...document.querySelectorAll('main p,main li,main td,main small')].filter((e) => e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12).length,
        svgNoName: [...document.querySelectorAll('main svg')].filter((s) => s.getAttribute('aria-hidden') !== 'true' && !s.querySelector('title') && !s.getAttribute('aria-label') && !s.getAttribute('aria-labelledby') && s.getAttribute('role') !== 'presentation').length,
        live: document.querySelectorAll('[aria-live]').length,
        meta: !!document.querySelector('meta[http-equiv=refresh]'),
      };
    });
    out.push({ p, status: 200, axe: ax, ...st });
    await pg.close();
  }
  await b.close();
  console.log(JSON.stringify(out, null, 1));
})();
