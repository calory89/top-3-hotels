// T20.46 (27-nov-2026): CPU time per request of the origin Worker (dist/_worker.js), measured with process.cpuUsage
// around fetch() so network waits do not count. Each path runs 3 times; the report gives the cold (first) and warm (median of the
// last 2) CPU time. Run after the build: node tools/t20/cpu_origin.mjs
import fs from "fs"; import path from "path";
const D = process.env.T3_DIST || new URL("../../dist", import.meta.url).pathname;
const w = (await import(D + "/_worker.js/index.js")).default;
const ASSETS = { fetch: async (r) => { const u = new URL(r.url || r); const f = path.join(D, decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f)) : new Response("nf", { status: 404 }); } };
const PATHS = ["/rome", "/es/rome", "/de/berlin", "/paris", "/hotel/hotel-elide-rome", "/country/italy", "/destinations", "/about", "/lists", "/gyms/rome", "/pools/rome", "/sitemap-en.xml", "/api/cities.json", "/llms.txt", "/fr/lisbon"];
const ctx = { waitUntil() {}, passThroughOnException() {} };
const cpu = async (p) => { const t = process.cpuUsage(); const r = await w.fetch(new Request("http://localhost:8787" + p, { redirect: "manual" }), { ASSETS }, ctx); await r.arrayBuffer(); const d = process.cpuUsage(t); return [r.status, (d.user + d.system) / 1000]; };
const rows = []; let worst = 0;
for (const p of PATHS) {
  const a = await cpu(p), b = await cpu(p), c = await cpu(p);
  const warm = Math.max(b[1], c[1]); worst = Math.max(worst, warm);
  rows.push(`| ${p} | ${a[0]} | ${a[1].toFixed(1)} ms | ${warm.toFixed(1)} ms |`);
}
const md = "| path | status | CPU cold | CPU warm |\n|---|---|---|---|\n" + rows.join("\n");
console.log(md); console.log(`\nworst warm CPU ${worst.toFixed(1)} ms (Cloudflare paid plan default limit 30 s; Free plan 10 ms)`);
