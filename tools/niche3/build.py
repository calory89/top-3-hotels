from base import *
import hashlib,sys,os
O=json.load(open('sel.json'));ids,oth=json.load(open('sheetids.json'))
LE={2:6,3:1,4:5,6:3,10:3,11:5,12:4,14:4,15:5,18:3,21:2,22:8,23:3,25:2,26:6,27:5,31:2,32:5,34:3,37:6,38:5,39:4,40:0,41:7,43:4,46:7,48:4,49:2,51:6,52:2,53:7,54:1,55:5,58:5,59:6,62:4,63:4,64:5,65:2,67:8,68:4,69:8,70:8,71:6,72:8,74:5,75:8,76:8,77:2,78:5,79:5,80:5,81:6,82:2,83:1,84:3,85:5,86:1,87:5,88:6,89:4,90:6,91:1,92:4,93:8,94:3,95:3,96:7,97:8,99:1,101:4,102:5,103:4,104:8,106:1,108:2,110:2,111:4,112:8,113:4,114:8,115:8,116:2,117:6,118:1,119:8,120:7,121:5,122:6,123:4,124:4,126:5,128:1,133:6,134:1,135:7,136:5,137:8,138:5,139:3,140:7,143:8,156:2,158:8,163:5,166:7,174:6,185:2,191:2,192:3,196:2,197:6,200:2,203:1,204:1,205:1,207:1,210:1,211:8,213:8}
DROP={19,24,30,73,105,127,129,132};NOCARD={45}
LEO={8:1,69:1,93:1,115:1,172:1,181:0,120:1,118:1,57:1,58:1}
lead={ids[k]:v for k,v in LE.items()};lead.update({oth[k]:v for k,v in LEO.items()})
drop={ids[k] for k in DROP};noc={ids[k] for k in NOCARD}
O['cave']['matera']='lp65836147 lpc7efa lp7ce63 lpd00a2 lp48c2d lp656097fa lp6574342f lp657d73a2 lp656794be'.split()
O['bubble'].pop('iceland',None)
extra=json.load(open("lead2.json")) if os.path.exists("lead2.json") else {}
lead.update(extra)
TR={'castle':None}
ROOM={'cave':'cave|cueva|grotta','tree':'tree ?(house|top)','igloo':'igloo|glass','bubble':'bubble|dome|burbuja','capsule':'capsule|pod|cabin','water':r'over ?water|water (villa|bungalow|suite|pool villa)|lagoon (over|water)|pilotis|sunset water'}
KY={'castle':'castle','cave':'cave','tree':'tree','igloo':'bubble','bubble':'bubble','capsule':'capsule','water':'water','port':'cruise','golf':'golf'}
def century(j):
  t=j['desc']+' '+' '.join(j['d'].get('castle',[]))
  m=re.search(r'(\d{1,2})(?:st|nd|rd|th)[- ][Cc]entury',t);return int(m.group(1)) if m and 9<=int(m.group(1))<=20 else 0
def clean(s): 
  s=re.sub(r'&amp;','&',s);s=re.sub(r'\s+',' ',s).strip()
  s=re.sub(r'\s*-\s*(Public Area - Gateway KLIA T2, Lvl 1|International Departure.*|Landside, Public Area.*|All Inclusive|Deluxe All Inclusive.*|Complimentary.*|Beautiful Private Setting.*|A Luxury Glamping Experience!!|Designed for Adults|The WOW Experience|Hotel Frankfurt|Outst.*|Free Sch.*|SHA Plus.*|An All-Sui.*|Tree Hugger Hideaway|Luxury Geodesic Dome set.*)$','',s)
  s=s.replace('lUXURY','Luxury').replace('BUBBLES','Bubbles').replace('BUBBLE','Bubble').replace('RUM ','Rum ').replace('MARS VALLEY','Mars Valley').replace('CAMP','Camp').replace('ROYAL MOON','Royal Moon').replace('REMANSO DE TRASFONTAO','Remanso de Trasfontao').replace('TREE HOUSE','Tree House').replace('SCHLOSS','Schloss').replace('CUEVA DE DAVID','Cueva de David').replace('CAPSULE CAFE MELAKA','Capsule Cafe Melaka').replace('SKOG','Skog').replace('burbujas del sella','Burbujas del Sella').replace('BEAT. Capsule','Beat Capsule').replace("‘A Bespoke Hotel’",'').replace("'A Bespoke Hotel'",'').strip()
  if len(s)>62: s=re.split(r' - |, (?=[A-Z])',s)[0]
  return s.strip(' -,')
def rec(t,i,card):
  j=S[i];key=KY[t]
  ph=[]
  for x in [j['mp']]+[p[0] for p in j['ph']]:
    if x and x not in ph: ph.append(x)
  l=ph[lead[i]] if i in lead and lead[i]<len(ph) else ph[0]
  ph=[l]+[x for x in ph if x!=l];ph=[x.split('/hotels/')[1] for x in ph if x.startswith('https://static.cupid.travel/hotels/')]
  rm=[];tot=0
  if t in ROOM:
    for r in j['rooms']:
      if re.search(ROOM[t],r[0],re.I):
        n=re.split(r' - (?:Non|Complimentary|Enjoy|All Inc|Sleep)|, Non',r[0])[0];n=re.sub(r'\s*\((Check|12|6|3).*$','',n).strip()
        if re.match(r'(\d |Special Offer)',n) and t!='water': continue
        if n not in rm and len(n)<60: rm.append(n)
  o=dict(i=i,n=clean(j['name']),s=int(j['st']) if j['st'] else 0,r=round(j['av'],1),c=j['rc'],o=j['n'],m=j['c'].get(key,0),cy=j['cy'] or '',cc=j['cc'].upper())
  if j['la']: o['g']=[round(j['la'],5),round(j['lo'],5)]
  if t=='castle' and century(j): o['y']=century(j)
  if t=='port': o['k']=round(P[cur][0],1)
  if card: o['q']=re.sub(r'\s+',' ',j['name'].replace('&amp;','&')).strip();o['p']=ph[:4];o['rm']=rm[:3];o['a']=re.sub(r'\s+',' ',j['ad']).strip(' ,')[:80]
  return o
ports=json.load(open('ports.json'));from sel_km import km
OUT={}
for t in O:
  for k in O[t]:
    cur=k;L=[i for i in O[t][k] if i not in drop];P={}
    cards=[i for i in L if i not in noc and len(S[i]['ph'])>=2][:6];rows=[i for i in L if i not in cards][:6]
    def R(i,c):
      P[cur]=(km(*ports[k],S[i]['la'],S[i]['lo']),) if t=='port' else (0,)
      return rec(t,i,c)
    if len(cards)<3: print('<3',t,k);continue
    OUT.setdefault(t,{})[k]=dict(p=[R(i,True) for i in cards],x=[R(i,False) for i in rows])
json.dump(OUT,open('out.json','w'),ensure_ascii=False)
seen=set(ids)|set(oth);new=[]
for t in OUT:
  for k in OUT[t]:
    for p in OUT[t][k]['p']:
      if p['i'] not in seen and p['i'] not in new: new.append(p['i'])
      if len(p['p'])<2: print('fotos',t,k,p['n'],len(p['p']))
json.dump(new,open('new.json','w'));print({t:len(OUT[t]) for t in OUT},'nuevos',len(new))
