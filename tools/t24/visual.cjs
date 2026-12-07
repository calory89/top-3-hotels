// T24.44 / T24.34: prueba visual de la portada. Captura (solo la primera pantalla) a 320, 375, 768, 1024 y 1440 px
// y en móvil oscuro, y la compara con las referencias de docs/tandas/t24-ref con ImageMagick (compare -fuzz 8%).
// Uso: NODE_PATH=$(npm root -g) node tools/t24/visual.cjs [base] [--update] [--cities]   (--update rehace las referencias)
// T25.40: con --cities captura 5 ciudades (/prague, /es/dubai, /rome, /de/vienna, /lisbon) a 390 y 1280 px.
const { chromium } = require('playwright');
const { spawnSync } = require('child_process');
const fs = require('fs'); const path = require('path');
const BASE = process.argv.find((a) => /^https?:/.test(a)) || 'https://www.top3hotels.com';
const UPD = process.argv.includes('--update');
const REF = path.join(__dirname, '../../docs/tandas/t24-ref'); const OUT = '/tmp/t24-visual';
fs.mkdirSync(REF, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
const LIMIT = 0.25; // fracción máxima de píxeles distintos (la portada cambia de ciudad y de fotos)
(async () => {
  const b = await chromium.launch(); const rows = [];
  const CITIES = ['/prague', '/es/dubai', '/rome', '/de/vienna', '/lisbon'];
  const shots = process.argv.includes('--cities')
    ? CITIES.flatMap((u) => [[390, 'light', u], [1280, 'light', u]])
    : [[320, 'light'], [375, 'light'], [768, 'light'], [1024, 'light'], [1440, 'light'], [390, 'dark']];
  for (const [w, scheme, u = '/'] of shots) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); await p.goto(BASE + u, { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(1500);
    const hs = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const name = `${u === '/' ? 'home' : u.slice(1).replace(/\//g, '-')}-${w}-${scheme}.png`; const cur = path.join(OUT, name); const ref = path.join(REF, name);
    await p.screenshot({ path: cur }); await ctx.close();
    let diff = null;
    if (UPD || !fs.existsSync(ref)) fs.copyFileSync(cur, ref);
    else {
      // compare escribe la cifra en stderr (código 0 si iguales, 1 si distintas)
      const r = spawnSync('compare', ['-metric', 'AE', '-fuzz', '8%', ref, cur, path.join(OUT, 'diff-' + name)]);
      const o = (r.stderr || '').toString() || (r.stdout || '').toString();
      diff = parseFloat(o) / (w * 900);
    }
    rows.push({ u, w, scheme, hscroll: hs, diff: diff == null ? 'ref' : +diff.toFixed(3), ok: hs <= 0 && (diff == null || diff <= LIMIT) });
    await new Promise((r) => setTimeout(r, 1500));
  }
  console.table(rows); console.log(`visual: ${rows.filter((r) => r.ok).length}/${rows.length}`);
  await b.close(); process.exit(rows.every((r) => r.ok) ? 0 : 1);
})();
