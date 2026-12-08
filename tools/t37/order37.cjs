// T37.33 (8-dic-2026): what a screen reader reads, in order. Takes the accessibility tree of <main> (Playwright ariaSnapshot,
// the same tree NVDA and VoiceOver read) for 4 templates in en/es and checks: the h1 comes first, the three picks are read
// Budget, Best Value, Luxury in that order, every Booking link is named with the hotel, and no heading is empty.
// Usage: NODE_PATH=$(npm root -g) node tools/t37/order37.cjs [base] > docs/tandas/t37-orden-lectura.md
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8787';
const PAGES = ['/rome', '/es/rome', '/hotel/hotel-elide-rome', '/es/hotel/hotel-elide-rome', '/data-guides/winter-in-europe', '/es/data-guides/winter-in-europe', '/contact', '/es/contact'];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  const lines = ['# T37.33: orden de lectura con el árbol de accesibilidad (8-dic-2026)', '', 'Árbol de accesibilidad de `<main>` (Playwright ariaSnapshot: lo que leen NVDA y VoiceOver). Comprobaciones: el h1 es lo primero, las tres picks se leen en el orden Económico, Mejor calidad-precio, Lujo, cada enlace a Booking lleva el nombre del hotel y no hay encabezados vacíos.', '', '| Página | Nodos | h1 primero | Orden de picks | Booking con nombre | Encabezados vacíos |', '|---|---|---|---|---|---|'];
  const samples = [];
  for (const p of PAGES) {
    await pg.goto(base + p, { waitUntil: 'load' });
    const snap = await pg.locator('main').ariaSnapshot();
    const rows = snap.split('\n');
    const firstHeading = rows.find((r) => /- heading/.test(r)) || '';
    const h1First = /\[level=1\]/.test(firstHeading);
    const cats = p.includes('/hotel/') ? '' : rows.filter((r) => /Booking\.com: [^,]+,/.test(r)).map((r) => (/Budget|Económico/.test(r) ? 'B' : /Best Value|Mejor calidad/.test(r) ? 'V' : /Luxury|Lujo/.test(r) ? 'L' : '')).filter(Boolean).join('');
    const order = !/[BVL]/.test(cats) ? 'n/a' : (cats.indexOf('B') <= cats.indexOf('V') && cats.indexOf('V') <= cats.indexOf('L') ? 'sí' : 'revisar');
    const bk = rows.filter((r) => /- '?link "[^"]*Booking\.com:/.test(r));
    const bkNamed = bk.length ? bk.filter((r) => /Booking\.com: [^,]+,/.test(r)).length + '/' + bk.length : 'n/a';
    const empty = rows.filter((r) => /- heading ""/.test(r)).length;
    lines.push(`| ${p} | ${rows.length} | ${h1First ? 'sí' : 'no'} | ${order} | ${bkNamed} | ${empty} |`);
    if (p === '/rome') samples.push(...rows.slice(0, 40));
  }
  lines.push('', '## Primeras 40 líneas de /rome', '', '```', ...samples, '```');
  console.log(lines.join('\n'));
  await b.close();
})();
