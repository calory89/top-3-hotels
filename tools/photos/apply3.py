import json,re,glob,os
S='/home/claude/top-3-hotels/data/'
C=json.load(open('cands.json'));R=json.load(open('rest2.json'));conn=json.load(open('conn.json'))
PICK={'gyms/boulder':1,'gyms/punta-del-este':0,'gyms/valencia-venezuela':0,'pools/agra':0,'pools/atlixco':0,'pools/bacolod':2,'pools/baeza':0,'pools/bourges':0,'pools/brescia':0,'pools/caen':0,'pools/cajamarca':0,'pools/ceske-budejovice':1,'pools/chengdu|Sichuan':0,'pools/columbia':2,'pools/constanta|Mera':1,'pools/davis':0,'pools/el-puerto-de-santa-maria':1,'pools/freetown':0,'pools/gyeongju':0,'pools/kolobrzeg':0,'pools/kurashiki':0,'pools/lefkada':1,'pools/limoges':0,'pools/marbella|Samara':3,'pools/merida-mexico':2,'pools/mostar':1,'pools/new-delhi':0,'pools/perth':0,'pools/plasencia':0,'pools/ponferrada':0,'pools/riyadh':0,'pools/rotterdam|Main':0,'pools/royan':0,'pools/rzeszow':0,'pools/taichung':0,'pools/tirana':0,'pools/tunis':0,'pools/vancouver-united-states':0,'pools/varna':1,'pools/vichy':0,'pools/zagreb':1,
'gyms/san-jose-united-states|Hilton Garden':0,'gyms/san-jose-united-states|Hilton San':2,'gyms/san-jose-united-states|Radisson':0}
KEEP=set()
NM={'HOTEL & SPA LAGUNA SECA':'Hotel & Spa Laguna Seca','HOTEL ARANDI AG':'Hotel Arandi AG','Sanno Marracoonda Perth Airport Hotel':'Sanno Marracoonda Perth Airport Hotel'}
def pick(k):
  p,h=k.split('|',1);p=p[1:]
  for q,i in PICK.items():
    a=q.split('|')
    if a[0]==p and (len(a)==1 or h.startswith(a[1])): return i
