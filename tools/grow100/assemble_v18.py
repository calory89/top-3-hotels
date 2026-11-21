g=open('grow_old.js').read(); g2=open('grow2.js').read(); pre=open('pre.js').read(); post=open('post.js').read()
def rep(s,a,b,cnt=1):
    assert s.count(a)==cnt,(a[:80],s.count(a)); return s.replace(a,b)
g=rep(g,"const GV='g100-1';","const GV='g100-2';")
# gData: merge weekly price checks (g/pxall) + guides50
g=rep(g,"j.byC={};for(const [s,c] of Object.entries(j.cities)){(j.byC[c.cs]=j.byC[c.cs]||[]).push(s)}__G=j;__Gt=Date.now()}return __G}",
 "j.byC={};for(const [s,c] of Object.entries(j.cities)){(j.byC[c.cs]=j.byC[c.cs]||[]).push(s)}try{const A=(await env.T3KV.get('g/pxall','json'))||{};let n=0;for(const [s,x] of Object.entries(A)){const c=j.cities[s];if(!c||!x||!x.ci||x.B==null||x.V==null||x.L==null||x.ci<new Date().toISOString().slice(0,10))continue;for(const [k,K] of [['b','B'],['v','V'],['l','L']]){if(c.p[k]){c.p[k].eur0=c.p[k].eur;c.p[k].eur=x[K]}}c.ref0=c.ref;c.ref=[x.ci,x.co];c.pxd=x.t;n++}j.pxn=n}catch(e){}j.guides50=new Set(j.top.filter(s=>{const c=j.cities[s];return c.sg.length>=2&&['b','v','l'].every(k=>c.p[k]&&c.p[k].la!=null)}).slice(0,50));__G=j;__Gt=Date.now()}return __G}")
g=rep(g,"function gref(G,c){return 'reference rate for '+grange(c.ref[0],c.ref[1])+', 2 adults, 1 room'}","function gref(G,c){return gRefTxt(c,'en')}")
g=rep(g,"'. Reference rates are for '+grange(c.ref[0],c.ref[1])+', not live quotes.</p>","'. Prices: '+gRefTxt(c,'en')+'; not live quotes.</p>")
g=rep(g,"Rates are Booking.com reference rates for '+grange(c.ref[0],c.ref[1])+', 2 adults, 1 room.</p><h2>Stay in","'+gMixNote(G,L.map(x=>x.c),'en')+'</p><h2>Stay in")
g=rep(g,"Rates are Booking.com reference rates for '+grange(c0.ref[0],c0.ref[1])+', 2 adults, 1 room. Guest scores out of 10,","'+gMixNote(G,S.L.map(x=>x[1]),'en')+' Guest scores out of 10,")
g=rep(g,"' Rates are Booking.com reference rates for '+grange(c0.ref[0],c0.ref[1])+', 2 adults, 1 room; ties broken by number of reviews.","' '+gMixNote(G,list.map(x=>x.c),'en')+' Ties broken by number of reviews.")
g=rep(g,"Booking.com reference rates for '+grange(c0.ref[0],c0.ref[1])+'. CC BY 4.0.","Booking.com rates (weekly price check where available). CC BY 4.0.")
g=rep(g,"(2 adults, 1 room, '+grange(c0.ref[0],c0.ref[1])+'). Rates are reference rates, not live quotes.","(2 adults, 1 room). '+gMixNote(G,C,'en')+' Rates are not live quotes.")
g=rep(g,"reference rates from Booking.com (catalogue data checked between September and October 2026)","prices from Booking.com (catalogue data checked in September and October 2026, prices refreshed by our weekly live check)")
# gPage: language + alternates
old_tpl=g[g.index('async function gTpl()'):g.index('async function gPage(o)')]
g=g.replace(old_tpl,"const __TPLS={};async function gTpl(L){L=L||'en';const x=__TPLS[L];if(x&&Date.now()-x.t<36e5)return x.h;const r=await fetch(GORIGIN+(L==='en'?'/how-we-choose':'/'+L+'/lists'),{cf:{cacheTtl:600}});if(!r.ok)throw Error('tpl '+r.status);const h=await r.text();__TPLS[L]={h,t:Date.now()};return h}\n")
g=rep(g,"async function gPage(o){let t=await gTpl();const title=gesc(o.title),desc=gesc(o.desc),canon=GORIGIN+o.path;",
 "async function gPage(o){const L=o.lang||'en';let t=await gTpl(L);const title=gesc(o.title),desc=gesc(o.desc),canon=GORIGIN+o.path;if(!o.alts&&L==='en'&&/^\\/(vs|day-trips|stats|rankings)(\\/|$)/.test(o.path))o.alts={en:o.path,es:'/es'+o.path};const alts=o.alts||{en:o.path};t=t.replace(/<link rel=\"alternate\" hreflang=\"[^\"]*\" href=\"[^\"]*\">/g,'');if(L!=='en')t=t.split('href=\"/how-we-choose\"').join('href=\"/'+L+'/how-we-choose\"').split('href=\"/about\"').join('href=\"/'+L+'/about\"');t=t.replace(/<meta property=\"og:locale\" content=\"[^\"]*\">/,'<meta property=\"og:locale\" content=\"'+GOGL[L]+'\">');")
