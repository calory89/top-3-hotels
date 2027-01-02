from base import *
import collections,math
km=lambda a,b,c,d:(lambda h:2*6371*math.asin(math.sqrt(h)))(math.sin(math.radians(c-a)/2)**2+math.cos(math.radians(a))*math.cos(math.radians(c))*math.sin(math.radians(d-b)/2)**2)
P=json.load(open('ports.json'));O=collections.OrderedDict()
def put(t,k,L): 
  L=[j for j in L if j['la'] and j['ph']]
  if len(L)>=3: O.setdefault(t,{})[k]=[j['id'] for j in L[:12]]
  else: print('FEW',t,k,len(L))
CA={'scotland':'lp6554411f lp657c276a lp656b871e lpc5c5d lp35796 lp8e4f9 lp3a9d1 lp655bc076 lp50e66 lp79e8f lp51cdb lp656ae74c',
'england-wales':'lp86c81 lp656afe3f lp3e56f lp656b0f12 lp190344 lp8501f lp655b0e0a lp57ee6',
'ireland':'lp656b4162 lp65750a28 lp6583cd76 lpc01d5 lp3e0b0 lp2a0e1 lp6579fce6 lp508f1 lp4f8b2 lp3974c',
'france':'lp365ff lpcdee8 lp657945b2 lp4d0bc lp94caa lpc74ef lp54890 lpa7ea9 lp465fe lp5575a lp65721c7c lp434df',
'germany':'lp7d7bb lp22714 lp655bbaf8 lp1e3af lp99543 lp6583e277 lp2acc7 lp50b08 lp57545 lpef291 lp7ca0a',
'austria':'lp1de5c lp3c84e lp655a9987 lp63ed3 lp62a8a lp655bd26a lp47efa lp615b6 lp655a368d',
'spain':'lp655aca19 lp5ab32 lp64763 lp7601f lpd5c0c lp50508 lpb281c lp4cfca lp4cfcf lp4d185 lp4cfdd lp655a551d',
'italy':'lp62eb8 lp65213 lp65679746 lp656cabac lp8d541 lp52f8e lp6df41 lp48c8a lpcb248 lp656b6512 lpb2c54 lp657eb115',
'poland':'lp6566f937 lp655d6536 lp655b0863 lp5845f'}
for k,v in CA.items(): 
  m=[i for i in v.split() if i not in S]
  if m: print('NO',k,m)
  put('castle',k,sorted([S[i] for i in v.split() if i in S],key=lambda j:-j['av']))
def g(t,key,f,mn=40,av=8,minc=3,share=0):
  L=[S[i] for i in C[t] if i in S]
  L=[j for j in L if j['rc']>=mn and j['ns']>=25 and j['av']>=av and j['nw']>='2026-03' and j['c'].get(key,0)>=max(minc,share*j['n']) and f(j)]
  return sorted(L,key=lambda j:-(j['av']-0.6/math.sqrt(j['ns']/60)))
