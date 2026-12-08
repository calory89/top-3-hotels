// Tanda 37 (8-dic-2026): accessibility checks in a real browser on 10 templates x 3 languages (en, es, de).
// T37.1 axe (WCAG 2.0/2.1/2.2 A+AA + best-practice) | T37.2 contrast | T37.3/T37.13 keyboard walk with visible focus |
// T37.4 accessible names | T37.6 hotel photo alt | T37.7 form labels | T37.10 zoom 200 % (640 CSS px) | T37.11 reduced motion |
// T37.12 forced colours | T37.15 decorative svg aria-hidden | T37.16 same link text, different target | T37.17 carousels |
// T37.18 dialogs | T37.19 maps with list | T37.20 charts with table | T37.21 no meta refresh | T37.22 live regions |
// T37.23 target size | T37.39 abbr | T37.43 lists | T37.44 buttons vs links | T37.47 flashing.
// Usage: NODE_PATH=$(npm root -g):<dir with axe-core> node tools/t37/a11y37.cjs [base] [shotsDir] > informe.json
const { chromium } = require('playwright');
const fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const base = process.argv[2] || 'http://localhost:8787';
const SHOTS = process.argv[3] || '';
const TPL = ['/', '/rome', '/hotel/hotel-elide-rome', '/country/italy', '/destinations', '/data-guides/winter-in-europe', '/tools', '/contact', '/faq', '/lists/spa'];
const LANGS = ['', '/es', '/de'];
const STILL = '*,*:before,*:after{transition:none!important;animation:none!important}.reveal{opacity:1!important;transform:none!important}';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  const out = { when: new Date().toISOString(), base, pages: [] };
  for (const L of LANGS) for (const t of TPL) {
    const p = t === '/' ? (L || '/') : L + t;
    const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
    const r = await pg.goto(base + p, { waitUntil: 'load', timeout: 90000 }).catch(() => null);
    const row = { p, status: r ? r.status() : 0 };
    if (r && !pg.url().startsWith(base)) row.status = 'redirect:' + pg.url(); // e.g. /de/hotel/* goes to the live English page
    if (!r || row.status !== 200) { out.pages.push(row); await pg.close(); continue; }
    await pg.addStyleTag({ content: STILL }).catch(() => {});
    await pg.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')));
    await pg.waitForTimeout(200);
    await pg.addScriptTag({ content: AXE });
    row.axe = await pg.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }, rules: { 'target-size': { enabled: true } } })).violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, t: v.nodes.slice(0, 3).map((x) => x.target.join(' ')) })));
    row.dom = await pg.evaluate(() => {
      const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
      const name = (e) => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') && document.getElementById(e.getAttribute('aria-labelledby'))?.textContent) || e.textContent || e.getAttribute('title') || [...e.querySelectorAll('img[alt]')].map((i) => i.alt).join(' ') || '').replace(/\s+/g, ' ').trim();
      const R = {};
      // T37.4 interactive elements without a name
      R.noName = [...document.querySelectorAll('a[href],button,[role=button],input:not([type=hidden]),select,textarea,summary')].filter(vis).filter((e) => { if (/INPUT|SELECT|TEXTAREA/.test(e.tagName)) return !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.getAttribute('title'); return !name(e); }).map((e) => e.outerHTML.slice(0, 120));
      // T37.6 hotel photo alt
      const imgs = [...document.querySelectorAll('main img')];
      R.imgs = imgs.length;
      R.badAlt = imgs.filter((i) => !i.hasAttribute('alt') || /\.(jpe?g|png|webp)|^(image|photo|hotel|img|foto|bild)$/i.test(i.alt.trim()) || (i.alt.trim() === '' && i.closest('a') && !name(i.closest('a')))).map((i) => i.alt + ' ' + (i.getAttribute('src') || '').slice(0, 60));
      // T37.15 svg not hidden and without a role/title
      R.svgLoose = [...document.querySelectorAll('svg')].filter((s) => vis(s) && s.getAttribute('aria-hidden') !== 'true' && !s.getAttribute('role') && !s.querySelector('title') && !s.getAttribute('aria-label') && !s.closest('[aria-hidden=true]')).map((s) => (s.parentElement.className || s.parentElement.tagName).toString().slice(0, 40));
      // T37.16 same visible text, different destination
      const byText = {};
      [...document.querySelectorAll('a[href]')].filter(vis).forEach((a) => { const tx = name(a).toLowerCase(); if (!tx) return; const h = new URL(a.getAttribute('href'), location.href).href.split('#')[0]; (byText[tx] = byText[tx] || new Set()).add(h); });
      R.ambiguous = Object.entries(byText).filter(([k, s]) => s.size > 1 && k.length < 40).map(([k, s]) => k + ' (' + s.size + ')');
      // T37.23 target size (24x24 or inline in text)
      R.small = [...document.querySelectorAll('a[href],button,[role=button],input[type=checkbox],input[type=radio],summary')].filter(vis).filter((e) => { const r = e.getBoundingClientRect(); if (r.width >= 24 && r.height >= 24) return false; const d = getComputedStyle(e).display; if (e.tagName === 'A' && d === 'inline' && e.closest('p,li,td,dd,figcaption,small,span')) return false; return r.width > 0; }).map((e) => (e.tagName + '.' + (typeof e.className === 'string' ? e.className : '').split(' ')[0] + ' ' + name(e).slice(0, 25) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)));
      // T37.43 lists
      R.badLists = [...document.querySelectorAll('ul,ol')].filter((l) => [...l.children].some((c) => !/^(LI|SCRIPT|TEMPLATE)$/.test(c.tagName))).length;
      // T37.44 buttons vs links
      R.fakeLinks = [...document.querySelectorAll('a:not([href]),a[href="#"],a[href^="javascript:"],div[onclick],span[onclick]')].filter(vis).filter((a) => !(a.getAttribute('role') === 'button' && a.tabIndex >= 0)).map((e) => e.outerHTML.slice(0, 100));
      // T37.7 forms: inputs with label, errors linked
      R.inputs = [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(vis).length;
      // T37.17 carousels / T37.18 dialogs / T37.19 maps / T37.20 charts / T37.22 live regions
      R.dialogs = [...document.querySelectorAll('dialog,[role=dialog]')].map((d) => ({ modal: d.tagName === 'DIALOG' || d.getAttribute('aria-modal') === 'true', named: !!(d.getAttribute('aria-label') || d.getAttribute('aria-labelledby')) }));
      R.carousels = [...document.querySelectorAll('[aria-roledescription=carousel],.carousel,.gal,.slider')].map((c) => ({ named: !!(c.getAttribute('aria-label') || c.getAttribute('aria-labelledby')), btns: [...c.querySelectorAll('button')].filter((x) => !name(x)).length }));
      R.maps = [...document.querySelectorAll('.maplibregl-map,[data-map],.map,svg.cmap,figure.map')].length;
      R.charts = [...document.querySelectorAll('main svg[role=img]')].length;
      R.chartTables = [...document.querySelectorAll('main table.sr-only,main table.vh,main .sr-only table,main details table,main table')].length;
      R.live = document.querySelectorAll('[aria-live],[role=status],[role=alert]').length;
      R.metaRefresh = !!document.querySelector('meta[http-equiv=refresh i]');
      R.abbr = document.querySelectorAll('abbr[title]').length;
      // T37.47 flashing: infinite animations faster than 3 per second
      const fl = []; for (const ss of document.styleSheets) { let rs; try { rs = ss.cssRules; } catch (e) { continue; } const walk = (rl) => { for (const x of rl) { if (x.cssRules) walk(x.cssRules); else if (x.style && x.style.animationDuration) { const d = parseFloat(x.style.animationDuration) * (/ms/.test(x.style.animationDuration) ? 0.001 : 1); if (d && d < 0.34 && /infinite/.test(x.style.animationIterationCount || x.cssText)) fl.push(x.selectorText); } } }; walk(rs); }
      R.flash = fl;
      return R;
    });
    // T37.3 / T37.13 keyboard walk: first 40 tab stops, each must be visible and show a focus indicator
    await pg.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
    const kb = { stops: 0, hidden: [], noRing: [], trap: false };
    let last = '';
    let same = 0;
    for (let i = 0; i < 40; i++) {
      await pg.keyboard.press('Tab');
      const f = await pg.evaluate(() => {
        const e = document.activeElement; if (!e || e === document.body) return null;
        const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
        const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none') || cs.textDecorationLine.includes('underline') && e.tagName === 'A' && false;
        return { id: e.tagName + '.' + (typeof e.className === 'string' ? e.className : '').split(' ')[0] + ':' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30), vis: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.opacity !== '0', ring };
      });
      if (!f) continue;
      kb.stops++;
      if (!f.vis) kb.hidden.push(f.id);
      if (!f.ring) kb.noRing.push(f.id);
      if (f.id === last) { same++; if (same > 3) { kb.trap = true; break; } } else same = 0;
      last = f.id;
    }
    row.kb = kb;
    // T37.10 zoom 200 %: 640 CSS px wide, nothing scrolls sideways
    await pg.setViewportSize({ width: 640, height: 450 });
    await pg.waitForTimeout(150);
    row.zoom200 = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    if (SHOTS && L === '' ) await pg.screenshot({ path: `${SHOTS}/zoom200-${(t.replace(/\W+/g, '-') || 'home').replace(/^-|-$/g, '') || 'home'}.png` });
    await pg.setViewportSize({ width: 1280, height: 900 });
    row.errs = errs;
    out.pages.push(row);
    await pg.close();
  }

  // T37.2 contrast in dark mode too (axe color-contrast only)
  const dk = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' });
  await dk.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  out.dark = [];
  for (const p of TPL.concat(['/es/rome', '/de/hotel/hotel-elide-rome'])) {
    const pg = await dk.newPage(); const r = await pg.goto(base + p, { waitUntil: 'load' }).catch(() => null);
    if (!r || r.status() !== 200) { await pg.close(); continue; }
    await pg.addStyleTag({ content: STILL }).catch(() => {}); await pg.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')));
    await pg.addScriptTag({ content: AXE });
    out.dark.push({ p, contrast: await pg.evaluate(async () => (await axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] } })).violations.map((v) => ({ n: v.nodes.length, t: v.nodes.slice(0, 3).map((x) => x.target.join(' ')) }))) });
    await pg.close();
  }
  // T37.7 / T37.38 form errors: submit the contact form empty, the field gets aria-invalid and a described error
  out.forms = [];
  for (const p of ['/contact', '/es/contact', '/de/contact', '/fr/contact', '/it/contact', '/pt/contact', '/da/contact']) {
    const pg = await ctx.newPage(); const r = await pg.goto(base + p, { waitUntil: 'load' }).catch(() => null);
    if (!r || r.status() !== 200) { out.forms.push({ p, status: r ? r.status() : 0 }); await pg.close(); continue; }
    const res = await pg.evaluate(() => {
      const f = document.querySelector('main form'); if (!f) return { form: false };
      const fields = [...f.querySelectorAll('input:not([type=hidden]),select,textarea')].map((e) => ({ name: e.name || e.id, label: (e.labels && e.labels[0] ? e.labels[0].textContent : e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 60), req: e.required }));
      return { form: true, fields };
    });
    if (res.form) {
      await pg.evaluate(() => { const f = document.querySelector('main form'); const b = f.querySelector('button[type=submit],button:not([type]),input[type=submit]'); b && b.click(); });
      await pg.waitForTimeout(300);
      res.after = await pg.evaluate(() => { const e = document.querySelector('main form [aria-invalid=true]') || document.querySelector('main form :invalid'); if (!e) return null; const d = e.getAttribute('aria-describedby'); return { el: e.name || e.id, ariaInvalid: e.getAttribute('aria-invalid'), msg: (d && document.getElementById(d) ? document.getElementById(d).textContent : e.validationMessage || '').trim().slice(0, 80), focused: document.activeElement === e }; });
    }
    out.forms.push({ p, ...res });
    await pg.close();
  }
  // T37.11 reduced motion: with prefers-reduced-motion, no running animation or transition longer than 0.1 s
  const rm = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  out.reducedMotion = [];
  for (const p of ['/', '/rome', '/hotel/hotel-elide-rome', '/data-guides/winter-in-europe', '/tools']) {
    const pg = await rm.newPage(); await pg.goto(base + p, { waitUntil: 'load' });
    await pg.mouse.wheel(0, 1500); await pg.waitForTimeout(300);
    out.reducedMotion.push({ p, ...(await pg.evaluate(() => ({ long: document.getAnimations().filter((a) => { const t = a.effect && a.effect.getTiming(); return t && (t.duration > 100 || t.iterations === Infinity); }).map((a) => (a.animationName || a.transitionProperty || 'anim') + ' ' + (a.effect.target && (a.effect.target.className || a.effect.target.tagName)).toString().slice(0, 30)), smooth: getComputedStyle(document.documentElement).scrollBehavior }))) });
    await pg.close();
  }
  // T37.12 forced colours: focus still visible (outline, not only box-shadow) and capture
  const fc = await b.newContext({ viewport: { width: 1280, height: 900 }, forcedColors: 'active', colorScheme: 'dark' });
  out.forcedColors = [];
  for (const p of ['/rome', '/hotel/hotel-elide-rome', '/tools']) {
    const pg = await fc.newPage(); await pg.goto(base + p, { waitUntil: 'load' });
    for (let i = 0; i < 4; i++) await pg.keyboard.press('Tab');
    out.forcedColors.push({ p, focus: await pg.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return { el: e.tagName, outline: cs.outlineStyle + ' ' + cs.outlineWidth }; }) });
    if (SHOTS) await pg.screenshot({ path: `${SHOTS}/forced-colors${p.replace(/\W+/g, '-')}.png` });
    await pg.close();
  }
  // T37.48 print and T37.36 colour vision simulation (captures)
  if (SHOTS) {
    const pc = await b.newContext({ viewport: { width: 1000, height: 1300 } });
    const pg = await pc.newPage(); await pg.goto(base + '/rome', { waitUntil: 'load' });
    await pg.emulateMedia({ media: 'print' }); await pg.screenshot({ path: `${SHOTS}/print-rome.png` });
    await pg.pdf({ path: `${SHOTS}/print-rome.pdf`, format: 'A4' }).catch(() => {});
    await pg.emulateMedia({ media: 'screen' });
    const M = { protanopia: '0.567,0.433,0,0,0 0.558,0.442,0,0,0 0,0.242,0.758,0,0 0,0,0,1,0', deuteranopia: '0.625,0.375,0,0,0 0.7,0.3,0,0,0 0,0.3,0.7,0,0 0,0,0,1,0', tritanopia: '0.95,0.05,0,0,0 0,0.433,0.567,0,0 0,0.475,0.525,0,0 0,0,0,1,0' };
    for (const [k, v] of Object.entries(M)) {
      await pg.evaluate(([k, v]) => { document.getElementById('cvd')?.remove(); document.body.insertAdjacentHTML('beforeend', `<svg id="cvd" style="position:absolute;width:0;height:0"><filter id="f-${k}"><feColorMatrix type="matrix" values="${v}"/></filter></svg>`); document.documentElement.style.filter = `url(#f-${k})`; }, [k, v]);
      await pg.screenshot({ path: `${SHOTS}/cvd-${k}-rome.png` });
    }
    await pc.close();
  }
  await b.close();
  console.log(JSON.stringify(out, null, 1));
})();