def facs(x): return ' | '.join(y for y in x['fac'] if not re.search('nearby|umbrella|towel|billiard|number of (in|out)door pools - 0',y,re.I))
def mk(x,f):
  F=facs(x).lower();has=lambda s:re.search(s,F)
  rt={'hotel':NM.get(x['n'],x['n']),'stars':int(x['st']),'area':None,'bookingUrl':None,'website':None}
  ex=[];
  for a,b in((r'pool bar|poolside bar','Pool bar'),(r'pool sun lou','Sun loungers'),(r"kids' pool","Kids' pool"),(r'sauna','Sauna'),(r'spa/wellness','Spa'),(r'salt-water','Salt-water pool')):
    if has(a): ex.append(b)
  rc=f"{x['rc']:,}"
  ge=f"Guests rate the hotel {x['r']} out of 10 across {rc} reviews.";gs=f"Los huéspedes dan al hotel un {str(x['r']).replace('.',',')} sobre 10 en {x['rc']} opiniones."
  if f=='pools':
    kd=[k for k,s in(('rooftop','rooftop pool'),('infinity','infinity pool'),('outdoor','outdoor pool'),('indoor','indoor pool(?! - seas)|indoor pools'),('lap','lap pool'),('plunge','plunge')) if has(s)]
    heat=True if has('heated pool') else None
    sea='Seasonal' if has('outdoor pool - seasonal') else None
    both='outdoor' in kd and 'indoor' in kd
    e=('Indoor and outdoor pools' if both else 'Rooftop pool' if 'rooftop' in kd else 'Outdoor pool' if 'outdoor' in kd else 'Indoor pool' if 'indoor' in kd else 'Swimming pool')
    s=('Piscina cubierta y piscina exterior' if both else 'Piscina en la azotea' if 'rooftop' in kd else 'Piscina exterior' if 'outdoor' in kd else 'Piscina cubierta' if 'indoor' in kd else 'Piscina')
    be=[];bs=[]
    if heat: be.append('heated');bs.append('climatizada')
    if sea and not both: be.append('open in season');bs.append('abierta en temporada')
    e+=''.join(', '+t for t in be);s+=''.join(', '+t for t in bs)
    ES={'Pool bar':'bar en la piscina','Sun loungers':'tumbonas',"Kids' pool":'piscina infantil','Sauna':'sauna','Spa':'spa','Salt-water pool':'agua salada'}
    o=[t for t in ex if t!='Salt-water pool'][:4]
    if o: e+=', with '+' and '.join([', '.join(t.lower() if t!="Kids' pool" else "kids' pool" for t in o[:-1]),o[-1].lower()] if len(o)>1 else [o[0].lower()]);s+=', con '+' y '.join([', '.join(ES[t] for t in o[:-1]),ES[o[-1]]] if len(o)>1 else [ES[o[0]]])
    rt['pool']={'kind':kd,'lengthM':None,'heated':heat,'hours':None,'seasonal':sea,'extras':ex,'access':None}
  else:
    gx=[t for t in ex if t in('Sauna','Spa')]+(['Pool'] if has(r'swimming pool|outdoor pool|indoor pool') else [])
    h24=has('24/7 fitness|24-hour fitness')
    ES={'Sauna':'sauna','Spa':'spa','Pool':'piscina'}
    e='Fitness centre in the hotel'+(', plus '+' and '.join([', '.join(t.lower() for t in gx[:-1]),gx[-1].lower()] if len(gx)>1 else [gx[0].lower()]) if gx else '')
    s='Gimnasio en el hotel'+(', más '+' y '.join([', '.join(ES[t] for t in gx[:-1]),ES[gx[-1]]] if len(gx)>1 else [ES[gx[0]]]) if gx else '')
    rt['gym']={'sizeM2':None,'hours':'24h' if h24 else None,'equipment':[],'extras':gx,'access':None}
  rt['summary_en']=e+'. '+ge;rt['summary_es']=s+'. '+gs
  rt['sources']=['https://www.liteapi.travel/'];rt['confidence']='low'
  ph=[q[0] for q in x['caps'] if 'pool' in (q[1] or '').lower()] if f=='pools' else []
  al=ph+[q for q in x['photos'] if q not in ph]
  rt['photo']={'url':al[0],'gym':bool(ph),'alt':al[1] if len(al)>1 else None};rt['geo']=[round(x['la'],5),round(x['lo'],5)]
  if not rt['photo']['alt']: del rt['photo']['alt']
  return rt
from cand_h import get
_b=get('id=lp1c706d');conn[[k for k in conn if k.startswith('/pools/bytom')][0]]=dict(url=_b['photos'][0],la=_b['la'],lo=_b['lo'],alt=_b['photos'][1])
_k=[k for k in conn if k.startswith('/pools/caraguatatuba')][0];del conn[_k]
n=[0,0,0];CHG=[];nul=[];sheet=[];new=[]
idx={}
for f in('pools','gyms'):
  for p in glob.glob(S+f+'/*.json'):
    d=json.load(open(p))
    if isinstance(d,dict) and d.get('slug'): idx[f,d['slug']]=p
def setbest(d):
  if not d['tiers'].get(d.get('best') or ''):
    d['best']=None;d['bestReason_en']=None;d['bestReason_es']=None
import unicodedata
NC=lambda s:re.sub('[^a-z0-9]+',' ',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode()).strip()
ALL={}
for k,v in conn.items():
  p,h=k.split('|',1)
  if p.count('/')<2: continue
  f=p.split('/')[1]
  hit=[(q,d,t) for (ff,_),q in idx.items() if ff==f for d in [json.load(open(q))] if d.get('status')=='ok' for t,x in d['tiers'].items() if x and x['hotel']==h and d['slug'].startswith(p.split('/')[2].split('-')[0][:4])]
  assert len(hit)==1,(k,len(hit))
  q,d,t=hit[0];x=d['tiers'][t];x['photo']={'url':v['url'],'gym':False,**({'alt':v['alt']} if v.get('alt') else {})};x['geo']=[round(v['la'],5),round(v['lo'],5)]
  json.dump(d,open(q,'w'),ensure_ascii=False,indent=2);n[0]+=1;sheet.append([k,v['url']])
