/**
 * T40.2 (8-dic-2026): long-form hotel guides (/guides, /guides/<slug> in 7 languages), moved out of the
 * main router without changing the HTML (tools/t40/html_snapshot.py: 204 local URLs identical).
 * The router keeps the routes and imports guidesIndex/guidePage from here; other families use
 * GT, GX, CSS_BLOG, postsOf, postKey and POSTS. Top-level code here only builds literals, so the
 * import cycle with the router is safe (router helpers are only called inside functions).
 */
import type { Lang } from "./i18n";
import { cityName } from "./organic";
import { nearLinks } from "./growth";
import { esc, json } from "./fmt";
import { SITE, P, page, data, cityData, hotelHref, CJ_BOOKING, fmtDate, type Hotel } from "./site";
import BLOG from "../generated/blog.json";
import BLOG_I18N from "../generated/guides-i18n.json";

/* ───────────────────────── guides (long-form) ───────────────────────── */
export type Post = {
  lang?: Lang;
  alt?: string;
  slug: string;
  city: string | null;
  title: string;
  description: string;
  h1: string;
  dek: string;
  tags: string[];
  body: string;
  date: string;
  updated: string;
  author: string;
  words: number;
  mins: number;
};
// T7.9: guides in every language (de/fr/it/pt/da: faithful translations of the English guides, tools/guides_i18n/build.py)
export const ALLPOSTS = [...(BLOG as unknown as Post[]), ...(BLOG_I18N as unknown as Post[])];
export const POSTS = ALLPOSTS.filter((p) => (p.lang ?? "en") === "en");
export const postsOf = (L: Lang) => ALLPOSTS.filter((p) => (p.lang ?? "en") === L);
export const postKey = (p: Post) => ((p.lang ?? "en") === "en" ? p.slug : (p.alt ?? p.slug));
export const GUIDE_LANGS: Lang[] = ["en", "es", "de", "fr", "it", "pt", "da"];
export const GT: Record<
  Lang,
  {
    h1: string;
    dek: string;
    title: string;
    read: string;
    by: string;
    upd: string;
    more: string;
    guides: string;
    aff: string;
    how: string;
  }
