// T28 (ronda 2, 8-dic-2026): pruebas móviles del origen.
// T28.2 menú (abre, foco dentro, Tab no sale, Esc cierra y devuelve el foco), T28.11 puntos de las 3 picks, T28.12 inputmode,
// T28.26 idioma con nombre en la lengua de la página, T28.27 tablas anchas enfocables, T28.29 nada tapado por la barra de cookies,
// T28.10 INP de laboratorio (Event Timing) en ciudad y portada, T28.28 carga con 3G lento (CDP), T28.45 instalabilidad (CDP),
// T28.50 capturas antes/después con --before=<base> (--shots=<dir>), T28.30/T28.31 con --browser=webkit|firefox si están instalados.
// Uso: NODE_PATH=$(npm root -g) node tools/t28/t28.cjs [base] [--before=http://localhost:8787] [--shots=dir] > informe.json
const pw = require('playwright');
const fs = require('fs'); const path = require('path');
const BASE = process.argv.find((a) => /^https?:/.test(a)) || 'http://localhost:8788';
const arg = (k) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').slice(k.length + 3);
const BEFORE = arg('before'), SH = arg('shots'), BR = arg('browser') || 'chromium';
const dev = pw.devices['iPhone 13'];
const out = { base: BASE, date: new Date().toISOString(), browser: BR, checks: [] };
const ok = (name, pass, info) => out.checks.push({ name, pass: !!pass, info });
(async () => {
  const b = await pw[BR].launch();
  const ctxOpts = BR === 'chromium' ? { ...dev } : { viewport: dev.viewport, userAgent: dev.userAgent, deviceScaleFactor: dev.deviceScaleFactor, isMobile: BR !== 'firefox' && dev.isMobile, hasTouch: dev.hasTouch };
  const c = await b.newContext(ctxOpts); const p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::|bstatic|trvl-media|ERR_/.test(m.text())) errs.push(m.text()); });
  // menu
  await p.goto(BASE + '/es/paris', { waitUntil: 'load' }); await p.waitForTimeout(600);
  const mb = p.locator('.t28mb'); ok('menú visible en móvil', await mb.isVisible());
  await mb.click(); await p.waitForTimeout(250);
  const inside = await p.evaluate(() => !!document.activeElement.closest('#t28m'));
  ok('menú abre con el foco dentro', inside && (await p.getAttribute('.t28mb', 'aria-expanded')) === 'true');
  let stay = true; for (let i = 0; i < 25; i++) { await p.keyboard.press('Tab'); if (!(await p.evaluate(() => !!document.activeElement.closest('#t28m')))) stay = false; }
  for (let i = 0; i < 5; i++) { await p.keyboard.press('Shift+Tab'); if (!(await p.evaluate(() => !!document.activeElement.closest('#t28m')))) stay = false; }
  ok('Tab y Mayús+Tab no salen del menú', stay);
  const nLinks = await p.locator('#t28m li a').count(); ok('menú con los enlaces de la cabecera, herramientas, mapa y guardados', nLinks >= 7, nLinks);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  ok('Esc cierra y devuelve el foco al botón', (await p.locator('#t28m').isHidden()) && (await p.evaluate(() => document.activeElement.classList.contains('t28mb'))));
  ok('idioma anunciado en español', (await p.getAttribute('header .lang select', 'aria-label')) === 'Idioma');
  // dots
  const dots = p.locator('.t28d button'); const nd = await dots.count(); ok('3 puntos bajo las picks', nd === 3, nd);
  if (nd === 3) { await dots.nth(2).evaluate((e) => e.click()); await p.waitForTimeout(900); ok('el punto 3 lleva a la tercera pick', (await dots.nth(2).getAttribute('aria-current')) === 'true'); }
  // tables and horizontal scroll
  ok('sin scroll horizontal en /es/paris', (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1);
  const tw = await p.evaluate(() => [...document.querySelectorAll('.tablewrap')].filter((w) => w.scrollWidth > w.clientWidth + 1).map((w) => w.tabIndex === 0 && w.getAttribute('role') === 'region' && !!w.getAttribute('aria-label')));
  ok('tablas anchas enfocables con nombre', tw.every(Boolean), tw.length);
  // cookie bar does not cover the end of the page
  const cov = await p.evaluate(() => { const cb = document.querySelector('.cbar'); if (!cb || getComputedStyle(cb).display === 'none') return 'sin barra'; scrollTo({ top: 1e7, behavior: 'instant' }); const fs = document.querySelectorAll('footer'), f = fs[fs.length - 1]; const r = f.getBoundingClientRect(), q = cb.getBoundingClientRect(); return r.bottom <= q.top + 1 ? 'libre' : 'tapado'; });
  ok('el final de la página no queda bajo la barra de cookies', cov !== 'tapado', cov);
  // numeric keyboard
  await p.goto(BASE + '/es/trip-cost', { waitUntil: 'load' }); await p.waitForTimeout(400);
  const nk = await p.evaluate(() => [...document.querySelectorAll('input[type=number]')].map((i) => i.inputMode));
  ok('teclado numérico en /es/trip-cost', nk.length && nk.every((x) => x === 'numeric' || x === 'decimal'), nk);
  // notes >= 12 px
  await p.goto(BASE + '/rome', { waitUntil: 'load' }); await p.waitForTimeout(500);
  const sm = await p.evaluate(() => [...document.querySelectorAll('main small,main th,main code,main label,main span,main b,main p,main a,main li')].filter((e) => e.offsetParent && !e.closest('svg') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2) && parseFloat(getComputedStyle(e).fontSize) < 12).length);
  ok('ningún texto de nota bajo 12 px en /rome (390 px)', sm === 0, sm);
  if (BR === 'chromium') {
    // T28.10 lab INP: Event Timing of a few taps
    const inp = {};
    for (const u of ['/rome', '/']) {
      await p.goto(BASE + u, { waitUntil: 'load' }); await p.waitForTimeout(800);
      await p.evaluate(() => { window.__inp = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.interactionId) window.__inp = Math.max(window.__inp, e.duration); })).observe({ type: 'event', durationThreshold: 16, buffered: true }); });
      for (const s of ['.t28mb', 'details summary', '[data-fav]', '.t28d button:nth-child(2)', '[data-pal]']) { const l = p.locator(s).first(); if (await l.count() && await l.isVisible().catch(() => false)) { await l.tap().catch(() => {}); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(150); } }
      inp[u] = await p.evaluate(() => window.__inp);
    }
    ok('INP de laboratorio < 200 ms (ciudad y portada)', Object.values(inp).every((v) => v < 200), inp);
    // T28.28 slow 3G (CDP): time to load event and LCP on /rome
    const cdp = await c.newCDPSession(p);
    await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: (400 * 1024) / 8, uploadThroughput: (400 * 1024) / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto(BASE + '/rome?t28=3g', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
    const t3 = await p.evaluate(() => new Promise((r) => { let l = 0; new PerformanceObserver((x) => { const e = x.getEntries(); l = e[e.length - 1].startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => r({ lcp: Math.round(l), load: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd), html: performance.getEntriesByType('navigation')[0].transferSize }), 500); }));
    ok('3G lento (400 kbit/s, 400 ms, CPU x4): /rome se pinta', t3.lcp > 0, t3);
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    // T28.45 installability
    await p.goto(BASE + '/', { waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(1500);
    const ie = await cdp.send('Page.getInstallabilityErrors').catch((e) => ({ err: String(e) }));
    const man = await cdp.send('Page.getAppManifest').catch(() => ({}));
    ok('instalable (Android emulado): sin errores de instalabilidad', ie.installabilityErrors && ie.installabilityErrors.length === 0, { errors: ie.installabilityErrors, manifest: man.url });
  }
  ok('sin errores de consola', errs.length === 0, errs.slice(0, 5));
  // T28.50 before/after
  if (SH) {
    fs.mkdirSync(SH, { recursive: true });
    for (const [tag, base] of [['despues', BASE], ...(BEFORE ? [['antes', BEFORE]] : [])]) for (const u of ['/es/paris', '/rome', '/es/trip-cost']) {
      await p.goto(base + u, { waitUntil: 'load' }); await p.waitForTimeout(700);
      await p.screenshot({ path: path.join(SH, `${tag}${u.replace(/\W+/g, '-')}.png`) });
      if (u === '/es/paris' && tag === 'despues') { await p.locator('.t28mb').click(); await p.waitForTimeout(300); await p.screenshot({ path: path.join(SH, 'despues-menu.png') }); await p.keyboard.press('Escape'); }
    }
  }
  await b.close();
  out.pass = out.checks.filter((x) => x.pass).length; out.fail = out.checks.length - out.pass;
  console.log(JSON.stringify(out, null, 1));
})();
