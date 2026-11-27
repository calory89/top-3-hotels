// Tanda 18 (27-nov-2026): checks for T18.6, T18.14, T18.16, T18.17, T18.19, T18.21, T18.26-28, T18.33, T18.39, T18.41, T18.43, T18.46 and a keyboard walk (T18.15).
// Usage: NODE_PATH=$(npm root -g):/path/to/axe/node_modules node tools/t18/a18_check.cjs [base] > out.json
const { chromium, devices } = require('playwright');
const fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const base = process.argv[2] || 'http://localhost:8787';
const PAGES = ['/rome', '/es/rome', '/de/rome', '/hotel/hotel-elide-rome', '/es/hotel/hotel-elide-rome', '/country/italy', '/lists/spa', '/regions/tuscany', '/faq', '/contact', '/saved', '/destinations', '/accessibility', '/es/accessibility', '/de/accessibility', '/fr/accessibility', '/it/accessibility', '/pt/accessibility', '/da/accessibility', '/winter-sun', '/gyms/rome', '/tools', '/es/tools', '/fr/rome', '/it/rome', '/pt/rome', '/da/rome'];
const GENERIC = /^(read more|more|here|click here|link|ver más|más|aquí|mehr|hier|plus|ici|altro|qui|mais|aqui|mere|her|see|ver|view|go)$/i;
(async () => {
  const b = await chromium.launch();
  const out = { pages: [] };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  for (const p of PAGES) {
    const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
    const r = await pg.goto(base + p, { waitUntil: 'load', timeout: 90000 }).catch(() => null);
    const row = { p, status: r ? r.status() : 0 };
    if (!r || r.status() !== 200) { out.pages.push(row); await pg.close(); continue; }
    await pg.addStyleTag({ content: '*,*:before,*:after{transition:none!important;animation:none!important}.reveal{opacity:1!important;transform:none!important}' });
    await pg.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')));
    await pg.addScriptTag({ content: AXE });
    row.axe = await pg.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }, rules: { 'target-size': { enabled: true } } })).violations.map((v) => ({ id: v.id, n: v.nodes.length, t: v.nodes.slice(0, 3).map((x) => x.target.join(' ')) })));
    row.dom = await pg.evaluate((gsrc) => {
      const G = new RegExp(gsrc, 'i');
      const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
      const main = document.querySelector('main') || document.body;
      // T18.43: visible text under 14 px inside main
      const small = new Map();
      main.querySelectorAll('p,small,span,li,figcaption,td,th,a,label,.note').forEach((e) => { if (!vis(e)) return; const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(); if (t.length < 3) return; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 14) { const k = (e.className && typeof e.className === 'string' ? e.tagName.toLowerCase() + '.' + e.className.split(' ')[0] : e.tagName.toLowerCase()) + ' ' + fs + 'px'; small.set(k, (small.get(k) || 0) + 1); } });
      // T18.21: links whose accessible text is generic
      const gen = [...document.querySelectorAll('a[href]')].filter(vis).map((a) => (a.getAttribute('aria-label') || a.textContent).replace(/[↗→›»]/g, '').trim()).filter((t) => G.test(t));
      // T18.19: elements only shown on hover (CSS rules with :hover that change display/visibility/opacity)
      const hov = [];
      for (const ss of document.styleSheets) { let rs; try { rs = ss.cssRules; } catch (e) { continue; } const walk = (rl) => { for (const x of rl) { if (x.cssRules) walk(x.cssRules); else if (x.selectorText && /:hover/.test(x.selectorText) && !/:focus/.test(x.selectorText) && /(display|visibility|opacity)\s*:/.test(x.cssText) && !/(display|visibility|opacity)\s*:\s*[^;]*(transition)/.test(x.cssText)) hov.push(x.selectorText.slice(0, 90)); } }; walk(rs); }
      // T18.26-28: what a screen reader gets for the first price, ring and stars
      const name = (e) => e && (e.getAttribute('aria-label') || e.innerText.replace(/\s+/g, ' ').trim());
      const pill = document.querySelector('.pricetag,.pill'); const ring = document.querySelector('.ring'); const st = document.querySelector('.stars');
      const abbr = document.querySelectorAll('main abbr[title]').length;
      // T18.46: category badges carry text, not only colour
      const badges = [...document.querySelectorAll('.badge span,.c16-cat,.cat')].filter(vis).map((e) => e.textContent.trim()).filter((t) => !t).length;
      return { small: [...small].slice(0, 12), generic: gen.slice(0, 10), hover: [...new Set(hov)].slice(0, 12), price: pill && pill.textContent.replace(/\s+/g, ' ').trim(), ring: ring && ring.getAttribute('aria-label'), stars: st && st.getAttribute('aria-label') + ' role=' + st.getAttribute('role'), abbr, emptyBadges: badges, hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
    }, GENERIC.source);
    row.errors = errs;
    out.pages.push(row);
    await pg.close();
  }
  // T18.16: reflow at 320 CSS px (same as 1280 px at 400 % zoom); T18.17: WCAG 1.4.12 text spacing; T18.33: dark-mode focus ring
  out.reflow = [];
  const m = await b.newContext({ viewport: { width: 320, height: 640 }, deviceScaleFactor: 1 });
  await m.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  fs.mkdirSync('docs/tandas/t18-capturas', { recursive: true });
  for (const p of ['/rome', '/hotel/hotel-elide-rome', '/country/italy', '/contact', '/es/rome', '/faq']) {
    const pg = await m.newPage();
    await pg.goto(base + p, { waitUntil: 'load', timeout: 90000 });
    const a = await pg.evaluate(() => document.documentElement.scrollWidth);
    await pg.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' });
    await pg.waitForTimeout(200);
    const s = await pg.evaluate(() => { const cut = [...document.querySelectorAll('main h1,main h2,main h3,main p,main a,main button,main span')].filter((e) => { const cs = getComputedStyle(e); return (cs.overflow === 'hidden' || cs.overflowX === 'hidden') && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0; }).map((e) => e.tagName + '.' + (e.className || '').toString().split(' ')[0]); return { w: document.documentElement.scrollWidth, cut: [...new Set(cut)].slice(0, 8) }; });
    const name = p.replace(/\//g, '_') || '_home';
    await pg.screenshot({ path: `docs/tandas/t18-capturas/320${name}.png` });
    out.reflow.push({ p, width320: a, spacingWidth: s.w, clipped: s.cut });
    await pg.close();
  }
  const d = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' });
  await d.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  const pd = await d.newPage(); await pd.goto(base + '/rome', { waitUntil: 'load' });
  for (let i = 0; i < 4; i++) await pd.keyboard.press('Tab');
  out.darkFocus = await pd.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return { el: e.tagName + ' ' + (e.textContent || '').trim().slice(0, 30), outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor }; });
  await pd.screenshot({ path: 'docs/tandas/t18-capturas/dark-focus.png', clip: { x: 0, y: 0, width: 1280, height: 120 } });
  // T18.15: five keyboard-only tasks
  const k = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  const pk = await k.newPage(); const walk = [];
  const act = async () => pk.evaluate(() => { const e = document.activeElement; return e ? (e.tagName + ' ' + (e.getAttribute('aria-label') || e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 60)) : ''; });
  await pk.goto(base + '/rome', { waitUntil: 'load' });
  // 1 search: "/" opens the palette, type, Enter
  await pk.keyboard.press('/'); await pk.waitForTimeout(300);
  const palOpen = await pk.evaluate(() => !!document.querySelector('.pal') && document.activeElement.type === 'search');
  await pk.keyboard.type('paris'); await pk.waitForTimeout(800);
  // Tab must stay inside the dialog
  let inside = true; for (let i = 0; i < 6; i++) { await pk.keyboard.press('Tab'); inside = inside && await pk.evaluate(() => !!document.activeElement.closest('.pal')); }
  await pk.keyboard.press('Shift+Tab'); inside = inside && await pk.evaluate(() => !!document.activeElement.closest('.pal'));
  await pk.keyboard.press('Escape'); await pk.waitForTimeout(150);
  const back = await act();
  walk.push({ task: 'buscar (abrir con /, escribir, Tab atrapado, Escape devuelve el foco)', palOpen, trapped: inside, closed: await pk.evaluate(() => !document.querySelector('.pal')), focusAfter: back });
  await pk.keyboard.press('/'); await pk.waitForTimeout(200); await pk.keyboard.type('paris'); await pk.waitForTimeout(800);
  await Promise.all([pk.waitForNavigation({ timeout: 15000 }).catch(() => null), pk.keyboard.press('Enter')]);
  walk.push({ task: 'buscar y Enter', url: pk.url().replace(base, '') });
  // 2 choose: Tab until the first Booking link of a pick
  await pk.goto(base + '/rome', { waitUntil: 'load' }); let found = '';
  for (let i = 0; i < 80 && !found; i++) { await pk.keyboard.press('Tab'); const t = await act(); if (/booking/i.test(t) && /A /.test('A ' + t)) found = t + ' (Tab ' + (i + 1) + ')'; }
  walk.push({ task: 'elegir: llegar al primer enlace a Booking con Tab', reached: found });
  // 3 save: Tab to the first save button and press Enter
  await pk.goto(base + '/rome', { waitUntil: 'load' }); let saved = null;
  for (let i = 0; i < 80; i++) { await pk.keyboard.press('Tab'); const isFav = await pk.evaluate(() => document.activeElement.hasAttribute('data-fav')); if (isFav) { await pk.keyboard.press('Enter'); await pk.waitForTimeout(300); saved = await pk.evaluate(() => ({ pressed: document.activeElement.getAttribute('aria-pressed'), live: (document.querySelector('.c4live,#t3live18') || {}).textContent })); break; } }
  walk.push({ task: 'guardar con Enter', saved });
  // 4 compare: open the comparison table link or the vs page with the keyboard
  await pk.goto(base + '/rome', { waitUntil: 'load' }); let cmp = '';
  for (let i = 0; i < 160 && !cmp; i++) { await pk.keyboard.press('Tab'); const t = await act(); if (/compar|vs/i.test(t)) cmp = t + ' (Tab ' + (i + 1) + ')'; }
  walk.push({ task: 'comparar: llegar a la comparación', reached: cmp });
  // 5 go to Booking: Enter on a Booking link opens a new tab
  await pk.goto(base + '/hotel/hotel-elide-rome', { waitUntil: 'load' }); let go = null;
  for (let i = 0; i < 80; i++) { await pk.keyboard.press('Tab'); const isB = await pk.evaluate(() => { const a = document.activeElement; return a.tagName === 'A' && /booking|\/go\//i.test(a.href); }); if (isB) { const [np] = await Promise.all([k.waitForEvent('page', { timeout: 8000 }).catch(() => null), pk.keyboard.press('Enter')]); go = { tab: i + 1, newTab: !!np, href: np ? np.url().slice(0, 60) : null }; if (np) await np.close(); break; } }
  walk.push({ task: 'ir a Booking desde la ficha con Enter', go });
  out.keyboard = walk;
  await b.close();
  console.log(JSON.stringify(out, null, 1));
})();
