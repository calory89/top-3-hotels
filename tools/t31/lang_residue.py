#!/usr/bin/env python3
"""T31.1: inventario de restos en inglés en páginas DE/FR/IT/PT/DA (y ES).
Extrae nodos de texto visibles (y title/meta/alt/aria-label) y marca los que
parecen inglés con un detector de palabras vacías. Uso: lang_residue.py [base] [salida.json]"""
import os,time,re,sys,json,random,collections,urllib.request,html as H,concurrent.futures as cf
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8787'
OUT=sys.argv[2] if len(sys.argv)>2 else None
N=int(sys.argv[3]) if len(sys.argv)>3 else 6
LANGS=['es','de','fr','it','pt','da']
EN=set("the and with for from of to in is are this that these your you our we best hotels hotel city near price prices night per stay view see all more show only top which what when where why how about guide nearby rooms room cheapest under within each other book booking free get find check".split())
SW={
 'es':set("el la los las de del y con para en es un una que por más su sus ver al lo como mejor hoteles noche precio desde cerca cada".split()),
 'de':set("der die das und mit für von zu im ist ein eine den dem des nicht auf bei aus nach mehr ihr sie es wie oder hotels nacht preis alle beste stadt".split()),
 'fr':set("le la les de des du et avec pour en est un une que par plus sur au aux dans ce cette vos votre hôtels nuit prix tous meilleur ville".split()),
 'it':set("il lo la gli le di del della e con per in è un una che da più su al alla nei dei questo tutti hotel notte prezzo migliori città".split()),
 'pt':set("o a os as de do da e com para em é um uma que por mais no na dos das seu sua ao hotéis noite preço todos melhor cidade".split()),
 'da':set("og med for fra til i er en et det den de på af som ikke alle mere hoteller nat pris bedste by eller".split()),
}
KEEP=set("booking.com top3hotels top 3 wi-fi spa ok".split())
op=urllib.request.build_opener()
op.addheaders=[('User-Agent','t31-lang-audit')]
def get(p):
    if os.environ.get("DELAY"): time.sleep(float(os.environ["DELAY"]))
    try: return op.open(BASE+p,timeout=90).read().decode('utf8','replace')
    except Exception as e: return ''
def texts(b):
    b=re.sub(r'(?is)<(script|style|noscript|svg)\b.*?</\1>',' ',b)
    out=[]
    for m in re.finditer(r'<title>(.*?)</title>',b,re.S): out.append(('title',m.group(1)))
    for m in re.finditer(r'<meta (?:name|property)="(description|og:title|og:description)" content="([^"]*)"',b): out.append((m.group(1),m.group(2)))
    for m in re.finditer(r'\b(alt|aria-label|title|placeholder)="([^"]{8,})"',b): out.append((m.group(1),m.group(2)))
    body=re.sub(r'(?is)<head\b.*?</head>',' ',b)
    # citas de Booking.com marcadas lang="en" (opiniones de huéspedes): son citas, no restos de traducción
    body=re.sub(r'(?is)<(span|li|p|q|blockquote)\b[^>]*\blang="en"[^>]*>.*?</\1>',' ',body)
    for t in re.split(r'<[^>]+>',body):
        t=H.unescape(t).strip()
        if len(t)>=12: out.append(('text',t))
    return out
FIXED=re.compile(r"Top-rated Area|Top3Hotels, home|\b(pick|picks) in\b|Location:|Best Value|Upscale alternative|Budget pick|opens in a new tab|per night|reviews\b",re.I)
def is_en(t,L):
    if FIXED.search(t): return True
    # solo palabras en minúscula en el original: los nombres de hotel (Executive Hotel and Suites) van en mayúsculas
    w=re.findall(r"[A-Za-zà-ÿÀ-ÝæøåÆØÅß']+",t)
    if len(w)<4: return False
    lw=[x for x in w if x.islower()]
    e=sum(x in EN for x in lw); l=sum(x.lower() in SW[L] for x in w)
    return e>=3 and e>l*1.5 and e/len(w)>=0.25
def urls_for(L):
    s=get(f'/sitemap-{L}.xml'); us=[u.split('.com',1)[1] for u in re.findall(r'<loc>([^<]+)</loc>',s)]
    fam=collections.defaultdict(list)
    for u in us:
        parts=u.strip('/').split('/')
        k=parts[1] if len(parts)>2 else ('home' if len(parts)==1 else 'city')
        fam[k].append(u)
    random.seed(31); pick=[]
    for k,v in fam.items(): pick+=random.sample(v,min(len(v),N if k!='city' else N*4))
    hs=[u.split('.com',1)[1] for u in re.findall(r'<loc>([^<]+)</loc>',HOTELS) if f'.com/{L}/hotel/' in u]
    pick+=random.sample(hs,min(len(hs),N*3))
    return pick
def audit(L):
    res=[]; us=urls_for(L)
    def one(p):
        b=get(p); return p,[(k,t) for k,t in texts(b) if is_en(t,L) and t.lower() not in KEEP]
    with cf.ThreadPoolExecutor(int(os.environ.get("WORKERS", "6"))) as ex:
        for p,hits in ex.map(one,us): res.append({'url':p,'hits':hits})
    return us,res
HOTELS=get('/sitemap-hotels.xml')
rep={}
for L in LANGS:
    us,res=audit(L)
    c=collections.Counter(t for r in res for k,t in r['hits'])
    rep[L]={'pages':len(us),'pages_with_hits':sum(1 for r in res if r['hits']),'hits':sum(len(r['hits']) for r in res),
            'top':c.most_common(60),'examples':[r for r in res if r['hits']][:30]}
    print(L,rep[L]['pages'],rep[L]['pages_with_hits'],rep[L]['hits'],flush=True)
if OUT: json.dump(rep,open(OUT,'w'),ensure_ascii=False,indent=1)
