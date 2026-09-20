const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('outputs/hosted/top3hotels.html','utf8');const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
const elements=new Map();
const el=id=>{if(!elements.has(id))elements.set(id,{id,value:({'trip-adults':'2','trip-rooms':'1','trip-children':'0'}[id]||''),innerHTML:'',textContent:'',hidden:false,attrs:{},listeners:{},classList:{add(){},remove(){}},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},removeAttribute(k){delete this.attrs[k]},addEventListener(k,v){this.listeners[k]=v},prepend(){},select(){},focus(){this.focused=true},showModal(){this.open=true},close(){this.open=false}});return elements.get(id)};
const storage=new Map();const ctx={console,Intl,Date,URL,Math,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},matchMedia:()=>({matches:true}),document:{getElementById:el,createElement:()=>el('new-position-map'),querySelectorAll:()=>[]}};

ctx.location={href:"https://www.top3hotels.com/top3hotels.html"};ctx.setTimeout=setTimeout;ctx.clearTimeout=clearTimeout;ctx.AbortController=AbortController;
let calls=[],delays=new Map(),fail=false;
ctx.fetch=async(url)=>{const path=new URL(url).pathname;calls.push(path);if(delays.has(path))await delays.get(path);if(fail)throw Error('offline');return {ok:true,json:async()=>JSON.parse(fs.readFileSync('outputs/hosted'+path,'utf8'))};};
vm.createContext(ctx);vm.runInContext(script,ctx);
(async()=>{
assert.equal(calls.length,0,'First render must not fetch catalogue');
assert.equal(vm.runInContext('Object.keys(HOTELS).length',ctx),1);
assert.equal((el('cards').innerHTML.match(/<article /g)||[]).length,3);
const cities=vm.runInContext('DESTINATIONS',ctx);
const a=cities.find(c=>c.id==='bali-indonesia')||cities.find(c=>c.id!=='rome');
await vm.runInContext(`renderCity(${JSON.stringify(a.id)})`,ctx);
assert.equal(vm.runInContext('currentCity',ctx),a.id);
assert.equal((el('cards').innerHTML.match(/<article /g)||[]).length,3);
const n=calls.length;await vm.runInContext(`renderCity(${JSON.stringify(a.id)})`,ctx);assert.equal(calls.length,n,'Repeat must use memory cache');
let b=cities.find(c=>!vm.runInContext(`!!HOTELS[${JSON.stringify(c.id)}]`,ctx));
let release;delays.set(b.file,new Promise(r=>release=r));
const pending=vm.runInContext(`renderCity(${JSON.stringify(b.id)})`,ctx);await vm.runInContext("renderCity('rome')",ctx);release();await pending;
assert.equal(vm.runInContext('currentCity',ctx),'rome','Stale response must not overwrite latest selection');
b=cities.find(c=>!vm.runInContext(`!!HOTELS[${JSON.stringify(c.id)}]`,ctx));fail=true;
await vm.runInContext(`renderCity(${JSON.stringify(b.id)})`,ctx);
assert.equal(vm.runInContext('currentCity',ctx),'rome');assert.equal(el('catalogue-retry').hidden,false);assert.equal(el('cards').attrs['aria-busy'],undefined);
fail=false;await el('catalogue-retry').listeners.click();await new Promise(r=>setTimeout(r,5));
assert.equal(vm.runInContext('currentCity',ctx),b.id);
for(const c of cities){await vm.runInContext(`renderCity(${JSON.stringify(c.id)})`,ctx);assert.equal(vm.runInContext('currentCity',ctx),c.id);assert.equal((el('cards').innerHTML.match(/<article /g)||[]).length,3);}
vm.runInContext("toggleSaved('rome:'+HOTELS.rome.hotels[0].id)",ctx);assert(el('saved-list').innerHTML.includes('View city'));
console.log('PASS: all '+cities.length+' destinations; no startup fetch; cached revisits; selection races; network failure and retry; favorites; three cards per city.');
})().catch(e=>{console.error(e);process.exitCode=1;});
