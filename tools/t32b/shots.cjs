// T32 (8-dic 07:15): capturas iPhone 13 y escritorio de las páginas tocadas; sin scroll horizontal ni errores de consola.
const { chromium, devices } = require("playwright");
const B = process.argv[2] || "http://localhost:8787";
const P = ["/events", "/de/destinations", "/how-we-choose", "/fr/how-we-choose", "/guides/where-to-stay-in-hamburg", "/hotel/hotel-elide-rome", "/es/rome", "/de/santa-fe-argentina"];
(async () => {
  const br = await chromium.launch(); const out = []; let bad = 0;
  for (const [k, ctxo] of [["movil", devices["iPhone 13"]], ["escritorio", { viewport: { width: 1366, height: 900 } }]]) {
    const ctx = await br.newContext(ctxo);
    for (const p of P) {
      const pg = await ctx.newPage(); const errs = [];
      pg.on("console", (m) => { if (m.type() === "error" && !/maplibre|openfreemap|net::|Failed to load resource|bstatic|cloudflareinsights/.test(m.text())) errs.push(m.text().slice(0, 120)); });
      pg.on("pageerror", (e) => errs.push(String(e).slice(0, 120)));
      await pg.goto(B + p, { waitUntil: "load", timeout: 90000 }).catch((e) => errs.push("goto " + e.message.slice(0, 60)));
      await pg.waitForTimeout(800);
      if (p.includes("destinations")) await pg.evaluate(() => { const d = document.querySelector("details.t32map"); if (d) { d.open = true; d.scrollIntoView(); } });
      const hs = await pg.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      const f = `docs/tandas/t32b-capturas/${k}-${p.replace(/\//g, "_").replace(/^_/, "") || "home"}.png`;
      await pg.screenshot({ path: f, fullPage: false });
      if (hs || errs.length) bad++;
      out.push({ k, p, hscroll: hs, errs });
      await pg.close();
    }
    await ctx.close();
  }
  await br.close();
  require("fs").writeFileSync("docs/tandas/t32b-capturas/resultado.json", JSON.stringify(out, null, 1));
  console.log(out.length, "páginas,", bad, "con problemas"); out.filter((x) => x.hscroll || x.errs.length).forEach((x) => console.log(JSON.stringify(x)));
})();
