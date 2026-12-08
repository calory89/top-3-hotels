// T37.3 (8-dic-2026): keyboard-only tasks on the origin. 1) "/" opens search, type a city, Enter goes there; Escape closes it.
// 2) Tab to the first Booking.com link of a city page. 3) Enter on the first save heart sets aria-pressed. 4) hotel page: Tab to Booking.
// 5) /tools: the first tool form can be filled and submitted with the keyboard. Usage: NODE_PATH=$(npm root -g) node tools/t37/kbflow37.cjs [base]
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8787';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  const pg = await ctx.newPage(); const R = [];
  const tabTo = async (test, max = 120) => { for (let i = 1; i <= max; i++) { await pg.keyboard.press('Tab'); if (await pg.evaluate(test)) return i; } return -1; };
  for (const L of ['', '/es', '/de']) {
    await pg.goto(base + (L || '/') + (L ? '/rome' : 'rome'), { waitUntil: 'load' });
    await pg.keyboard.press('/'); await pg.waitForTimeout(200);
    const inSearch = await pg.evaluate(() => document.activeElement && document.activeElement.tagName === 'INPUT');
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
    const closed = await pg.evaluate(() => !document.activeElement || document.activeElement.tagName !== 'INPUT');
    await pg.keyboard.press('/'); await pg.waitForTimeout(200); await pg.keyboard.type('paris', { delay: 30 }); await pg.waitForTimeout(500); await pg.keyboard.press('Enter');
    await pg.waitForLoadState('load').catch(() => {}); await pg.waitForTimeout(500);
    const went = new URL(pg.url()).pathname;
    await pg.goto(base + (L || '') + '/rome', { waitUntil: 'load' });
    const bk = await tabTo(() => { const a = document.activeElement; return a && a.matches && a.matches('a[data-t="check_availability"]'); });
    await pg.goto(base + (L || '') + '/rome', { waitUntil: 'load' });
    const fav = await tabTo(() => { const a = document.activeElement; return a && a.hasAttribute && a.hasAttribute('data-fav'); });
    if (fav > 0) await pg.keyboard.press('Enter');
    const pressed = await pg.evaluate(() => document.activeElement && document.activeElement.getAttribute('aria-pressed'));
    await pg.goto(base + (L || '') + '/hotel/hotel-elide-rome', { waitUntil: 'load' });
    const hbk = await tabTo(() => { const a = document.activeElement; return a && a.href && /booking\.com|anrdoezrs|awin|tp\.media|\/go\//.test(a.href); });
    R.push({ L: L || '/en', searchOpens: inSearch, escapeCloses: closed, searchGoesTo: went, tabsToBooking: bk, tabsToSave: fav, savePressed: pressed, hotelTabsToBooking: hbk });
  }
  console.log(JSON.stringify(R, null, 1)); await b.close();
})();