g=rep(g,"""'<link rel="canonical" href="'+canon+'"><link rel="alternate" hreflang="en" href="'+canon+'"><link rel="alternate" hreflang="x-default" href="'+canon+'">'""",
 """'<link rel="canonical" href="'+canon+'">'+Object.entries(alts).map(([k,v])=>'<link rel="alternate" hreflang="'+k+'" href="'+GORIGIN+v+'">').join('')+'<link rel="alternate" hreflang="x-default" href="'+GORIGIN+(alts.en||o.path)+'">'""")
g=rep(g,"const crumbs=[{n:'Top3Hotels',u:'/'}].concat(o.crumbs||[]);","const crumbs=[{n:'Top3Hotels',u:lp(L,'/')}].concat(o.crumbs||[]);")
g=rep(g,"inLanguage:'en',","inLanguage:L,")
g=rep(g,"gesc(i===0?'Home':c.n)","gesc(i===0?(L==='en'?'Home':GTR[L].home):c.n)")
# copy button label in ES
g=rep(g,'b.textContent="Copied"},function(){b.textContent="Select and copy"}','b.textContent=document.documentElement.lang==="es"?"Copiado":"Copied"},function(){b.textContent=document.documentElement.lang==="es"?"Selecciona y copia":"Select and copy"}')
g=rep(g,'"\\\\n\\\\nSource: Top3Hotels, "','(document.documentElement.lang==="es"?"\\\\n\\\\nFuente: Top3Hotels, ":"\\\\n\\\\nSource: Top3Hotels, ")')
# sitemap with ES pairs + translations
old_sm=g[g.index('function gSitemap(G)'):g.index('/* ---------- price check')]
g=g.replace(old_sm,"""function gSitemap(G){const d=G.built;const ent=gUrls(G).map(p=>[p,/^\\/(vs|day-trips|stats|rankings)(\\/|$)/.test(p)?{en:p,es:'/es'+p}:{en:p}]).concat(gUrls2(G));const x='<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\\n'+ent.map(([p,a])=>'<url><loc>'+GORIGIN+gesc(p)+'</loc><lastmod>'+d+'</lastmod>'+Object.entries(a).map(([k,v])=>'<xhtml:link rel="alternate" hreflang="'+k+'" href="'+GORIGIN+gesc(v)+'"/>').join('')+'<xhtml:link rel="alternate" hreflang="x-default" href="'+GORIGIN+gesc(a.en||p)+'"/></url>').join('\\n')+'\\n</urlset>';return new Response(x,{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=3600'}})}
""")
# cron: keep g/pxall aggregate; px-run batch size
g=rep(g,"async function growCron(env,ev){const G=await gData(env);if(!G)return;const [ci,co]=gNextStay();let cur=parseInt(await env.T3KV.get('g/pxq')||'0')||0;const N=4;",
 "async function growCron(env,ev,NN){const G=await gData(env);if(!G)return;const [ci,co]=gNextStay();let cur=parseInt(await env.T3KV.get('g/pxq')||'0')||0;const N=Math.min(12,NN||4);const RES={};")
