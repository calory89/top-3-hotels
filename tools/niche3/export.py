"""Une out.json con nombres, notas y portada y escribe índice + archivo estático."""
import json,hashlib,glob,os,re
R='/home/claude/top-3-hotels';d=json.load(open('/tmp/n3/out.json'))
N={'scotland':['Scotland','Escocia','Scotland, United Kingdom'],'england-wales':['England and Wales','Inglaterra y Gales','/country/gb'],'ireland':['Ireland','Irlanda','/country/ie'],'france':['France','Francia','/country/fr'],'germany':['Germany','Alemania','/country/de'],'austria':['Austria','Austria','/country/at'],'spain':['Spain','España','/country/es'],'italy':['Italy','Italia','/country/it'],'poland':['Poland','Polonia','/country/pl'],
'cappadocia':['Cappadocia','Capadocia','Cappadocia, Turkey'],'matera':['Matera','Matera','Matera, Italy'],'santorini':['Santorini','Santorini','Santorini, Greece'],'andalusia':['Andalusia','Andalucía','Andalusia, Spain'],
'sri-lanka':['Sri Lanka','Sri Lanka','/country/lk'],'costa-rica':['Costa Rica','Costa Rica','/country/cr'],'south-africa':['South Africa','Sudáfrica','/country/za'],'indonesia':['Indonesia','Indonesia','/country/id'],'usa':['the United States','Estados Unidos','/country/us'],'uk':['the United Kingdom','Reino Unido','/country/gb'],'thailand':['Thailand','Tailandia','/country/th'],'india':['India','India','/country/in'],
'rovaniemi':['Rovaniemi','Rovaniemi','Rovaniemi, Finland'],'saariselka':['Saariselkä and Inari','Saariselkä e Inari','Saariselkä, Finland'],'finland':['Finland','Finlandia','/country/fi'],'norway-sweden':['Norway and Sweden','Noruega y Suecia','Tromsø, Norway'],'wadi-rum':['Wadi Rum','Wadi Rum','Wadi Rum, Jordan'],
'tokyo':['Tokyo','Tokio','Tokyo, Japan'],'osaka':['Osaka','Osaka','Osaka, Japan'],'hiroshima':['Hiroshima','Hiroshima','Hiroshima, Japan'],'japan':['Japan','Japón','/country/jp'],'singapore':['Singapore','Singapur','Singapore'],'malaysia':['Malaysia','Malasia','/country/my'],'new-york':['New York','Nueva York','New York City'],'taiwan':['Taiwan','Taiwán','/country/tw'],'switzerland':['Switzerland','Suiza','/country/ch'],
'maldives':['the Maldives','Maldivas','/country/mv'],'bora-bora':['Bora Bora','Bora Bora','Bora Bora'],'tahiti-moorea':['Tahiti, Moorea and Rangiroa','Tahití, Moorea y Rangiroa','Moorea'],
'miami':['Miami','Miami','Miami, Florida'],'fort-lauderdale':['Fort Lauderdale','Fort Lauderdale','Fort Lauderdale, Florida'],'port-canaveral':['Port Canaveral','Port Canaveral','Cape Canaveral, Florida'],'galveston':['Galveston','Galveston','Galveston, Texas'],'seattle':['Seattle','Seattle','Seattle'],'vancouver':['Vancouver','Vancouver','Vancouver, Canada'],'san-juan':['San Juan','San Juan','San Juan, Puerto Rico'],'barcelona':['Barcelona','Barcelona','Barcelona, Spain'],'southampton':['Southampton','Southampton','Southampton, United Kingdom'],'civitavecchia':['Civitavecchia (Rome)','Civitavecchia (Roma)','Civitavecchia, Italy'],'piraeus':['Piraeus (Athens)','El Pireo (Atenas)','Piraeus, Greece'],'hamburg':['Hamburg','Hamburgo','Hamburg, Germany'],'sydney':['Sydney','Sídney','Sydney, Australia'],'palma':['Palma de Mallorca','Palma de Mallorca','Palma de Mallorca, Spain'],'tampa':['Tampa','Tampa','Tampa, Florida'],'new-orleans':['New Orleans','Nueva Orleans','New Orleans'],'los-angeles':['Los Angeles (San Pedro)','Los Ángeles (San Pedro)','San Pedro, Los Angeles'],'lisbon':['Lisbon','Lisboa','Lisbon, Portugal'],'malaga':['Malaga','Málaga','Málaga, Spain'],'boston':['Boston','Boston','Boston, Massachusetts'],'genoa':['Genoa','Génova','Genoa, Italy'],
'algarve':['the Algarve','el Algarve','Algarve, Portugal'],'costa-del-sol':['the Costa del Sol','la Costa del Sol','Costa del Sol, Spain'],'canary-islands':['Tenerife','Tenerife','Tenerife, Spain'],'morocco':['Morocco','Marruecos','/country/ma'],'mexico':['Mexico','México','/country/mx'],'florida':['Florida','Florida','Florida, United States'],'mauritius':['Mauritius','Mauricio','/country/mu']}
# clave del texto en el nombre -> [en, es]; solo lo que se ve en las fotos o en los tipos de habitación
E3={'igloo':{
'Vikajärvi':['Small igloos with windows at the edge of a lake, out on the ice in winter.','Iglús pequeños con ventanas a la orilla de un lago, sobre el hielo en invierno.'],
'Glass Resort':['Glass-fronted apartments on two floors, not igloos. The photos show outdoor hot tubs.','Apartamentos de dos plantas con fachada de cristal, no iglús. En las fotos hay bañeras calientes al aire libre.'],
'Aito':['Raised cabins with a big glass front, some igloos by the lake and an indoor pool. Check which type you book.','Cabañas elevadas con gran frente de cristal, algunos iglús junto al lago y piscina interior. Mira qué tipo reservas.'],
"Santa's Igloos":['Rooms with glass over the bed, walls and roof.','Habitaciones con cristal sobre la cama, en paredes y techo.'],
'SnowHotel':['Glass igloos and, while the snow lasts, rooms made of snow. They are different prices and temperatures.','Iglús de cristal y, mientras hay nieve, habitaciones hechas de nieve. Cambian el precio y la temperatura.'],
'Private Jacuzzi':['A dome with a clear panel and a wood stove in the forest, with a shared sauna. It is simpler than a resort.','Una cúpula con panel transparente y estufa de leña en el bosque, con sauna compartida. Es más sencilla que un resort.'],
'Aurora Queen':['Glass igloos among the trees, with the bed under the glass.','Iglús de cristal entre los árboles, con la cama bajo el cristal.'],
'Aurora Collection':['Suites with very large windows, some with glass above the bed. They are not igloos.','Suites con ventanales muy grandes, algunas con cristal sobre la cama. No son iglús.'],
'Hotel Inari':['Cabins with a glass roof over the bed near Lake Inari, next to a normal hotel. Book the cabin with the glass roof.','Cabañas con techo de cristal sobre la cama cerca del lago Inari, junto a un hotel normal. Reserva la del techo de cristal.'],
'Aurora Village':['Wooden cabins with a glass roof over the bed.','Cabañas de madera con techo de cristal sobre la cama.'],
'Muotka':['Cabins with a sloping glass roof in the forest, plus standard rooms. Book the cabin with the glass roof.','Cabañas con techo de cristal inclinado en el bosque, además de habitaciones normales. Reserva la del techo de cristal.'],
'Kakslauttanen':['Rows of glass igloos, and log chalets with a glass igloo attached. Its rating is lower than the others here.','Filas de iglús de cristal y casas de troncos con un iglú de cristal unido. Su nota es más baja que la de las otras.'],
'Pyhä':['Igloo-style apartments with a glass wall and a small kitchen, near the ski slopes of Pyhä.','Apartamentos tipo iglú con pared de cristal y cocina pequeña, cerca de las pistas de Pyhä.'],
'Lucky Ranch':['These are made of snow, not glass: you sleep in a thermal sleeping bag on a bed of snow, only in winter.','Estos son de nieve, no de cristal: duermes en un saco térmico sobre una cama de nieve, solo en invierno.'],
'Aurora River':['Glass igloos by the river and wooden cabins. Check which one you book.','Iglús de cristal junto al río y cabañas de madera. Mira cuál reservas.'],
'Sorrisniva':['A hotel made of snow and ice, not glass, built again every winter. The beds are on ice, with reindeer skins.','Un hotel de nieve y hielo, no de cristal, que se construye cada invierno. Las camas son de hielo, con pieles de reno.'],
'Aera':['A glass igloo and cabins facing the fjord. Look for the room "Aurora Igloo".','Un iglú de cristal y cabañas frente al fiordo. Busca la habitación "Aurora Igloo".'],
'Skog':['Domes with clear panels in the snow.','Cúpulas con paneles transparentes en la nieve.'],
'Yggdrasil':['A cabin with a glass roof on the shore of a lake in southern Sweden. Northern lights are rare this far south.','Una cabaña con techo de cristal a la orilla de un lago en el sur de Suecia. Tan al sur es raro ver auroras.']},
'bubble':{
'Trasfontao':['One transparent bubble, plus treehouses. Choose "Bubble Room" when you book.','Una burbuja transparente y además casas del árbol. Elige "Bubble Room" al reservar.'],
'Luzada':['Transparent bubbles joined to a closed bathroom pod, set apart from each other. Adults only.','Burbujas transparentes unidas a un módulo cerrado de baño, separadas entre sí. Solo adultos.'],
'COSMOVEROS':['Transparent bubbles with a four-poster bed, and an outdoor hot tub in the photos.','Burbujas transparentes con cama con dosel y, en las fotos, bañera caliente al aire libre.'],
'Burbujas del Sella':['Transparent bubbles with their own terrace, near the coast of Asturias.','Burbujas transparentes con su terraza, cerca de la costa de Asturias.'],
'Horizonte':['Transparent bubbles with a bathtub, in the hills of Huelva.','Burbujas transparentes con bañera, en la sierra de Huelva.'],
'Correa':['A country hotel with a pool that also has a few bubbles. Book the room named "Bubble Experience", not a standard one.','Un hotel rural con piscina que además tiene algunas burbujas. Reserva la habitación "Bubble Experience", no una estándar.'],
'Mars Valley':['Domes with a large clear panel facing the desert and air conditioning in the photos.','Cúpulas con un gran panel transparente hacia el desierto y aire acondicionado en las fotos.'],
'Wadi rum Bubble':['Some domes at the foot of the rock, and also classic tents. Check which one you book.','Algunas cúpulas al pie de la roca y también tiendas clásicas. Mira cuál reservas.'],
'Rum Horizon':['Domes with a clear front, and also rooms without one. Ask for the dome.','Cúpulas con frente transparente y también habitaciones sin él. Pide la cúpula.'],
'Rum W':['Domes with a clear panel in the desert. It has few reviews so far.','Cúpulas con panel transparente en el desierto. Aún tiene pocas reseñas.'],
'Royal Moon':['Domes with a clear panel in the desert. It has few reviews so far.','Cúpulas con panel transparente en el desierto. Aún tiene pocas reseñas.'],
'Bali Ubud':['Transparent bubbles with a garden, some with a private pool, in the hills near Ubud. Adults only.','Burbujas transparentes con jardín, algunas con piscina privada, en las colinas cerca de Ubud. Solo adultos.'],
'Nyang Nyang':['Transparent bubbles above Nyang Nyang beach, some with a small private pool. Adults only.','Burbujas transparentes sobre la playa de Nyang Nyang, algunas con piscina privada pequeña. Solo adultos.'],
'Dome Lombok':['Solid white domes, not transparent, with a pool and views.','Cúpulas blancas y opacas, no transparentes, con piscina y vistas.'],
'Canyon Rim':['White domes with a clear panel and their own fire pit, in southern Utah.','Cúpulas blancas con panel transparente y su propio fuego, en el sur de Utah.'],
'Oona':['One dome with a clear panel and a wooden terrace in the mountains of New Mexico.','Una cúpula con panel transparente y terraza de madera en las montañas de Nuevo México.'],
'Bryce':['Domes with most of the wall in clear panels, near Bryce Canyon.','Cúpulas con casi toda la pared transparente, cerca de Bryce Canyon.'],
'Grand Canyon':['Domes with a large window, some decorated by theme, between Williams and the Grand Canyon.','Cúpulas con gran ventanal, algunas decoradas por temas, entre Williams y el Gran Cañón.'],
'Pagosa':['Domes with a clear panel by the river.','Cúpulas con panel transparente junto al río.'],
'Blue Mountain':['White domes with a clear panel and a fire pit, in southern Utah.','Cúpulas blancas con panel transparente y fuego exterior, en el sur de Utah.'],
'Sunset Ridge':['One green dome with a clear panel in the Cornish countryside.','Una cúpula verde con panel transparente en el campo de Cornualles.'],
'Glamping Domes':['Domes with a clear front facing the fields, in Northern Ireland. Some have a hot tub and a sauna.','Cúpulas con frente transparente hacia el campo, en Irlanda del Norte. Algunas tienen bañera caliente y sauna.'],
'Geodesic Dome Glamping':['A green dome with a clear panel and a covered outdoor kitchen, in mid Wales.','Una cúpula verde con panel transparente y cocina exterior cubierta, en el centro de Gales.'],
'Star Gazing':['A dome with a clear panel and a log burner, near Oxford.','Una cúpula con panel transparente y estufa de leña, cerca de Oxford.'],
'Stargazer':['One dome with a clear panel in a private garden, in west Wales.','Una cúpula con panel transparente en un jardín privado, en el oeste de Gales.']}}
CY={'HAMBURG':'Hamburg','Genova':'Genoa','Majorca':'Palma de Mallorca','Goreme':'Göreme','Uchisar':'Uçhisar','Saariselka':'Saariselkä','Pyhatunturi':'Pyhätunturi','Tromso':'Tromsø','Hoor':'Höör','Lubbenau':'Lübbenau','Málaga':'Malaga','Sotogrande, San Roque, Cádiz':'Sotogrande','Monteverde Costa Rica':'Monteverde','Armacao de Pera':'Armação de Pêra','Alarcon':'Alarcón','Siguenza':'Sigüenza','Benalua de Guadix':'Benalúa de Guadix'}
NM={'COSMOVEROS - Hotel Burbuja':'Cosmoveros, Hotel Burbuja','Private Jacuzzi Igloo bedroom in Aurora Lounge Hotel with shared sauna and pet friendly':'Aurora Lounge Hotel (igloo bedroom)','JOALI Maldives':'Joali Maldives','Wadi rum Bubble Camp & tour':'Wadi Rum Bubble Camp','THE PIG in the Wall - Southampton':'The Pig in the Wall','Kalidasa Tree House and Villa,Wayanad':'Kalidasa Tree House and Villa, Wayanad','Hashtag.Capsule.Hostel':'Hashtag Capsule Hostel','Chateau La Touanne Loire valley':'Château La Touanne'}
miss=[]
for t,m in d.items():
  for k,g in m.items():
    for x in g['p']+g['x']:
      if t in E3 and x in g['p']:
        h=[v for a,v in E3[t].items() if a.lower() in x['n'].lower()]
        if h: x['e']=h[-1] if 'Stargazer' in x['n'] else h[0]
        else: miss.append((t,k,x['n']))
      x['n']=NM.get(x['n'],x['n']);x['cy']=CY.get(x['cy'],x['cy']);x.pop('i',None)
      if x.get('q')==x['n']: x.pop('q')
      if not x.get('rm'): x.pop('rm',None)
      a=x.get('a') or ''
      if len(a)<7 or a.lower()==x['cy'].lower() or a.lower()==x['n'].lower(): x.pop('a',None)
