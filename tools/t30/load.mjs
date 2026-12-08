// T29.38: light load test of the local origin (Node, no k6 in this environment): N requests, C at a time
const B=process.env.BASE||'http://localhost:8787',paths=['/rome','/es/paris','/de/vienna','/country/italy','/lists/spa','/hotel/hotel-elide-rome','/pools/bordeaux','/fr/nice'];
const N=+process.argv[2]||400,C=+process.argv[3]||20;let i=0;const t=[];let err=0;const t0=Date.now();
async function w(){while(i<N){const p=paths[i++%paths.length];const s=performance.now();try{const r=await fetch(B+p);await r.arrayBuffer();if(r.status!==200)err++}catch(e){err++}t.push(performance.now()-s)}}
await Promise.all(Array.from({length:C},w));t.sort((a,b)=>a-b);const q=x=>Math.round(t[Math.floor(t.length*x)]);
const out={requests:N,concurrency:C,errors:err,seconds:(Date.now()-t0)/1000,rps:Math.round(N/((Date.now()-t0)/1000)),p50:q(.5),p95:q(.95),p99:q(.99),max:Math.round(t[t.length-1])};console.log(JSON.stringify(out));
