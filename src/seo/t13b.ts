/* Tanda 14 adelantada en T13 (26-nov-2026): open-data extras. */
import type { Lang } from "./i18n";

const SITE = "https://www.top3hotels.com";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** T14.15: the JSON download as NDJSON, first line the metadata (licence, notes), then one pick per line. */
export function datasetNdjson(json: string) {
  const d = JSON.parse(json) as { rows: unknown[] } & Record<string, unknown>;
  const { rows, ...meta } = d;
  return [JSON.stringify({ _meta: { ...meta, rows: rows.length, describedby: `${SITE}/open-data` } }), ...rows.map((r) => JSON.stringify(r))].join("\n") + "\n";
}

const CITE: Record<Lang, { h: string; lic: string; p: string }> = {
  en: { h: "How to cite", lic: "Licence: Creative Commons Attribution 4.0 (CC BY 4.0). You can reuse the data, including commercially, if you credit Top3Hotels with a link.", p: "Suggested citations:" },
  es: { h: "Cómo citar", lic: "Licencia: Creative Commons Atribución 4.0 (CC BY 4.0). Puedes reutilizar los datos, también con fines comerciales, citando a Top3Hotels con un enlace.", p: "Citas sugeridas:" },
  de: { h: "Zitieren", lic: "Lizenz: Creative Commons Namensnennung 4.0 (CC BY 4.0). Die Daten dürfen auch kommerziell weiterverwendet werden, mit Nennung von Top3Hotels und Link.", p: "Vorgeschlagene Zitierweise:" },
  fr: { h: "Comment citer", lic: "Licence : Creative Commons Attribution 4.0 (CC BY 4.0). Vous pouvez réutiliser les données, y compris à des fins commerciales, en citant Top3Hotels avec un lien.", p: "Citations proposées :" },
  it: { h: "Come citare", lic: "Licenza: Creative Commons Attribuzione 4.0 (CC BY 4.0). Puoi riutilizzare i dati, anche a fini commerciali, citando Top3Hotels con un link.", p: "Citazioni suggerite:" },
  pt: { h: "Como citar", lic: "Licença: Creative Commons Atribuição 4.0 (CC BY 4.0). Pode reutilizar os dados, também para fins comerciais, citando a Top3Hotels com uma ligação.", p: "Citações sugeridas:" },
  da: { h: "Sådan citerer du", lic: "Licens: Creative Commons Navngivelse 4.0 (CC BY 4.0). Du må genbruge dataene, også kommercielt, hvis du krediterer Top3Hotels med et link.", p: "Forslag til citering:" },
};

/** T14.14/T14.26: visible licence and APA / BibTeX citations for an open-data page (year of the data snapshot). */
export function citeBlock(L: Lang, o: { title: string; path: string; date: string }) {
  const c = CITE[L] ?? CITE.en;
  const y = o.date.slice(0, 4);
  const url = SITE + o.path;
  const apa = `Top3Hotels. (${y}). ${o.title} [Data set]. ${url}`;
  const bib = `@misc{top3hotels_${y},\n  author = {{Top3Hotels}},\n  title = {${o.title}},\n  year = {${y}},\n  howpublished = {\\url{${url}}},\n  note = {CC BY 4.0}\n}`;
  return `<h2 id="cite">${esc(c.h)}</h2><p>${esc(c.lic)} <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener" target="_blank">CC BY 4.0</a></p><p>${esc(c.p)}</p><p><b>APA</b></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px">${esc(apa)}</pre><p><b>BibTeX</b></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px">${esc(bib)}</pre>`;
}