print('sin nota',miss)
for k in {k for m in d.values() for k in m}: assert k in N,k
FIRST={('castle','scotland'):'Barcaldine',('bubble','spain'):'Luzada',('tree','costa-rica'):'Bosque',('igloo','rovaniemi'):"Santa",('igloo','finland'):'Aurora Queen',('tree','india'):'Noah',('water','maldives'):'Constance'}
for (t,k),w in FIRST.items():
  L=d[t][k]['p'];i=[n for n,x in enumerate(L) if w in x['n']]
  if i: L.insert(0,L.pop(i[0]))
  else: print('FIRST?',t,k,w)
import urllib.request
from concurrent.futures import ThreadPoolExecutor
def has(u):
  for _ in range(3):
    try: return len(urllib.request.urlopen(urllib.request.Request('https://static.cupid.travel/hotels/'+u,headers={'User-Agent':'Mozilla/5.0 Chrome/130'}),timeout=30).read())>2000
    except Exception as e:
      if '404' in str(e) or '403' in str(e): return False
  return False
A=sorted({f for m in d.values() for g in m.values() for x in g['p'] for f in x['p']})
with ThreadPoolExecutor(24) as ex: F=dict(zip(A,ex.map(has,A)));TH=dict(zip(A,ex.map(lambda f:has('thumbnail/'+f),A)))
print('fotos',len(A),'rotas',sum(not v for v in F.values()),'sin miniatura',sum(not v for v in TH.values()))
for t,m in d.items():
  for k,g in m.items():
    for x in g['p']:
      x['p']=[f for f in x['p'] if F[f]]
      if not x['p']: print('SIN FOTO',t,k,x['n'])
      elif not TH[x['p'][0]]: x['t']=1
