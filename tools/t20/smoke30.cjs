// T20.1 (27-nov-2026): Playwright smoke test of 30 live URLs (every template, 7 languages).
// Fails on console errors, page or same-site sub-request 4xx/5xx, and "NaN", "undefined" or "[object Object]" in the visible text.
// Run: NODE_PATH=$(npm root -g) node tools/t20/smoke30.cjs [base]   (2.5 s between pages: the site answers 429 when asked too fast)
const { chromium } = require("playwright");
const BASE = (process.argv[2] || "https://www.top3hotels.com").replace(/\/$/, "");
const URLS = [
  "/", "/rome", "/es/rome", "/de/berlin", "/fr/paris", "/it/milan", "/pt/lisbon", "/da/copenhagen",
  "/hotel/hotel-elide-rome", "/es/hotel/hotel-elide-rome", "/country/italy", "/de/country/germany", "/destinations", "/fr/destinations",
  "/lists", "/it/lists", "/gyms", "/pools", "/spa", "/from/billund", "/about", "/pt/about", "/how-we-choose", "/es/guides/donde-dormir-en-odense",
  "/status", "/near-me", "/tools", "/saved", "/da/rome", "/this-page-does-not-exist-t20",
];
const IGNORE = [/googletagmanager|clarity\.ms|google-analytics|doubleclick|cloudflareinsights|bstatic\.com|booking\.com|anrdoezrs|favicon/i];
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36 t3-qa" });
  const problems = []; let ok = 0;
  for (const p of URLS) {
    const page = await ctx.newPage(); const errs = [];
    page.on("console", (m) => { if (m.type() === "error" && !(p.includes("does-not-exist") && /status of 404/.test(m.text())) && !IGNORE.some((r) => r.test(m.text() + (m.location()?.url || "")))) errs.push("console: " + m.text().slice(0, 140)); });
    page.on("pageerror", (e) => errs.push("js: " + String(e).slice(0, 140)));
    page.on("response", (r) => { const u = r.url(); if (u.startsWith(BASE) && u !== BASE + p && r.status() >= 400 && !IGNORE.some((x) => x.test(u))) errs.push(`sub ${r.status()} ${u.replace(BASE, "")}`); });
    let st = 0;
    try { const r = await page.goto(BASE + p, { waitUntil: "load", timeout: 45000 }); st = r ? r.status() : 0; await page.waitForTimeout(1200); } catch (e) { errs.push("load: " + String(e).slice(0, 100)); }
    const want404 = p.includes("does-not-exist");
    if (want404 ? st !== 404 : st !== 200) errs.push(`status ${st}`);
    const txt = await page.evaluate(() => document.body ? document.body.innerText : "").catch(() => "");
    const bad = txt.match(/\bNaN\b|\bundefined\b|\[object Object\]/g);
    if (bad) errs.push("text: " + [...new Set(bad)].join(", "));
    if (errs.length) problems.push([p, errs]); else ok++;
    console.log((errs.length ? "FAIL " : "PASS ") + p + (errs.length ? " · " + errs.slice(0, 4).join(" | ") : ""));
    await page.close(); await new Promise((r) => setTimeout(r, 2500));
  }
  await browser.close();
  console.log(`\n${ok}/${URLS.length} pages clean`);
  process.exit(problems.length ? 1 : 0);
})();
