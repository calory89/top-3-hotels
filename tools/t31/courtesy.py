"""T31.14: formas de cortesía por idioma en una muestra de páginas (du/Sie, tu/vous, tu/você, du/De)."""
import re,sys,json,urllib.request,html as H,random
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8787'
R={'de':(r'\b(du|dich|dir|dein|deine|deinen|deinem)\b',r'\b(Sie|Ihnen|Ihr|Ihre|Ihren|Ihrem)\b'),
   'fr':(r'\b(tu|toi|ton|ta|tes)\b',r'\b(vous|votre|vos)\b'),
   'pt':(r'\b(tu|teu|tua|teus|tuas)\b',r'\b(você|seu|sua)\b'),
   'es':(r'\b(usted|ustedes)\b',r'\b(tu|tus|eliges|reserva tu)\b'),
   'it':(r'\b(Lei|Suo|Sua)\b',r'\b(tu|tuo|tua|tuoi|scegli)\b'),
   'da':(r'\b(De|Dem|Deres)\b',r'\b(du|dig|din|dit|dine)\b')}
def get(p):
    try: return urllib.request.urlopen(urllib.request.Request(BASE+p,headers={'User-Agent':'t31'}),timeout=60).read().decode('utf8','replace')
    except Exception: return ''
def txt(b):
    b=re.sub(r'(?is)<(script|style|svg|head)\b.*?</\1>',' ',b); b=re.sub(r'(?is)<[^>]*lang="en"[^>]*>.*?</[a-z]+>',' ',b)
    return H.unescape(re.sub(r'<[^>]+>',' ',b))
out={}
random.seed(14)
for L,(a,b) in R.items():
    us=re.findall(r'<loc>https://www.top3hotels.com([^<]+)</loc>',get(f'/sitemap-{L}.xml'))
    s=random.sample(us,20); ca=cb=0; ex=[]
    for u in s:
        t=txt(get(u)); x=re.findall(a,t); y=re.findall(b,t); ca+=len(x); cb+=len(y)
        if x and len(ex)<5: ex.append((u,x[:4]))
    out[L]={'pages':len(s),'A':ca,'B':cb,'A_pattern':a,'B_pattern':b,'A_examples':ex}
    print(L,ca,cb,ex[:3])
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=1) if len(sys.argv)>2 else None
