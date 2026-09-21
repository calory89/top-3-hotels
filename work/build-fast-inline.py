"""Streaming, self-contained edition: render first, decode only the chosen destination."""
from pathlib import Path
import json,re,hashlib,gzip,collections
ROOT=Path(__file__).resolve().parent; OUT=ROOT.parent/'outputs'
s=(OUT/'top3hotels-index.html').read_text()
from importlib.machinery import SourceFileLoader
s=SourceFileLoader('premium_home',str(ROOT/'premium-home.py')).load_module().enhance(s)
def js(v):return json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def read(name):
 m=re.search(r'const '+name+r'\s*=\s*',s);value,end=json.JSONDecoder().raw_decode(s[m.end():]);return value,m.start(),m.end()+end
hotels=read('HOTELS')[0];destinations=read('DESTINATIONS')[0]
counts=collections.Counter()
def count(v):
 if isinstance(v,str):counts[v]+=1
 elif isinstance(v,list):
  for x in v:count(x)
 elif isinstance(v,dict):
  for x in v.values():count(x)
count(hotels)
strings=[s for s,n in counts.items() if n>1 and len(s)>24]
refs={s:i for i,s in enumerate(strings)};schemas=[];schemaIds={}
def pack(v):
 if isinstance(v,str) and v in refs:return {'s':refs[v]}
 if isinstance(v,list):return [-1,*[pack(x) for x in v]]
 if isinstance(v,dict):
  keys=tuple(v)
  if keys not in schemaIds:schemaIds[keys]=len(schemas);schemas.append(keys)
  return [-2,schemaIds[keys],*[pack(x) for x in v.values()]]
 return v
blocks=[]
for key,value in hotels.items():
 blocks.append('<script type="application/json" id="catalogue-'+key+'">'+js(pack(value))+'</script>')
for name,value in [('HOTELS',{'rome':hotels['rome']}),('DESTINATIONS',[{k:v for k,v in d.items() if k in ('id','city','country','aliases','region','curated')} for d in destinations])]:
 _,start,end=read(name);s=s[:start]+'const '+name+'='+js(value)+s[end:]
old="const hotelIndex=new Map(Object.entries(HOTELS).flatMap(([cityId,c])=>c.hotels.map(h=>[cityId+':'+h.id,{cityId,city:c.city,hotel:h}])));"
index=[[cityId,c['city'],[[h['id'],h['name'],h['category']] for h in c['hotels']]] for cityId,c in hotels.items()]
assert old in s
s=s.replace(old,'const hotelIndex=new Map('+js(index)+'.flatMap(([cityId,city,hs])=>hs.map(([id,name,category])=>[cityId+":"+id,{cityId,city,hotel:{id,name,category}}])));')
s=s.replace('function showOptions(){','const searchText=new Map(DESTINATIONS.map(c=>[c.id,normalize(c.city+", "+c.country+" "+(c.region||"")+" "+(c.aliases||[]).join(" ")+" "+(CITY_ALIASES[c.id]||""))]));\nfunction showOptions(){')
s=s.replace("normalize(c.city+', '+c.country+' '+(c.region||'')+' '+(c.aliases||[]).join(' ')+' '+(CITY_ALIASES[c.id]||'')).includes(q)","searchText.get(c.id).includes(q)")
loader=(ROOT/'inline-catalogue-loader.js').read_text()
s=s.replace("renderCity('rome',false);",loader+"\nrenderCity('rome',false);")
s=s.replace('<div class="cards" id="cards">','<p id="catalogue-status" role="status" aria-live="polite" hidden></p><div class="cards" id="cards">')
s=s.replace('</head>','<meta name="top3hotels-release" content="inline-lazy-2026-09-20"></head>')
# Render the initial cards before the browser reads the non-executable catalogue blocks.
payload='<script type="application/json" id="catalogue-dictionary">'+js([strings,schemas])+'</script>'+''.join(blocks)
s=s.replace('</body>',payload+'</body>')
(OUT/'hosted/top3hotels.html').write_text(s)
report={'destinations':len(hotels),'hotels':len(hotels)*3,'fullSourceBytes':(OUT/'top3hotels-index.html').stat().st_size,'htmlBytes':len(s.encode()),'gzipBytes':len(gzip.compress(s.encode())),'beforeInitialRenderBytes':len(s.split('<script type="application/json"')[0].encode()),'startupHotelRecords':3,'extraCatalogueRequests':0}
(OUT/'top3hotels-performance.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
