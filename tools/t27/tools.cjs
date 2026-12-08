// T27.32, T27.15, T27.39, T27.48, T27.49, T27.50: automatic tests of the travel tools with Playwright.
// Uso: node tools/t27/tools.cjs [base] [--browser=chromium|webkit|firefox] [--shots=/dir] [--axe]
// Sale con código 1 si falla alguna prueba. Con --axe (solo chromium) pasa axe WCAG 2.2 AA en las herramientas.
// Nada de esto escribe en el sitio: solo lee páginas y usa localStorage del navegador de prueba.
const pw = require('playwright');
const fs = require('fs'); const path = require('path');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=').slice(1).join('=') : d; };
const BASE = process.argv.find((a) => /^https?:/.test(a)) || 'http://localhost:8787';
const BR = arg('browser', 'chromium');
const SHOTS = arg('shots', '');
const AXE = process.argv.includes('--axe');
const res = []; let fail = 0;
const ok = (name, cond, info) => { res.push({ name, ok: !!cond, info: info ?? null }); if (!cond) fail++; };
const TOOLS = ['/tools', '/city-prices', '/price-map', '/route-planner?s=rome:3,florence:2&d=2027-04-01', '/city-distance?a=paris&b=lyon', '/budget-finder?max=90&m=5', '/which-area?city=lisbon', '/hotels-with?tag=spa', '/hotel-search?q=ibis', '/missing-cities?q=lisbon', '/widget', '/compare-cities?c=rome,lisbon,prague&m=4', '/best-month?city=lisbon', '/compare-hotels?h=rome.v,paris.v', '/trip-cost?city=rome', '/cities-by-budget?max=80', '/getaway?from=rome&km=300', '/which-hotel?city=rome', '/currency', '/saved', '/es/compare-cities?c=roma,paris', '/da/best-month?city=copenhagen'];
(async () => {
  const b = await pw[BR].launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', locale: 'en-GB' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|favicon|429/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  const go = async (u) => { await new Promise((r) => setTimeout(r, BASE.includes('localhost') ? 0 : 2000)); const r = await p.goto(BASE + u, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(900); return r ? r.status() : 0; };
  const shot = async (n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, `${BR}-${n}.png`) }); } };

  // every tool answers 200 without page errors and without horizontal scroll
  for (const u of TOOLS) {
    errs.length = 0;
    const st = await go(u);
    const hs = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(`200 ${u}`, st === 200, st); ok(`sin errores ${u}`, errs.length === 0, errs.slice(0, 3)); ok(`sin scroll horizontal ${u}`, hs <= 1, hs);
    if (AXE && BR === 'chromium') {
      await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const v = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })).violations.map((x) => `${x.id}:${x.nodes.length}:${x.nodes[0].target.join(' ')}`));
      ok(`axe 0 ${u}`, v.length === 0, v);
    }
  }
  // T38.22 (8-dic): functional checks of the T38 tools
  await go('/route-planner');
  await p.fill('input[name=c1]', 'Rome'); await p.fill('input[name=n1]', '3'); await p.fill('input[name=c2]', 'Florence'); await p.fill('input[name=d]', '2027-04-01');
  await Promise.all([p.waitForNavigation({ timeout: 60000 }), p.click('form.t38rp button[type=submit]')]);
  ok('T38.4 ruta con 2 paradas', (await p.locator('.t19 table tbody tr').count()) === 2);
  ok('T38.10 enlace para compartir', /s=rome:3,florence:2/.test(await p.locator('a[href*="s=rome:3"]').first().getAttribute('href') || ''));
  const ics = await p.locator('a[href*="route-planner.ics"]').getAttribute('href');
  const icsR = await p.request.get(BASE + ics); ok('T38.8 .ics', icsR.status() === 200 && /BEGIN:VEVENT[\s\S]*BEGIN:VEVENT/.test(await icsR.text()), icsR.status());
  ok('T38.9 botón imprimir', (await p.locator('[data-print38]').count()) === 1);
  await p.locator('.t38tip > button').first().click(); ok('T38.43 tooltip abre', await p.locator('.t38tip.on [role=tooltip]').first().isVisible());
  await p.keyboard.press('Escape'); ok('T38.43 Escape cierra', (await p.locator('.t38tip.on').count()) === 0);
  await p.locator('h1').click(); await p.keyboard.press('Alt+Shift+KeyF'); ok('T38.41 atajo Alt+Mayús+F', await p.evaluate(() => !!document.activeElement && document.activeElement.closest('.t19 form') !== null));
  await go('/city-distance?a=paris&b=lyon'); ok('T38.5 distancia', /\d+ km/.test(await p.locator('.t19 .ans').first().innerText()));
  await go('/hotel-search?q=ibis'); ok('T38.19 búsqueda', (await p.locator('.t19 table tbody tr').count()) > 3);
  await go('/budget-finder?max=90&m=5&r=EU&mild=1'); ok('T38.6 presupuesto y mes', (await p.locator('.t19 table tbody tr').count()) > 3);
  await go('/which-area?city=lisbon'); ok('T38.16 zonas', (await p.locator('.t19 table tbody tr').count()) === 3);
  await go('/hotels-with?tag=pool&cc=ES'); ok('T38.18 servicio', (await p.locator('.t19 table tbody tr').count()) > 0);
  await go('/missing-cities?q=lisbon'); ok('T38.20 ciudad cubierta', (await p.locator('.t19 .ans').count()) === 1);
  await go('/price-map'); ok('T38.2 mapa con tabla', (await p.locator('.t38map circle').count()) > 20 && (await p.locator('.t19 table tbody tr').count()) > 20);
  await go('/city-prices?cc=PT'); ok('T38.1 índice por país', (await p.locator('.t19 table tbody tr').count()) > 5);
  // T27.1 compare 3 cities from the form
  await go('/compare-cities');
  await p.fill('input[name=a]', 'Rome'); await p.fill('input[name=b]', 'Lisbon'); await p.fill('input[name=x]', 'Prague');
  await Promise.all([p.waitForNavigation({ timeout: 60000 }), p.click('form.t19f button[type=submit]')]);
  ok('T27.1 tres ciudades', (await p.locator('.t19 table thead th[scope=col]').count()) === 4);
  await shot('compare-cities');
  // T27.29 best month
  await go('/best-month?city=lisbon');
  ok('T27.29 meses templados marcados', (await p.locator('td.g27').count()) > 0); await shot('best-month');
  // T27.3, T27.4, T27.46 country filters and stable sort
  await go('/country/italy');
  const all = await p.locator('table[data-t27c] tbody tr').count();
  await p.selectOption('form.t27bar select[name=k]', 'v'); await p.selectOption('form.t27bar select[name=mx]', '100');
  const vis = await p.$$eval('table[data-t27c] tbody tr:not([hidden])', (r) => r.map((x) => +x.getAttribute('data-pv')));
  ok('T27.3 filtro precio', vis.length > 0 && vis.length < all && vis.every((v) => v <= 100), { all, vis: vis.length });
  await p.selectOption('form.t27bar select[name=s]', 'p');
  const ord = await p.$$eval('table[data-t27c] tbody tr:not([hidden])', (r) => r.map((x) => +x.getAttribute('data-pv')));
  ok('T27.4 orden por precio', ord.every((v, i) => !i || ord[i - 1] <= v));
  await p.selectOption('form.t27bar select[name=s]', 'sc');
  const o1 = await p.$$eval('table[data-t27c] tbody tr', (r) => r.map((x) => x.getAttribute('data-n')).join('|'));
  await p.selectOption('form.t27bar select[name=s]', 'n'); await p.selectOption('form.t27bar select[name=s]', 'sc');
  const o2 = await p.$$eval('table[data-t27c] tbody tr', (r) => r.map((x) => x.getAttribute('data-n')).join('|'));
  ok('T27.46 orden estable', o1 === o2);
  await p.click('form.t27bar button[type=reset]'); await p.waitForTimeout(200);
  ok('T27.3 ver todas', (await p.locator('table[data-t27c] tbody tr:not([hidden])').count()) === all);
  // T27.9 map zoom
  const vb0 = await p.getAttribute('.t16map svg', 'viewBox');
  await p.click('.t27z [data-z=in]'); const vb1 = await p.getAttribute('.t16map svg', 'viewBox');
  await p.click('.t27z [data-z="0"]'); const vb2 = await p.getAttribute('.t16map svg', 'viewBox');
  ok('T27.9 zoom del mapa', vb0 !== vb1 && vb2 === vb0, { vb0, vb1 }); await shot('country');
  // T27.28 last country
  await go('/destinations');
  ok('T27.28 último país', (await p.locator('main a[href="/country/italy"]').first().count()) > 0);
  // T27.19 city summary
  await go('/rome');
  const wa = await p.getAttribute('a[href^="https://wa.me/"]', 'href').catch(() => null);
  ok('T27.19 resumen por WhatsApp', !!wa && decodeURIComponent(wa).includes('/rome'), wa && decodeURIComponent(wa).slice(0, 160));
  // T27.39 search dialog: opens with "/", focus inside, Esc closes and gives focus back
  await p.focus('body'); await p.keyboard.press('/'); await p.waitForTimeout(300);
  const inDlg = await p.evaluate(() => { const a = document.activeElement; return !!(a && a.closest('dialog,[role=dialog]')); });
  ok('T27.39 foco en el buscador', inDlg);
  for (let i = 0; i < 12; i++) await p.keyboard.press('Tab');
  const still = await p.evaluate(() => { const a = document.activeElement; return !!(a && a.closest('dialog,[role=dialog]')); });
  ok('T27.39 foco atrapado', still);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const closed = await p.evaluate(() => ![...document.querySelectorAll('dialog[open],[role=dialog]:not([hidden])')].some((d) => !d.matches('.cbar') && d.getBoundingClientRect().height > 0)); // .cbar: aviso de consentimiento, no es el buscador
  ok('T27.39 Esc cierra', closed);
  // T27.18 chips filter the cards in place
  await go('/rome');
  const chip = p.locator('[data-t="city_chip_filter"]').first();
  if (await chip.count()) { await chip.click(); ok('T27.18 chips filtran tarjetas', (await p.locator('article.card.t27dim').count()) > 0); await chip.click(); ok('T27.18 chips se quitan', (await p.locator('article.card.t27dim').count()) === 0); }
  else ok('T27.18 chips (ninguno distinto entre tarjetas en /rome)', true, 'sin chips útiles');
  // T27.41 nothing animates with reduced motion; T27.43 every button with a title has an accessible name
  const anim = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && !(a.effect && a.effect.getTiming && a.effect.getTiming().duration <= 1)).length);
  ok('T27.41 sin animaciones con reduced-motion', anim === 0, anim);
  const tips = await p.evaluate(() => [...document.querySelectorAll('button[title],a[title]')].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim().length > 1)).map((e) => e.outerHTML.slice(0, 80)));
  ok('T27.43 tooltips con nombre accesible', tips.length === 0, tips.slice(0, 3));
  // T27.42 dark mode: tools readable (axe colour contrast) in dark
  if (AXE && BR === 'chromium') {
    await p.emulateMedia({ colorScheme: 'dark' });
    for (const u of ['/compare-cities?c=rome,lisbon,prague&m=4', '/best-month?city=lisbon', '/country/italy']) {
      await go(u); await shot('dark-' + u.split('?')[0].replace(/\W+/g, '-'));
      await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const v = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'rule', values: ['color-contrast'] } })).violations.map((x) => `${x.id}:${x.nodes.length}:${x.nodes[0].target.join(' ')}`));
      ok(`T27.42 contraste en oscuro ${u}`, v.length === 0, v);
    }
    await p.emulateMedia({ colorScheme: 'light' });
  }
  // T27.25 empty state and T27.23 trips on /saved
  await p.evaluate(() => { try { localStorage.removeItem('t3-fav'); } catch (_) {} });
  await go('/saved');
  ok('T27.25 estado vacío', await p.locator('[data-empty27]').isVisible()); await shot('saved-empty');
  await p.evaluate(() => localStorage.setItem('t3-fav', JSON.stringify([{ k: 'rome/value', s: 'rome', c: 'Rome', cat: 'value', n: 'Hotel Emona Aquaeductus', p: '' }, { k: 'lisbon/budget', s: 'lisbon', c: 'Lisbon', cat: 'budget', n: 'Dom João Glamour Hotel', p: '' }])));
  await go('/saved');
  ok('T27.23 mis viajes', (await p.locator('.t27trip').count()) === 2 && !(await p.locator('[data-empty27]').isVisible())); await shot('saved-trips');
  await b.close();
  const out = { base: BASE, browser: BR, date: new Date().toISOString(), pass: res.length - fail, fail, res };
  console.log(JSON.stringify(out, null, 1));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
