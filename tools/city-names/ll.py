import json,urllib.parse,urllib.request,time,sys
R='/home/claude/top-3-hotels/src/generated/'
ex=json.load(open(R+'city-extras.json')); cs=json.load(open(R+'seo-data.json'))['cities']
UA={'user-agent':'Top3HotelsNames/1.0 (https://www.top3hotels.com/contact)'}
title={}
for c in cs:
    p=(ex.get(c['id']) or {}).get('hero',{}).get('page','')
    if 'en.wikipedia.org/wiki/' in p: title[c['id']]=urllib.parse.unquote(p.split('/wiki/')[1]).replace('_',' ')
titles=sorted(set(title.values())); res={}; norm={}
LANGS={'es','de','fr','it','pt','da'}
for i in range(0,len(titles),50):
    b=titles[i:i+50]
    q=urllib.parse.urlencode({'action':'query','titles':'|'.join(b),'prop':'langlinks|pageprops','lllimit':'max','redirects':'1','format':'json','formatversion':'2'})
    for attempt in range(5):
        try:
            j=json.load(urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/api.php?'+q,headers=UA),timeout=60)); break
        except Exception as e:
            print('retry',i,e,file=sys.stderr); time.sleep(5*(attempt+1))
    else: continue
    for n in j['query'].get('normalized',[])+j['query'].get('redirects',[]): norm[n['from']]=n['to']
    for pg in j['query']['pages']:
        ll={x['lang']:x['title'] for x in pg.get('langlinks',[]) if x['lang'] in LANGS}
        res[pg['title']]={'qid':pg.get('pageprops',{}).get('wikibase_item'),'ll':ll}
    time.sleep(1.5)
out={}
for cid,t in title.items():
    t2=t
    for _ in range(3): t2=norm.get(t2,t2)
    if t2 in res: out[cid]=res[t2]
json.dump(out,open('ll.json','w'),ensure_ascii=False)
print('cities with links',len(out))
