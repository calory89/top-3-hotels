// top3-seo-agent: writes one honest, data-grounded review page per Top3Hotels pick with the Claude API.
// Actions: seed (auth), run (auth), stats (auth), get (public), list (public).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const SECRET = Deno.env.get("HLC_CRON_SECRET") ?? ""; // shared cron secret already in this project (vault: hlc_cron_secret)
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const DAILY_TARGET = 20;
const INDEXNOW_KEY = "32dc9044fbd94643bf577cc240a9a384";
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type, x-top3-secret" };
const json = (o: unknown, s = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", ...cors, ...extra } });

const BANNED = [
  "nestled", "hidden gem", "boasts", "whether you're", "whether you are", "in the heart of", "look no further", "unforgettable",
  "tapestry", "vibrant", "bustling", "delve", "elevate", "seamless", "a testament", "oasis", "haven", "perfect blend",
  "en el corazón de", "joya escondida", "no busques más", "inolvidable", "sin duda", "ubicado estratégicamente", "—",
];

const SYSTEM = `You write hotel review pages for Top3Hotels (top3hotels.com), a site that picks exactly three hotels per city: one Budget, one Best Value, one Luxury. You are the site's editorial desk, writing for real travellers deciding whether to book.

Hard rules:
1. Use ONLY the facts in the data. Never invent amenities, room types, views, staff names, history, awards, renovation dates, transport lines or anything not given. If something is unknown, say it is not confirmed and tell the reader what to check.
2. No first-person stays: we did not sleep there. Never write "we stayed", "our room", "when we visited".
3. Prices: always say they are reference prices for the stated dates for 2 adults, not live quotes.
4. Distances: walking minutes are straight-line estimates; if a sight is over 30 minutes on foot, say plainly it is far and that public transport or taxi will be needed (do not name specific lines).
5. Be honest about weaknesses (guest dislikes, tradeoffs, distance). Honesty is the product.
6. Plain, specific, human writing. Short sentences. Concrete numbers from the data. No marketing fluff, no cliches, no em dashes, no exclamation marks, no emojis. Never use these words or phrases: ${BANNED.join(", ")}.
7. Vary sentence openings. Do not start paragraphs with the hotel name every time.
8. Spanish version: natural Spain Spanish (tú), not a literal translation; same facts.

Return ONLY a JSON object, no code fences, with this shape:
{
 "en": { "title": "<60 chars max, e.g. 'Hotel X, Madrid: honest review and who it suits'>", "meta": "<150 chars max>", "verdict": "<2 sentences that directly answer: is it worth booking and for whom>", "sections": [ {"h": "<heading>", "p": ["<paragraph>", "..."]} ], "faq": [ {"q": "<question a traveller would search>", "a": "<2-3 sentence answer>"} ] },
 "es": { same shape in Spanish }
}
Sections (in this order, headings phrased naturally, not these exact words): who it suits and who should skip it; location and getting around; what guests say; price and what you get, compared with our other two picks in the city; why it made our top 3 (mention how many hotels were compared if given); before you book. 4 to 5 FAQ items. Total 550 to 850 words per language.`;

async function claude(system: string, user: string, maxTokens: number, models: string[]) {
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) throw new Error("no ANTHROPIC_API_KEY");
  let last = "";
  for (const model of models) {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: "user", content: user }] }),
    });
    const t = await r.text();
    if (!r.ok) { last = `${model} ${r.status} ${t.slice(0, 200)}`; continue; }
    const j = JSON.parse(t);
    const txt = (j.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
    const a = txt.indexOf("{"), b = txt.lastIndexOf("}");
    try {
      return { obj: JSON.parse(txt.slice(a, b + 1)), model, usage: j.usage };
    } catch (_) { last = `${model} bad json`; continue; }
  }
  throw new Error(last);
}

const PRICE: Record<string, [number, number]> = { "claude-sonnet-5-5": [2, 10], "claude-sonnet-4-5": [3, 15], "claude-haiku-5-5": [0.5, 2.5], "claude-haiku-4-5": [1, 5] };
const cost = (m: string, u: any) => { const p = PRICE[m] ?? [3, 15]; return ((u?.input_tokens ?? 0) * p[0] + (u?.output_tokens ?? 0) * p[1]) / 1e6; };

