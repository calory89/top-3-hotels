// T26.40 / T26.46-T26.48 / T26.36 / T26.50: hotel page v2 checks with Playwright.
// 5 fichas at 390 px (iPhone width) and 1280 px: screenshots, horizontal scroll, console errors, axe (WCAG 2.2 AA,
// with target-size), touch targets under 24 px, first 20 stops of the tab order, and A4 pages when printed.
// Uso: NODE_PATH=$(npm root -g):/ruta/a/axe/node_modules node tools/t26/check.cjs [base] [outdir] > informe.json
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.argv.find((a) => /^https?:/.test(a)) || 'http://localhost:8787';
const OUT = process.argv.slice(2).find((a) => a.startsWith('/')) || '/tmp/t26-capturas';
const HOTELS = ['/hotel/hotel-elide-rome', '/es/hotel/hotel-elide-rome', '/fr/hotel/innside-by-melia-aachen-aachen', '/hotel/haymarket-hotel-firmdale-hotels-london', '/de/hotel/radisson-blu-senator-hotel-lubeck-lubeck'];
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const rows = [];
  for (const u of HOTELS) {
    for (const w of [390, 1280]) {
      const ctx = await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
      const p = await ctx.newPage(); const errs = [];
      p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
      p.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
      const r = await p.goto(BASE + u, { waitUntil: 'networkidle', timeout: 90000 }).catch((e) => null);
      await p.waitForTimeout(800);
      const name = u.slice(1).replace(/\//g, '-') + '-' + w;
      await p.screenshot({ path: path.join(OUT, name + '.png') });
      const row = { u, w, status: r ? r.status() : 0, errs };
      row.hscroll = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      row.small = await p.evaluate(() => [...document.querySelectorAll('article a, article button, article summary')].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).display === 'inline') return false; return r.height < 24 || r.width < 24; }).map((e) => (e.className || e.tagName) + ':' + (e.textContent || '').trim().slice(0, 30)).slice(0, 8));
      if (w === 1280) {
        await p.addScriptTag({ content: AXE });
        row.axe = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }, rules: { 'target-size': { enabled: true } } })).violations.map((v) => ({ id: v.id, n: v.nodes.length, t: v.nodes.slice(0, 3).map((x) => x.target.join(' ')) })));
        const tab = [];
        for (let i = 0; i < 20; i++) { await p.keyboard.press('Tab'); tab.push(await p.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}${a.id ? '#' + a.id : ''}:${(a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 28)}` : ''; })); }
        row.tab = tab;
        await p.emulateMedia({ media: 'print' });
        const pdf = await p.pdf({ format: 'A4', printBackground: false });
        row.printPages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
        fs.writeFileSync(path.join(OUT, name + '.pdf'), pdf);
      }
      rows.push(row); await ctx.close();
    }
  }
  await b.close();
  console.log(JSON.stringify(rows, null, 1));
})();
