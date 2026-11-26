// T13.46: unit tests for the shared JSON-LD step (src/seo/t13.ts). Run: npm run test:ld13
import { rolldown } from "rolldown";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "ld13-"));
const b = await rolldown({ input: new URL("../../src/seo/t13.ts", import.meta.url).pathname, platform: "node", logLevel: "silent" });
await b.write({ file: join(dir, "t13.mjs"), format: "esm" });
const { ld13, hhmm, cityOfUrl, wdCity, wdCountry, ownReviewLd } = await import(join(dir, "t13.mjs"));
rmSync(dir, { recursive: true, force: true });
let n = 0;
const t = (name, f) => { f(); n++; console.log("ok", name); };
const S = "https://www.top3hotels.com";
const run = (ld, body = "<h1>x</h1>", path = "/x", extra = {}) => ld13(ld, { L: "en", path, body, ...extra });
const types = (a) => a.map((x) => x["@type"]);

t("hhmm", () => { assert.equal(hhmm("From 14:00"), "14:00"); assert.equal(hhmm("2:30 PM"), "14:30"); assert.equal(hhmm("15:00 - 23:00"), "15:00"); assert.equal(hhmm("noon"), undefined); assert.equal(hhmm("25:00"), undefined); });
t("no ratings or reviews anywhere", () => {
  const o = run([{ "@context": "https://schema.org", "@type": "Hotel", name: "A", aggregateRating: { "@type": "AggregateRating", ratingValue: 9 }, review: [{ "@type": "Review" }] }]);
  assert.ok(!JSON.stringify(o).includes("Rating\"") && !JSON.stringify(o).includes("review"));
});
t("empty values removed", () => { const o = run([{ "@type": "Thing", name: "", url: null, sameAs: [] , a: { b: "" } }]); assert.deepEqual(Object.keys(o[0]), ["@type"]); });
t("one Organization and one WebSite with stable ids", () => {
  const o = run([{ "@type": "Organization", name: "Top3Hotels", email: "x" }]);
  assert.equal(types(o).filter((x) => x === "Organization").length, 1);
  assert.equal(o.find((x) => x["@type"] === "Organization")["@id"], S + "/#organization");
  assert.equal(o.find((x) => x["@type"] === "WebSite")["@id"], S + "/#website");
  assert.ok(!o.find((x) => x["@type"] === "WebSite").potentialAction, "search box only on home");
  assert.ok(run([], "", "/").find((x) => x["@type"] === "WebSite").potentialAction);
});
t("noindex pages get no Organization/WebSite", () => { assert.equal(run([], "", "/x", { noindex: true }).length, 0); });
t("FAQ keeps only visible questions", () => {
  const ld = [{ "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "Is it near?", acceptedAnswer: { "@type": "Answer", text: "Yes, 1 km." } }, { "@type": "Question", name: "Hidden?", acceptedAnswer: { "@type": "Answer", text: "No." } }] }];
  const o = run(ld, "<dl><dt>Is it near ?</dt><dd>Yes,&nbsp;1 km.</dd></dl>");
  assert.equal(o[0].mainEntity.length, 1);
  assert.equal(run(ld, "<p>nothing</p>").filter((x) => x["@type"] === "FAQPage").length, 0);
});
t("Hotel: Booking photo as ImageObject, pets only when listed, HH:MM times, no priceRange, stable id", () => {
  const o = run([{ "@type": "Hotel", name: "H", url: S + "/es/hotel/h-rome", image: ["https://cf.bstatic.com/x.jpg", "https://example.org/y.jpg"], checkinTime: "From 15:00", checkoutTime: "late", priceRange: "from €40", amenityFeature: [{ "@type": "LocationFeatureSpecification", name: "Pets allowed", value: true }] }])[0];
  assert.equal(o.image[0]["@type"], "ImageObject"); assert.equal(o.image[0].creditText, "Booking.com"); assert.equal(o.image[1], "https://example.org/y.jpg");
  assert.equal(o.petsAllowed, true); assert.equal(o.checkinTime, "15:00"); assert.ok(!("checkoutTime" in o)); assert.ok(!("priceRange" in o));
  assert.equal(o["@id"], S + "/hotel/h-rome#hotel");
  assert.ok(!("petsAllowed" in run([{ "@type": "Hotel", name: "H", amenityFeature: [{ name: "Spa" }] }])[0]));
});
t("City and Country ids and verified Wikidata", () => {
  assert.equal(cityOfUrl(S + "/es/rome"), "rome"); assert.equal(cityOfUrl(S + "/no-such-city-xyz"), undefined);
  assert.equal(wdCity("rome"), "https://www.wikidata.org/wiki/Q220"); assert.equal(wdCountry("it"), "https://www.wikidata.org/wiki/Q38");
  const o = run([{ "@type": "City", name: "Roma", url: S + "/it/rome" }, { "@type": "Country", name: "Italia", identifier: "IT" }]);
  assert.equal(o[0]["@id"], S + "/rome#city"); assert.equal(o[0].sameAs, "https://www.wikidata.org/wiki/Q220"); assert.equal(o[1]["@id"], S + "/country/italy#country");
});
t("Event status and attendance mode", () => { const o = run([{ "@type": "Event", name: "E", startDate: "2027-01-01" }])[0]; assert.equal(o.eventStatus, "https://schema.org/EventScheduled"); assert.equal(o.eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode"); });
t("ItemList positions 1..n and no invalid ItemList properties", () => { const o = run([{ "@type": "ItemList", inLanguage: "en", dateModified: "2026-01-01", itemListElement: [{ "@type": "ListItem", position: 5, url: "a" }, { "@type": "ListItem", url: "b" }] }])[0]; assert.deepEqual(o.itemListElement.map((x) => x.position), [1, 2]); assert.ok(!o.inLanguage && !o.dateModified); });
t("long lists stay under 15 KB", () => { const items = Array.from({ length: 400 }, (_, i) => ({ "@type": "ListItem", position: i + 1, name: "The 3 best hotels in a city with a long name " + i, url: S + "/city-" + i })); const o = run([{ "@type": "ItemList", itemListElement: items }]); assert.ok(JSON.stringify(o).length < 15000); assert.equal(o[0].numberOfItems, 400); });
t("country page is about the Country", () => { const o = run([{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Top3Hotels", item: S }, { "@type": "ListItem", position: 2, name: "Italy", item: S + "/country/italy" }] }, { "@type": "WebPage", name: "x" }], "", "/country/italy"); const w = o.find((x) => x["@type"] === "WebPage"); assert.equal(w.about["@id"], S + "/country/italy#country"); assert.equal(w.about.sameAs, "https://www.wikidata.org/wiki/Q38"); });
t("own review template: nothing without real data; kept only with founder, date and text", () => {
  assert.equal(ownReviewLd({ body: "x" }), undefined);
  const r = ownReviewLd({ stayed: "2026-10", published: "2026-10-15", body: "We stayed two nights in October and the room was quiet and clean." });
  const o = run([{ "@type": "Hotel", name: "H", review: r }, { "@type": "Hotel", name: "G", review: { "@type": "Review", author: { name: "Someone" }, reviewBody: "invented" } }]);
  assert.equal(o[0].review["@type"], "Review"); assert.ok(!("review" in o[1]));
});
console.log(`${n} tests passed`);
