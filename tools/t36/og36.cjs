// T36.30: OG image per data guide (1200x630, text only: title, lead and the date). Reads the local /data-guides index (server on :8787).
// Output: public/og/g36/<slug>.jpg of this repo (so the build lists them in its asset manifest) and the same files in og/g36 of pub/_lovable
const { chromium } = require('playwright'); const fs = require('fs');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const OUT = process.argv[2] || '/home/claude/webs-estaticas/og/g36';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const idx = await (await fetch('http://localhost:8787/data-guides')).text();
  const links = [...new Set([...idx.matchAll(/href="\/data-guides\/([a-z0-9-]+)"/g)].map((m) => m[1]))];
  for (const s of links) {
    const h = await (await fetch('http://localhost:8787/data-guides/' + s)).text();
    const t = (h.match(/<h1>([^<]+)/) || [])[1] || s; const d = (h.match(/<p class="lead">([^<]+)/) || [])[1] || '';
    const html = `<html><body style="margin:0;width:1200px;height:630px;background:#0f1b2d;color:#fff;font-family:Georgia,serif;display:flex;flex-direction:column;justify-content:space-between;padding:60px 70px;box-sizing:border-box"><div style="font:700 22px Arial;letter-spacing:3px;color:#f2b8c1;text-transform:uppercase">Top3Hotels · Data guide</div><div><div style="font-size:64px;line-height:1.08">${t}<span style="color:#d83b51">.</span></div><div style="font:26px/1.35 Arial;color:#cfd6e2;margin-top:22px">${d}</div></div><div style="font:22px Arial;color:#9fb0c8">Built only from stored Booking.com checks · top3hotels.com/data-guides</div></body></html>`;
    await pg.setContent(html); await pg.screenshot({ path: `${OUT}/${s}.jpg`, type: 'jpeg', quality: 82 });
  }
  console.log('og', links.length); await b.close();
})();
