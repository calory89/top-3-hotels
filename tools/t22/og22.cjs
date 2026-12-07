// T22.28: OG image for each hero city: the 3 picks' first photos with their category and name (Booking.com photos, as on the cards)
const { chromium } = require('playwright');
const heroes = require('/home/claude/top-3-hotels/src/generated/gsc-cities.json');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  let ok = 0, miss = [];
  for (const s of heroes) {
    const p2 = await b.newPage();
    await p2.goto('http://localhost:8787/' + s, { waitUntil: 'domcontentloaded' });
    const d = await p2.evaluate(() => ({ city: (document.querySelector('.crumbs')?.textContent || '').split('›').pop().trim(), cards: [...document.querySelectorAll('#hotels > *')].slice(0, 3).map((c) => ({ img: (c.querySelector('img[src^="http"]') || {}).src || '', name: (c.querySelector('h3,h2') || {}).textContent || '', lab: ((c.querySelector('.badge > span') || {}).textContent || '').trim().replace(/^[^\p{L}]+/u, ''), k: ['budget', 'value', 'lux'].find((k) => c.className.includes(k) || c.id === k || c.querySelector('#' + k)) || '' })) }));
    await p2.close();
    if (d.cards.length < 3 || d.cards.some((c) => !c.img)) { miss.push(s); continue; }
    const lab = { budget: ['Budget', '#1f7a5a'], value: ['Best Value', '#d83b51'], lux: ['Luxury', '#b8860b'] };
    const html = `<html><body style="margin:0;width:1200px;height:630px;background:#0f1b2d;font-family:Georgia,serif;color:#fff;overflow:hidden"><div style="display:flex;gap:10px;height:440px;padding:10px">${d.cards.map((c, i) => { const [l0, col] = lab[c.k] || lab[['budget', 'value', 'lux'][i]]; const l = esc(c.lab || l0); return `<div style="flex:1;position:relative;border-radius:14px;overflow:hidden;background:#223"><img src="${esc(c.img)}" style="width:100%;height:100%;object-fit:cover"><div style="position:absolute;left:0;right:0;bottom:0;padding:14px;background:linear-gradient(transparent,rgba(0,0,0,.8))"><span style="background:${col};font:700 18px Arial;padding:4px 10px;border-radius:8px">${l}</span><div style="font:700 22px Arial;margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name.trim())}</div></div></div>`; }).join('')}</div><div style="padding:16px 30px;display:flex;justify-content:space-between;align-items:center"><div style="font-size:52px;line-height:1.1">Top 3 hotels in ${esc(d.city)}</div><div style="font:700 30px Arial">top<span style="color:#e2455e">3</span>hotels</div></div></body></html>`;
    await pg.setContent(html, { waitUntil: 'networkidle' });
    const broken = await pg.evaluate(() => [...document.images].some((i) => !i.naturalWidth));
    if (broken) { miss.push(s + '(foto)'); continue; }
    await pg.screenshot({ path: `/home/claude/top-3-hotels/public/og/h22/${s}.jpg`, type: 'jpeg', quality: 80 });
    ok++;
  }
  console.log(JSON.stringify({ ok, miss }));
  await b.close();
})();
