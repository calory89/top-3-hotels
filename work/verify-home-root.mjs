import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import assert from 'node:assert/strict';
const html=readFileSync('outputs/hosted/top3hotels.html','utf8');
let source=readFileSync('work/server-home.ts','utf8').replace(/^import .*;\n/gm,'');
const fixture='data:text/javascript;base64,'+Buffer.from('export default '+JSON.stringify(html)).toString('base64');
source=source.replace("import('./generated/home.html?raw')",'import('+JSON.stringify(fixture)+')');
source=source.replace('import("@tanstack/react-start/server-entry")','Promise.resolve({default:{fetch:()=>new Response("other-route",{status:202})}})');
source='const consumeLastCapturedError=()=>null;const renderErrorPage=()=>"error";\n'+source;
const code=stripTypeScriptTypes(source);const server=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default;
for(const method of ['GET','HEAD']){
 const response=await server.fetch(new Request('https://www.top3hotels.com/?utm_source=test',{method}),{},{});
 assert.equal(response.status,200);assert.equal(response.headers.get('location'),null);
 assert.equal(response.headers.get('content-type'),'text/html; charset=utf-8');
 assert.equal(await response.text(),method==='HEAD'?'':html);
 const legacy=await server.fetch(new Request('https://www.top3hotels.com/top3hotels.html?utm_source=test',{method}),{},{});
 assert.equal(legacy.status,301);assert.equal(legacy.headers.get('location'),'https://www.top3hotels.com/?utm_source=test');assert.equal(await legacy.text(),'');
}
const other=await server.fetch(new Request('https://www.top3hotels.com/other'),{},{});
assert.equal(other.status,202);assert.equal(await other.text(),'other-route');
assert(html.includes('premium-home-2026-09-21'));assert(html.includes('rel="canonical" href="https://www.top3hotels.com/"'));
console.log('PASS: root serves exact HTML with 200 and no redirect; HEAD is empty; legacy redirects once preserving query; other routes retained; canonical and design marker correct.');
