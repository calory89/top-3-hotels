// Brand images for top3hotels.com: share cards (1200x630, one per language) and the icon set.
// Run from the repo root: NODE_PATH=$(npm root -g) node tools/brand/og.mjs
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright'); const sharp = require('sharp');
const R = process.cwd(); const F = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(R, 'public/fonts', f)).toString('base64');
const MARK = fs.readFileSync(path.join(R, 'tools/brand/icon.svg'), 'utf8');
const T = {
  en: { eye: '1,295 cities · 3 picks each', a: 'The 3 best hotels', b: 'in any city.', sub: 'One Budget, one Best Value, one Luxury. Real guest scores, public rules, no paid rankings.', t: ['Budget', 'Best Value', 'Luxury'], d: ['Lowest price worth booking', 'Where price meets reviews', 'The best five-star in town'], pick: 'Our pick' },
  es: { eye: '1.295 ciudades · 3 hoteles en cada una', a: 'Los 3 mejores hoteles', b: 'de cada ciudad.', sub: 'Uno económico, uno calidad-precio y uno de lujo. Notas reales de huéspedes, sin rankings pagados.', t: ['Económico', 'Calidad-precio', 'Lujo'], d: ['El más barato que merece la pena', 'Donde precio y reseñas se cruzan', 'El mejor cinco estrellas'], pick: 'Nuestra elección' },
  de: { eye: '1.295 Städte · je 3 Hotels', a: 'Die 3 besten Hotels', b: 'in jeder Stadt.', sub: 'Eins günstig, eins mit bestem Preis-Leistungs-Verhältnis, eins Luxus. Echte Gästebewertungen, keine gekauften Rankings.', t: ['Günstig', 'Preis-Leistung', 'Luxus'], d: ['Der niedrigste Preis, der sich lohnt', 'Wo Preis und Bewertungen passen', 'Das beste Fünf-Sterne-Haus'], pick: 'Unsere Wahl' },
  fr: { eye: '1 295 villes · 3 hôtels chacune', a: 'Les 3 meilleurs hôtels', b: 'dans chaque ville.', sub: 'Un petit budget, un meilleur rapport qualité-prix, un luxe. Vraies notes clients, aucun classement payé.', t: ['Petit budget', 'Qualité-prix', 'Luxe'], d: ['Le prix le plus bas qui vaut le coup', 'Là où prix et avis se rejoignent', 'Le meilleur cinq étoiles'], pick: 'Notre choix' },
  it: { eye: '1.295 città · 3 hotel ciascuna', a: 'I 3 migliori hotel', b: 'in ogni città.', sub: 'Uno economico, uno qualità-prezzo, uno di lusso. Voti reali degli ospiti, nessuna classifica a pagamento.', t: ['Economico', 'Qualità-prezzo', 'Lusso'], d: ['Il prezzo più basso che vale la pena', 'Dove prezzo e recensioni si incontrano', 'Il miglior cinque stelle'], pick: 'La nostra scelta' },
  pt: { eye: '1295 cidades · 3 hotéis em cada', a: 'Os 3 melhores hotéis', b: 'em cada cidade.', sub: 'Um económico, um com melhor qualidade-preço, um de luxo. Notas reais de hóspedes, sem rankings pagos.', t: ['Económico', 'Qualidade-preço', 'Luxo'], d: ['O preço mais baixo que vale a pena', 'Onde preço e avaliações se encontram', 'O melhor cinco estrelas'], pick: 'A nossa escolha' },
  da: { eye: '1.295 byer · 3 hoteller i hver', a: 'De 3 bedste hoteller', b: 'i enhver by.', sub: 'Et billigt, et med bedste værdi og et luksushotel. Ægte gæstekarakterer, ingen betalte placeringer.', t: ['Budget', 'Bedste værdi', 'Luksus'], d: ['Laveste pris, der er værd at booke', 'Hvor pris og anmeldelser mødes', 'Byens bedste femstjernede'], pick: 'Vores valg' },
};
const html = (L) => { const t = T[L]; return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Fr;src:url(${F('fraunces-latin.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:Fr;src:url(${F('fraunces-latin-ext.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0100-024F}
@font-face{font-family:In;src:url(${F('inter-latin.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:In;src:url(${F('inter-latin-ext.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0100-024F}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:In,sans-serif;color:#fff;
background:radial-gradient(700px 420px at 92% 0%,#3a2a7a 0%,transparent 70%),radial-gradient(620px 420px at 0% 110%,#5a1e33 0%,transparent 70%),#0b1122}
.w{position:absolute;inset:0;padding:64px 72px;display:grid;grid-template-columns:1fr 410px;gap:48px}
.brand{display:flex;align-items:center;gap:16px;font:700 36px/1 Fr,serif;letter-spacing:-.03em}.brand svg{width:56px;height:56px}.brand b{color:#ff4d64}
.eye{margin-top:46px;font:700 17px/1 In;letter-spacing:.14em;text-transform:uppercase;color:#a9b4ce;display:flex;gap:10px;align-items:center}.eye:before{content:"";width:9px;height:9px;border-radius:50%;background:#34d399}
h1{margin-top:20px;font:600 ${L === 'en' || L === 'da' ? 74 : 66}px/1.02 Fr,serif;letter-spacing:-.035em}h1 em{display:block;font-style:italic;font-weight:500;background:linear-gradient(90deg,#ff7a8a,#ffc25c);-webkit-background-clip:text;color:transparent}
p{margin-top:24px;font:400 23px/1.45 In;color:#c9d2e6;max-width:590px}
.url{position:absolute;left:72px;bottom:52px;font:600 21px In;color:#8e9ab6;letter-spacing:.01em}
.cards{display:flex;flex-direction:column;gap:16px;justify-content:center}
.c{position:relative;display:grid;grid-template-columns:56px 1fr auto;align-items:center;gap:16px;background:#ffffff0f;border:1px solid #ffffff1f;border-radius:22px;padding:20px 22px}
.c.v{background:#fff;color:#0b1122;transform:translateX(-18px) scale(1.04);box-shadow:0 24px 60px -20px #000c}
.n{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;font:700 26px Fr}
.b .n{background:#34d39926;color:#34d399}.v .n{background:#ff4d64;color:#fff}.l .n{background:#ffc25c26;color:#ffc25c}
.c b{display:block;font:700 23px/1.15 In}.c i{display:block;font:400 17px/1.3 In;font-style:normal;opacity:.72;margin-top:3px}
.tag{position:absolute;top:-14px;right:22px;font:700 14px In;padding:7px 12px;box-shadow:0 6px 18px -6px #ff4d6499;border-radius:999px;background:#ff4d64;color:#fff;white-space:nowrap}.c .st{color:#ffc25c;font-size:18px;letter-spacing:1px}
</style></head><body><div class="w"><div><div class="brand">${MARK}<span>top<b>3</b>hotels</span></div><div class="eye">${t.eye}</div><h1>${t.a}<em>${t.b}</em></h1><p>${t.sub}</p></div>
<div class="cards"><div class="c b"><span class="n">€</span><div><b>${t.t[0]}</b><i>${t.d[0]}</i></div><span></span></div><div class="c v"><span class="n">★</span><div><b>${t.t[1]}</b><i>${t.d[1]}</i></div><span class="tag">${t.pick}</span></div><div class="c l"><span class="n">♛</span><div><b>${t.t[2]}</b><i>${t.d[2]}</i></div><span class="st">★★★★★</span></div></div></div><div class="url">top3hotels.com</div></body></html>`; };
fs.mkdirSync(path.join(R, 'public/og'), { recursive: true }); fs.mkdirSync(path.join(R, 'public/brand'), { recursive: true });
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1200, height: 630 } });
for (const L of Object.keys(T)) {
  await pg.setContent(html(L), { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready);
  const buf = await pg.screenshot({ type: 'png' });
  await sharp(buf).png({ compressionLevel: 9 }).toFile(path.join(R, `public/og/${L}.png`));
}
await br.close();
fs.copyFileSync(path.join(R, 'public/og/en.png'), path.join(R, 'public/og.png'));
// icons
const ic = (f) => fs.readFileSync(path.join(R, 'tools/brand', f));
await sharp(ic('icon.svg'), { density: 600 }).resize(180, 180).png().toFile(path.join(R, 'public/apple-touch-icon.png'));
await sharp(ic('icon.svg'), { density: 600 }).resize(192, 192).png().toFile(path.join(R, 'public/icon-192.png'));
await sharp(ic('icon.svg'), { density: 600 }).resize(512, 512).png().toFile(path.join(R, 'public/icon-512.png'));
await sharp(ic('icon-maskable.svg'), { density: 600 }).resize(512, 512).png().toFile(path.join(R, 'public/icon-maskable-512.png'));
fs.copyFileSync(path.join(R, 'tools/brand/icon.svg'), path.join(R, 'public/icon.svg'));
for (const f of ['icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) fs.copyFileSync(path.join(R, 'public', f), path.join(R, 'public/brand', f));
fs.renameSync(path.join(R, 'public/icon-maskable-512.png'), path.join(R, 'public/brand/icon-maskable-512.png'));
// favicon.ico (16 simplified + 32 + 48): rsvg-convert + ImageMagick, see tools/brand/README.md
console.log('ok');