g=rep(g,"await env.T3KV.put('px/'+s,JSON.stringify(r));","await env.T3KV.put('px/'+s,JSON.stringify(r));RES[s]=r;")
g=rep(g," if(flags.length){const F="," if(Object.keys(RES).length){const A=(await env.T3KV.get('g/pxall','json'))||{};Object.assign(A,RES);await env.T3KV.put('g/pxall',JSON.stringify(A))}\n if(flags.length){const F=")
g=rep(g,"try{await growCron(env,{})}","try{await growCron(env,{},parseInt(url.searchParams.get('n')||'4'))}")
# router: pxall rebuild endpoint
g=rep(g," if(p==='/api/404s')return g404s(env,url);"," if(p==='/api/404s')return g404s(env,url);\n if(p==='/api/pxall-rebuild'){if(url.searchParams.get('key')!==WANTED_KEY)return new Response('{}',{status:403});const A=(await env.T3KV.get('g/pxall','json'))||{};const l=await env.T3KV.list({prefix:'px/',cursor:url.searchParams.get('cursor')||undefined,limit:400});await Promise.all(l.keys.map(async k=>{const v=await env.T3KV.get(k.name,'json');if(v)A[k.name.slice(3)]=v}));await env.T3KV.put('g/pxall',JSON.stringify(A));return new Response(JSON.stringify({n:Object.keys(A).length,cursor:l.list_complete?null:l.cursor}),{headers:{'content-type':'application/json','cache-control':'no-store'}})}")
g=rep(g,"api\\/px-run|","api\\/px-run|api\\/pxall-rebuild|")
g=g.replace('/* ===== end g100 ===== */',g2.replace('/* ===== g100 batch 2','/* ----- g100 batch 2').replace('/* ===== end g100 batch 2 ===== */','')+'\n/* ===== end g100 ===== */')
# gUrls2 remove stray line
g=rep(g," for(const L of GL7)u.push(L==='en'?['/how-we-choose',GALT_MA('/how-we-choose')]:null);\n","")
# CSS regex: tempered
g=rep(g,"const m=t.match(/<style>([\\s\\S]{20000,}?)<\\/style>/);","const m=t.match(/<style>((?:(?!<\\/style>)[\\s\\S]){20000,})<\\/style>/);")
# gPxPage: use merged data instead of KV
g=rep(g,"const px=await env.T3KV.get('px/'+s,'json').catch(()=>null);t=gPxPage(t,c,px,L);","t=gPxPage(t,c,L);")
g=rep(g,"function gPxPage(t,c,px,L){if(!px||!px.ci||px.B==null||px.V==null||px.L==null)return t;const T=GPXT[L]||GPXT.en;const NEW={b:px.B,v:px.V,l:px.L};",
 "function gPxPage(t,c,L){if(!c.pxd)return t;const px={ci:c.ref[0],co:c.ref[1],t:c.pxd,B:c.p.b.eur,V:c.p.v.eur,L:c.p.l.eur};const T=GPXT[L]||GPXT.en;const NEW={b:px.B,v:px.V,l:px.L};")
g=rep(g,"const h=c.p[k];if(!h||h.eur==null)continue;const o=h.eur,nv=NEW[k];","const h=c.p[k];if(!h||h.eur0==null)continue;const o=h.eur0,nv=NEW[k];")
w=pre+g+post
# main fetch wiring
def rp(a,b):
    global w
    assert w.count(a)==1,(a,w.count(a)); w=w.replace(a,b)
rp("    const res = (await growRoute(req, url, env)) || await fetch(req);\n","    if ((p === '/sitemap-en.xml' || p === '/sitemap-es.xml') && req.method === 'GET') { const o = await fetch(req); const G0 = o.ok ? await gData(env) : null; if (G0) return gNearSitemap(o, G0); return o; }\n    const res = (await growRoute2(req, url, env)) || (await growRoute(req, url, env)) || await fetch(req);\n")
rp("    t = await growInject(t, p, env);\n","    t = await growInject(t, p, env);\n    const setc = {}; t = await growInject2(t, p, env, req, ctx, setc);\n")
rp("    h.set('x-t3-live', 'v17');","    h.set('x-t3-live', 'v18'); if (setc.v) h.append('set-cookie', setc.v);")
open('worker_v18.js','w').write(w); print(len(w))
