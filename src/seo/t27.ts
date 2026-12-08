// Tanda 27 (ronda 2, 8-dic-2026, programada): interactive tools.
// T27.1 /compare-cities: up to 3 cities side by side (lowest stored price, average guest score of the 3 picks, climate of the chosen month).
// T27.29 /best-month: NASA POWER monthly climate of a city with a fixed, written rule.
// T27.3, T27.4, T27.9 country page: data attributes for the client filters, sort and map zoom (t27-client.js).
// T27.23, T27.25 /saved: useful empty state and trips grouped by city (client).
// Every figure comes from the stored catalogue or from src/generated/climate.json; nothing is invented.
import type { Lang } from "./i18n";
import { T } from "./i18n";
import { P, esc } from "./site";
import CLIM from "../generated/climate.json";
import SPA from "../generated/spa-cities.json";
import POOLS from "../generated/pools-index.json";
import { rows19, catL, findCity, cname, ctry, eur, num, cityInput, shell, notFound, LOC, type C19 } from "./t19b";

const CL = CLIM as unknown as Record<string, { hi: number[]; lo: number[]; mm: number[] }> & { _fetched?: string };
const clim = (c: { s: string; id?: string }) => {
  const v = CL[c.s] ?? (c.id ? CL[c.id] : undefined);
  return v && Array.isArray(v.hi) && v.hi.length === 12 ? v : null;
};
const monL = (L: Lang, i: number) => new Date(Date.UTC(2026, i, 15)).toLocaleDateString(LOC[L], { month: "long", timeZone: "UTC" });
const monS = (L: Lang, i: number) => new Date(Date.UTC(2026, i, 15)).toLocaleDateString(LOC[L], { month: "short", timeZone: "UTC" }).replace(/\.$/, "");
const good = (hi: number, mm: number) => hi >= 18 && hi <= 28 && mm <= 90;