> = {
  en: {
    h1: "Hotel guides",
    dek: "Where to stay, which area to pick and where luxury is cheap. Built on our own price and review data, checked on the same dates.",
    title: "Hotel guides: where to stay and how to choose",
    read: "min read",
    by: "By",
    upd: "Updated",
    more: "More guides",
    guides: "Guides",
    aff: "Booking links are affiliate links: if you book, we may earn a commission at no extra cost to you. It never decides which hotels we pick.",
    how: "How we make money",
  },
  es: {
    h1: "Guías de hoteles",
    dek: "Dónde dormir, qué zona elegir y dónde el lujo sale barato. Hechas con nuestros propios datos de precios y reseñas, comprobados en las mismas fechas.",
    title: "Guías de hoteles: dónde dormir y cómo elegir",
    read: "min de lectura",
    by: "Por",
    upd: "Actualizado",
    more: "Más guías",
    guides: "Guías",
    aff: "Los enlaces a Booking son de afiliado: si reservas, podemos ganar una comisión sin coste extra para ti. Nunca decide qué hoteles elegimos.",
    how: "Cómo ganamos dinero",
  },
  de: {
    h1: "Hotel-Ratgeber",
    dek: "Wo übernachten, welches Viertel wählen und wo Luxus günstig ist. Auf Basis unserer eigenen Preis- und Bewertungsdaten, für dieselben Daten geprüft.",
    title: "Hotel-Ratgeber: wo übernachten und wie wählen",
    read: "Min. Lesezeit",
    by: "Von",
    upd: "Aktualisiert",
    more: "Weitere Ratgeber",
    guides: "Ratgeber",
    aff: "Buchungslinks sind Partnerlinks: Wenn Sie buchen, erhalten wir eventuell eine Provision, ohne Mehrkosten für Sie. Sie entscheidet nie, welche Hotels wir auswählen.",
    how: "Wie wir Geld verdienen",
  },
  fr: {
    h1: "Guides d'hôtels",
    dek: "Où dormir, quel quartier choisir et où le luxe est bon marché. Construits sur nos propres données de prix et d'avis, vérifiées aux mêmes dates.",
    title: "Guides d'hôtels : où dormir et comment choisir",
    read: "min de lecture",
    by: "Par",
    upd: "Mis à jour le",
    more: "Autres guides",
    guides: "Guides",
    aff: "Les liens de réservation sont des liens d'affiliation : si vous réservez, nous pouvons toucher une commission sans surcoût pour vous. Elle ne décide jamais des hôtels choisis.",
    how: "Comment nous gagnons de l'argent",
  },
  it: {
    h1: "Guide agli hotel",
    dek: "Dove dormire, quale zona scegliere e dove il lusso costa poco. Basate sui nostri dati di prezzi e recensioni, verificati sulle stesse date.",
    title: "Guide agli hotel: dove dormire e come scegliere",
    read: "min di lettura",
    by: "Di",
    upd: "Aggiornato il",
    more: "Altre guide",
    guides: "Guide",
    aff: "I link di prenotazione sono link di affiliazione: se prenoti, potremmo ricevere una commissione senza costi extra per te. Non decide mai quali hotel scegliamo.",
    how: "Come guadagniamo",
  },
  pt: {
    h1: "Guias de hotéis",
    dek: "Onde ficar, que zona escolher e onde o luxo sai barato. Feitos com os nossos próprios dados de preços e avaliações, verificados nas mesmas datas.",
    title: "Guias de hotéis: onde ficar e como escolher",
    read: "min de leitura",
    by: "Por",
    upd: "Atualizado a",
    more: "Mais guias",
    guides: "Guias",
    aff: "Os links de reserva são links de afiliado: se reservar, podemos receber uma comissão sem custo extra para si. Nunca decide que hotéis escolhemos.",
    how: "Como ganhamos dinheiro",
  },
  da: {
    h1: "Hotelguider",
    dek: "Hvor skal man bo, hvilket kvarter skal man vælge, og hvor er luksus billig. Bygget på vores egne pris- og anmeldelsesdata, tjekket på de samme datoer.",
    title: "Hotelguider: hvor skal man bo, og hvordan vælger man",
    read: "min. læsning",
    by: "Af",
    upd: "Opdateret",
    more: "Flere guider",
    guides: "Guider",
    aff: "Bookinglinks er affiliate-links: Hvis du booker, kan vi få en provision uden ekstra omkostninger for dig. Den afgør aldrig, hvilke hoteller vi vælger.",
    how: "Sådan tjener vi penge",
  },
};
export const CSS_BLOG = `.post{max-width:760px;margin:0 auto}.post .crumbs{font-size:13px;color:var(--muted);margin:8px 0 18px}.post .crumbs a{color:inherit}
.post h1{font-size:clamp(30px,5vw,46px);line-height:1.08;margin:0 0 12px}.post .dek{font-size:19px;line-height:1.5;opacity:.85;margin:0 0 14px}
.post .by{font-size:14px;color:var(--muted);margin:0 0 26px}.post h2{font-size:26px;margin:38px 0 12px}.post h3{font-size:19px;margin:24px 0 6px}
.post p,.post li{font-size:17px;line-height:1.65}.post ul,.post ol{padding-left:22px}.post li{margin:4px 0}
.post .method{border-left:3px solid #d83b51;background:rgba(216,59,81,.06);padding:12px 16px;border-radius:8px;font-size:15px;line-height:1.55;margin:22px 0}
.pick{border:1px solid rgba(127,127,127,.25);border-radius:14px;padding:18px 20px;margin:18px 0}.pick-h{display:flex;flex-direction:column;gap:6px}
.pick h3{margin:0;font-size:22px}.pick .chip{align-self:flex-start;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:4px 10px;border-radius:99px;background:rgba(127,127,127,.12)}
.pick-budget .chip{color:#15603f}.pick-value .chip{color:#a8213a}.pick-lux .chip{color:#7a5200}
.pick .facts{list-style:none;padding:0;margin:10px 0;display:flex;flex-wrap:wrap;gap:6px 16px}.pick .facts li{font-size:14px;margin:0;opacity:.9}
.pick .catch{font-size:15px;opacity:.9}.pick .ctas{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 0}
.tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch}.post table{width:100%;border-collapse:collapse;font-size:15px}.post th,.post td{text-align:left;padding:8px 10px;border-bottom:1px solid rgba(127,127,127,.2);vertical-align:top}
.post td small{opacity:.65}@media(max-width:560px){.post td:nth-child(4),.post th:nth-child(4){display:none}.post th,.post td{padding:8px 6px}}.post .notes li{margin:8px 0}.post .more{margin:40px 0 0;padding:18px 0 0;border-top:1px solid rgba(127,127,127,.25)}
.glist{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));margin:24px 0}.glist a{display:block;border:1px solid rgba(127,127,127,.25);border-radius:14px;padding:18px;color:inherit;text-decoration:none}
.glist a:hover{border-color:#d83b51}.glist h2{font-size:20px;margin:6px 0 8px;line-height:1.25}.glist p{margin:0;font-size:15px;color:var(--muted);line-height:1.5}.glist small{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}`;
const postBody = (b: string) =>
  b
    .replace(/\{\{bk:([^}]+)\}\}/g, (_m, u: string) => esc(CJ_BOOKING(u, "t3guide")))
    .replace(
      /rel="sponsored nofollow" target="_blank"/g,
      'rel="sponsored nofollow noopener" target="_blank"',
    );
