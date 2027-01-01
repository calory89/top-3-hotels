import json,re,math,collections,sys,os
from places import P,C
os.chdir('/tmp/ni');sys.path.insert(0,'/tmp/ni')
from build import BK
from sel import nk
from scan import C as CAT,ll
os.chdir('/tmp/n2')
by={c['slug']:c for c in CAT}
NX={}
for l in open('nx.jsonl'):
    d=json.loads(l);NX[d['id']]=d
B=json.load(open('base2.json'))
if os.path.exists('base3.json'): B.update({'c:'+k:v for k,v in json.load(open('base3.json')).items()})
def km(a,b,c,d):
    r=math.pi/180;q=math.sin((c-a)*r/2)**2+math.cos(a*r)*math.cos(c*r)*math.sin((d-b)*r/2)**2;return 12742*math.asin(q**.5)
VIEW={ # city -> [(slug,en,es,regex,(la,lo))]
'c:paris':[('eiffel-tower','Eiffel Tower','la Torre Eiffel',r'eiffel',(48.8584,2.2945))],
'dubai':[('burj-khalifa','Burj Khalifa','el Burj Khalifa',r'burj khalifa|burj view',(25.1972,55.2744))],
'c:athens':[('acropolis','the Acropolis','la Acrópolis',r'acropolis|parthenon',(37.9715,23.7257))],
'c:rome':[('colosseum','the Colosseum','el Coliseo',r'colosseum|coliseum',(41.8902,12.4922))],
'c:barcelona':[('sagrada-familia','the Sagrada Família','la Sagrada Familia',r'sagrada',(41.4036,2.1744))],
'mount-fuji':[('mount-fuji','Mount Fuji','el monte Fuji',r'fuji',(35.50,138.76))],
'hakone':[('mount-fuji-from-hakone','Mount Fuji from Hakone','el monte Fuji desde Hakone',r'fuji',(35.2,139.02))],
'tokyo':[('tokyo-tower','Tokyo Tower','la Torre de Tokio',r'tokyo tower|tower view|view of tokyo tower',(35.6586,139.7454)),('tokyo-skytree','Tokyo Skytree','la Tokyo Skytree',r'skytree|sky tree',(35.7101,139.8107))],
'c:sydney':[('sydney-harbour','Sydney Harbour','la bahía de Sídney',r'harbou?r|opera house',(-33.8568,151.2153))],
'c:hong-kong':[('victoria-harbour','Victoria Harbour','el puerto Victoria',r'harbou?r',(22.293,114.17))],
'c:singapore':[('marina-bay','Marina Bay','Marina Bay',r'marina|bay view',(1.2834,103.8607))],
'c:venice':[('grand-canal','the Grand Canal','el Gran Canal',r'grand canal|canal view|canal grande',(45.4380,12.3358))],
'c:amsterdam':[('amsterdam-canals','the canals','los canales',r'canal',(52.3702,4.8952))],
'c:istanbul':[('bosphorus','the Bosphorus','el Bósforo',r'bosphorus|bosporus',(41.04,29.02))],
'c:new-york':[('central-park','Central Park','Central Park',r'central park|\bpark view',(40.7712,-73.9742)),('empire-state','the Empire State Building','el Empire State',r'empire state',(40.7484,-73.9857)),('times-square','Times Square','Times Square',r'times square',(40.758,-73.9855))],
'c:london':[('london-eye','the London Eye, Big Ben or the Thames','el London Eye, el Big Ben o el Támesis',r'london eye|big ben|thames|river view',(51.5033,-0.1196)),('tower-bridge','Tower Bridge','Tower Bridge',r'tower bridge|tower of london',(51.5055,-0.0754))],
'c:kuala-lumpur':[('petronas-towers','the Petronas Towers','las Torres Petronas',r'petronas|klcc|twin tower',(3.1579,101.7116))],
'c:agra':[('taj-mahal','the Taj Mahal','el Taj Mahal',r'taj',(27.1751,78.0421))],
'c:giza':[('pyramids','the pyramids','las pirámides',r'pyramid',(29.9792,31.1342))],
'c:edinburgh':[('edinburgh-castle','Edinburgh Castle','el castillo de Edimburgo',r'castle',(55.9486,-3.1999))],
'c:seattle':[('space-needle','the Space Needle','la Space Needle',r'space needle',(47.6205,-122.3493))],
'c:zermatt':[('matterhorn','the Matterhorn','el Cervino',r'matterhorn',(46.02,7.75))],
'c:chicago':[('lake-michigan','Lake Michigan','el lago Míchigan',r'lake',(41.8916,-87.6079))],
'santorini':[('caldera','the caldera','la caldera',r'caldera',(36.4167,25.4317))],
'c:niagara-falls':[('niagara-falls','Niagara Falls','las cataratas del Niágara',r'falls',(43.0799,-79.0747))],
'c:budapest':[('danube','the Danube','el Danubio',r'danube|river view|parliament',(47.5,19.045))],
'c:lucerne':[('lake-lucerne','Lake Lucerne','el lago de Lucerna',r'lake',(47.05,8.31))],
'c:florence':[('florence-duomo','the Duomo','el Duomo de Florencia',r'duomo|cathedral',(43.7731,11.256))],
'c:milan':[('milan-duomo','the Duomo','el Duomo de Milán',r'duomo|cathedral',(45.4641,9.1919))],
'c:prague':[('prague-castle','Prague Castle','el castillo de Praga',r'castle|river view|vltava',(50.0909,14.4005))],
'c:toronto':[('cn-tower','the CN Tower','la CN Tower',r'cn tower',(43.6426,-79.3871))],
'c:san-francisco':[('san-francisco-bay','San Francisco Bay','la bahía de San Francisco',r'\bbay\b|golden gate|bridge view',(37.79,-122.39))],
'c:cape-town':[('table-mountain','Table Mountain','la Montaña de la Mesa',r'table mountain|mountain view',(-33.9628,18.4098))],
'c:las-vegas':[('las-vegas-strip','the Las Vegas Strip','el Strip de Las Vegas',r'strip|fountain',(36.1147,-115.1728))],
}
def rn(d,re_,ex=None):
    o=[]
    for r in d['rooms']:
        n=re.sub(r'\s+',' ',r[0]).strip()
        if re.search(re_,n,re.I) and not (ex and re.search(ex,n,re.I)): o.append(n)
    return list(dict.fromkeys(o))
