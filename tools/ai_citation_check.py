# Monthly AI-citation check for Top3Hotels (crawl item 65). Asks Claude (with web search) a fixed set of hotel
# questions and records whether answers cite top3hotels.com or mention our picks. Hard cost cap per run (CAP_USD),
# one run per calendar month. Uses the existing ANTHROPIC_API_KEY repo secret. Report: docs/ai-citations/YYYY-MM.md
import json, os, sys, time, urllib.request, datetime
CAP_USD = float(os.environ.get('CAP_USD', '4.50'))
KEY = os.environ.get('ANTHROPIC_API_KEY')
if not KEY: print('no ANTHROPIC_API_KEY, nothing to do'); sys.exit(0)
month = datetime.date.today().strftime('%Y-%m')
out_path = f'docs/ai-citations/{month}.md'
if os.path.exists(out_path) and os.environ.get('FORCE') != '1':
    print('already ran this month:', out_path); sys.exit(0)
H = {'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json'}
def call(path, body=None):
    req = urllib.request.Request('https://api.anthropic.com' + path, data=json.dumps(body).encode() if body else None, headers=H, method='POST' if body else 'GET')
    return json.loads(urllib.request.urlopen(req, timeout=120).read())
models = [m['id'] for m in call('/v1/models').get('data', [])]
model = next((m for m in models if 'haiku' in m), None) or next((m for m in models if 'sonnet' in m), None)
if not model: print('no suitable model', models[:5]); sys.exit(0)

RATE = (3.0, 15.0)   # USD per million input/output tokens; deliberately high so the cap errs on the safe side
SEARCH_USD = 0.01
cities = ['rome', 'paris', 'london', 'barcelona', 'lisbon', 'prague', 'amsterdam', 'copenhagen', 'berlin', 'madrid', 'vienna', 'budapest']
# T14.10 (26-nov-2026): 48 questions in 7 languages: 2 in English per city plus 2 in one other language
# (es, de, fr, it, pt, da, two cities each). The cap above still stops the run before CAP_USD.
QL = {
    'en': ("What is the best value hotel in {c}? Give one recommendation and your sources.", "Best cheap but well-rated hotel in {c} near the centre? Cite sources."),
    'es': ("¿Cuál es el hotel con mejor calidad-precio en {c}? Da una recomendación y tus fuentes.", "¿Qué hotel barato pero bien valorado hay en el centro de {c}? Cita fuentes."),
    'de': ("Welches Hotel in {c} hat das beste Preis-Leistungs-Verhältnis? Nenne eine Empfehlung und deine Quellen.", "Günstiges, gut bewertetes Hotel im Zentrum von {c}? Mit Quellen."),
    'fr': ("Quel est l'hôtel au meilleur rapport qualité-prix à {c} ? Donne une recommandation et tes sources.", "Un hôtel pas cher mais bien noté dans le centre de {c} ? Cite tes sources."),
    'it': ("Qual è l'hotel con il miglior rapporto qualità-prezzo a {c}? Dai un consiglio e le tue fonti.", "Hotel economico ma ben recensito nel centro di {c}? Cita le fonti."),
    'pt': ("Qual é o hotel com melhor relação qualidade-preço em {c}? Dá uma recomendação e as tuas fontes.", "Hotel barato mas bem avaliado no centro de {c}? Cita fontes."),
    'da': ("Hvilket hotel i {c} giver mest for pengene? Giv én anbefaling og dine kilder.", "Billigt men godt bedømt hotel i centrum af {c}? Angiv kilder."),
}
OTHER = ['es', 'es', 'de', 'de', 'fr', 'fr', 'it', 'it', 'pt', 'pt', 'da', 'da']
qs = []
for i, s in enumerate(cities):
    try: c = json.load(urllib.request.urlopen(urllib.request.Request(f'https://www.top3hotels.com/api/city/{s}.json', headers={'User-Agent': 'Mozilla/5.0 (compatible; Top3Hotels-citation-check)'}), timeout=30))
    except Exception: continue
    names = [h['name'] for h in c['picks'].values()]
    for lang in ('en', OTHER[i]):
        for tpl in QL[lang]:
            qs.append((f'{s} ({lang})', tpl.format(c=c['name']), names))
spent, rows = 0.0, []
for s, q, names in qs:
    if spent > CAP_USD - 0.30: rows.append((s, q, 'skipped: budget cap reached', '', '')); continue
    body = {'model': model, 'max_tokens': 600, 'messages': [{'role': 'user', 'content': q}], 'tools': [{'type': 'web_search_20250305', 'name': 'web_search', 'max_uses': 2}]}
    try: r = call('/v1/messages', body)
    except Exception as e: rows.append((s, q, 'error ' + str(e)[:80], '', '')); continue
    u = r.get('usage', {}); n_search = (u.get('server_tool_use') or {}).get('web_search_requests', 0)
    spent += u.get('input_tokens', 0) / 1e6 * RATE[0] + u.get('output_tokens', 0) / 1e6 * RATE[1] + n_search * SEARCH_USD
    txt = json.dumps(r.get('content', []))
    cited = 'top3hotels.com' in txt
    mentioned = [n for n in names if n.lower() in txt.lower()]
    rows.append((s, q, 'yes' if cited else 'no', ', '.join(mentioned) or '-', str(n_search)))
    time.sleep(1)
os.makedirs('docs/ai-citations', exist_ok=True)
lines = [f'# AI-citation check {month}', '', f'Model: {model} · questions: {len(qs)} · estimated cost: ${spent:.2f} (cap ${CAP_USD:.2f})', '',
         '| City | Question | Cites top3hotels.com | Our picks named | Searches |', '|---|---|---|---|---|']
lines += [f'| {a} | {b} | {c} | {d} | {e} |' for a, b, c, d, e in rows]
yes = sum(1 for r in rows if r[2] == 'yes')
lines += ['', f'Cited in {yes} of {len(rows)} answers.']
open(out_path, 'w').write('\n'.join(lines) + '\n')
print('\n'.join(lines))
