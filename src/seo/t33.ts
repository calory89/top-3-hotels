/**
 * T33 (ronda 2, "Datos estructurados y resultados enriquecidos v2"), adelantado en T32 (8-dic 07:15).
 * Solo cambia el tipo y las propiedades del JSON-LD con datos que ya están en la página: ningún dato nuevo.
 */

/** T33.32/T33.31/T33.33/T33.35/T33.36: tipo del WebPage genérico según la familia (CollectionPage en hubs y listas). */
export function wpType33(path: string): string {
  const p = path.replace(/^\/(es|de|fr|it|pt|da)(?=\/|$)/, "") || "/";
  if (/^\/(about)$/.test(p)) return "AboutPage";
  if (/^\/(contact)$/.test(p)) return "ContactPage";
  if (/^\/(country|continent|region|regions|lists|hotels-by-price|best-value|coastal-cities|islands|pools|gyms|routes|from)(\/|$)/.test(p) || /^\/(destinations|cheap-cities|awards|budget|guides|events|five-star-under-\d+|rated-9-under-60|tools)$/.test(p)) return "CollectionPage";
  return "WebPage";
}
