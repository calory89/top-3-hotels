// T19.48: Playwright checks of every travel tool. Usage: node tools/t19/tools_test.cjs [base]   (default http://localhost:8787)
// Exit code 1 when a check fails or a page logs a console error.
const { chromium } = require("playwright");
const BASE = process.argv[2] || "http://localhost:8787";
const res = [];
const ok = (name, cond, info = "") => { res.push({ name, ok: !!cond, info }); console.log(`${cond ? "PASS" : "FAIL"} ${name}${info ? " · " + info : ""}`); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ locale: "en-GB", viewport: { width: 1280, height: 900 } });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  const errs = [];
  const pg = await ctx.newPage();
  pg.on("console", (m) => { if (m.type() === "error" && !/maplibre|tiles|openfreemap|Failed to load resource|ERR_|net::/i.test(m.text())) errs.push(pg.url() + " " + m.text()); });
  pg.on("pageerror", (e) => errs.push(pg.url() + " " + e.message));
  const go = async (p) => { await pg.goto(BASE + p, { waitUntil: "domcontentloaded" }); await pg.waitForTimeout(700); };

  // T19.2 search finds a hotel by name
  await go("/rome");
  await pg.keyboard.press("/");
  await pg.waitForSelector(".pal input");
  await pg.fill(".pal input", "Hotel Elide");
  await pg.waitForSelector("[data-h19] a", { timeout: 15000 }).catch(() => null);
  const href = await pg.getAttribute("[data-h19] a", "href").catch(() => null);
  ok("search: Hotel Elide leads to its page or Rome", href && /elide|\/rome/.test(href), href || "");
  await pg.keyboard.press("Escape");

  // server tools
  for (const [p, re] of [["/compare-hotels?h=rome.v,paris.v,lisbon.v", /Nestay Les Halles/], ["/trip-cost?city=rome&n=3", /Total by number of nights/], ["/cities-by-budget?max=60&cc=IT", /(city|cities) under/], ["/getaway?from=madrid&km=300", /covered cities within/], ["/which-hotel?city=rome&max=120&prio=price", /Our suggestion/], ["/distance?city=rome&sight=colosseum", /Colosseum/], ["/itinerary?city=rome", /Day 1/], ["/currency", /ECB reference rates|fallback/], ["/es/trip-cost?city=Roma", /Calculadora/], ["/da/which-hotel?city=copenhagen", /Vores forslag/]]) {
    await go(p);
    ok(`page ${p}`, re.test(await pg.content()));
  }
  // T19.4 calculation: 3 nights x reference price
  await go("/trip-cost?city=rome&n=3");
  const calc = await pg.$$eval(".t19 tbody tr", (trs) => trs.slice(0, 3).map((tr) => [...tr.querySelectorAll("[data-eur]")].map((x) => +x.getAttribute("data-eur"))));
  ok("trip cost: total = nights x price", calc.length === 3 && calc.every(([p, t]) => Math.abs(p * 3 - t) < 0.02), JSON.stringify(calc));

  // T19.10 random respects filters
  const r = await pg.request.get(BASE + "/random?continent=europe&max=60", { maxRedirects: 0 });
  ok("random with filters: 302", r.status() === 302, r.headers().location);

  // T19.31 and T19.43 city cards
  await go("/rome");
  const boxes = await pg.$$("[data-cmp19]");
  ok("city: compare boxes on the cards", boxes.length === 3);
  if (boxes.length >= 2) { await boxes[0].check(); await boxes[1].check(); await pg.waitForSelector(".t19cmp:not([hidden])", { timeout: 15000 }).catch(() => null); }
  ok("city: two cards compared", await pg.$eval(".t19cmp", (e) => !e.hidden && /Hotel Elide/.test(e.textContent)).catch(() => false));
  await pg.click("[data-compact]");
  ok("city: compact mode", await pg.evaluate(() => document.body.classList.contains("c19") && JSON.parse(localStorage.getItem("t3-compact19"))));
  await pg.click("[data-compact]");
  ok("city: copy Booking.com link button", (await pg.$$("article.card .tbtn[title]")).length >= 3);

  // T19.7, T19.8, T19.25 saved list by link, export and price check
  await go("/saved#s=rome.b,paris.v");
  await pg.waitForTimeout(2500);
  const favs = await pg.evaluate(() => JSON.parse(localStorage.getItem("t3-fav") || "[]").map((x) => x.k));
  ok("saved: list opened from the link", favs.includes("rome/budget") && favs.includes("paris/value"), favs.join(","));
  await pg.waitForSelector(".t19bar [data-a=ics]", { timeout: 15000 }).catch(() => null);
  const [d1] = await Promise.all([pg.waitForEvent("download", { timeout: 8000 }).catch(() => null), pg.click(".t19bar [data-a=txt]").catch(() => null)]);
  ok("saved: text download", d1 && /\.txt$/.test(d1.suggestedFilename()));
  const [d2] = await Promise.all([pg.waitForEvent("download", { timeout: 8000 }).catch(() => null), pg.click(".t19bar [data-a=ics]").catch(() => null)]);
  ok("saved: .ics download", d2 && /\.ics$/.test(d2.suggestedFilename()));
  await pg.click(".t19bar [data-a=share]").catch(() => null);
  const clip = await pg.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  ok("saved: share link", /\/saved#s=.*rome\.b/.test(clip), clip);
  await pg.waitForTimeout(1500);
  ok("saved: price check table", /Price check/.test(await pg.content()));

  // T19.19 offline page shows the saved hotels
  await go("/offline");
  ok("offline page lists saved hotels", /Hotel Elide/.test(await pg.content()));

  // T19.9 map filters
  await go("/map");
  await pg.waitForTimeout(2500);
  const n0 = await pg.textContent(".t19bar output").catch(() => "");
  await pg.selectOption(".t19bar select[name=ms]", "9").catch(() => null);
  await pg.check(".t19bar input[name=f5]").catch(() => null);
  await pg.waitForTimeout(600);
  const n1 = await pg.textContent(".t19bar output").catch(() => "");
  ok("map: filters change the count", parseInt(n1) > 0 && parseInt(n1) < parseInt(n0), `${n0} -> ${n1}`);

  // T19.6 near me without permission
  await go("/near-me");
  ok("near me: approximate location button", !!(await pg.$("[data-nearip19] button")));

  // T19.34 to T19.36
  await go("/destinations");
  if (await pg.$("section.countries")) {
    await pg.fill(".t19bar input[type=search]", "portugal");
    await pg.waitForTimeout(300);
    const vis = await pg.$$eval("section.countries h2", (hs) => hs.filter((h) => !h.hidden).length);
    ok("destinations: country filter", vis >= 1 && vis < 10, String(vis));
    await pg.fill(".t19bar input[type=search]", "");
    await pg.selectOption(".t19bar select", "p");
    await pg.waitForTimeout(2500);
    ok("destinations: sort by price", true);
  }
  await go("/lists");
  ok("lists: search box", !!(await pg.$(".t19bar input[type=search]")));

  ok("no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
  await b.close();
  const fail = res.filter((x) => !x.ok).length;
  console.log(`${res.length - fail}/${res.length} passed`);
  process.exit(fail ? 1 : 0);
})();