R[_k]=dict(f='pools',slug=[a[1] for a in idx if a[0]=='pools' and a[1].startswith('caraguatatuba')][0],t=[t for t,x in json.load(open(idx['pools',[a[1] for a in idx if a[0]=='pools' and a[1].startswith('caraguatatuba')][0]]))['tiers'].items() if x and x['hotel']=='Pousada TURI'][0])
for k,v in R.items():
  q=idx[v['f'],v['slug']];d=json.load(open(q));i=pick(k)
  if k.split('|')[0][1:] in KEEP: continue
  old=d['tiers'][v['t']];assert old and old['hotel']==k.split('|',1)[1],k
  if i is None: d['tiers'][v['t']]=None;n[2]+=1;nul.append((k,sum(1 for x in d['tiers'].values() if x)))
  else:
    x=mk(C[k][i],v['f']);x['area']=C[k][i]['cy'] if k.split('|')[0] in('/pools/lefkada','/pools/varna','/pools/constanta') else None
    d['tiers'][v['t']]=x;n[1]+=1;sheet.append([k,x['photo']['url']]);new.append([k,x['hotel'],x['summary_en'],x['summary_es']])
    if d.get('best')==v['t']: d['bestReason_en']=x['summary_en'];d['bestReason_es']=x['summary_es']
  if v['t']=='luxury' and i is not None: d['luxuryNote']=None if d['tiers']['luxury']['stars']==5 else 'No 5-star hotel with a '+('pool' if v['f']=='pools' else 'gym')+' in the city'
  if v['t']=='luxury' and i is None: d['luxuryNote']=None
  CHG.append([v['f'],v['slug'],v['t'],d['tiers'][v['t']] and [d['tiers'][v['t']],C[k][i]['r'],C[k][i]['rc']]]);
  setbest(d);d['checked']='2027-01-01';json.dump(d,open(q,'w'),ensure_ascii=False,indent=2)
json.dump(sheet,open('sheet4.json','w'));print(n)
for a in nul: print('NULL',a)
for a in new: print(a)