export const guideFor = (slug: string, L: Lang = "en") => postsOf(L).find((p) => p.city === slug);
// T8.9/T8.13/T8.18/T8.30/T8.43/T8.44: extra labels for the guide pages
export const GX: Record<
  Lang,
  {
    cityLink: string;
    toc: string;
    copy: string;
    copied: string;
    more: (c: string) => string;
    city: (c: string) => string;
    country: (c: string) => string;
    near: string;
    general: string;
  }
> = {
  en: {
    cityLink: "areas, tips and our three picks",
    toc: "On this page",
    copy: "Copy link to this section",
    copied: "Link copied",
    more: (c) => `More on ${c}`,
    city: (c) => `The three hotels in ${c}`,
    country: (c) => `All our cities in ${c}`,
    near: "Hotels near",
    general: "General guides",
  },
  es: {
    cityLink: "zonas, consejos y nuestros tres hoteles",
    toc: "En esta página",
    copy: "Copiar enlace a esta sección",
    copied: "Enlace copiado",
    more: (c) => `Más sobre ${c}`,
    city: (c) => `Los tres hoteles de ${c}`,
    country: (c) => `Todas nuestras ciudades en ${c}`,
    near: "Hoteles cerca de",
    general: "Guías generales",
  },
  de: {
    cityLink: "Viertel, Tipps und unsere drei Empfehlungen",
    toc: "Auf dieser Seite",
    copy: "Link zu diesem Abschnitt kopieren",
    copied: "Link kopiert",
    more: (c) => `Mehr zu ${c}`,
    city: (c) => `Die drei Hotels in ${c}`,
    country: (c) => `Alle unsere Städte in ${c}`,
    near: "Hotels in der Nähe von",
    general: "Allgemeine Ratgeber",
  },
  fr: {
    cityLink: "quartiers, conseils et nos trois choix",
    toc: "Sur cette page",
    copy: "Copier le lien vers cette section",
    copied: "Lien copié",
    more: (c) => `En savoir plus sur ${c}`,
    city: (c) => `Les trois hôtels à ${c}`,
    country: (c) => `Toutes nos villes : ${c}`,
    near: "Hôtels près de",
    general: "Guides généraux",
  },
  it: {
    cityLink: "zone, consigli e le nostre tre scelte",
    toc: "In questa pagina",
    copy: "Copia il link a questa sezione",
    copied: "Link copiato",
    more: (c) => `Altro su ${c}`,
    city: (c) => `I tre hotel di ${c}`,
    country: (c) => `Tutte le nostre città: ${c}`,
    near: "Hotel vicino a",
    general: "Guide generali",
  },
  pt: {
    cityLink: "zonas, dicas e as nossas três escolhas",
    toc: "Nesta página",
    copy: "Copiar link para esta secção",
    copied: "Link copiado",
    more: (c) => `Mais sobre ${c}`,
    city: (c) => `Os três hotéis em ${c}`,
    country: (c) => `Todas as nossas cidades: ${c}`,
    near: "Hotéis perto de",
    general: "Guias gerais",
  },
  da: {
    cityLink: "kvarterer, tips og vores tre valg",
    toc: "På denne side",
    copy: "Kopiér link til dette afsnit",
    copied: "Link kopieret",
    more: (c) => `Mere om ${c}`,
    city: (c) => `De tre hoteller i ${c}`,
    country: (c) => `Alle vores byer i ${c}`,
    near: "Hoteller nær",
    general: "Generelle guider",
  },
};
const gSlug = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "s";
const regionName = (cc: string | undefined, L: Lang, fb: string) => {
  try {
    return cc && L !== "en"
      ? (new Intl.DisplayNames([L], { type: "region" }).of(cc.toUpperCase()) ?? fb)
      : fb;
  } catch {
    return fb;
  }
};
export async function guidesIndex(L: Lang = "en") {
  const g = GT[L] ?? GT.en,
    list = postsOf(L),
    gx = GX[L];
  const { bySlug } = await data();
  // T8.13: city guides grouped by country, then the general guides
  const card = (p: Post) =>
    `<a href="${P(L, `/guides/${p.slug}`)}"><small>${esc(p.tags.join(" · "))} · ${p.mins} ${esc(g.read)}</small><h2>${esc(p.h1)}</h2><p>${esc(p.dek)}</p></a>`;
  const groups = new Map<string, Post[]>();
  for (const p of list) {
    const c = p.city ? bySlug.get(p.city) : undefined;
    const k = c ? regionName(c.cc, L, c.country) : "";
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(p);
  }
  const keys = [...groups.keys()].filter((k) => k).sort((a, b) => a.localeCompare(b, L));
  const body = `<style>${CSS_BLOG}</style><div class="post" style="max-width:1000px"><h1>${esc(g.h1)}<em>.</em></h1><p class="dek">${esc(g.dek)}</p>${L === "en" ? `<p class="note">Lists built only from our data (cheapest cities, best-rated cities, affordable five-star hotels): <a href="/data-guides">Data guides</a>.</p>` : ""}
${keys.map((k) => `<h2 style="margin-bottom:0">${esc(k)}</h2><div class="glist">${groups.get(k)!.map(card).join("")}</div>`).join("")}${groups.get("")?.length ? `<h2 style="margin-bottom:0">${esc(gx.general)}</h2><div class="glist">${groups.get("")!.map(card).join("")}</div>` : ""}</div>`;
  return page({
    L,
    title: `${g.title} | Top3Hotels`,
    description: g.dek,
    path: "/guides",
    body,
    alts: GUIDE_LANGS,
    ld: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: g.h1,
        url: `${SITE}${P(L, "/guides")}`,
        hasPart: list.map((p) => ({
          "@type": "Article",
          headline: p.title,
          url: `${SITE}${P(L, `/guides/${p.slug}`)}`,
        })),
      },
    ],
  });
}
export async function guidePage(slug: string, L: Lang = "en") {
  const g = GT[L] ?? GT.en,
    list = postsOf(L),
    gx = GX[L];
  const p = list.find((x) => x.slug === slug);
  if (!p) return null;
  // T8.43/T8.44: section ids, table of contents (more than 4 sections) and a copy-link button per section
  const used = new Set<string>();
  const toc: [string, string][] = [];
  const bodyHtml = postBody(p.body).replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
    let id = gSlug(inner);
    while (used.has(id)) id += "-2";
    used.add(id);
    toc.push([id, inner.replace(/<[^>]+>/g, "")]);
    return `<h2 id="${id}">${inner} <button type="button" class="gcopy" data-h="${id}" aria-label="${esc(gx.copy)}" title="${esc(gx.copy)}">#</button></h2>`;
  });
  const tocHtml =
    toc.length > 4
      ? `<nav class="gtoc" aria-label="${esc(gx.toc)}"><b>${esc(gx.toc)}</b><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join("")}</ol></nav>`
      : "";
  // T8.9/T8.18/T8.30: city guides link to the city page, its country page and the indexable /near/* pages
  const city = p.city ? (await data()).bySlug.get(p.city) : undefined;
  const cName = city ? cityName(city, L) : "";
  const nl = city ? (await nearLinks(city.slug, L)).slice(0, 8) : [];
  // T32.13: city guides also link the hotel pages of the city's three current picks (when the page exists)
  const gcd = city ? await cityData(city.id).catch(() => null) : null;
  const gHp =
    gcd?.hotels?.length === 3
      ? (
          await Promise.all(
            (gcd.hotels as Hotel[]).map(
              async (h) => [h.name, await hotelHref(h.name, city!.slug, L)] as const,
            ),
          )
        ).filter((x): x is readonly [string, string] => !!x[1])
      : [];
  const moreCity = city
    ? `<section class="gmore"><h2 style="margin-top:0">${esc(gx.more(cName))}</h2><ul><li><a href="${P(L, "/" + city.slug)}">${esc(gx.city(cName))}</a></li>${gHp.map(([n, h]) => `<li><a href="${h}">${esc(n)}</a></li>`).join("")}<li><a href="${P(L, "/country/" + city.cslug)}">${esc(gx.country(regionName(city.cc, L, city.country)))}</a></li>${nl.map((n) => `<li><a href="${P(L, `/near/${city.slug}/${n.slug}`)}">${esc(gx.near)} ${esc(n.name)}</a></li>`).join("")}</ul></section>`
    : "";
  const gjs = `<script>document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gcopy');if(!b)return;var u=location.href.split('#')[0]+'#'+b.dataset.h;try{navigator.clipboard.writeText(u);b.textContent='✓';b.setAttribute('aria-label',${json(gx.copied)});setTimeout(function(){b.textContent='#'},1500)}catch(_){location.hash=b.dataset.h}})</script>`;
  // Same topic first (shared tags), newest first on a tie; "Data"/"Tips" alone say little about the topic, so they count less
  const weak = new Set(["Data", "Datos", "Tips", "Consejos"]);
  const near = (x: Post) => (x.tags ?? []).reduce((n, t) => n + ((p.tags ?? []).includes(t) ? (weak.has(t) ? 1 : 3) : 0), 0);
  const others = list
    .filter((x) => x.slug !== slug)
    .map((x, i) => ({ x, i, n: near(x) }))
    .sort((a, b) => b.n - a.n || b.x.updated.localeCompare(a.x.updated) || a.i - b.i)
    .slice(0, 6)
    .map((o) => o.x);
  const path = `/guides/${p.slug}`;
  // T7.9: hreflang to every language version of the same guide (grouped by the English slug)
  const key = postKey(p);
  const altLinks: [Lang, string][] = GUIDE_LANGS.map(
    (l) => [l, ALLPOSTS.find((x) => (x.lang ?? "en") === l && postKey(x) === key)] as const,
  )
    .filter((x): x is readonly [Lang, Post] => !!x[1])
    .map(([l, x]) => [l, P(l, `/guides/${x.slug}`)] as [Lang, string]);
  // T8.40: breadcrumb Home › Guides › City (city guides) › guide
  const crumbsLd = [
    { name: "Top3Hotels", item: `${SITE}${P(L, "/")}` },
    { name: g.guides, item: `${SITE}${P(L, "/guides")}` },
    ...(city ? [{ name: cName, item: `${SITE}${P(L, "/" + city.slug)}` }] : []),
    { name: p.h1, item: `${SITE}${P(L, path)}` },
  ];
  const body = `<style>${CSS_BLOG}.gtoc{border:1px solid rgba(127,127,127,.25);border-radius:12px;padding:12px 16px;margin:0 0 24px;font-size:15px}.gtoc ol{margin:6px 0 0;padding-left:20px}.gtoc li{margin:2px 0;font-size:15px}.gcopy{font:inherit;font-size:15px;border:0;background:none;color:var(--muted);cursor:pointer;opacity:.5;padding:0 4px}.gcopy:hover,.gcopy:focus{opacity:1}.gmore{margin:32px 0 0}.gmore li{font-size:16px}@media print{header.top,footer,.gcopy,.gtoc,.more,.ctas,.gmore,.skip,.lang{display:none!important}.post{max-width:none}.post a{color:inherit;text-decoration:none}.pick{break-inside:avoid}}</style><article class="post"><nav class="crumbs"><a href="${P(L, "/")}">Top3Hotels</a> › <a href="${P(L, "/guides")}">${esc(g.guides)}</a>${city ? ` › <a href="${P(L, "/" + city.slug)}">${esc(cName)}</a>` : ""}</nav>
<h1>${esc(p.h1)}</h1><p class="dek">${esc(p.dek)}</p><p class="by">${esc(g.by)} ${esc(p.author)} · ${esc(g.upd)} ${fmtDate(p.updated, L)} · ${p.mins} ${esc(g.read)}</p>
${tocHtml}${bodyHtml}
${moreCity}
<p class="note" style="font-size:13px;color:var(--ink);margin-top:28px">${esc(g.aff)} <a href="${P(L, "/affiliate-disclosure")}">${esc(g.how)}</a>.</p>
<div class="more"><h2 style="margin-top:0">${esc(g.more)}</h2><ul>${others.map((o) => `<li><a href="${P(L, `/guides/${o.slug}`)}">${esc(o.h1)}</a></li>`).join("")}</ul></div></article>${gjs}`;
  return page({
    L,
    title: `${p.title} | Top3Hotels`,
    description: p.description,
    path,
    body,
    altLinks,
    ld: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: p.title,
        description: p.description,
        inLanguage: L,
        datePublished: p.date,
        dateModified: p.updated,
        author: { "@type": "Person", name: p.author, url: `${SITE}/about` },
        publisher: {
          "@type": "Organization",
          name: "Top3Hotels",
          url: SITE,
          logo: { "@type": "ImageObject", url: `${SITE}/icon-512.png` },
        },
        mainEntityOfPage: `${SITE}${P(L, path)}`,
        ...(city
          ? {
              about: {
                "@type": "City",
                name: cName,
                geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lng },
              },
            }
          : {}),
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: crumbsLd.map((x, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: x.name,
          item: x.item,
        })),
      },
    ],
  });
}
