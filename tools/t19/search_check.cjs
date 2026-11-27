// T19.1 (adelantado en T17, 27-nov-2026): 30 queries in the header search (accents, local names, one-letter typos); prints the first result.
// Usage: NODE_PATH=$(npm root -g) node tools/t19/search_check.cjs [base]
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8787';
const Q = [['München','munich'],['Roma','rome'],['Lisboa','lisbon'],['Wien','vienna'],['Firenze','florence'],['Praha','prague'],['Köln','cologne'],['Venezia','venice'],['Napoli','naples'],['Milano','milan'],['Bruxelles','brussels'],['København','copenhagen'],['Warszawa','warsaw'],['Londres','london'],['Florencia','florence'],['Zürich','zurich'],['Genève','geneva'],['Sevilla','seville'],['Málaga','malaga'],['Córdoba','cordoba'],['barcelna','barcelona'],['amsterdm','amsterdam'],['berln','berlin'],['lisbn','lisbon'],['madrd','madrid'],['valenica','valencia'],['porto','porto'],['nice','nice'],['granada','granada'],['budapst','budapest']];
(async () => {
  const b = await chromium.launch(); const pg = await (await b.newContext()).newPage();
  await pg.addInitScript(() => { try { localStorage.setItem('t3-consent', 'no'); } catch (e) {} });
  await pg.goto(base + '/rome', { waitUntil: 'load' });
  let ok = 0; const rows = [];
  for (const [q, want] of Q) {
    await pg.keyboard.press('/'); await pg.waitForSelector('.pal input');
    await pg.fill('.pal input', q); await pg.waitForTimeout(350);
    const first = await pg.evaluate(() => { const a = document.querySelector('.pal ul a, .pal ul li'); return a ? (a.getAttribute('href') || a.dataset.s || a.textContent).trim() : ''; });
    const nf = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); const hit = nf(first).includes(want) || new RegExp('(^|/)' + want + '($|[^a-z-])').test(first) || first.toLowerCase().includes(want);
    if (hit) ok++; rows.push(`${hit ? 'ok ' : 'NO '} ${q} -> ${first.slice(0, 50)} (esperado ${want})`);
    await pg.keyboard.press('Escape');
  }
  console.log(rows.join('\n')); console.log(`${ok}/${Q.length}`); await b.close();
})();
