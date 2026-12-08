/* T40.30 / T40.31 (adelantados en T39, 8-dic-2026): friendly 500 page in the visitor's language (from the URL prefix),
   with useful links (home, destinations, tools, the same page again), dark mode, noindex and no external requests. */
type L = "en" | "es" | "de" | "fr" | "it" | "pt" | "da";
const T: Record<L, [string, string, string, string, string, string, string]> = {
  en: [
    "This page didn't load",
    "Something went wrong on our side. Please try again in a moment, or go somewhere useful:",
    "Try again",
    "Home",
    "All destinations",
    "Travel tools",
    "If it keeps failing, tell us which page it was:",
  ],
  es: [
    "Esta página no ha cargado",
    "Algo ha fallado por nuestra parte. Vuelve a intentarlo en un momento o ve a un sitio útil:",
    "Reintentar",
    "Inicio",
    "Todos los destinos",
    "Herramientas de viaje",
    "Si sigue fallando, dinos qué página era:",
  ],
  de: [
    "Diese Seite wurde nicht geladen",
    "Bei uns ist etwas schiefgelaufen. Versuche es gleich noch einmal oder geh zu einer dieser Seiten:",
    "Erneut versuchen",
    "Startseite",
    "Alle Reiseziele",
    "Reise-Tools",
    "Wenn es weiter nicht klappt, sag uns, welche Seite es war:",
  ],
  fr: [
    "Cette page ne s'est pas chargée",
    "Un problème est survenu de notre côté. Réessayez dans un instant ou allez vers une page utile :",
    "Réessayer",
    "Accueil",
    "Toutes les destinations",
    "Outils de voyage",
    "Si le problème continue, dites-nous de quelle page il s'agit :",
  ],
  it: [
    "Questa pagina non si è caricata",
    "Qualcosa non ha funzionato da parte nostra. Riprova tra un momento o vai a una pagina utile:",
    "Riprova",
    "Home",
    "Tutte le destinazioni",
    "Strumenti di viaggio",
    "Se continua a non funzionare, dicci quale pagina era:",
  ],
  pt: [
    "Esta página não carregou",
    "Algo correu mal do nosso lado. Tente de novo dentro de momentos ou vá para uma página útil:",
    "Tentar de novo",
    "Início",
    "Todos os destinos",
    "Ferramentas de viagem",
    "Se continuar a falhar, diga-nos qual era a página:",
  ],
  da: [
    "Siden blev ikke indlæst",
    "Noget gik galt hos os. Prøv igen om et øjeblik, eller gå til en nyttig side:",
    "Prøv igen",
    "Forside",
    "Alle destinationer",
    "Rejseværktøjer",
    "Hvis det bliver ved med at fejle, så fortæl os hvilken side det var:",
  ],
};
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

export function renderErrorPage(href?: string): string {
  let path = "/";
  try {
    if (href) path = new URL(href).pathname;
  } catch {
    path = "/";
  }
  const m = path.match(/^\/(es|de|fr|it|pt|da)(\/|$)/);
  const lang = (m ? m[1] : "en") as L;
  const t = T[lang];
  const pre = lang === "en" ? "" : "/" + lang;
  const report = `${pre}/contact?topic=error&page=${encodeURIComponent(path.slice(0, 200))}`;
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <title>${esc(t[0])} | Top3Hotels</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <style>
      :root { --bg: #fafafa; --fg: #111; --mut: #4b5563; --line: #d1d5db; --card: #fff; }
      @media (prefers-color-scheme: dark) { :root { --bg: #141414; --fg: #eee; --mut: #b8b8b8; --line: #3a3a3a; --card: #1e1e1e; } }
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--fg); display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; box-sizing: border-box; }
      .card { max-width: 30rem; width: 100%; text-align: center; padding: 2rem 1rem; }
      h1 { font-size: 1.35rem; margin: 0 0 0.5rem; }
      p { color: var(--mut); margin: 0 0 1.25rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; margin-bottom: 1.25rem; }
      a, button { padding: 0.6rem 1rem; min-height: 44px; box-sizing: border-box; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid var(--line); background: var(--card); color: var(--fg); display: inline-flex; align-items: center; }
      .primary { background: var(--fg); color: var(--bg); border-color: var(--fg); }
      .small { font-size: 0.9rem; }
      .small a { border: 0; background: none; padding: 0; min-height: 0; display: inline; text-decoration: underline; }
    </style>
  </head>
  <body>
    <main class="card" id="main">
      <h1>${esc(t[0])}</h1>
      <p>${esc(t[1])}</p>
      <div class="actions">
        <button class="primary" type="button" onclick="location.reload()">${esc(t[2])}</button>
        <a href="${pre || "/"}">${esc(t[3])}</a>
        <a href="${pre}/destinations">${esc(t[4])}</a>
        <a href="${pre}/tools">${esc(t[5])}</a>
      </div>
      <p class="small">${esc(t[6])} <a href="${esc(report)}">${esc(path.slice(0, 80))}</a></p>
    </main>
  </body>
</html>`;
}
