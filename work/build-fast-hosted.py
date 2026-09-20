"""Keep the offline edition intact; publish a small entry and immutable catalogue shards."""
from pathlib import Path
import json,re,hashlib,gzip
ROOT=Path(__file__).resolve().parent
OUT=ROOT.parent/'outputs'
s=(OUT/'top3hotels-index.html').read_text()
def js(v):return json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def read(name):
    m=re.search(r'const '+name+r'\s*=\s*',s)
    value,end=json.JSONDecoder().raw_decode(s[m.end():])
    return value,m.start(),m.end()+end
hotels=read('HOTELS')[0];destinations=read('DESTINATIONS')[0]
groups=[{} for _ in range(64)]
for key,value in hotels.items():groups[int(hashlib.sha256(key.encode()).hexdigest()[:8],16)%64][key]=value
hosted=OUT/'hosted';(hosted/'data').mkdir(parents=True,exist_ok=True)
paths={};sizes=[]
for group in groups:
    payload=js(group);digest=hashlib.sha256(payload.encode()).hexdigest()[:16]
    path='data/hotels-'+digest+'.json'
    (hosted/path).write_text(payload)
    sizes.append(len(gzip.compress(payload.encode())))
    for key in group:paths[key]='/'+path
for name,value in [('HOTELS',{'rome':hotels['rome']}),('DESTINATIONS',[{k:v for k,v in d.items() if k in ('id','city','country','aliases','region','curated')}|{'file':paths[d['id']]} for d in destinations])]:
    _,start,end=read(name);s=s[:start]+'const '+name+'='+js(value)+s[end:]
old='const hotelIndex=new Map(Object.entries(HOTELS).flatMap(([cityId,c])=>c.hotels.map(h=>[cityId+\':\'+h.id,{cityId,city:c.city,hotel:h}])));'
assert old in s
index=[[cityId,c['city'],[[h['id'],h['name'],h['category']] for h in c['hotels']]] for cityId,c in hotels.items()]
s=s.replace(old,'const hotelIndex=new Map('+js(index)+'.flatMap(([cityId,city,hs])=>hs.map(([id,name,category])=>[cityId+":"+id,{cityId,city,hotel:{id,name,category}}])));')
# Normalize once, rather than normalizing every destination on every keypress.
s=s.replace('function showOptions(){','const searchText=new Map(DESTINATIONS.map(c=>[c.id,normalize(c.city+", "+c.country+" "+(c.region||"")+" "+(c.aliases||[]).join(" ")+" "+(CITY_ALIASES[c.id]||""))]));\nfunction showOptions(){')
s=s.replace("normalize(c.city+', '+c.country+' '+(c.region||'')+' '+(c.aliases||[]).join(' ')+' '+(CITY_ALIASES[c.id]||'')).includes(q)","searchText.get(c.id).includes(q)")
loader=(ROOT/'fast-catalogue-loader.js').read_text()
s=s.replace("renderCity('rome',false);",loader+"\nrenderCity('rome',false);")
s=s.replace('<div class="cards" id="cards">','<p id="catalogue-status" role="status" aria-live="polite" hidden></p><button id="catalogue-retry" type="button" hidden>Try loading this city again</button><div class="cards" id="cards">')
s=s.replace('</head>','<meta name="top3hotels-release" content="fast-catalogue-2026-09-20"></head>')
(hosted/'top3hotels.html').write_text(s)
report={'destinations':len(hotels),'hotels':len(hotels)*3,'standaloneBytes':(OUT/'top3hotels-index.html').stat().st_size,'initialBytes':len(s.encode()),'initialGzipBytes':len(gzip.compress(s.encode())),'shards':len(groups),'largestShardGzipBytes':max(sizes),'totalCatalogueGzipBytes':sum(sizes)}
(OUT/'top3hotels-performance.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