type S27 = {
  nojs: string; see: string; cmpT: string; cmpD: string; c: (n: number) => string; month: string; go: string; from: string; avg: string; hi: string; lo: string; rain: string; city: string; country: string; pair: string; ex: string; none: string; picks: string;
  bmT: string; bmD: string; rule: string; best: (m: string) => string; bestNone: string; src: (d: string) => string; open: string; mild: string;
  fSort: string; sName: string; sPrice: string; sScore: string; fMax: string; any: string; fType: string; fSvc: string; pool: string; spa: string; shown: (n: number, m: number) => string; reset: string;
  zIn: string; zOut: string; zReset: string;
  emptyH: string; emptyP: string; emptyTools: string; emptyRandom: string;
};
const S: Record<Lang, S27> = {
  en: {
    nojs: "Saved hotels are kept by your browser with JavaScript. Without it, open any city page: the three picks and their Booking.com links work without JavaScript.", see: "Show months", cmpT: "Compare up to 3 cities", cmpD: "Lowest stored price per night, average guest score of our three picks and the climate of the month you choose, side by side. The page address keeps your choice so you can share it.", c: (n) => `City ${n}`, month: "Month", go: "Compare", from: "Lowest price per night", avg: "Average score of the 3 picks", hi: "Average high", lo: "Average low", rain: "Rain", city: "City", country: "Country", pair: "Two-city page", ex: "Example:", none: "No climate data", picks: "Our picks",
    bmT: "Best month to go", bmD: "The monthly climate of a covered city from NASA POWER and the months that pass our rule for mild weather.", rule: "Rule: a month is mild when its average high is between 18 and 28 °C and it gets 90 mm of rain or less.", best: (m) => `Mild months: ${m}.`, bestNone: "No month passes the rule; the table shows the full year so you can choose.", src: (d) => `Source: NASA POWER monthly averages for the city, downloaded on ${d}.`, open: "Open the city page", mild: "mild",
    fSort: "Sort by", sName: "Name", sPrice: "Price", sScore: "Guest score", fMax: "Max per night", any: "Any", fType: "Pick", fSvc: "With", pool: "Pool", spa: "Spa", shown: (n, m) => `${n} of ${m} cities shown`, reset: "Show all",
    zIn: "Zoom in", zOut: "Zoom out", zReset: "Reset map",
    emptyH: "Where to start", emptyP: "Popular cities with our three picks:", emptyTools: "All travel tools", emptyRandom: "Surprise me",
  },
  es: {
    nojs: "Los hoteles guardados los conserva tu navegador con JavaScript. Sin él, abre cualquier ciudad: las tres picks y sus enlaces a Booking.com funcionan sin JavaScript.", see: "Ver meses", cmpT: "Comparar hasta 3 ciudades", cmpD: "Precio más bajo guardado por noche, nota media de nuestras tres picks y el clima del mes que elijas, lado a lado. La dirección de la página guarda tu elección para compartirla.", c: (n) => `Ciudad ${n}`, month: "Mes", go: "Comparar", from: "Precio más bajo por noche", avg: "Nota media de las 3 picks", hi: "Máxima media", lo: "Mínima media", rain: "Lluvia", city: "Ciudad", country: "País", pair: "Página de dos ciudades", ex: "Ejemplo:", none: "Sin datos de clima", picks: "Nuestras picks",
    bmT: "Mejor mes para ir", bmD: "El clima mes a mes de una ciudad cubierta, de NASA POWER, y los meses que cumplen nuestra regla de tiempo templado.", rule: "Regla: un mes es templado si su máxima media está entre 18 y 28 °C y llueven 90 mm o menos.", best: (m) => `Meses templados: ${m}.`, bestNone: "Ningún mes cumple la regla; la tabla muestra el año entero para que elijas.", src: (d) => `Fuente: medias mensuales de NASA POWER para la ciudad, descargadas el ${d}.`, open: "Abrir la página de la ciudad", mild: "templado",
    fSort: "Ordenar por", sName: "Nombre", sPrice: "Precio", sScore: "Nota", fMax: "Máximo por noche", any: "Cualquiera", fType: "Pick", fSvc: "Con", pool: "Piscina", spa: "Spa", shown: (n, m) => `${n} de ${m} ciudades`, reset: "Ver todas",
    zIn: "Acercar", zOut: "Alejar", zReset: "Restablecer mapa",
    emptyH: "Por dónde empezar", emptyP: "Ciudades populares con nuestras tres picks:", emptyTools: "Todas las herramientas de viaje", emptyRandom: "Sorpréndeme",
  },
  de: {
    nojs: "Gespeicherte Hotels hält Ihr Browser mit JavaScript fest. Ohne JavaScript öffnen Sie eine Stadtseite: die drei Hotels und ihre Booking.com-Links funktionieren auch so.", see: "Monate zeigen", cmpT: "Bis zu 3 Städte vergleichen", cmpD: "Niedrigster gespeicherter Preis pro Nacht, mittlere Gästenote unserer drei Hotels und das Klima des gewählten Monats, nebeneinander. Die Seitenadresse speichert Ihre Wahl zum Teilen.", c: (n) => `Stadt ${n}`, month: "Monat", go: "Vergleichen", from: "Niedrigster Preis pro Nacht", avg: "Mittlere Note der 3 Hotels", hi: "Mittl. Höchstwert", lo: "Mittl. Tiefstwert", rain: "Regen", city: "Stadt", country: "Land", pair: "Seite für zwei Städte", ex: "Beispiel:", none: "Keine Klimadaten", picks: "Unsere Auswahl",
    bmT: "Beste Reisezeit", bmD: "Das Monatsklima einer abgedeckten Stadt von NASA POWER und die Monate, die unsere Regel für mildes Wetter erfüllen.", rule: "Regel: Ein Monat ist mild, wenn der mittlere Höchstwert zwischen 18 und 28 °C liegt und höchstens 90 mm Regen fallen.", best: (m) => `Milde Monate: ${m}.`, bestNone: "Kein Monat erfüllt die Regel; die Tabelle zeigt das ganze Jahr.", src: (d) => `Quelle: Monatsmittel von NASA POWER für die Stadt, abgerufen am ${d}.`, open: "Stadtseite öffnen", mild: "mild",
    fSort: "Sortieren nach", sName: "Name", sPrice: "Preis", sScore: "Gästenote", fMax: "Höchstens pro Nacht", any: "Alle", fType: "Auswahl", fSvc: "Mit", pool: "Pool", spa: "Spa", shown: (n, m) => `${n} von ${m} Städten`, reset: "Alle zeigen",
    zIn: "Vergrößern", zOut: "Verkleinern", zReset: "Karte zurücksetzen",
    emptyH: "Wo anfangen", emptyP: "Beliebte Städte mit unseren drei Hotels:", emptyTools: "Alle Reisewerkzeuge", emptyRandom: "Überraschen Sie mich",
  },
  fr: {
    nojs: "Les hôtels enregistrés sont gardés par votre navigateur avec JavaScript. Sans lui, ouvrez une page de ville : les trois choix et leurs liens Booking.com fonctionnent sans JavaScript.", see: "Voir les mois", cmpT: "Comparer jusqu'à 3 villes", cmpD: "Prix enregistré le plus bas par nuit, note moyenne de nos trois choix et climat du mois choisi, côte à côte. L'adresse de la page garde votre choix pour le partager.", c: (n) => `Ville ${n}`, month: "Mois", go: "Comparer", from: "Prix le plus bas par nuit", avg: "Note moyenne des 3 choix", hi: "Maximale moyenne", lo: "Minimale moyenne", rain: "Pluie", city: "Ville", country: "Pays", pair: "Page des deux villes", ex: "Exemple :", none: "Pas de données climatiques", picks: "Nos choix",
    bmT: "Meilleur mois pour partir", bmD: "Le climat mois par mois d'une ville couverte, d'après NASA POWER, et les mois qui respectent notre règle de temps doux.", rule: "Règle : un mois est doux si sa maximale moyenne est entre 18 et 28 °C avec 90 mm de pluie ou moins.", best: (m) => `Mois doux : ${m}.`, bestNone: "Aucun mois ne respecte la règle ; le tableau montre toute l'année.", src: (d) => `Source : moyennes mensuelles NASA POWER pour la ville, téléchargées le ${d}.`, open: "Ouvrir la page de la ville", mild: "doux",
    fSort: "Trier par", sName: "Nom", sPrice: "Prix", sScore: "Note", fMax: "Maximum par nuit", any: "Tous", fType: "Choix", fSvc: "Avec", pool: "Piscine", spa: "Spa", shown: (n, m) => `${n} villes sur ${m}`, reset: "Tout afficher",
    zIn: "Zoomer", zOut: "Dézoomer", zReset: "Réinitialiser la carte",
    emptyH: "Par où commencer", emptyP: "Villes populaires avec nos trois choix :", emptyTools: "Tous les outils de voyage", emptyRandom: "Surprenez-moi",
  },
  it: {
    nojs: "Gli hotel salvati li conserva il browser con JavaScript. Senza, apri una pagina di città: le tre scelte e i link a Booking.com funzionano senza JavaScript.", see: "Mostra i mesi", cmpT: "Confronta fino a 3 città", cmpD: "Prezzo salvato più basso a notte, voto medio delle nostre tre scelte e clima del mese scelto, affiancati. L'indirizzo della pagina conserva la scelta per condividerla.", c: (n) => `Città ${n}`, month: "Mese", go: "Confronta", from: "Prezzo più basso a notte", avg: "Voto medio delle 3 scelte", hi: "Massima media", lo: "Minima media", rain: "Pioggia", city: "Città", country: "Paese", pair: "Pagina delle due città", ex: "Esempio:", none: "Nessun dato sul clima", picks: "Le nostre scelte",
    bmT: "Mese migliore per andare", bmD: "Il clima mese per mese di una città coperta, da NASA POWER, e i mesi che rispettano la nostra regola per il clima mite.", rule: "Regola: un mese è mite se la massima media è tra 18 e 28 °C e cadono 90 mm di pioggia o meno.", best: (m) => `Mesi miti: ${m}.`, bestNone: "Nessun mese rispetta la regola; la tabella mostra tutto l'anno.", src: (d) => `Fonte: medie mensili NASA POWER per la città, scaricate il ${d}.`, open: "Apri la pagina della città", mild: "mite",
    fSort: "Ordina per", sName: "Nome", sPrice: "Prezzo", sScore: "Voto", fMax: "Massimo a notte", any: "Qualsiasi", fType: "Scelta", fSvc: "Con", pool: "Piscina", spa: "Spa", shown: (n, m) => `${n} città su ${m}`, reset: "Mostra tutte",
    zIn: "Ingrandisci", zOut: "Riduci", zReset: "Ripristina mappa",
    emptyH: "Da dove iniziare", emptyP: "Città popolari con le nostre tre scelte:", emptyTools: "Tutti gli strumenti di viaggio", emptyRandom: "Sorprendimi",
  },
  pt: {
    nojs: "Os hotéis guardados ficam no seu navegador com JavaScript. Sem ele, abra uma página de cidade: as três escolhas e as ligações para a Booking.com funcionam sem JavaScript.", see: "Ver meses", cmpT: "Comparar até 3 cidades", cmpD: "Preço guardado mais baixo por noite, nota média das nossas três escolhas e o clima do mês escolhido, lado a lado. O endereço da página guarda a escolha para partilhar.", c: (n) => `Cidade ${n}`, month: "Mês", go: "Comparar", from: "Preço mais baixo por noite", avg: "Nota média das 3 escolhas", hi: "Máxima média", lo: "Mínima média", rain: "Chuva", city: "Cidade", country: "País", pair: "Página das duas cidades", ex: "Exemplo:", none: "Sem dados de clima", picks: "As nossas escolhas",
    bmT: "Melhor mês para ir", bmD: "O clima mês a mês de uma cidade coberta, da NASA POWER, e os meses que cumprem a nossa regra de tempo ameno.", rule: "Regra: um mês é ameno se a máxima média está entre 18 e 28 °C e chovem 90 mm ou menos.", best: (m) => `Meses amenos: ${m}.`, bestNone: "Nenhum mês cumpre a regra; a tabela mostra o ano inteiro.", src: (d) => `Fonte: médias mensais da NASA POWER para a cidade, descarregadas em ${d}.`, open: "Abrir a página da cidade", mild: "ameno",
    fSort: "Ordenar por", sName: "Nome", sPrice: "Preço", sScore: "Nota", fMax: "Máximo por noite", any: "Qualquer", fType: "Escolha", fSvc: "Com", pool: "Piscina", spa: "Spa", shown: (n, m) => `${n} de ${m} cidades`, reset: "Ver todas",
    zIn: "Aproximar", zOut: "Afastar", zReset: "Repor mapa",
    emptyH: "Por onde começar", emptyP: "Cidades populares com as nossas três escolhas:", emptyTools: "Todas as ferramentas de viagem", emptyRandom: "Surpreenda-me",
  },
  da: {
    nojs: "Gemte hoteller holdes af din browser med JavaScript. Uden det kan du åbne en byside: de tre valg og deres Booking.com-links virker uden JavaScript.", see: "Vis måneder", cmpT: "Sammenlign op til 3 byer", cmpD: "Laveste gemte pris pr. nat, gennemsnitlig gæstekarakter for vores tre valg og klimaet i den valgte måned, side om side. Sidens adresse gemmer dit valg, så du kan dele det.", c: (n) => `By ${n}`, month: "Måned", go: "Sammenlign", from: "Laveste pris pr. nat", avg: "Gns. karakter for de 3 valg", hi: "Gns. maks.", lo: "Gns. min.", rain: "Regn", city: "By", country: "Land", pair: "Side for to byer", ex: "Eksempel:", none: "Ingen klimadata", picks: "Vores valg",
    bmT: "Bedste måned at rejse", bmD: "Klimaet måned for måned i en dækket by fra NASA POWER og de måneder, der opfylder vores regel for mildt vejr.", rule: "Regel: en måned er mild, når gennemsnitlig maks. er mellem 18 og 28 °C, og der falder 90 mm regn eller mindre.", best: (m) => `Milde måneder: ${m}.`, bestNone: "Ingen måned opfylder reglen; tabellen viser hele året.", src: (d) => `Kilde: månedlige gennemsnit fra NASA POWER for byen, hentet ${d}.`, open: "Åbn bysiden", mild: "mild",
    fSort: "Sortér efter", sName: "Navn", sPrice: "Pris", sScore: "Karakter", fMax: "Højst pr. nat", any: "Alle", fType: "Valg", fSvc: "Med", pool: "Pool", spa: "Spa", shown: (n, m) => `${n} af ${m} byer`, reset: "Vis alle",
    zIn: "Zoom ind", zOut: "Zoom ud", zReset: "Nulstil kort",
    emptyH: "Hvor du kan starte", emptyP: "Populære byer med vores tre valg:", emptyTools: "Alle rejseværktøjer", emptyRandom: "Overrask mig",
  },
};
export const s27 = (L: Lang) => S[L] ?? S.en;
const fetched = () => String((CL as { _fetched?: string })._fetched ?? "2026-11-26");
const n0 = (x: number, L: Lang) => Math.round(x).toLocaleString(LOC[L]);
const avgSc = (c: C19) => { const xs = c.h.map((h) => h.sc).filter((x) => x > 0); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0; };
const monthSel = (L: Lang, m: number) => `<label>${esc(s27(L).month)}<br><select name="m">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i + 1 === m ? " selected" : ""}>${esc(monL(L, i))}</option>`).join("")}</select></label>`;

/* T27.1 */
async function compareCities(L: Lang, q: URLSearchParams) {
  const t = s27(L);
  const raw = (q.get("c") ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  for (const k of ["a", "b", "x"]) { const v = q.get(k); if (v && v.trim()) raw.push(v.trim()); }
  const m0 = Number(q.get("m"));
  const m = m0 >= 1 && m0 <= 12 ? Math.round(m0) : new Date().getUTCMonth() + 1;
  const sel: C19[] = [];
  const miss: string[] = [];
  for (const r of raw) {
    const c = await findCity(r);
    if (c && !sel.some((x) => x.s === c.s)) sel.push(c);
    else if (!c) miss.push(r);
  }
  const cs = sel.slice(0, 3);
  const val = (i: number) => (cs[i] ? cname(cs[i]!, L) : "");
  const form = `<form class="t19f" method="get" action="${P(L, "/compare-cities")}">${[0, 1, 2].map((i) => cityInput(L, ["a", "b", "x"][i]!, t.c(i + 1), val(i)).replace(" required", i < 2 ? " required" : "")).join("")}${monthSel(L, m)}<button class="btn" type="submit" data-t="tool_compare_cities">${esc(t.go)}</button></form><p class="help">${esc(t.ex)} <a href="${P(L, "/compare-cities")}?c=rome,lisbon,prague&amp;m=${m}">Rome · Lisbon · Prague</a></p>`;
  let table = "";
  if (cs.length) {
    const mi = m - 1;
    const rows: [string, (c: C19) => string][] = [
      [t.country, (c) => esc(ctry(c, L))],
      [t.from, (c) => `<b class="num">${eur(Math.min(...c.h.map((h) => h.p)), L)}</b>`],
      [t.avg, (c) => { const a = avgSc(c); return a ? `<span class="num">${num(a, L)}/10</span>` : "–"; }],
      [`${t.hi} (${monL(L, mi)})`, (c) => { const v = clim(c); return v ? `<span class="num">${n0(v.hi[mi]!, L)} °C</span>` : `<small>${esc(t.none)}</small>`; }],
      [`${t.lo} (${monL(L, mi)})`, (c) => { const v = clim(c); return v ? `<span class="num">${n0(v.lo[mi]!, L)} °C</span>` : "–"; }],
      [`${t.rain} (${monL(L, mi)})`, (c) => { const v = clim(c); return v ? `<span class="num">${n0(v.mm[mi]!, L)} mm</span>` : "–"; }],
      [t.picks, (c) => c.h.map((h) => `${esc(catL(L, h))}: <a href="${P(L, `/${c.s}#${({ b: "budget", v: "value", l: "lux" } as const)[h.k]}`)}">${esc(h.n)}</a>`).join("<br>")],
    ];
    const pairs = cs.length >= 2 ? `<p>${esc(t.pair)}: ${cs.slice(1).map((c) => `<a href="${P(L, `/compare/${cs[0]!.s}/${c.s}`)}">${esc(cname(cs[0]!, L))} / ${esc(cname(c, L))}</a>`).join(" · ")}</p>` : "";
    table = `<div class="tablewrap" tabindex="0" role="region" aria-label="${esc(t.cmpT)}"><table><caption class="vh16">${esc(t.cmpT)}</caption><thead><tr><th scope="col">${esc(t.city)}</th>${cs.map((c) => `<th scope="col"><a href="${P(L, "/" + c.s)}">${esc(cname(c, L))}</a></th>`).join("")}</tr></thead><tbody>${rows.map(([k, f]) => `<tr><th scope="row">${esc(k)}</th>${cs.map((c) => `<td>${f(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${pairs}<p class="help">${esc(t.src(fetched()))}</p>`;
  }
  return shell(L, "/compare-cities", t.cmpT, t.cmpD, `${form}${miss.length ? notFound(L, miss.join(", ")) : ""}${table}`);
}

/* T27.29 */
async function bestMonth(L: Lang, q: URLSearchParams) {
  const t = s27(L);
  const c = await findCity(q.get("city"));
  const form = `<form class="t19f" method="get" action="${P(L, "/best-month")}">${cityInput(L, "city", t.city, c ? cname(c, L) : "")}<button class="btn" type="submit" data-t="tool_best_month">${esc(t.see)}</button></form><p class="help">${esc(t.ex)} <a href="${P(L, "/best-month")}?city=lisbon">Lisbon</a> · <a href="${P(L, "/best-month")}?city=bangkok">Bangkok</a></p><p class="help">${esc(t.rule)}</p>`;
  let out = "";
  if (c) {
    const v = clim(c);
    if (!v) out = `<p class="ans" role="status">${esc(t.none)}: ${esc(cname(c, L))}. <a href="${P(L, "/" + c.s)}">${esc(t.open)}</a></p>`;
    else {
      const g = v.hi.map((h, i) => (good(h, v.mm[i] ?? 0) ? i : -1)).filter((i) => i >= 0);
      const row = (lab: string, arr: number[], u: string) => `<tr><th scope="row">${esc(lab)}</th>${arr.map((x, i) => `<td class="num${g.includes(i) ? " g27" : ""}">${n0(x, L)} ${u}</td>`).join("")}</tr>`;
      out = `<div class="ans"><h2 style="margin-top:0"><a href="${P(L, "/" + c.s)}">${esc(cname(c, L))}</a> <small>${esc(ctry(c, L))}</small></h2><p><b>${esc(g.length ? t.best(g.map((i) => monL(L, i)).join(", ")) : t.bestNone)}</b></p><div class="tablewrap" tabindex="0" role="region" aria-label="${esc(t.bmT)}"><table><thead><tr><td></td>${v.hi.map((_, i) => `<th scope="col"${g.includes(i) ? ' class="g27"' : ""}>${esc(monS(L, i))}${g.includes(i) ? `<span class="vh16"> (${esc(t.mild)})</span>` : ""}</th>`).join("")}</tr></thead><tbody>${row(t.hi, v.hi, "°C")}${row(t.lo, v.lo, "°C")}${row(t.rain, v.mm, "mm")}</tbody></table></div><p class="help">${esc(t.src(fetched()))}</p><p><a href="${P(L, "/" + c.s)}">${esc(t.open)} →</a></p></div>`;
    }
  }
  const css = `<style>.t19 td.g27,.t19 th.g27{background:color-mix(in srgb,#1f7a5a 16%,transparent);font-weight:700}</style>`;
  return shell(L, "/best-month", t.bmT, t.bmD, `${css}${form}${c === null ? notFound(L, q.get("city") ?? "") : ""}${out}`);
}

export async function handleT27(p: string, L: Lang, q: URLSearchParams): Promise<string | null> {
  if (p === "/compare-cities") return compareCities(L, q);
  if (p === "/best-month") return bestMonth(L, q);
  return null;
}

/* Country page: data for the client filters (T27.3, T27.4) */
const SPA_SET = new Set(SPA as unknown as string[]);
const POOL_SET = new Set(Object.keys((POOLS as unknown as { ids: Record<string, string> }).ids ?? {}));
export function rowAttrs27(c: { slug: string; id: string }, hs: { category: string; booking?: { score?: number } | null; offer?: { nightly?: number } | null }[]): string {
  const pr = (k: string) => hs.find((h) => h.category === k)?.offer?.nightly;
  const sc = hs.map((h) => h.booking?.score ?? 0).filter((x) => x > 0);
  const a = sc.length ? sc.reduce((x, y) => x + y, 0) / sc.length : 0;
  const f = (x?: number) => (typeof x === "number" && isFinite(x) ? String(Math.round(x * 100) / 100) : "");
  return ` data-pb="${f(pr("Budget"))}" data-pv="${f(pr("Best Value"))}" data-pl="${f(pr("Luxury"))}" data-sc="${a ? a.toFixed(2) : ""}" data-pool="${POOL_SET.has(c.id) ? 1 : 0}" data-spa="${SPA_SET.has(c.slug) ? 1 : 0}"`;
}
/** Labels for the client (country filters, map zoom, saved page), as a JSON attribute. */
export function labels27(L: Lang): string {
  const t = s27(L);
  return esc(JSON.stringify({ fSort: t.fSort, sName: t.sName, sPrice: t.sPrice, sScore: t.sScore, fMax: t.fMax, any: t.any, fType: t.fType, fSvc: t.fSvc, pool: t.pool, spa: t.spa, shown: t.shown(9991, 9992), reset: t.reset, zIn: t.zIn, zOut: t.zOut, zReset: t.zReset, b: T[L].cat.Budget, v: T[L].cat["Best Value"], l: T[L].cat.Luxury }));
}

/* T27.25 useful empty state on /saved (shown by the client when nothing is saved) */
const POP27 = ["rome", "paris", "lisbon", "barcelona", "london", "prague"];
export async function empty27(L: Lang): Promise<string> {
  const t = s27(L);
  const rs = await rows19().catch(() => [] as C19[]);
  const cs = POP27.map((s) => rs.find((c) => c.s === s)).filter((c): c is C19 => Boolean(c));
  return `<section data-empty27 hidden aria-labelledby="e27h"><h2 id="e27h">${esc(t.emptyH)}</h2><p>${esc(t.emptyP)}</p><ul class="grid">${cs.map((c) => `<li><a href="${P(L, "/" + c.s)}">${esc(cname(c, L))} <span>${esc(ctry(c, L))}</span></a></li>`).join("")}</ul><p><a class="btn ghost" href="/random">🎲 ${esc(t.emptyRandom)}</a> <a class="btn ghost" href="${P(L, "/tools")}">${esc(t.emptyTools)}</a></p></section><noscript><p class="note">${esc(t.nojs)}</p></noscript><span hidden data-l27="${labels27(L)}"></span>`;
}
