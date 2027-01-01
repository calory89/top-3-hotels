/**
 * Shared bits of the filter pages (spa, pool, gym): which cities have a spa page, the icon sprite and the
 * "filter by facility" chips for the city page. Rules in docs/tandas/t6-filtros.md.
 * Spa pages are made by the top3-live Worker; src/generated/spa-cities.json is the list of their slugs
 * (tools/spa/fetch_slugs.py reads the Worker's sitemap), so we only ever link to spa pages that exist.
 */
import SPA from "../generated/spa-cities.json";
import type { Lang } from "./i18n";
import { TR_GYMS, TR_POOLS, isL5 } from "./filter-i18n";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const P = (L: Lang, p: string) => (L === "en" ? p : `/${L}${p === "/" ? "" : p}`);

export const SPA_SET = new Set(SPA as string[]);
export const hasSpaPage = (slug: string) => SPA_SET.has(slug);
export const spaHref = (slug: string, L: Lang) => P(L, `/${slug}/spa-hotels`);

export type FilterKind = "spa" | "pool" | "gym";
export type IconKind = FilterKind | "plane" | "train" | "calendar";
export const FL: Record<Lang, { spa: string; pool: string; gym: string; h: string; spaCity: (c: string) => string; also: string }> = {
  en: { spa: "Spa hotels", pool: "Hotel pools", gym: "Hotel gyms", h: "Filter by facility", spaCity: (c) => `Best spa hotels in ${c}`, also: "Also" },
  es: { spa: "Hoteles con spa", pool: "Piscinas de hotel", gym: "Gimnasios de hotel", h: "Filtrar por servicio", spaCity: (c) => `Mejores hoteles con spa en ${c}`, also: "También" },
  de: { spa: "Spa-Hotels", pool: "Hotelpools", gym: "Hotel-Fitnessräume", h: "Nach Ausstattung filtern", spaCity: (c) => `Die besten Spa-Hotels in ${c}`, also: "Auch" },
  fr: { spa: "Hôtels avec spa", pool: "Piscines d'hôtel", gym: "Salles de sport d'hôtel", h: "Filtrer par équipement", spaCity: (c) => `Meilleurs hôtels avec spa à ${c}`, also: "Aussi" },
  it: { spa: "Hotel con spa", pool: "Piscine d'hotel", gym: "Palestre d'hotel", h: "Filtra per servizio", spaCity: (c) => `I migliori hotel con spa a ${c}`, also: "Anche" },
  pt: { spa: "Hotéis com spa", pool: "Piscinas de hotel", gym: "Ginásios de hotel", h: "Filtrar por serviço", spaCity: (c) => `Melhores hotéis com spa em ${c}`, also: "Também" },
  da: { spa: "Spahoteller", pool: "Hotelpools", gym: "Hotelfitness", h: "Filtrer efter faciliteter", spaCity: (c) => `De bedste spahoteller i ${c}`, also: "Også" },
};

