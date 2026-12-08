// T38.29 (adelantado en T37, 8-dic-2026): OG image per travel tool and language (1200x630, text only: tool name, lead, site).
// Reads the local pages (server on :8787). Output: public/og/t38/<lang>/<tool>.jpg (the build lists them in its asset manifest).
const { chromium } = require('playwright'); const fs = require('fs');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const BASE = process.argv[2] || 'http://localhost:8787', OUT = process.argv[3] || 'public/og/t38';
const TOOLS = ['/compare-cities', '/best-month', '/compare-hotels', '/trip-cost', '/cities-by-budget', '/getaway', '/which-hotel', '/distance', '/itinerary', '/currency'];
const LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'da'];
const TAG = { en: 'Free travel tool', es: 'Herramienta de viaje gratis', de: 'Kostenloses Reisetool', fr: 'Outil de voyage gratuit', it: 'Strumento di viaggio gratuito', pt: 'Ferramenta de viagem grátis', da: 'Gratis rejseværktøj' };
const un = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 630 } }); let n = 0;
  for (const L of LANGS) {
    fs.mkdirSync(`${OUT}/${L}`, { recursive: true });
    for (const t of TOOLS) {
      const h = await (await fetch(BASE + (L === 'en' ? '' : '/' + L) + t)).text();
      const ti = un((h.match(/<h1>([^<]+)/) || [])[1] || t); const d = un((h.match(/<p class="lead">([^<]+)/) || [])[1] || '');
      const html = `<html lang="${L}"><body style="margin:0;width:1200px;height:630px;background:#0f1b2d;color:#fff;font-family:Georgia,serif;display:flex;flex-direction:column;justify-content:space-between;padding:60px 70px;box-sizing:border-box"><div style="font:700 22px Arial;letter-spacing:3px;color:#f2b8c1;text-transform:uppercase">Top3Hotels · ${esc(TAG[L])}</div><div><div style="font-size:66px;line-height:1.08">${esc(ti)}<span style="color:#d83b51">.</span></div><div style="font:27px/1.38 Arial;color:#cfd6e2;margin-top:22px">${esc(d)}</div></div><div style="font:22px Arial;color:#9fb0c8">top3hotels.com${L === 'en' ? '' : '/' + L}${t}</div></body></html>`;
      await pg.setContent(html); await pg.screenshot({ path: `${OUT}/${L}${t}.jpg`, type: 'jpeg', quality: 78 }); n++;
    }
  }
  console.log('og38', n); await b.close();
})();
