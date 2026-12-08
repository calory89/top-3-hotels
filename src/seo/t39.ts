/* T39.24 (8-dic-2026): /internal/status, internal status panel (noindex, no private data).
   What it shows comes from the repository at build time: the state of the improvement batches (docs/tandas/estado.json,
   only number, state, counts and dates) and the list of automated checks with a link to each workflow's runs on GitHub
   (the repository is public). No keys, no emails, no visitor data. */
import ESTADO_SRC from "../../docs/tandas/estado.json?raw";
import { SITE_UPDATED15 } from "./t15b";

type T = { n: number; estado: string; inicio?: string; fin?: string; hechos?: number; parciales?: number; descartados?: number; retomas?: number };
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const REPO = "https://github.com/calory89/top-3-hotels/actions/workflows/";
export const CHECKS39: [string, string, string][] = [
  ["ci-tests.yml", "every push", "format tests, JSON-LD unit tests, Worker lint and size, monitor self-tests"],
  ["weekly.yml", "Monday 04:37 UTC", "all weekly checks one after another, then the single weekly report (search, tests, speed)"],
  ["site-checks-weekly.yml", "weekly (via weekly.yml)", "50 key URLs, duplicate titles/H1, price formats, page size, links, images, open data, feeds"],
  ["qa-weekly.yml", "weekly (via weekly.yml)", "owner rules (no em dash, no false scarcity), sizes, security headers, redirects, real 404s"],
  ["links-weekly.yml", "weekly (via weekly.yml)", "affiliate links: rel sponsored, sid, no dates, language"],
  ["schema-weekly.yml", "weekly (via weekly.yml)", "structured data (JSON-LD)"],
  ["i18n-weekly.yml", "weekly (via weekly.yml)", "hreflang, language residue, local formats"],
  ["monitors-weekly.yml", "weekly (via weekly.yml)", "live monitors and spelling in 7 languages"],
  ["tools-browsers.yml", "weekly (via weekly.yml)", "travel tools in Chromium, WebKit and Firefox"],
  ["perf-weekly.yml", "weekly (via weekly.yml)", "performance budget and Lighthouse mobile"],
  ["a11y-weekly.yml", "weekly (via weekly.yml)", "axe accessibility on the origin build"],
  ["events-check.yml", "weekly (via weekly.yml)", "event editions and official links"],
  ["reports-weekly.yml", "weekly (via weekly.yml)", "404s, bots, indexable URLs, inbound links"],
  ["smoke-browser.yml", "every 6 hours", "smoke test of 30 pages and visual test of 10 templates"],
  ["monitor-uptime.yml", "every 6 hours", "uptime of key URLs"],
  ["monitor-data.yml", "daily", "picks and indexable URL counts"],
  ["audit-monthly.yml", "monthly", "npm audit and outdated packages"],
];

export function status39(): Response {
  let tandas: T[] = [];
  try { tandas = (JSON.parse(ESTADO_SRC) as { tandas: T[] }).tandas; } catch { tandas = []; }
  const count = (e: string) => tandas.filter((t) => t.estado === e).length;
  const rows = tandas.slice().reverse().map((t) =>
    `<tr><td>T${t.n}</td><td><span class="s s-${esc(t.estado)}">${esc(t.estado)}</span></td><td>${t.hechos ?? ""}</td><td>${t.parciales ?? ""}</td><td>${t.descartados ?? ""}</td><td>${esc((t.fin ?? t.inicio ?? "").slice(0, 16).replace("T", " "))}</td></tr>`).join("");
  const checks = CHECKS39.map(([f, when, what]) =>
    `<tr><td><a href="${REPO}${f}" rel="nofollow noopener">${esc(f)}</a></td><td>${esc(when)}</td><td>${esc(what)}</td></tr>`).join("");
  const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Internal status | Top3Hotels</title><meta name="robots" content="noindex, nofollow"><link rel="icon" href="/favicon.ico">
<style>:root{--bg:#fff;--fg:#1a1a1a;--mut:#5b5b5b;--line:#e3ded3;--ok:#1f7a3a;--warn:#8a5a00;--soft:#f6f3ec}
@media (prefers-color-scheme:dark){:root{--bg:#141414;--fg:#eee;--mut:#b5b5b5;--line:#333;--ok:#6fd08c;--warn:#f0c060;--soft:#1e1e1e}}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:960px;margin:0 auto;padding:24px 16px}h1{font-size:1.5rem;margin:0 0 4px}h2{font-size:1.1rem;margin:28px 0 8px}
p{color:var(--mut);margin:0 0 12px}.wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}th{background:var(--soft)}
a{color:inherit}.s{font-weight:600}.s-hecha{color:var(--ok)}.s-parcial,.s-en_curso,.s-pendiente{color:var(--warn)}
.k{display:flex;gap:16px;flex-wrap:wrap;margin:12px 0}.k div{background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:8px 12px}</style></head>
<body><main id="main"><h1>Internal status</h1>
<p>For the people who run the site. Not indexed. Built ${esc(SITE_UPDATED15)} from the repository; it holds no keys, emails or visitor data.</p>
<div class="k"><div>Batches done: <b>${count("hecha")}</b></div><div>Partial: <b>${count("parcial")}</b></div><div>In progress: <b>${count("en_curso")}</b></div><div>Pending: <b>${count("pendiente")}</b></div></div>
<h2>Automated checks</h2><p>Each link opens the runs of that check on GitHub (public repository). Alerts are only written in the run summary.</p>
<div class="wrap" role="region" aria-label="Automated checks" tabindex="0"><table><thead><tr><th scope="col">Workflow</th><th scope="col">When</th><th scope="col">What it checks</th></tr></thead><tbody>${checks}</tbody></table></div>
<h2>Improvement batches</h2>
<div class="wrap" role="region" aria-label="Improvement batches" tabindex="0"><table><thead><tr><th scope="col">Batch</th><th scope="col">State</th><th scope="col">Done</th><th scope="col">Partial</th><th scope="col">Dropped</th><th scope="col">Last change (UTC)</th></tr></thead><tbody>${rows}</tbody></table></div>
<p style="margin-top:24px"><a href="/">Top3Hotels home</a> · <a href="/accessibility">Accessibility</a> · <a href="/open-data">Open data</a></p>
</main></body></html>`;
  return new Response(body, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300, s-maxage=3600", "x-robots-tag": "noindex, nofollow" } });
}
