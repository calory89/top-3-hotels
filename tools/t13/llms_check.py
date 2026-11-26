"""T14.48/T14.49/T14.3 (adelantados en T13, 26-nov-2026): llms.txt checks.
Each /llms.txt and /<lang>/llms.txt: under 100 KB, valid llms.txt Markdown (H1 first, one "> " summary, H2 sections,
list items as "- [text](url)" with balanced brackets) and every top3hotels.com link answers 200.
Usage: python3 tools/t13/llms_check.py [base]"""
import re,sys,urllib.request,time
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8787'
UA={'User-Agent':'Mozilla/5.0 Chrome/124'}
def get(u):
    r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60); return r.status,r.read()
bad=0;checked=set()
for L in ['','es/','de/','fr/','it/','pt/','da/']:
    st,b=get(f'{B}/{L}llms.txt'); t=b.decode('utf8'); lines=t.splitlines(); err=[]
    if len(b)>100_000: err.append(f'size {len(b)}')
    if not lines or not lines[0].startswith('# '): err.append('no H1 first')
    if sum(1 for x in lines if x.startswith('> '))!=1: err.append('summary lines != 1')
    if any(x.startswith('#') and not re.match(r'^#{1,2} \S',x) for x in lines): err.append('bad heading')
    for x in lines:
        if x.startswith('- ') and x.count('[')!=x.count(']') : err.append('brackets: '+x[:60])
    links=re.findall(r'\]\((https://www\.top3hotels\.com[^)\s]*)\)',t)
    for u in links:
        p=u.replace('https://www.top3hotels.com','') or '/'
        if p in checked: continue
        checked.add(p)
        try: s,_=get(B+p)
        except Exception as e: s=getattr(e,'code',0)
        if s!=200: err.append(f'{s} {p}')
        if not B.startswith('http://localhost'): time.sleep(2)
    print(f'/{L}llms.txt {len(b)/1024:.1f} KB, {len(links)} links:', 'OK' if not err else err[:8]); bad+=len(err)
sys.exit(1 if bad else 0)
