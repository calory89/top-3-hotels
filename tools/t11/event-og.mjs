// T11.40: og:image (1200x630 PNG) per event: name, dates (official, or usual season) and city. Output: public/og/events/<slug>.png
import fs from 'fs';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const res = await fetch('http://localhost:8787/api/events.json');
const { events } = await res.json();
const cities = Object.fromEntries(JSON.parse(fs.readFileSync('src/generated/seo-data.json', 'utf8')).cities.map((c) => [c.slug, c]));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const d = (s) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
fs.mkdirSync('public/og/events', { recursive: true });
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1200, height: 630 } });
for (const e of events) {
  const c = cities[e.city];
  const when = e.next_edition ? (e.next_edition.start === e.next_edition.end ? d(e.next_edition.start) : `${d(e.next_edition.start)} – ${d(e.next_edition.end)}`) : `Usually ${e.usual_season}`;
  await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;width:1200px;height:630px;background:#f6f1e7;color:#14213d;font-family:Georgia,serif}.w{padding:64px 72px;height:100%;box-sizing:border-box;display:flex;flex-direction:column}.k{font:700 26px Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#0b3b8c}.n{font-size:${e.name.length > 30 ? 70 : 88}px;font-weight:700;line-height:1.05;margin:18px 0}.d{font:700 40px Arial,sans-serif;color:#b0243f}.c{font:32px Arial,sans-serif;opacity:.75;margin-top:14px}.f{margin-top:auto;font:28px Arial,sans-serif;color:#5a6378}.f b{color:#0b3b8c}</style></head><body><div class="w"><div class="k">Where to stay · 3 hotels</div><div class="n">${esc(e.name)}</div><div class="d">${esc(when)}</div><div class="c">${esc(c ? `${c.city}, ${c.country}` : e.city)}</div><div class="f"><b>top3hotels.com</b> · Budget, Best Value and Luxury</div></div></body></html>`);
  await pg.screenshot({ path: `public/og/events/${e.slug}.png` });
}
await br.close();
console.log('og', events.length);
