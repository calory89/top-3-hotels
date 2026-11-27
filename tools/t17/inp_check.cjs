// T17.5: interaction latency (Event Timing, the data behind INP) on city and hotel pages with 4x CPU slowdown.
// Usage: NODE_PATH=$(npm root -g) node tools/t17/inp_check.cjs [base]
const { chromium, devices } = require('playwright');
const base = process.argv[2] || 'http://localhost:8787';
const T = { '/rome': ['button[data-fav]', 'button.c4ph', 'details summary', 'button[data-pal]'], '/hotel/hotel-elide-rome': ['.hp5-th button:nth-child(2)', 'details summary', 'button[data-pal]'] };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'], hasTouch: false });
  await ctx.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} window.__ev = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.interactionId) window.__ev.push([e.name, Math.round(e.duration)]); })).observe({ type: 'event', durationThreshold: 16, buffered: true }); });
  for (const [p, sels] of Object.entries(T)) {
    const pg = await ctx.newPage(); pg.setDefaultTimeout(8000);
    const cdp = await ctx.newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await pg.goto(base + p, { waitUntil: 'load' }); await pg.waitForTimeout(1500);
    for (const s of sels) { const el = await pg.$(s); if (el) { await el.scrollIntoViewIfNeeded().catch(() => {}); await el.click({ timeout: 4000 }).catch(() => {}); await pg.waitForTimeout(600); await pg.keyboard.press('Escape'); await pg.waitForTimeout(300); } }
    const ev = await pg.evaluate(() => window.__ev);
    const mx = ev.reduce((m, e) => Math.max(m, e[1]), 0);
    console.log(p, 'interacciones', ev.length, 'máximo', mx, 'ms', JSON.stringify(ev.slice(0, 12)));
    await pg.close();
  }
  await b.close();
})();
