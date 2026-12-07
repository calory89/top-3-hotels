// T24.35: prueba de usabilidad de la portada en 5 tareas (Playwright, móvil iPhone 13).
// Uso: NODE_PATH=$(npm root -g) node tools/t24/usab.cjs [https://www.top3hotels.com]
const { chromium, devices } = require('playwright');
const BASE = process.argv[2] || 'https://www.top3hotels.com';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const res = [];
  const task = async (name, fn) => { try { const d = await fn(); res.push({ name, ok: true, d }); } catch (e) { res.push({ name, ok: false, d: String(e.message).slice(0, 160) }); } await wait(2000); };
  await task('1 buscar ciudad con teclado', async () => {
    // networkidle + pausa: la portada pone "Rome, Italy" en el campo al cargar; si se escribe antes, el texto se mezcla
    await p.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 60000 }); await wait(2000);
    await p.click('#destination'); await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace');
    await p.keyboard.type('Lisbon', { delay: 120 });
    await p.waitForSelector('#city-options [role=option]', { timeout: 8000 });
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
    await p.waitForURL(/lisbon/i, { timeout: 15000 });
    return p.url();
  });
  await task('2 cambiar idioma a español', async () => {
    await p.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
    const v = await p.$eval('#v3-lang-sel', (s) => [...s.options].find((o) => /Español/.test(o.textContent)).value);
    await Promise.all([p.waitForNavigation({ timeout: 15000 }), p.selectOption('#v3-lang-sel', v)]);
    const lang = await p.evaluate(() => document.documentElement.lang);
    if (lang !== 'es') throw new Error('lang=' + lang);
    return p.url();
  });
  await task('3 abrir un desplegable de la portada con teclado', async () => {
    await p.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
    // primer <details> visible (el de huéspedes del buscador está oculto en móvil)
    const i = await p.$$eval('details', (ds) => ds.findIndex((d) => d.getBoundingClientRect().height > 0));
    if (i < 0) throw new Error('sin desplegables visibles');
    const s = p.locator('details > summary').nth(i); await s.focus(); await p.keyboard.press('Enter');
    const open = await p.$$eval('details', (ds, k) => ds[k].open, i); if (!open) throw new Error('no se abre');
    return await s.innerText();
  });
  await task('4 tarjeta de hotel lleva a Booking.com sin fechas', async () => {
    await p.goto(BASE + '/rome', { waitUntil: 'load', timeout: 60000 });
    const hrefs = await p.$$eval('a[href*="booking.com"]', (as) => as.map((a) => a.href));
    if (!hrefs.length) throw new Error('sin enlaces a Booking');
    const withDates = hrefs.filter((h) => /checkin=|checkout=/.test(h));
    if (withDates.length) throw new Error(withDates.length + ' enlaces con fechas');
    return hrefs.length + ' enlaces, ninguno con fechas';
  });
  await task('5 llegar a los datos abiertos desde la portada', async () => {
    await p.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
    await Promise.all([p.waitForNavigation({ timeout: 15000 }), p.click('a[href$="/open-data"]')]);
    return p.url();
  });
  console.log(JSON.stringify(res, null, 1));
  console.log(`usabilidad: ${res.filter((r) => r.ok).length}/5`);
  await b.close();
})();
