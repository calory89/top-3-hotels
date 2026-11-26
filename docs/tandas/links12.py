"""T12.18/T12.20/T12.43 (26-nov-2026): internal link graph of the English pages (local server on :8787).
Counts links found inside <main> only (header menu and footer excluded), per target URL; PageRank (damping 0.85, 40 iterations).
Writes docs/tandas/t12-enlaces.md."""
import re,urllib.request,concurrent.futures as cf,collections,sys
def get(p):
    try: return urllib.request.urlopen('http://localhost:8787'+p,timeout=120).read().decode('utf8','replace')
    except Exception: return ''
urls=[u.split('.com',1)[1] for u in re.findall(r'<loc>([^<]+)</loc>',get('/sitemap-en.xml'))]
hot=[u.split('.com',1)[1] for u in re.findall(r'<loc>([^<]+)</loc>',get('/sitemap-hotels.xml'))]
hot=[u for u in hot if not re.match(r'^/(es|de|fr|it|pt|da)/',u)]
pages=list(dict.fromkeys(urls+hot)); S=set(pages)
print('pages',len(pages),flush=True)
out={}
def links(p):
    b=get(p); m=re.search(r'<main[^>]*>([\s\S]*)</main>',b); b=m.group(1) if m else ''
    hs=[h.split('#')[0].split('?')[0] for h in re.findall(r'href="(/[^"]*)"',b)]
    return p,[h for h in dict.fromkeys(hs) if h in S and h!=p]
with cf.ThreadPoolExecutor(8) as ex:
    for i,(p,ls) in enumerate(ex.map(links,pages)):
        out[p]=ls
        if i%1000==0: print(i,flush=True)
inl=collections.Counter(); src=collections.defaultdict(set)
for p,ls in out.items():
    for h in ls: inl[h]+=1; src[h].add(p)
city=[p for p in urls if re.match(r'^/[a-z0-9-]+$',p) and not re.match(r'^/(destinations|lists|regions|islands|routes|press|guides|events|map|saved|contact|about|partners|cheap-cities|gyms|pools|open-data|awards|split|near-me|hotel-price-index|winter-sun|cool-summer|northern-lights|coastal-cities|mountain-cities|hidden-gems|hotels-by-price|affiliate-disclosure|spa-hotels|how-we-choose|media-kit|privacy|cookies|terms|imprint)$',p) and not p.startswith('/five-star')]
weak=sorted([(inl[p],p) for p in city if inl[p]<5])
hw=sorted([(inl[p],p) for p in hot if inl[p]<3])
N=len(pages); pr={p:1/N for p in pages}
for _ in range(40):
    nx={p:0.15/N for p in pages}
    for p,ls in out.items():
        if ls:
            w=0.85*pr[p]/len(ls)
            for h in ls: nx[h]+=w
        else:
            for q in pages: pass
    dang=sum(pr[p] for p in pages if not out.get(p))*0.85/N
    pr={p:v+dang for p,v in nx.items()}
low=sorted(pages,key=lambda p:pr[p])[:50]
with open('docs/tandas/t12-enlaces.md','w') as f:
    f.write(f"# Enlazado interno (T12.18, T12.20, T12.43), rastreo local del {__import__('datetime').date.today()}\n\nPáginas inglesas del sitemap ({len(urls)}) + fichas de hotel inglesas ({len(hot)}). Solo cuentan enlaces dentro de <main> (sin menú ni pie).\n\n")
    f.write(f"## Ciudades con menos de 5 enlaces internos entrantes: {len(weak)} de {len(city)}\n\n"+''.join(f"- {p}: {n}\n" for n,p in weak[:200])+"\n")
    f.write(f"## Fichas de hotel con menos de 3 enlaces entrantes: {len(hw)} de {len(hot)}\n\n"+''.join(f"- {p}: {n}\n" for n,p in hw[:200])+"\n")
    f.write("## 50 URL con menos PageRank interno\n\n"+''.join(f"- {p}: {pr[p]*N:.3f} (entrantes {inl[p]})\n" for p in low)+"\n")
    md=sorted(inl[p] for p in city); f.write(f"Mediana de enlaces entrantes por ciudad: {md[len(md)//2] if md else 0}; mínimo {md[0] if md else 0}.\n")
print('cities',len(city),'weak',len(weak),'hotels',len(hot),'weak hotels',len(hw))
