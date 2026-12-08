import http from 'http'; import fs from 'fs'; import path from 'path';
const D=process.env.T3_DIST||'/home/claude/top-3-hotels/dist';
// T21: data files the worker fetches from the live site (/data/...) are served from dist, so local checks test the new files
const _f=globalThis.fetch;globalThis.fetch=async(r,o)=>{const u=String(r&&r.url||r);const m=u.match(/^https:\/\/www\.top3hotels\.com(\/data\/[^?]+)/);if(m){const f=path.join(D,m[1]);if(fs.existsSync(f))return new Response(fs.readFileSync(f),{headers:{'content-type':'application/json'}});}return _f(r,o)};
const w=(await import(D+'/_worker.js/index.js')).default;
const types={'.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.json':'application/json','.webp':'image/webp','.pdf':'application/pdf'};
const ASSETS={fetch:async(r)=>{const u=new URL(r.url||r);const f=path.join(D,decodeURIComponent(u.pathname));if(fs.existsSync(f)&&fs.statSync(f).isFile())return new Response(fs.readFileSync(f),{headers:{'content-type':types[path.extname(f)]||'application/octet-stream'}});return new Response('nf',{status:404})}};
http.createServer(async(req,res)=>{try{
 const u='http://localhost:8787'+req.url;
 const st=path.join(D,decodeURIComponent(new URL(u).pathname));
 let r;
 if(new URL(u).pathname!=='/'&&fs.existsSync(st)&&fs.statSync(st).isFile()) r=await ASSETS.fetch(new Request(u));
 else { const body=['GET','HEAD'].includes(req.method)?undefined:await new Promise(ok=>{let b='';req.on('data',c=>b+=c);req.on('end',()=>ok(b))});
   r=await w.fetch(new Request(u,{method:req.method,headers:req.headers,body,redirect:'manual'}),{ASSETS},{waitUntil(){},passThroughOnException(){}}); }
 const h={};r.headers.forEach((v,k)=>h[k]=v);res.writeHead(r.status,h);res.end(Buffer.from(await r.arrayBuffer()));
}catch(e){res.writeHead(500);res.end(String(e.stack))}}).listen(Number(process.env.PORT||8787),()=>console.log('up'));