const textOf = (c: any) => [c?.title, c?.meta, c?.verdict, ...(c?.sections ?? []).flatMap((s: any) => [s.h, ...(s.p ?? [])]), ...(c?.faq ?? []).flatMap((f: any) => [f.q, f.a])].join("\n");
function lint(c: any) {
  const issues: string[] = [];
  for (const L of ["en", "es"]) {
    const x = c?.[L];
    if (!x?.title || !x?.verdict || !(x?.sections?.length >= 5) || !(x?.faq?.length >= 3)) issues.push(`${L}: incomplete`);
    const t = textOf(x).toLowerCase();
    for (const w of BANNED) if (t.includes(w)) issues.push(`${L}: banned "${w}"`);
    if (/\bwe (stayed|slept|visited)\b|\bour room\b/.test(t)) issues.push(`${L}: fake first-person stay`);
    const words = t.split(/\s+/).length;
    if (words < 400) issues.push(`${L}: too short (${words})`);
  }
  return issues;
}

async function writeOne(row: any) {
  const user = `City: ${row.city}, ${row.country}\nOur category for this hotel: ${row.facts.category}\nData (JSON):\n${JSON.stringify(row.facts)}`;
  let total = 0, used = "", content: any = null, issues: string[] = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    const extra = attempt ? `\n\nYour previous draft had these problems, fix them: ${issues.join("; ")}` : "";
    const r = await claude(SYSTEM, user + extra, 6000, ["claude-sonnet-5-5", "claude-sonnet-4-5"]);
    total += cost(r.model, r.usage); used = r.model; content = r.obj;
    issues = lint(content);
    if (!issues.length) {
      const chk: any = await claude(
        "You are a strict fact checker. Compare the review against the data. List any claim in the review that is NOT supported by the data (invented amenities, transport lines, views, history, awards, first-person stays, wrong numbers). Ignore general advice like 'check the cancellation policy' and reasonable rounding. Return ONLY JSON: {\"ok\": true|false, \"problems\": [\"...\"]}.",
        `DATA:\n${JSON.stringify(row.facts)}\n\nREVIEW (EN):\n${textOf(content.en)}\n\nREVIEW (ES):\n${textOf(content.es)}`,
        1200, ["claude-haiku-5-5", "claude-haiku-4-5", "claude-sonnet-5-5"],
      ).catch(() => ({ obj: { ok: true, problems: [] }, model: "none", usage: {} }));
      total += cost(chk.model, chk.usage);
      if (chk.obj?.ok === false && (chk.obj.problems ?? []).length) { issues = (chk.obj.problems as string[]).slice(0, 6).map((p) => `unsupported: ${p}`); continue; }
      return { content, model: used, cost: total, issues: [] };
    }
  }
  return { content, model: used, cost: total, issues };
}