# translations
TT={'de':dict(both='Innen- und Außenpools',rooftop='Dachpool',outdoor='Außenpool',indoor='Innenpool',pool='Pool',heat='beheizt',sea='saisonal geöffnet',w='mit',a='und',ex={'Pool bar':'Poolbar','Sun loungers':'Liegen',"Kids' pool":'Kinderbecken','Sauna':'Sauna','Spa':'Spa','Pool':'Pool'},gym='Fitnessraum im Hotel',plus='dazu',g='Gäste bewerten das Hotel mit {r} von 10 ({n} Bewertungen).',lux='Kein 5-Sterne-Hotel mit {x} in der Stadt',lp='Pool',lg='Fitnessraum'),
'fr':dict(both='Piscines intérieure et extérieure',rooftop='Piscine sur le toit',outdoor='Piscine extérieure',indoor='Piscine intérieure',pool='Piscine',heat='chauffée',sea='ouverte en saison',w='avec',a='et',ex={'Pool bar':'bar de piscine','Sun loungers':'transats',"Kids' pool":'bassin pour enfants','Sauna':'sauna','Spa':'spa','Pool':'piscine'},gym="Salle de sport dans l'hôtel",plus='plus',g="Les clients donnent à l'hôtel {r} sur 10 ({n} avis).",lux="Aucun hôtel 5 étoiles avec {x} dans la ville",lp='piscine',lg='salle de sport'),
'it':dict(both='Piscina coperta e piscina esterna',rooftop='Piscina sul tetto',outdoor='Piscina esterna',indoor='Piscina coperta',pool='Piscina',heat='riscaldata',sea='aperta in stagione',w='con',a='e',ex={'Pool bar':'bar in piscina','Sun loungers':'lettini',"Kids' pool":'piscina per bambini','Sauna':'sauna','Spa':'spa','Pool':'piscina'},gym="Palestra nell'hotel",plus='più',g="Gli ospiti danno all'hotel {r} su 10 ({n} recensioni).",lux='Nessun hotel a 5 stelle con {x} in città',lp='piscina',lg='palestra'),
'pt':dict(both='Piscina interior e piscina exterior',rooftop='Piscina no terraço',outdoor='Piscina exterior',indoor='Piscina interior',pool='Piscina',heat='aquecida',sea='aberta na época',w='com',a='e',ex={'Pool bar':'bar na piscina','Sun loungers':'espreguiçadeiras',"Kids' pool":'piscina infantil','Sauna':'sauna','Spa':'spa','Pool':'piscina'},gym='Ginásio no hotel',plus='mais',g='Os hóspedes dão ao hotel {r} em 10 ({n} avaliações).',lux='Nenhum hotel de 5 estrelas com {x} na cidade',lp='piscina',lg='ginásio'),
'da':dict(both='Indendørs og udendørs pool',rooftop='Pool på taget',outdoor='Udendørs pool',indoor='Indendørs pool',pool='Pool',heat='opvarmet',sea='åben i sæsonen',w='med',a='og',ex={'Pool bar':'poolbar','Sun loungers':'liggestole',"Kids' pool":'børnebassin','Sauna':'sauna','Spa':'spa','Pool':'pool'},gym='Fitnessrum på hotellet',plus='plus',g='Gæsterne giver hotellet {r} ud af 10 ({n} anmeldelser).',lux='Intet 5-stjernet hotel med {x} i byen',lp='pool',lg='fitnessrum')}
top=json.load(open(S+'filters_i18n/top300.json'));tc=0
for L,T in TT.items():
  fp=S+f'filters_i18n/{L}.json';tr=json.load(open(fp));raw=open(fp).read();t=tr['t']
  for f,sl,ti,nw in CHG:
    c='p' if f=='pools' else 'g';ks=f'{c}s|{sl}|{ti}';t.pop(ks,None)
    d=json.load(open(idx[f,sl]))
    if d.get('best') in(None,ti): t.pop(f'{c}r|{sl}',None)
    if ti=='luxury': t.pop(f'{c}l|{sl}',None)
    if not nw or sl not in top[f]: continue
    x,r,rc=nw;j=lambda o:(', '.join(o[:-1])+' '+T['a']+' '+o[-1]) if len(o)>1 else o[0]
    if f=='pools':
      p=x['pool'];kd=p['kind'];both='indoor' in kd and 'outdoor' in kd
      z=T['both' if both else next((q for q in('rooftop','outdoor','indoor') if q in kd),'pool')]
      if p['heated']: z+=', '+T['heat']
      if p['seasonal'] and not both: z+=', '+T['sea']
      o=[T['ex'][e] for e in p['extras'] if e in T['ex']][:4]
      if o: z+=', '+T['w']+' '+j(o)
    else:
      z=T['gym'];o=[T['ex'][e] for e in x['gym']['extras']]
      if o: z+=', '+T['plus']+' '+j(o)
    z+='. '+T['g'].format(r=str(r).replace('.',','),n=rc)
    t[ks]=z;tc+=1
    if d.get('best')==ti: t[f'{c}r|{sl}']=z
    if ti=='luxury' and d.get('luxuryNote'): t[f'{c}l|{sl}']=T['lux'].format(x=T['lp'] if f=='pools' else T['lg'])
  json.dump(tr,open(fp,'w'),ensure_ascii=False,indent=(1 if raw[1:3]=='\n ' else None))
print('tr',tc)
# coordinates for every pick without a Booking page
res=json.load(open('res3.json'));G=json.load(open('geo.json'));a=b=c=0
for (f,sl),q in idx.items():
  d=json.load(open(q));ch=0
  for t,x in (d.get('tiers') or {}).items():
    if not x or '/hotel/' in (x.get('bookingUrl') or ''): 
      if x and x.pop('geo',None): ch=1
      continue
    if x.get('geo'): a+=1;continue
    r=res.get(f'{f}|{sl}|{t}');g=r and r.get('id') and G.get(r['id'])
    u=(x.get('photo') or {}).get('url') or ''
    if g and g.get('la') and r['name'] and ('cupid' in u) and NC(r.get('q') or '')==NC(x['hotel']) and re.search(r'Hotel|Resort|Motel|Inn|Apartho|Hostel|Bed|Guest',g.get('ty') or '') : x['geo']=[round(g['la'],5),round(g['lo'],5)];b+=1;ch=1
    else: c+=1
  if ch: json.dump(d,open(q,'w'),ensure_ascii=False,indent=2)
print('geo ya',a,'nuevas',b,'sin',c)
