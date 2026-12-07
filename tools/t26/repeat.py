# T26.32 / T26.33: (1) qué parte del texto de una ficha repite el de su página de ciudad (secuencias de 8 palabras),
# (2) variedad del texto de los enlaces que van de las tarjetas de ciudad a las fichas.
# Uso (servidor local en :8787): python3 tools/t26/repeat.py [n]
import re, json, random, sys, urllib.request, html, collections
B = "http://localhost:8787"
get = lambda u: urllib.request.urlopen(B + u, timeout=120).read().decode()
def text(h):
    m = re.search(r"<main[^>]*>(.*?)</main>", h, re.S); h = m.group(1) if m else h
    h = re.sub(r"<(script|style|svg)[^>]*>.*?</\1>", " ", h, flags=re.S)
    return [w.lower() for w in re.findall(r"[\wÀ-ÿ']+", html.unescape(re.sub(r"<[^>]+>", " ", h)))]
sh = lambda ws, k=8: {" ".join(ws[i:i + k]) for i in range(len(ws) - k + 1)}
L = json.load(urllib.request.urlopen("https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/top3-seo-agent?action=list"))
random.seed(32); S = random.sample(L, int(sys.argv[1]) if len(sys.argv) > 1 else 20)
rows = []; anchors = collections.Counter(); nlinks = 0
for x in S:
    try: hf, hc = get(f"/hotel/{x['slug']}"), get(f"/{x['city_slug']}")
    except Exception as e: continue
    a, c = sh(text(hf)), sh(text(hc))
    rows.append((x["slug"], round(100 * len(a & c) / max(1, len(a)), 1)))
    for href, t in re.findall(r'<a [^>]*href="(/hotel/[^"]+)"[^>]*>(.*?)</a>', hc, re.S):
        nlinks += 1; anchors[re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", t))).strip()[:60]] += 1
pc = [r[1] for r in rows]
print(json.dumps({"fichas": len(rows), "repeticion_media_%": round(sum(pc) / max(1, len(pc)), 1), "max_%": max(pc or [0]), "por_ficha": rows,
                  "enlaces_ciudad_a_ficha": nlinks, "textos_distintos": len(anchors), "textos_mas_usados": anchors.most_common(8)}, ensure_ascii=False, indent=1))