box=lambda a,b,c,d:lambda j:j['la'] and a<=j['la']<=b and c<=j['lo']<=d
put('cave','cappadocia',g('cave','cave',box(38.3,38.9,34.4,35.3),200,share=.08))
put('cave','matera',g('cave','cave',box(40.6,40.72,16.5,16.7),100,share=.13))
put('cave','santorini',g('cave','cave',box(36.3,36.5,25.3,25.5),80,share=.05))
put('cave','andalusia',g('cave','cave',lambda j:box(36,38.5,-7.5,-1.6)(j) and re.search('cueva|cave',j['name'],re.I),60,share=.08))
notree=r'bilin|alpha monkey|best western|river lodge|by airlie|mango tree|treehouse hotel|doubletree|blue, hotel|lamphu|kuningan|man and|little tree|green park|big tree house|vindoux|hostal|hatea|escape for two|cottage$'
T=lambda c:lambda j:j['cc'].upper()==c and not re.search(notree,j['name'],re.I) and re.search('tree ?(house|top|hotel)',j['name'],re.I)
for k,c in dict(**{'sri-lanka':'LK','costa-rica':'CR','south-africa':'ZA','indonesia':'ID','usa':'US','uk':'GB','thailand':'TH','new-zealand':'NZ','india':'IN'}).items(): put('tree',k,g('tree','tree',T(c),40,8,4))
ig=lambda j:re.search('igloo|glass|aurora (queen|collection|village)',j['name'],re.I)
put('igloo','rovaniemi',g('bubble','bubble',lambda j:ig(j) and box(66.2,67,25,26.8)(j),25,share=.06))
put('igloo','saariselka',g('bubble','bubble',lambda j:ig(j) and box(68.2,69.3,26.3,28.2)(j),25,share=.06))
put('igloo','finland',g('bubble','bubble',lambda j:ig(j) and j['cc'].lower()=='fi',25,share=.06))
put('igloo','norway-sweden',g('bubble','bubble',lambda j:re.search('igloo|glass cabins',j['name'],re.I) and j['cc'].lower() in('no','se'),25,share=.05))
B=lambda c,rx='bubble|dome|burbuja':lambda j:j['cc'].upper()==c and re.search(rx,j['name'],re.I) and not re.search('cajundome|alamodome|superdome|basement|vendome|fundome',j['name'],re.I)
for k,c in {'spain':'ES','wadi-rum':'JO','indonesia':'ID','usa':'US','iceland':'IS','uk':'GB'}.items(): put('bubble',k,g('bubble','bubble',lambda j,c=c:B(c)(j) and not re.search('castel|bali bubble|shepherds|the bubble|the nook|broad river',j['name'],re.I),25,share=.04))
cap=lambda f:lambda j:f(j) and 'Garden Pod' not in j['name'] and re.search('capsule|\\bpods?\\b|cabin|nine hours|cube',j['name'],re.I)
for k,b in {'tokyo':(35.5,35.85,139.55,139.93),'osaka':(34.5,34.8,135.3,135.7),'kyoto':(34.9,35.1,135.6,135.9),'hiroshima':(34.3,34.5,132.3,132.6),'japan':(30,46,129,146),'singapore':(1.2,1.5,103.6,104.05),'malaysia':(1.4,7,99.5,119),'new-york':(40.6,40.9,-74.1,-73.8),'taiwan':(21.8,25.4,120,122.1),'switzerland':(45.8,47.9,5.9,10.5),'spain':(36,44,-9,4),'london':(51.3,51.7,-.5,.3)}.items(): put('capsule',k,g('capsule','capsule',cap(box(*b)),90,7.7,3))
W=r'over ?water|water (villa|bungalow|suite|pool villa)|lagoon (over|water)|pilotis|palafito|sunset water'
wr=lambda j:re.search(W,' '.join(r[0] for r in j['rooms']),re.I)
put('water','maldives',g('water','water',lambda j:j['cc'].lower()=='mv' and wr(j),80,9,10))
put('water','bora-bora',g('water','water',lambda j:wr(j) and 'bora' in j['cy'].lower(),80,8,10))
put('water','tahiti-moorea',g('water','water',lambda j:wr(j) and j['cc'].lower()=='pf' and 'bora' not in j['cy'].lower(),80,8,5))
for p,(la,lo) in P.items():
  L=[S[i] for i,c in C['port'].items() if i in S]
  L=[j for j in L if j['la'] and km(la,lo,j['la'],j['lo'])<=(12 if p in('port-canaveral','galveston','tampa') else 6) and j['rc']>=150 and j['av']>=8 and j['c'].get('cruise',0)>=5 and not re.search('bedroom|cruiseline|rental',j['name'],re.I)]
  for j in L: j['km']=km(la,lo,j['la'],j['lo'])
  put('port',p,sorted(L,key=lambda j:-(j['av']/1.2+min(j['c']['cruise']/j['n'],.4)*6-j['km']*.35)))
G=lambda b:lambda j:box(*b)(j) and re.search('hotel|resort|country|lodge|inn',j['ty'],re.I)
for k,b in {'algarve':(36.9,37.4,-9,-7.35),'costa-del-sol':(36.2,36.9,-5.5,-3.7),'mallorca':(39.2,40,2.3,3.5),'canary-islands':(27.6,29.3,-18.2,-13.4),'spain':(36,43.9,-9.4,4.4),'lisbon':(38.4,39.6,-9.6,-8.7),'ireland':(51.3,54.3,-10.6,-5.9),'scotland':(55.1,59,-6.3,-1.9),'belek':(36.7,37,30.7,31.3),'france':(42.3,51,-4.8,7.6),'thailand':(7,18,98,103),'south-africa':(-35,-22,16,33),'morocco':(28,36,-11,-1),'mexico':(14.5,32,-117,-86),'florida':(24.5,31,-87.6,-80),'mauritius':(-21,-19.5,57,58)}.items():
  GC={'spain':'ES','costa-del-sol':'ES','canary-islands':'ES','france':'FR','mexico':'MX','lisbon':'PT','algarve':'PT','ireland':'IE','scotland':'GB'}
  put('golf',k,g('golf','golf',lambda j,b=b,k=k:G(b)(j) and j['cc'].upper()==GC.get(k,j['cc'].upper()) and (j['d'].get('golf') or any('golf' in f.lower() for f in j['fac'])),100,8.2,12,.03))
json.dump(O,open('sel.json','w'))
if __name__=='__main__':
  for t in O:
    for k in O[t]: print(t,k,len(O[t][k]),' | '.join(f"{S[i]['name'][:34]} {S[i]['av']}"+(f" {S[i]['km']:.1f}km c{S[i]['c']['cruise']}" if t=='port' else '') for i in O[t][k][:8]))
