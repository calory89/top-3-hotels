// T28.1, T28.4, T28.5, T28.13, T28.15, T28.35, T28.37, T28.46: mobile review of 10 templates on iPhone SE, iPhone 13, Pixel 7
// (and iPad Mini, iPhone 13 landscape on 3 of them) with Playwright: horizontal scroll, viewport meta, base text size,
// input text size (no zoom on focus), touch targets under 44 px, bytes per page. Screenshots with --shots=/dir.
// Uso: node tools/t28/mobile.cjs [base] [--shots=/dir] > informe.json
const { chromium, devices } = require('playwright');
const fs = require('fs'); const path = require('path');
const BASE = process.argv.find((a) => /^https?:/.test(a)) || 'http://localhost:8787';
const SH = (process.argv.find((a) => a.startsWith('--shots=')) || '').slice(8);
const PAGES = ['/', '/rome', '/es/paris', '/country/italy', '/destinations', '/hotel/hotel-elide-rome', '/saved', '/tools', '/compare-cities?c=rome,lisbon,prague', '/this-page-does-not-exist'];
const DEV = { 'iPhone SE': devices['iPhone SE'], 'iPhone 13': devices['iPhone 13'], 'Pixel 7': devices['Pixel 7'] };
const EXTRA = { 'iPad Mini': devices['iPad Mini'], 'iPhone 13 landscape': devices['iPhone 13 landscape'] };
(async () => {
  const b = await chromium.launch(); const rows = [];
  const run = async (dn, d, u) => {
    const ctx = await b.newContext({ ...d }); const p = await ctx.newPage(); let bytes = 0;
    p.on('response', async (r) => { try { const h = r.headers()['content-length']; bytes += h ? +h : (await r.body()).length; } catch (_) {} });
    const r = await p.goto(BASE + u, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => null); await p.waitForTimeout(500);
    const m = await p.evaluate(() => {
      const vp = document.querySelector('meta[name=viewport]');
      const ps = [...document.querySelectorAll('main p')].filter((e) => e.offsetParent && e.textContent.trim().length > 40);
      const fs = ps.map((e) => parseFloat(getComputedStyle(e).fontSize));
      const inputs = [...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea')].filter((e) => e.offsetParent).map((e) => parseFloat(getComputedStyle(e).fontSize));
      const small = [...document.querySelectorAll('main a, main button, main summary, main select, main input, header a, header button')].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width || !e.offsetParent) return false; const cs = getComputedStyle(e); if (cs.display === 'inline' && e.closest('p,li,td,small,figcaption,nav.crumbs,.crumbs')) return false; return r.height < 44 || r.width < 44; });
      return { vp: vp ? vp.content : null, hs: document.documentElement.scrollWidth - innerWidth, pMin: fs.length ? Math.min(...fs) : null, pMed: fs.length ? fs.sort((a, b) => a - b)[fs.length >> 1] : null, inMin: inputs.length ? Math.min(...inputs) : null, small44: small.length, small24: small.filter((e) => { const r = e.getBoundingClientRect(); return r.height < 24 || r.width < 24; }).map((e) => (e.className || e.tagName) + ':' + (e.textContent || '').trim().slice(0, 24)).slice(0, 5) };
    });
    if (SH && (dn === 'iPhone 13' || !DEV[dn])) { fs.mkdirSync(SH, { recursive: true }); await p.screenshot({ path: path.join(SH, `${dn.replace(/\W+/g, '-')}${u.split('?')[0].replace(/\W+/g, '-') || '-home'}.png`) }); }
    rows.push({ dev: dn, u, st: r ? r.status() : 0, kb: Math.round(bytes / 1024), ...m });
    await ctx.close();
  };
  for (const [dn, d] of Object.entries(DEV)) for (const u of PAGES) await run(dn, d, u);
  for (const [dn, d] of Object.entries(EXTRA)) for (const u of ['/', '/rome', '/country/italy']) await run(dn, d, u);
  await b.close();
  const bad = rows.filter((r) => r.hs > 1 || !r.vp || (r.inMin && r.inMin < 16) || r.small24.length);
  console.log(JSON.stringify({ base: BASE, date: new Date().toISOString(), n: rows.length, bad: bad.length, rows }, null, 1));
})();
