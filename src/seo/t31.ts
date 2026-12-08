/**
 * T31 (ronda 2, "Idiomas v2"): textos de interfaz que seguían en inglés en las páginas de otros idiomas
 * y utilidades de formato local. Todo es texto fijo de interfaz: ningún dato nuevo.
 */
type L7 = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
const pick = <T,>(m: Record<L7, T>, L: string): T => m[(L in m ? L : "en") as L7];

/** aria-label del logo (antes "Top3Hotels, home" en todos los idiomas). */
export const home31 = (L: string) =>
  pick({ en: "Top3Hotels, home", es: "Top3Hotels, inicio", de: "Top3Hotels, Startseite", fr: "Top3Hotels, accueil", it: "Top3Hotels, pagina iniziale", pt: "Top3Hotels, início", da: "Top3Hotels, forside" }, L);

/** aria-label de la navegación principal (antes "Main"). */
export const nav31 = (L: string) =>
  pick({ en: "Main", es: "Principal", de: "Hauptnavigation", fr: "Navigation principale", it: "Navigazione principale", pt: "Navegação principal", da: "Hovedmenu" }, L);

/** aria-label de las migas (antes "Breadcrumb"). */
export const crumb31 = (L: string) =>
  pick({ en: "Breadcrumb", es: "Ruta de navegación", de: "Brotkrümelnavigation", fr: "Fil d'Ariane", it: "Percorso di navigazione", pt: "Trilho de navegação", da: "Brødkrummesti" }, L);

/** Botones de la galería (antes "Close", "Previous", "Next"). */
export const gal31 = (L: string) =>
  pick(
    {
      en: { close: "Close", prev: "Previous", next: "Next" },
      es: { close: "Cerrar", prev: "Anterior", next: "Siguiente" },
      de: { close: "Schließen", prev: "Zurück", next: "Weiter" },
      fr: { close: "Fermer", prev: "Précédent", next: "Suivant" },
      it: { close: "Chiudi", prev: "Precedente", next: "Successivo" },
      pt: { close: "Fechar", prev: "Anterior", next: "Seguinte" },
      da: { close: "Luk", prev: "Forrige", next: "Næste" },
    },
    L,
  );

/** Texto del sello para webs de hoteles (title y alt del código para copiar). */
export const BADGE31: Record<string, (cat: string, city: string) => string> = {
  en: (c, x) => `Top3Hotels ${c} pick in ${x}`,
  es: (c, x) => `Top3Hotels: elegido ${c} en ${x}`,
  de: (c, x) => `Top3Hotels: Empfehlung ${c} in ${x}`,
  fr: (c, x) => `Top3Hotels : choix ${c} à ${x}`,
  it: (c, x) => `Top3Hotels: scelta ${c} a ${x}`,
  pt: (c, x) => `Top3Hotels: escolha ${c} em ${x}`,
  da: (c, x) => `Top3Hotels: valgt som ${c} i ${x}`,
};

/** Primera línea de la imagen para compartir (antes "Top 3 hotels in" en todos los idiomas). */
export const share31 = (L: string) =>
  pick({ en: "Top 3 hotels in", es: "Los 3 mejores hoteles de", de: "Die 3 besten Hotels in", fr: "Les 3 meilleurs hôtels à", it: "I 3 migliori hotel a", pt: "Os 3 melhores hotéis em", da: "De 3 bedste hoteller i" }, L);

/**
 * T31.26: titles over 60 characters drop their last descriptive tail ("city by city", "Stadt für Stadt", a list after ":")
 * as long as the key term (city or country) stays in the title. Never adds words.
 */
export function fit31(title: string, key: string, max = 60): string {
  let t = title;
  const year = / \(20\d\d\)$/.exec(t)?.[0] ?? "";
  let core = year ? t.slice(0, -year.length) : t;
  while ((core + year).length > max) {
    const i = Math.max(core.lastIndexOf(", "), core.lastIndexOf(": "), core.lastIndexOf(" : "));
    if (i <= 0) break;
    const cut = core.slice(0, i).replace(/\s+$/, "");
    if (!cut.includes(key)) break;
    core = cut;
  }
  t = core + year;
  return t;
}

/* T31.38: local city names typed as URLs (/de/muenchen, /da/koebenhavn, /es/la-coruna) go to the official slug.
   Two spellings per local name: accents dropped (München -> munchen) and the German/Nordic transliteration (muenchen, koebenhavn). */
import CITY_NAMES31 from "../generated/city-names.json";
const fold31 = (s: string, translit: boolean) =>
  (translit ? s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ø/g, "oe").replace(/å/g, "aa").replace(/æ/g, "ae") : s.toLowerCase().replace(/ø/g, "o").replace(/æ/g, "ae").replace(/å/g, "a"))
    .replace(/ß/g, "ss").replace(/ł/g, "l")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
let LOCAL31: Map<string, string> | undefined;
/** City id for a URL slug written with a local name, or undefined. Ambiguous spellings (two cities) are left out. */
export function localAlias31(slug: string): string | undefined {
  if (!LOCAL31) {
    const m = new Map<string, string>(), dup = new Set<string>();
    for (const [id, names] of Object.entries(CITY_NAMES31 as Record<string, Record<string, string>>))
      for (const n of Object.values(names))
        for (const k of new Set([fold31(n, false), fold31(n, true)])) {
          if (!k) continue;
          if (m.has(k) && m.get(k) !== id) dup.add(k);
          else m.set(k, id);
        }
    for (const k of dup) m.delete(k);
    LOCAL31 = m;
  }
  return LOCAL31.get(fold31(slug, false)) ?? LOCAL31.get(slug.toLowerCase());
}

/** T31.27: short Best Value label for the sticky price bar on phones ("Bestes Preis-Leistungs-Verhältnis" took 3 lines at 390 px). */
const VALUE_SHORT31: Record<string, string> = { es: "Calidad-precio", de: "Preis-Leistung", fr: "Qualité-prix", it: "Qualità-prezzo", pt: "Qualidade-preço" };
export const stickyLabel31 = (cat: string, L: string, full: string) => (cat === "value" && VALUE_SHORT31[L] ? VALUE_SHORT31[L]! : full);
