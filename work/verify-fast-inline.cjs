const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('outputs/hosted/top3hotels.html','utf8');const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
const elements=new Map();
const el=id=>{if(!elements.has(id))elements.set(id,{id,value:({'trip-adults':'2','trip-rooms':'1','trip-children':'0'}[id]||''),innerHTML:'',textContent:'',hidden:false,attrs:{},listeners:{},classList:{add(){},remove(){}},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},removeAttribute(k){delete this.attrs[k]},addEventListener(k,v){this.listeners[k]=v},prepend(){},select(){},focus(){this.focused=true},showModal(){this.open=true},close(){this.open=false}});return elements.get(id)};
const storage=new Map();const ctx={console,Intl,Date,URL,Math,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},matchMedia:()=>({matches:true}),document:{getElementById:el,createElement:()=>el('new-position-map'),querySelectorAll:()=>[]}};

for(const m of html.matchAll(/<script type="application\/json" id="([^"]+)">([\s\S]*?)<\/script>/g))el(m[1]).textContent=m[2];
vm.createContext(ctx);vm.runInContext(script,ctx);
assert.equal(vm.runInContext('Object.keys(HOTELS).length',ctx),1,'Only Rome is decoded at startup');
assert.equal(vm.runInContext('catalogueDictionary',ctx),null,'Dictionary is not parsed at startup');
const source=fs.readFileSync('outputs/top3hotels-index.html','utf8');
const original=JSON.parse(source.match(/const HOTELS=(.*);/)[1]);
for(const [id,c] of Object.entries(original)){
 vm.runInContext(`renderCity(${JSON.stringify(id)})`,ctx);
 assert.equal((el('cards').innerHTML.match(/<article /g)||[]).length,3);
 assert.deepStrictEqual(JSON.parse(vm.runInContext(`JSON.stringify(HOTELS[${JSON.stringify(id)}])`,ctx)),c,'Lossless unpack '+id);
}
vm.runInContext("renderCity('rome'); toggleSaved('rome:'+HOTELS.rome.hotels[0].id); renderCity('bali-indonesia')",ctx);
assert(el('saved-list').innerHTML.includes(original.rome.hotels[0].name));
assert(el('comparison-content').innerHTML.includes('Suka Beach Inn'));
vm.runInContext("$('trip-rooms').value='2';$('trip-rooms').listeners.change();openHotel(0)",ctx);
assert.equal(new URL(el('booking-link').href).searchParams.get('group_adults'),'4');
console.log('PASS: lossless equality of all '+Object.keys(original).length+' destinations; only three startup hotels; no catalogue network requests; favorites; comparison; guests and booking.');

// Exercise selections made while the streamed catalogue has not arrived yet.
const loadingEvents=[];const realGet=ctx.document.getElementById;
vm.runInContext("delete HOTELS['bali-indonesia']",ctx);
ctx.document.getElementById=id=>id==='catalogue-bali-indonesia'?null:realGet(id);
ctx.document.addEventListener=(name,fn)=>loadingEvents.push(fn);
vm.runInContext("renderCity('bali-indonesia');renderCity('rome')",ctx);
ctx.document.getElementById=realGet;loadingEvents.forEach(fn=>fn());
assert.equal(vm.runInContext('currentCity',ctx),'rome','Late catalogue must not override the latest city');
loadingEvents.length=0;ctx.document.getElementById=id=>id==='catalogue-bali-indonesia'?null:realGet(id);
vm.runInContext("renderCity('bali-indonesia')",ctx);ctx.document.getElementById=realGet;loadingEvents.forEach(fn=>fn());
assert.equal(vm.runInContext('currentCity',ctx),'bali-indonesia');
console.log('PASS: selection during streaming and stale-selection protection.');
