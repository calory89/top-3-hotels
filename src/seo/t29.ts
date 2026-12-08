// Tanda 29 (ronda 2, 8-dic-2026, programada 03:15): speed, origin side only (the Worker is out of scope while W is en_curso).
// Applied by page() in site.ts after mob28 to every page.
//  T29.18 sections well below the fold (similar cities, next cities, how we choose, sources, nearby, news, more) skip layout
//         and paint until they get near the screen (content-visibility:auto; the browser keeps the size it measured).
//  T29.9/T29.28 live in site.ts (hotelPagesList: one request in flight, stale list while it refreshes, 3 s limit).

const CV29 = [
  // not #cmp or #faq: in-page links and #faq-N jump there, and their position must be exact
  "c4sim", "c4nx", "how", "src", "near", "newsh", "more", "qbk",
].map((k) => `main section[aria-labelledby=${k}]`).join(",");

// T29.18: 600 px is the typical measured height of these blocks on a phone; "auto" keeps the real size once rendered.
const CSS29 = `${CV29}{content-visibility:auto;contain-intrinsic-size:auto 600px}@media print{${CV29}{content-visibility:visible}}`;

export function perf29(html: string): string {
  return html.includes("</head>") ? html.replace("</head>", `<style>${CSS29}</style></head>`) : html;
}