pick=lambda t,k,i=0:d[t][k]['p'][i]['p'][0]
H={'castle':pick('castle','england-wales',0),'cave':pick('cave','cappadocia',2),'tree':pick('tree','thailand',0),'igloo':pick('igloo','saariselka',5),'bubble':pick('bubble','spain',0),'capsule':pick('capsule','singapore',0),'water':pick('water','bora-bora',2),'port':pick('port','vancouver',0),'golf':pick('golf','scotland',2)}
ORD={'castle':['scotland','ireland','england-wales','france','spain','italy','germany','austria','poland'],'igloo':['rovaniemi','saariselka','finland','norway-sweden'],'bubble':['spain','usa','wadi-rum','indonesia','uk'],'capsule':['tokyo','osaka','japan','singapore','new-york','switzerland','malaysia','taiwan','hiroshima'],'tree':['costa-rica','thailand','usa','uk','indonesia','sri-lanka','south-africa','india'],'port':['miami','fort-lauderdale','port-canaveral','barcelona','southampton','civitavecchia','seattle','galveston','vancouver','new-orleans','san-juan','piraeus','tampa','boston','los-angeles','sydney','palma','lisbon','malaga','genoa','hamburg']}
if 'canary-islands' in d['golf']: d['golf']['tenerife']=d['golf'].pop('canary-islands');N['tenerife']=N.pop('canary-islands')
dx={t:{k:m[k] for k in ORD.get(t,list(m))} for t,m in d.items()}
for t in d: assert set(dx[t])==set(d[t]),(t,set(d[t])^set(dx[t]))
H={t:('' if TH[f] else '!')+f for t,f in H.items()}
s=json.dumps(dx,ensure_ascii=False,separators=(',',':'));h=hashlib.md5(s.encode()).hexdigest()[:10]
for f in glob.glob(f'{R}/public/data/t3d/niche3.*.json'): os.remove(f)
open(f'{R}/public/data/t3d/niche3.{h}.json','w').write(s)
use={k for m in dx.values() for k in m}
def tiles(m):
  # una foto distinta por destino, aunque el mismo hotel sea el primero en dos páginas
  used=set();o=[]
  for g in m.values():
    f=next((x for x in g['p'] if x['p'][0] not in used),g['p'][0]);used.add(f['p'][0]);o.append(('!' if f.get('t') else '')+f['p'][0])
  return o
ix={'file':f'/data/t3d/niche3.{h}.json','d':{t:list(m) for t,m in dx.items()},'h':H,'c':{t:tiles(m) for t,m in dx.items()},'n':{k:N[k] for k in N if k in use}}
open(f'{R}/src/generated/niche3-index.json','w').write(json.dumps(ix,ensure_ascii=False,separators=(',',':')))
print(h,len(s),sum(len(m) for m in dx.values()),'destinos',len({x['n'] for m in dx.values() for g in m.values() for x in g['p']+g['x']}),'hoteles')