def c(d,k): return d['c'].get(k,0)
def neg(d,k):
    X=d['x'].get(k,[]);return sum(x[0] for x in X),len(X)
BATH=r'open[- ]?air (?:hot spring |onsen )?bath|private (?:\w+ )?(?:onsen|hot spring|open[- ]?air|outdoor bath)|(?:with|and|has|private) (?:\w+ ){0,3}(?:hot[- ]?spring|onsen)|rotenburo|semi[- ]?open'
BATHX=r'public|free hot|walk|access to|min |building|bld|wing|ticket|shared|no hot|without|near|select'
TP=re.compile(r'tatt?oo\w*[^.]{0,45}(friendly|ok\b|okay|allow|fine|welcome|accept|no (problem|issue)|permitted)|no (problem|issue|restriction)s?[^.]{0,40}tatt?oo|(allow|accept|welcome|permit|ok with|fine with|don.?t mind)\w*[^.]{0,25}tatt?oo|tatuaj\w*[^.]{0,30}(permit|sin problema|acept)|tatou\w*[^.]{0,30}(accept|autoris)|(accept|autoris)\w*[^.]{0,25}tatou|tattoos?[^.]{0,30}(erlaubt|kein problem|akzept)',re.I)
TN=re.compile(r"(non|keine?|necessario|not|n.t|ban|without|cover|hide|forbid|prohibit|refus|unless|small|sticker|patch|seal|interd|verbot|nicht|no se|conceal|private)\b[^.]{0,45}(tatt?oo|tatuaj|tatou)|(tatt?oo|tatuaj|tatou)\w*[^.]{0,60}(not allowed|not permitted|n.t allow|ban|cover|prohibit|forbid|refus|interd|verbot|nicht|no permit|but|sticker|patch|kicked|private)",re.I)
SP=re.compile(r'private (?:\w+ )?(onsen|hot spring|hot tub|open.?air|outdoor bath|bath(?!r)|spa)|(onsen|open.?air bath|hot spring)[^.]{0,20}(in|on) (the|our|my) (room|balcony|terrace)|own (onsen|hot spring)|kashikiri|貸切|onsen priv',re.I)
def priv(d):
    X=[x[1] for x in d['x'].get('onsen',[])]
    return round(c(d,'onsen')*sum(bool(SP.search(x)) and not re.search(r'no private|without private|not private',x,re.I) for x in X)/len(X)) if X else 0
def tatt(d):
    f=' | '.join(d['fac']);rooms=rn(d,BATH,BATHX);X=[x[1] for x in d['x'].get('tattoo',[])]
    res=bool(d['info'].get('tattoo')) and bool(re.search(r'may not be permitted|not (be )?(allowed|permitted)|prohibit|refus',str(d['info']['tattoo']),re.I))
    pos=[x for x in X if TP.search(x) and not TN.search(x)];ng=[x for x in X if TN.search(x)]
    bath=bool(re.search(r'hot spring|public bath|open-air bath|onsen',f,re.I))
    pr=priv(d)
    if not res and len(pos)>len(ng) and bath: return 'ok',rooms,pos,pr
    if rooms or (pr>=5 and bath): return 'private',rooms,pos,pr
    return None
