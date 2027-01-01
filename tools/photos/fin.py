import json,glob,re,collections,concurrent.futures as cf,os
from get2 import api
from head import run
R='/home/claude/top-3-hotels/';r=json.load(open('res2.json'));A=json.load(open('res.json'))
OKM={'pools|alcala-de-henares-spain|budget':0,'pools|astorga-spain|luxury':0,'pools|beaverton-united-states|budget':1,'pools|bled-slovenia|standard':0,'pools|burnaby-canada|luxury':0,'pools|burnley-united-kingdom|budget':0,'pools|castelldefels-spain|standard':1,'pools|colorado-springs-united-states|budget':0,'pools|evian-les-bains-france|budget':0,'pools|fulda-germany|luxury':0,'pools|gdansk-poland|budget':0,'pools|grosseto-italy|budget':0,'pools|guimaraes-portugal|luxury':0,'pools|hamilton-canada|luxury':0,'pools|hangzhou-china|budget':0,'pools|inverness-unitedkingdom|budget':0,'pools|leiria-portugal|standard':0,'pools|lublin-poland|luxury':0,'pools|ludwigshafen-am-rhein-germany|standard':0,'pools|marmaris-turkiye|standard':0,'pools|maspalomas-spain|standard':0,'pools|mulhouse-france|luxury':0,'pools|novi-sad-serbia|luxury':1,'pools|shimla-india|standard':0,'pools|taranto-italy|standard':0,'pools|winnipeg-canada|budget':0,'pools|zandvoort-netherlands|luxury':0,'gyms|cairo-egypt|luxury':0,'gyms|bourges-france|standard':0,'gyms|grenoble-france|standard':0,'gyms|kuta-indonesia|luxury':0,'gyms|tartu-estonia|budget':0,'pools|brossard-canada|luxury':1}
NO='''pools|chengdu-china|standard gyms|kobe-japan|budget pools|alcobendas-spain|standard pools|nottingham-united-kingdom|budget pools|strasbourg-france|budget pools|sendai-japan|luxury pools|beijing-china|budget pools|derry-londonderry-united-kingdom|luxury pools|menton-france|budget pools|sanremo-italy|standard pools|valkenburg-netherlands|standard pools|san-cristobal-de-las-casas-mexico|standard pools|el-puerto-de-santa-maria-spain|standard pools|angers-france|budget gyms|miami-unitedstates|standard pools|miami-unitedstates|standard pools|modena-italy|luxury pools|bytom-poland|luxury pools|cape-town-southafrica|luxury pools|cancun-mexico|standard pools|albufeira-portugal|standard gyms|lyon-france|budget pools|mostar-bosniaandherzegovina|budget pools|hamamatsu-japan|standard gyms|san-jose-united-states|standard gyms|cochabamba-bolivia|budget pools|cochabamba-bolivia|budget'''.split()
for k in NO:
  assert k in r,k; r[k]={'none':1,'q':r[k]['q'],'city':r[k]['city'],'c':[]}
def g(k,id_,n):
  d=api({'id':id_});return k,{'id':id_,'name':n,'q':r[k]['q'],'city':r[k]['city'],'photos':d.get('photos') or [],'caps':d.get('caps') or []}
T=[(k,r[k]['c'][i]['id'],r[k]['c'][i]['name']) for k,i in OKM.items() if r[k].get('none')]
T.append(('pools|setubal-portugal|luxury',A['pools|setubal-portugal|luxury']['id'],A['pools|setubal-portugal|luxury']['name']))
with cf.ThreadPoolExecutor(6) as ex:
  for k,v in ex.map(lambda x:g(*x),T):r[k]=v
json.dump(r,open('res3.json','w'),ensure_ascii=False)
RX={'pools':re.compile(r'\b(swimming|pools?|piscina|piscine)\b',re.I),'gyms':re.compile(r'\b(gym|fitness)\b',re.I)};BAD=re.compile(r'table|billiard|logo|map\b|certificate|floor ?plan',re.I)
ch={};st=collections.Counter()
for k,v in r.items():
  if not v.get('photos'):continue
  f=k.split('|')[0];hit=[u for u,c in v['caps'] if u and f in RX and RX[f].search(c) and not BAD.search(c)]
  badu={u for u,c in v['caps'] if BAD.search(c)}
  L=hit[:3]+[u for u in v['photos'] if u not in hit and u not in badu]
  ch[k]={'L':L[:5],'hit':len(hit[:3]),'name':v['name']};st[f]+=1;st[f+'_propia']+=bool(hit)
us={u for c in ch.values() for u in c['L'][:3]};print(len(us),st,flush=True)
H=run(sorted(us),40);print(collections.Counter((x[0],x[1]) for x in H.values()).most_common(6))
for k,c in ch.items():
  L=[u for u in c['L'] if H.get(u,(200,))[0]==200];c['hit']=sum(1 for u in c['L'][:c['hit']] if u in L);c['L']=L
ch={k:c for k,c in ch.items() if c['L']};json.dump(ch,open('ch.json','w'),ensure_ascii=False);print(len(ch))
sz=sorted(x[2] for x in H.values() if x[0]==200);print('bytes p50/p90/max',sz[len(sz)//2],sz[len(sz)*9//10],sz[-1])
