// 7-dic-2026 (T23 retoma 2): el deploy de Pages "web-lovable" falla si el _worker.js de TODAS las webs
// pasa de 25 MiB sin comprimir (Total Upload de wrangler). El SSR de top3 sale de Vite sin minificar
// (JSON del catálogo con sangrías y saltos de línea). Este paso solo quita espacios y comentarios
// (esbuild minifyWhitespace): no renombra ni reescribe código, así que el comportamiento es el mismo.
import fs from "node:fs";
import path from "node:path";
import { transformSync } from "esbuild";

const ROOT = process.argv[2] || "dist/_worker.js";
let before = 0, after = 0, n = 0;
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(m?js)$/.test(e.name)) {
      const src = fs.readFileSync(p, "utf8");
      const out = transformSync(src, { loader: "js", minifyWhitespace: true, legalComments: "none", charset: "utf8", target: "esnext" }).code;
      before += Buffer.byteLength(src); after += Buffer.byteLength(out); n++;
      fs.writeFileSync(p, out);
    }
  }
}
if (!fs.existsSync(ROOT)) { console.log(`minify-worker: no ${ROOT}, nada que hacer`); process.exit(0); }
walk(ROOT);
console.log(`minify-worker: ${n} archivos, ${(before / 1048576).toFixed(2)} MiB -> ${(after / 1048576).toFixed(2)} MiB`);