def ev(t,d,v=None):
    f=' | '.join(d['fac'])
    if t=='swimup':
        r=rn(d,r'swim[- ]?up|direct (pool|access to (the )?pool)|pool access|swimup');return r and dict(w=len(r)+c(d,t),rooms=r,m=c(d,t))
    if t=='onsen':
        r=rn(d,BATH,BATHX);return r and dict(w=priv(d),rooms=r,m=priv(d))
    if t=='tattoo':
        r=tatt(d);return r and dict(w=(8 if r[0]=='ok' else 0)+r[3]*.3,rooms=r[1],m=len(d['x'].get('tattoo',[])),q=r[0],pr=r[3],_p=r[2])
    if t=='slides':
        n,s=neg(d,'slide');return ((re.search(r'water slide|water park',f,re.I) and c(d,'slide')>=4) or c(d,'slide')>=10) and n/s<.6 and dict(w=c(d,'slide'),m=c(d,'slide'),park=bool(re.search('water park',f,re.I)))
    if t=='heated':
        X=[x[1] for x in d['x'].get('heated',[]) if re.search(r'pool|piscin|schwimm|basen',x[1],re.I)]
        cold=sum(bool(re.search(r'cold|freez|not heated|n.t heated|unheated|kalt|fr[ií]a|froid|no climat|nicht beheizt|helad|chilly',x,re.I)) for x in X);warm=len(X)-cold
        return re.search('heated pool',f,re.I) and re.search('outdoor pool',f,re.I) and warm>=3 and warm>=2*cold and dict(w=warm*1.5,m=c(d,'heated'),warm=warm,cold=cold)
    if t=='privpool':
        r=rn(d,r'private (?:\w+[- ]){0,3}pool|own pool|with (?:plunge |infinity )?pool$|pool (suite|villa)\b',r'pool view|pool access|swim|shared|semi|sharing');return r and dict(w=len(r),rooms=r,m=0)
    if t=='balcony':
        r=rn(d,r'balcon|private terrace|with terrace',r'no balcon|without');return r and dict(w=len(r)*.6,rooms=r,m=0,tot=len(d['rooms']))
    if t=='kitchen':
        r=[x[0] for x in d['rooms'] if any(re.search(r'^kitchen',a,re.I) for a in x[4]) or re.search('kitchen',x[0],re.I)];r=list(dict.fromkeys(r))
        w=sum(any('washing machine' in a.lower() for a in x[4]) for x in d['rooms'])
        return r and dict(w=3*len(r)/max(1,len(d['rooms'])),rooms=r,m=0,tot=len(d['rooms']),wash=w>0)
    if t=='fam5':
        r=sorted([(x[1],x[0],x[3]) for x in d['rooms'] if x[1]>=5 and x[1]<=9],reverse=True);return r and dict(w=len(r)*.5,rooms=list(dict.fromkeys(x[1] for x in r)),m=0,mx=r[0][0],sz=max(x[2] for x in r))
    if t=='lazy':
        return c(d,'lazy')>=3 and dict(w=c(d,'lazy'),m=c(d,'lazy'))
    if t=='view':
        r=rn(d,v,r'no view|without|obstruct|partial');m=sum(bool(re.search(v,x[1],re.I) and re.search(r'view|vista|vue|blick|see the|from (the|our|my)',x[1],re.I)) for x in d['x'].get('view',[]))
        r=[x for x in r if re.search(r'view|front|side|facing|overlook|vista',x,re.I)];return (r or m>=4) and dict(w=len(r)*.8+m*.5,rooms=r,m=m)
def sc(d): return (d['av']*d['rc']+7.9*300)/(d['rc']+300)
def tier(d): return 'luxury' if d['st']>=5 else 'standard' if d['st']>=4 else 'budget'
def place(s): return P.get(s)
def choose(t,s,v=None,g=None,maxkm=None):
    L=[]
    for h in B[s]:
        d=NX.get(h[0])
        if not d or d['ns']<20 or d['av']<7.6 or not d['rooms'] or not [u for u in d['photos'] if 'static.cupid.travel' in u] or not d['st']: continue
        if re.search(r'female only|women only|men only|hostel|capsule',d['name'],re.I): continue
        if g and maxkm and d['la'] and km(d['la'],d['lo'],*g)>maxkm: continue
        e=ev(t,d,v)
        if e: L.append((sc(d)+.16*math.log1p(e['w']),d,e,h))
    L.sort(key=lambda z:((t=='tattoo' and z[2]['q']!='ok'),-z[0]));return L
if __name__=='__main__':
    JP=[s for s in P if P[s][3]=='J'];RS=[s for s in P if P[s][3]=='R'];CC=[s for s in B if s.startswith('c:')]
    print('NX',len(NX))
    for t,S in (('swimup',RS),('onsen',JP),('tattoo',JP),('slides',RS),('heated',RS),('privpool',RS+JP),('balcony',CC),('kitchen',CC+['tokyo','kyoto','osaka','dubai']),('fam5',CC+['tokyo','kyoto','osaka','dubai']),('lazy',RS)):
        r={s:len(choose(t,s)) for s in S};print(t,{k:v for k,v in sorted(r.items(),key=lambda z:-z[1]) if v>=3})
    for s,V in VIEW.items():
        if s in B:
            for v in V: print('view',v[0],len(choose('view',s,v[3],v[4],8)),end='; ')
