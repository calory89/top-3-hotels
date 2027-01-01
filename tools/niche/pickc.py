import json,math
from scan import C,ll
by={c['slug']:c for c in C};top=json.load(open('top.json'));B=json.load(open('base.json'))
dem={s:sum(h[4] for h in B[s]) for s in top}
def km(a,b):
    (x,y),(u,v)=ll(a),ll(b);r=math.pi/180;q=math.sin((u-x)*r/2)**2+math.cos(x*r)*math.cos(u*r)*math.sin((v-y)*r/2)**2;return 12742*math.asin(q**.5)
pop=lambda s:float(by[s].get('pop') or 0)
main=[]
for s in sorted(top,key=lambda s:-pop(s)):
    if all(km(by[s],by[m])>17 for m in main): main.append(s)
BAD=('hostel','capsule','backpack','dormitor','camping','apartment hostel','zedwell')
def sc(h): return (h[3]*h[4]+7.9*300)/(h[4]+300)
def tiers(F,s,maxkm=7):
    L=[h for h in F.get(s,[]) if h[5]<=maxkm and h[4]>=120 and not any(b in h[1].lower() for b in BAD)]
    t={'luxury':[h for h in L if h[2]>=5 and h[3]>=8],'standard':[h for h in L if 4<=h[2]<5 and h[3]>=8],'budget':[h for h in L if 0<h[2]<4 and h[3]>=7.5]}
    return {k:sorted(v,key=sc,reverse=True) for k,v in t.items()},L
if __name__=='__main__':
    print('sin suburbios',len(main))
    for f in('sauna','indoor','roof','tub','adults','yoga','thermal','thermal2'):
        F=json.load(open(f'f_{f}.json'));R=[]
        for s in main:
            t,L=tiers(F,s)
            if all(t.values()): R.append((dem[s]//1000,s,len(L),'/'.join(str(len(v)) for v in t.values())))
        R.sort(reverse=True);print(f,'ciudades con 3 niveles',len(R),'| hoteles',sum(len(v) for v in F.values()));print('  ',' '.join(f'{s}({n})' for d,s,n,x in R[:75]))
