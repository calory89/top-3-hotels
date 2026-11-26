"""T13.40 (26-nov-2026): validate live pages with validator.schema.org (public, no account). Counts errors and warnings per page.
Usage: python3 tools/t13/validator.py > docs/tandas/t13-validator.md"""
import json,urllib.request,urllib.parse,time,sys
U=['/rome','/es/rome','/de/berlin','/fr/paris','/it/islands/sicily','/country/italy','/es/country/spain','/regions/tuscany','/routes/italy','/near/rome/colosseum',
   '/lists/oktoberfest','/open-data','/hotel-price-index','/continent/europe','/coastal-cities/spain','/guides/where-to-stay-in-odense','/about','/pt/regions/algarve','/da/copenhagen','/hidden-gems']
def walk(o,acc):
    if isinstance(o,dict):
        for k,v in o.items():
            if k=='errors' and isinstance(v,list): acc+=[e for e in v if isinstance(e,dict)]
            else: walk(v,acc)
    elif isinstance(o,list):
        for x in o: walk(x,acc)
print('| URL | Tipos | Errores | Avisos |\n|---|---|---|---|')
tot=0
for p in U:
    u='https://www.top3hotels.com'+p
    for i in range(3):
        try:
            r=urllib.request.urlopen(urllib.request.Request('https://validator.schema.org/validate',data=urllib.parse.urlencode({'url':u}).encode()),timeout=90).read().decode()
            d=json.loads(r.split('\n',1)[1]); break
        except Exception as e: d=None; time.sleep(5)
    if d is None: print(f'| {p} | (sin respuesta) | | |'); continue
    acc=[]; walk(d,acc)
    err=[e for e in acc if e.get('severity','ERROR')=='ERROR']; warn=[e for e in acc if e.get('severity')=='WARNING']
    ty=sorted({t['value'] for g in d.get('tripleGroups',[]) for n in g.get('nodes',[]) for t in n.get('types',[])})
    tot+=len(err)
    print(f'| {p} | {", ".join(ty)[:80]} | {len(err)} | {len(warn)} |' + (f' {err[0].get("errorType","")} {err[0].get("args","")}' if err else ''))
    time.sleep(3)
print(f'\nTotal de errores: {tot}. Fecha: {time.strftime("%Y-%m-%d %H:%M UTC",time.gmtime())}.')
