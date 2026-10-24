import json,glob
NAMES={}
for _w in glob.glob('/tmp/claude-0/-home-claude/29929374-0662-51a6-913a-60a86d980299/scratchpad/hp/wave*.json'):
    for _r in json.load(open(_w)):
        _f=_r['facts']; NAMES[_r['slug']]=[_f.get('name',''),_f.get('address') or '',_f.get('area') or '']+[o.get('name','') for o in _f.get('other_picks',[])]+[x.get('name','') for x in (_f.get('nearby') or [])]
def strip_names(slug,t):
    for ph in ['oasis 21']: t=t.replace(ph,' ')  # proper nouns of places
    for n in NAMES.get(slug,[]):
        if n:
            t=t.replace(n.lower(),' ')
            for w in B:
                if w in n.lower():
                    for tok in n.lower().replace(',',' ').split():
                        if w in tok: t=t.replace(tok,' ')
                    t=t.replace(w,' ') if ' ' in w else t
    return t
import json,sys,re,glob
B=[l for l in open(sys.argv[1]+'/banned.txt').read().split('\n') if l]
def text(x): return '\n'.join([x.get('title',''),x.get('meta',''),x.get('verdict','')]+[s.get('h','')+'\n'+'\n'.join(s.get('p',[])) for s in x.get('sections',[])]+[f.get('q','')+'\n'+f.get('a','') for f in x.get('faq',[])])
bad=0;ok=0
for f in sorted(glob.glob(sys.argv[1]+'/out/*.json')):
    try: d=json.load(open(f))
    except Exception: print(f.split('/')[-1],'not valid JSON yet (skipped)'); continue
    iss=[]
    for L in ['en','es']:
        x=d['content'].get(L) or {}
        if not x.get('title') or not x.get('verdict') or len(x.get('sections',[]))<5 or len(x.get('faq',[]))<3: iss.append(L+' incomplete')
        t=strip_names(d.get('slug',''),text(x).lower())
        for w in B:
            if w in t: iss.append(f'{L} banned {w}')
        if re.search(r'\bwe (stayed|slept|visited)\b|\bour room\b',t): iss.append(L+' first person')
        n=len(t.split())
        if n<400: iss.append(f'{L} short {n}')
        if '!' in t: iss.append(L+' exclamation')
    if iss: bad+=1; print(f.split('/')[-1],iss)
    else: ok+=1
print('ok',ok,'bad',bad)
