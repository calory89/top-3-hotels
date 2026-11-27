// T18.6 (27-nov-2026): contrast of category labels, prices and score rings that sit on top of photos (light and dark).
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8787';
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const scheme of ['light', 'dark']) for (const p of ['/rome', '/es/rome', '/country/italy', '/hotel/hotel-elide-rome']) {
    const c = await b.newContext({ colorScheme: scheme, viewport: { width: 1280, height: 900 } }); const pg = await c.newPage();
    await pg.goto(base + p, { waitUntil: 'load' });
    const r = await pg.evaluate(() => {
      const rgb = (s) => { const m = s.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 1]; };
      const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const bgOf = (e) => { for (let a = e; a; a = a.parentElement) { const c = rgb(getComputedStyle(a).backgroundColor); if ((c[3] ?? 1) > 0.85) return { c, el: a.className }; } return null; };
      const res = [];
      document.querySelectorAll('.badge span, .pricetag, .ring b, .hp-badge, .tile .cat, .tile b').forEach((e) => { if (!e.getClientRects().length) return; const fg = rgb(getComputedStyle(e).color); const bg = bgOf(e); if (!bg) { res.push({ sel: e.className || e.tagName, ratio: null }); return; } const L1 = lum(fg), L2 = lum(bg.c); res.push({ sel: (e.parentElement.className + ' > ' + (e.className || e.tagName)).slice(0, 40), ratio: Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100 }); });
      const m = new Map(); res.forEach((x) => { const k = x.sel; if (!m.has(k) || (x.ratio ?? 0) < (m.get(k) ?? 99)) m.set(k, x.ratio); }); return [...m];
    });
    out.push({ scheme, p, r }); await c.close();
  }
  console.log(JSON.stringify(out)); await b.close();
})();
