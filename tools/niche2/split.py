"""Parte src/generated/niche2.json (fuente, fuera del bundle) en un índice pequeño y un archivo estático con los hoteles.
Uso: python3 tools/niche2/split.py  (después de exp2.py)"""
import json,hashlib,glob,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');src=f'{R}/data/niche2.json'
Z=json.load(open(src))
full={t:{k:{'p':v['p'],'x':v['x']} for k,v in m.items()} for t,m in Z['d'].items()}
s=json.dumps(full,ensure_ascii=False,separators=(',',':'));h=hashlib.md5(s.encode()).hexdigest()[:10]
for f in glob.glob(f'{R}/public/data/t3d/niche2.*.json'): os.remove(f)
os.makedirs(f'{R}/public/data/t3d',exist_ok=True)
open(f'{R}/public/data/t3d/niche2.{h}.json','w').write(s)
ix={'file':f'/data/t3d/niche2.{h}.json','d':{t:{k:{a:b for a,b in v.items() if a not in('p','x')} for k,v in m.items()} for t,m in Z['d'].items()},'n':Z['n']}
open(f'{R}/src/generated/niche2-index.json','w').write(json.dumps(ix,ensure_ascii=False,separators=(',',':')))
print(h,len(s),os.path.getsize(f'{R}/src/generated/niche2-index.json'))
