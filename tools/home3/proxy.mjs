import http from 'http';import fs from 'fs';import zlib from 'zlib';
const ORIG='https://www.top3hotels.com';
http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://x');const local='./site'+(u.pathname==='/'?'/index.html':u.pathname);
 let body,ct;
 if(fs.existsSync(local)&&fs.statSync(local).isFile()){body=fs.readFileSync(local);ct=local.endsWith('.html')?'text/html; charset=utf-8':local.endsWith('.js')?'application/javascript':local.endsWith('.json')?'application/json':local.endsWith('.css')?'text/css':'application/octet-stream';}
 else{const r=await fetch(ORIG+req.url,{headers:{'user-agent':'Mozilla/5.0'}});body=Buffer.from(await r.arrayBuffer());ct=r.headers.get('content-type')||'';res.setHeader('access-control-allow-origin','*');}
 res.setHeader('content-type',ct);res.setHeader('cache-control','no-store');
 if(/text|javascript|json|css|svg/.test(ct)){res.setHeader('content-encoding','gzip');body=zlib.gzipSync(body)}
 res.end(body)}catch(e){res.statusCode=500;res.end(String(e))}}).listen(8099);
