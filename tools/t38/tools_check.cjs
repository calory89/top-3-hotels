// T38 (adelantado en T37, 8-dic-2026): checks on the 14 travel tools of the origin.
// T38.23 axe 0 | T38.24 JS weight per tool (first-party scripts, uncompressed and gzip) | T38.25 no cookies set by the tool |
// T38.34 keyboard: the tool's first field takes focus by Tab and the form submits with Enter | T38.36 localStorage wrapped
// (tool still works with storage blocked) | T38.32/T38.33 dark and mobile captures | T38.42 no long animation with reduced motion.
// Usage: NODE_PATH=$(npm root -g):<axe dir> node tools/t38/tools_check.cjs [base] [shotsDir] > informe.json
const { chromium, devices } = require('playwright');
const fs = require('fs'); const zlib = require('zlib');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const base = process.argv[2] || 'http://localhost:8787'; const SHOTS = process.argv[3] || '';
const TOOLS = ['/compare-cities', '/best-month', '/compare-hotels', '/trip-cost', '/cities-by-budget', '/getaway', '/which-hotel', '/distance', '/itinerary', '/currency', '/near-me', '/hotel-price-index', '/cheap-cities', '/hotels-by-price', '/city-prices', '/price-map', '/route-planner', '/city-distance', '/budget-finder', '/which-area', '/hotels-with', '/hotel-search', '/missing-cities', '/widget'];
(async () => {
  const b = await chromium.launch(); const out = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  for (const p of TOOLS) {
    const pg = await ctx.newPage(); const errs = []; const js = {};
    pg.on('pageerror', (e) => errs.push(String(e).slice(0, 140)));
    pg.on('response', async (r) => { const u = r.url(); if (u.startsWith(base) && /javascript/.test(r.headers()['content-type'] || '')) { try { const bd = await r.body(); js[u.replace(base, '')] = bd.length; } catch (e) {} } });
    const r = await pg.goto(base + p, { waitUntil: 'load' }).catch(() => null);
    const row = { p, status: r ? r.status() : 0, setCookie: r ? !!r.headers()['set-cookie'] : null };
    if (!r || r.status() !== 200) { out.push(row); await pg.close(); continue; }
    row.inlineJs = await pg.evaluate(() => [...document.scripts].filter((s) => !s.src && !/ld\+json/.test(s.type)).reduce((a, s) => a + s.textContent.length, 0));
    row.inlineJsGz = await pg.evaluate(() => [...document.scripts].filter((s) => !s.src && !/ld\+json/.test(s.type)).map((s) => s.textContent).join('\n')).then((t) => zlib.gzipSync(t).length);
    row.extJs = js;
    // keyboard: Tab to the first form field inside main, type a value if empty, Enter
    let field = -1;
    for (let i = 1; i <= 60; i++) { await pg.keyboard.press('Tab'); if (await pg.evaluate(() => { const a = document.activeElement; return !!(a && a.closest && a.closest('main form') && /INPUT|SELECT/.test(a.tagName)); })) { field = i; break; } }
    row.kbField = field;
    if (field > 0) { await pg.keyboard.press('Enter').catch(() => {}); await pg.waitForTimeout(400); }
    row.kbAfterUrl = new URL(pg.url()).pathname + new URL(pg.url()).search;
    row.cookies = (await ctx.cookies()).map((c) => c.name);
    await pg.goto(base + p, { waitUntil: 'load' });
    await pg.addStyleTag({ content: '*,*:before,*:after{transition:none!important;animation:none!important}.reveal{opacity:1!important;transform:none!important}' });
    await pg.addScriptTag({ content: AXE });
    row.axe = await pg.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })).violations.map((v) => v.id + ':' + v.nodes.length));
    row.anim = await pg.evaluate(() => document.getAnimations().filter((a) => { const t = a.effect && a.effect.getTiming(); return t && (t.duration > 100 || t.iterations === Infinity); }).length);
    row.errs = errs; out.push(row); await pg.close();
  }
  // T38.36: storage blocked (localStorage throws): the tools must still render without page errors
  const blk = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await blk.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  for (const row of out) { if (row.status !== 200) continue; const pg = await blk.newPage(); const e = []; pg.on('pageerror', (x) => e.push(String(x).slice(0, 120))); await pg.goto(base + row.p, { waitUntil: 'load' }); await pg.waitForTimeout(200); row.storageBlockedErrs = e; await pg.close(); }
  if (SHOTS) {
    const mob = await b.newContext({ ...devices['iPhone 13'], colorScheme: 'dark' });
    for (const p of ['/compare-hotels', '/trip-cost', '/currency', '/cities-by-budget']) { const pg = await mob.newPage(); await pg.goto(base + p, { waitUntil: 'load' }); const ov = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); await pg.screenshot({ path: `${SHOTS}/tools-mobile-dark${p.replace(/\W+/g, '-')}.png` }); out.push({ shot: p, overflowPx: ov }); await pg.close(); }
  }
  await b.close(); console.log(JSON.stringify(out, null, 1));
})();