/** T6.45/T9.44: one SVG sprite for the filter icons plus plane, train (T9.44) and calendar (T11.44) (24x24, stroke = currentColor). */
export const ICON_SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="t3i-spa" viewBox="0 0 24 24"><path d="M12 3c2.2 2.6 3.3 5 3.3 7.2A3.3 3.3 0 0 1 12 13.5a3.3 3.3 0 0 1-3.3-3.3C8.7 8 9.8 5.6 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 14c2.5 0 4.6 1.3 6 3.2M21 14c-2.5 0-4.6 1.3-6 3.2M4 20h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol><symbol id="t3i-pool" viewBox="0 0 24 24"><path d="M8 15V5.5a2 2 0 0 1 4 0M16 15V5.5a2 2 0 0 0-2-2M8 8.5h8M8 12h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M2.5 18.5c1.6 0 1.6-1 3.2-1s1.6 1 3.2 1 1.6-1 3.1-1 1.6 1 3.2 1 1.6-1 3.2-1 1.6 1 3.1 1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol><symbol id="t3i-gym" viewBox="0 0 24 24"><path d="M7 7v10M17 7v10M4 9.5v5M20 9.5v5M7 12h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol><symbol id="t3i-plane" viewBox="0 0 24 24"><path d="M10.5 3.5a1.5 1.5 0 0 1 3 0V9l7 4.2v2l-7-2.1v4.4l2 1.5V21L12 20l-3.5 1v-2l2-1.5v-4.4l-7 2.1v-2L10.5 9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol><symbol id="t3i-train" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 10h14M9 14h.01M15 14h.01M8 17l-2.5 4M16 17l2.5 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol><symbol id="t3i-calendar" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol></svg>`;
export const icon = (k: IconKind) => `<svg class="t3i" width="18" height="18" aria-hidden="true" focusable="false"><use href="#t3i-${k}"/></svg>`;
export const CHIP_CSS = `.t3fchips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px;padding:0;list-style:none}.t3fchips a{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 14px;border:1px solid var(--line,#d6dbe3);border-radius:99px;background:var(--card,#fff);color:inherit;text-decoration:none;font-size:15px;font-weight:600}.t3fchips a:hover,.t3fchips a:focus-visible{border-color:currentColor}.t3i{flex:none;vertical-align:-3px}.t3fh{font-size:15px;margin:16px 0 0;color:var(--muted)}`;

/** T6.12: chips on the city page, only for filter pages that exist. Gym and pool pages are in EN and ES. */
export function filterChips(o: { slug: string; L: Lang; gym: boolean; pool: boolean; id?: string; extra?: string }) {
  const { slug, L } = o;
  const f = FL[L];
  const gp = L === "es" ? "es" : "en";
  const items: string[] = [];
  if (hasSpaPage(slug)) items.push(`<li><a href="${spaHref(slug, L)}" data-t="filter_chip" data-p="spa">${icon("spa")}${esc(f.spa)}</a></li>`);
  // T7.19: translated gym and pool pages are linked in the page language
  const pp = isL5(L) && o.id && TR_POOLS.has(o.id) ? L : gp;
  const gg = isL5(L) && o.id && TR_GYMS.has(o.id) ? L : gp;
  if (o.pool) items.push(`<li><a href="${P(pp, `/pools/${slug}`)}" data-t="filter_chip" data-p="pool"${pp !== L ? ` hreflang="${pp}"` : ""}>${icon("pool")}${esc(f.pool)}</a></li>`);
  if (o.gym) items.push(`<li><a href="${P(gg, `/gyms/${slug}`)}" data-t="filter_chip" data-p="gym"${gg !== L ? ` hreflang="${gg}"` : ""}>${icon("gym")}${esc(f.gym)}</a></li>`);
  if (o.extra) items.push(o.extra); // niche pages (src/seo/niche.ts)
  if (!items.length) return "";
  return `<style>${CHIP_CSS}</style>${ICON_SPRITE}<p class="t3fh" id="filters">${esc(f.h)}</p><ul class="t3fchips">${items.join("")}</ul>`;
}

/** T6.28: link to the spa page from the gym and pool pages (only if it exists). */
export const spaLink = (slug: string, L: Lang, cityName: string) =>
  hasSpaPage(slug) ? `<p class="note" style="margin:10px 0"><a href="${spaHref(slug, L)}" data-t="spa_link" data-city="${esc(slug)}">${icon("spa")} ${esc(FL[L].spaCity(cityName))} →</a></p>` : "";

/** T7.48: French typography in the visible text of /fr pages: narrow no-break space before ; ! ? and
 *  no-break space before ":" (only text nodes; scripts, styles, tags and attributes are left alone). */
export function frTypo(h: string) {
  if (!/^<!doctype html><html lang="fr/i.test(h)) return h;
  return h
    .split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<code[\s\S]*?<\/code>|<textarea[\s\S]*?<\/textarea>|<[^>]+>)/i)
    .map((seg, i) => (i % 2 ? seg : seg.replace(/(?<!&#?[\p{L}\p{N}]*)([\p{L}\p{N})»%€]) ?([;!?])(?=\s|$)/gu, "$1 $2").replace(/([\p{L}\p{N})»%€]) ?:(?=\s|$)/gu, "$1 :")))
    .join("");
}

/** T7.37: English labels left in the shared client scripts (date picker and photo viewer) in the page language. */
const UI7: Record<string, [string, string, string]> = {
  es: ["Mes anterior", "Mes siguiente", "Cerrar"],
  de: ["Vorheriger Monat", "Nächster Monat", "Schließen"],
  fr: ["Mois précédent", "Mois suivant", "Fermer"],
  it: ["Mese precedente", "Mese successivo", "Chiudi"],
  pt: ["Mês anterior", "Mês seguinte", "Fechar"],
  da: ["Forrige måned", "Næste måned", "Luk"],
};
export function uiL10n(h: string) {
  const m = h.slice(0, 200).match(/<html lang="([a-z]{2})/i);
  const t = m ? UI7[m[1]!.toLowerCase()] : undefined;
  if (!t) return h;
  return h
    .replace(/aria-label=(\\?)"Previous month(\\?)"/g, `aria-label=$1"${t[0]}$2"`)
    .replace(/aria-label=(\\?)"Next month(\\?)"/g, `aria-label=$1"${t[1]}$2"`)
    .replace(/aria-label=(\\?)"Close(\\?)"/g, `aria-label=$1"${t[2]}$2"`);
}
