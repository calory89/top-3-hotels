// T29/T30 checks (ronda 2): console errors, currency on Booking links, button press state, content-visibility,
// accessible names on Booking buttons, 3 cards clickable on a phone per template (T30.29). Usage: node tools/t30/t30.cjs [base] [shots]
const { chromium, devices } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8787', SHOTS = process.argv[3] || '';
const res = []; const ok = (n, c, d) => { res.push({ n, ok: !!c, d }); console.log((c ? 'OK  ' : 'FAIL') + ' ' + n + (d ? ' :: ' + d : '')); };
(async () => {
  const b = await chromium.launch();
  for (const [name, dev] of [['iphone', devices['iPhone 13']], ['desktop', { viewport: { width: 1366, height: 900 } }]]) {
    const ctx = await b.newContext({ ...dev, locale: 'en-GB' });
    await ctx.route(/anrdoezrs\.net|booking\.com/, (r) => r.fulfill({ status: 200, body: 'stub' }));
    for (const u of ['/rome', '/es/rome', '/de/vienna', '/pools/bordeaux', '/gyms/pau', '/hotel/hotel-elide-rome', '/country/italy']) {
      const p = await ctx.newPage(); const errs = [];
      p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_|tp-em|net::/.test(m.text())) errs.push(m.text()) });
      await p.goto(BASE + u, { waitUntil: 'load' }); await p.waitForTimeout(400);
      ok(`${name} ${u} no console errors`, errs.length === 0, errs.slice(0, 2).join(' | '));
      const btns = await p.$$eval('a.btn[rel*=sponsored]', (as) => as.map((a) => ({ n: a.getAttribute('aria-label') || a.textContent.trim(), w: a.getBoundingClientRect().width, h: a.getBoundingClientRect().height, vis: !!a.offsetParent })));
      const unnamed = btns.filter((x) => !/:/.test(x.n));
      ok(`${name} ${u} Booking buttons name the hotel`, unnamed.length === 0, `${btns.length} buttons, ${unnamed.length} without hotel`);
      if (name === 'iphone') { const small = btns.filter((x) => x.vis && x.h && x.h < 44); ok(`${name} ${u} Booking buttons ≥44 px high`, small.length === 0, small.map((x) => x.h).join(',')); }
      if (SHOTS && /rome|bordeaux/.test(u)) await p.screenshot({ path: `${SHOTS}/${name}${u.replace(/\//g, '_')}.png`, fullPage: false });
      await p.close();
    }
    // currency: choose GBP, the Booking link must carry selected_currency=GBP when pressed
    const p = await ctx.newPage(); await p.goto(BASE + '/rome', { waitUntil: 'load' });
    await p.evaluate(() => localStorage.setItem('t3-cur', JSON.stringify('GBP')));
    const a = p.locator('main .card a.btn[rel*=sponsored]').first(); await a.scrollIntoViewIfNeeded();
    await a.dispatchEvent('mousedown');
    const href = await a.getAttribute('href'); const inner = decodeURIComponent((href.match(/url=([^&]+)/) || [])[1] || '');
    ok(`${name} currency follows the visitor (GBP)`, /selected_currency=GBP/.test(inner), inner.slice(0, 120));
    ok(`${name} no dates added to Booking`, !/checkin|checkout/.test(inner));
    // T30.29: up to three cards per template (pools and gyms only link hotels that have a Booking.com page) open Booking (stubbed) on tap/click
    for (const u of ['/rome', '/pools/bordeaux', '/gyms/pau']) {
      const q = await ctx.newPage(); await q.goto(BASE + u, { waitUntil: 'load' });
      const links = await q.$$eval('main a.btn[rel*=sponsored]', (as) => as.slice(0, 3).map((a) => a.href));
      ok(`${name} ${u} Booking buttons (up to 3) with an affiliate link`, links.length >= (u === '/rome' ? 3 : 1) && links.every((h) => /anrdoezrs\.net\/click-\d+-\d+\?sid=t3/.test(h)), links.length + '');
      const first = q.locator('main a.btn[rel*=sponsored]').first(); await first.scrollIntoViewIfNeeded();
      const [np] = await Promise.all([ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null), first.click()]);
      ok(`${name} ${u} tap opens Booking`, !!np || /anrdoezrs|booking/.test(q.url()), np ? np.url().slice(0, 60) : q.url().slice(0, 60));
      if (np) await np.close(); await q.close();
    }
    // content-visibility on far sections (T29.18)
    const cv = await p.evaluate(() => [...document.querySelectorAll('main section[aria-labelledby]')].filter((s) => getComputedStyle(s).contentVisibility === 'auto').length);
    ok(`${name} far sections with content-visibility:auto`, cv >= 3, cv + ' sections');
    const cmp = await p.evaluate(() => { const s = document.querySelector('section[aria-labelledby=cmp]'); return s ? getComputedStyle(s).contentVisibility : 'none' });
    ok(`${name} #cmp stays visible (in-page link target)`, cmp !== 'auto', cmp);
    await ctx.close();
  }
  await b.close();
  const f = res.filter((x) => !x.ok).length; console.log(`\n${res.length - f}/${f}`);
  require('fs').writeFileSync(process.env.OUT || '/dev/null', JSON.stringify({ base: BASE, pass: res.length - f, fail: f, res }, null, 1));
  process.exit(f ? 1 : 0);
})();