const PRIORITY = ["london","paris","rome","barcelona","madrid","amsterdam","lisbon","prague","berlin","vienna","new-york","dubai","istanbul","copenhagen","venice","florence","milan","athens","budapest","munich","hamburg","seville","valencia","malaga","porto","dublin","edinburgh","brussels","zurich","stockholm","oslo","helsinki","krakow","warsaw","naples","nice","tokyo","singapore","bangkok","bali","marrakech","cancun","miami","los-angeles","las-vegas","san-francisco","sydney","odense","aarhus","billund","aalborg","palma","granada","bilbao","san-sebastian","lyon","marseille","geneva","salzburg","dubrovnik","split","reykjavik","edinburgh","manchester","liverpool","bruges","antwerp","rotterdam","cologne","frankfurt","dusseldorf","tallinn","riga","vilnius","bucharest","sofia","belgrade","ljubljana","bratislava","valletta"];
const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const hav = (a: number, b: number, c: number, d: number) => { const R = 6371, r = Math.PI / 180; const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
async function cityRows(slug: string, city: string, country: string, pop: number, extraId?: string) {
  let d: any = null;
  for (const id of [extraId, slug, `${slug}-${slugify(country)}`, `${slug}-${country.toLowerCase().replace(/[^a-z]/g, "")}`].filter(Boolean) as string[]) {
    const r = await fetch(`https://www.top3hotels.com/api/catalogue/${encodeURIComponent(id)}`);
    if (r.ok) { d = await r.json(); break; }
  }
  if (!d?.hotels?.length) return [];
  const sights = (d.extras?.sights ?? []).slice(0, 8);
  const pi = PRIORITY.indexOf(slug);
  const priority = pi >= 0 ? 1000 - pi : 0;
  return d.hotels.map((h: any, i: number) => {
    const cat = h.category === "Budget" ? "budget" : h.category === "Best Value" ? "value" : "lux";
    const lat = h.coordinates?.latitude, lng = h.coordinates?.longitude;
    const nearby = lat ? sights.map((s: any) => ({ name: s.name, km: Math.round(hav(lat, lng, s.lat, s.lng) * 10) / 10 })).sort((a: any, b: any) => a.km - b.km).slice(0, 5).map((s: any) => ({ ...s, walk_min: Math.round(s.km * 1000 / 80) })) : [];
    let bu = h.booking?.url ?? null; try { if (bu) { const x = new URL(bu); bu = x.origin + x.pathname; } } catch (_) {}
    return {
      slug: `${slugify(h.name)}-${slug}`.replace(/-+/g, "-"), city_id: d.id, city_slug: slug, city, country, cat, pop, priority,
      facts: {
        name: h.name, category: h.category, area: h.area ?? null, address: h.address ?? null, stars: h.booking?.stars ?? null,
        score: h.booking?.score ?? null, reviews: h.booking?.count ?? null, location_score: h.extras?.loc ?? null,
        nightly_eur: h.offer?.nightly ?? null, ref_dates: h.offer?.checkin ? `${h.offer.checkin} to ${h.offer.checkout}` : null,
        candidates_compared: h.candidateCount ?? null, guests_like: h.extras?.pros ?? [], guests_dislike: h.extras?.cons ?? [],
        tags: h.extras?.tags ?? [], breakfast: h.extras?.bf ?? null, facilities: h.attributes ?? [], reasons: h.evidence?.reasons ?? [], tradeoffs: h.evidence?.tradeoffs ?? [],
        nearby, booking_url: bu, lat: lat ?? null, lng: lng ?? null, photo: h.gallery?.[0]?.src ?? null,
        other_picks: d.hotels.filter((_: any, j: number) => j !== i).map((o: any) => ({ name: o.name, category: o.category, nightly_eur: o.offer?.nightly ?? null, score: o.booking?.score ?? null, stars: o.booking?.stars ?? null })),
      },
    };
  });
}

async function indexNow(urls: string[]) {
  if (!urls.length) return;
  try {
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST", headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: "www.top3hotels.com", key: INDEXNOW_KEY, keyLocation: `https://www.top3hotels.com/${INDEXNOW_KEY}.txt`, urlList: urls }),
    });
  } catch (_) { /* best effort */ }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const u = new URL(req.url);
  const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  const action = u.searchParams.get("action") ?? body.action ?? "";
  const bearer = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const authed = (SECRET && (req.headers.get("x-top3-secret") === SECRET || body.secret === SECRET)) || (SERVICE && bearer === SERVICE);

  if (action === "get") {
    const slug = u.searchParams.get("slug") ?? "";
    const { data } = await sb.from("top3_seo_pages").select("slug,city_slug,city,country,cat,facts,content,published_at,updated_at").eq("slug", slug).eq("status", "published").maybeSingle();
    if (!data) return json({ error: "not found" }, 404, { "cache-control": "public, max-age=300" });
    return json(data, 200, { "cache-control": "public, max-age=3600" });
  }
  if (action === "list") {
    // PostgREST returns at most 1000 rows per request, so page through all published rows.
    const rows: unknown[] = [];
    for (let from = 0; from < 100000; from += 1000) {
      const { data, error } = await sb.from("top3_seo_pages").select("slug,city_slug,cat,published_at,langs").eq("status", "published")
        .order("published_at", { ascending: true }).order("slug", { ascending: true }).range(from, from + 999);
      if (error) return json({ error: error.message }, 500);
      rows.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
    return json(rows, 200, { "cache-control": "public, max-age=1800" });
  }
  if (!authed) return json({ error: "unauthorized" }, 401);

  if (action === "seed_site") {
    const off = Number(body.offset ?? 0), lim = Math.min(Number(body.limit ?? 100), 200);
    const list = await (await fetch("https://www.top3hotels.com/api/cities.json")).json() as any[];
    const part = list.slice(off, off + lim);
    const rows: any[] = []; const miss: string[] = [];
    for (let i = 0; i < part.length; i += 4) {
      const got = await Promise.all(part.slice(i, i + 4).map((c: any) => cityRows(c[0], c[1], c[2], c[3] ?? 0, (body.ids ?? {})[c[0]]).catch(() => [])));
      got.forEach((g, k) => { if (!g.length) miss.push(part[i + k][0]); rows.push(...g); });
    }
    const seen = new Set<string>();
    const uniq = rows.filter((r) => { if (seen.has(r.slug)) { r.slug = `${r.slug}-${r.cat}`; } if (seen.has(r.slug)) return false; seen.add(r.slug); return true; });
    const { error } = await sb.from("top3_seo_pages").upsert(uniq.map((r) => ({ ...r, status: "pending" })), { onConflict: "slug", ignoreDuplicates: true });
    return json({ ok: !error, error: error?.message, total: list.length, cities: part.length, rows: uniq.length, miss });
  }
  if (action === "seed") {
    const rows = body.rows as any[];
    if (!Array.isArray(rows)) return json({ error: "rows required" }, 400);
    const { error } = await sb.from("top3_seo_pages").upsert(rows.map((r) => ({ ...r, status: "pending" })), { onConflict: "slug", ignoreDuplicates: true });
    return json({ ok: !error, error: error?.message, n: rows.length });
  }
  if (action === "stats") {
    const { data } = await sb.rpc("top3_seo_stats");
    return json(data);
  }
  if (action === "run") {
    const n = Math.min(Number(u.searchParams.get("n") ?? body.n ?? 3), 5);
    const since = new Date(); since.setUTCHours(0, 0, 0, 0);
    const { count } = await sb.from("top3_seo_pages").select("slug", { count: "exact", head: true }).gte("published_at", since.toISOString());
    const target = Number(body.target ?? DAILY_TARGET);
    if (!body.force && (count ?? 0) >= target) return json({ ok: true, skipped: "daily target reached", today: count });
    const take = body.force ? n : Math.min(n, Math.max(1, target - (count ?? 0)));
    const { data: claimed } = await sb.rpc("top3_seo_claim", { n: take });
    const rows = (claimed ?? []) as any[];
    const done: any[] = [];
    await Promise.all(rows.map(async (row) => {
      try {
        const r = await writeOne(row);
        const ok = !r.issues.length;
        await sb.from("top3_seo_pages").update({
          status: ok ? "published" : "review", content: r.content, model: r.model, cost_usd: r.cost, issues: r.issues,
          published_at: ok ? new Date().toISOString() : null, updated_at: new Date().toISOString(),
        }).eq("slug", row.slug);
        done.push({ slug: row.slug, ok, cost: Math.round(r.cost * 1000) / 1000, issues: r.issues });
      } catch (e) {
        await sb.from("top3_seo_pages").update({ status: "error", issues: [String(e)], updated_at: new Date().toISOString() }).eq("slug", row.slug);
        done.push({ slug: row.slug, ok: false, error: String(e) });
      }
    }));
    const urls = done.filter((d) => d.ok).flatMap((d) => [`https://www.top3hotels.com/hotel/${d.slug}`, `https://www.top3hotels.com/es/hotel/${d.slug}`]);
    await indexNow(urls);
    return json({ ok: true, done });
  }
  return json({ error: "unknown action" }, 400);
});
