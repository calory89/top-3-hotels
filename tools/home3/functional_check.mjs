import puppeteer from '/tmp/claude-0/-home-claude/622c4c00-e0ff-5572-beee-05865b6a04b2/scratchpad/lh/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const b=await puppeteer.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--no-sandbox','--headless=new']});
const base=process.argv[2]||'http://localhost:8099';
const p=await b.newPage();await p.setViewport({width:1300,height:900});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base+'/',{waitUntil:'load'});await new Promise(r=>setTimeout(r,1500));
const s=x=>new Promise(r=>setTimeout(r,x));
console.log('init',await p.evaluate(()=>[DESTINATIONS.length,currentCity,document.querySelectorAll('img[data-t3src]').length,[...document.querySelectorAll('#cards a[href*=anrdoezrs]')].slice(0,1).map(a=>decodeURIComponent(a.href).match(/checkin=[^&]*&checkout=[^&]*/)+' '+(decodeURIComponent(a.href).match(/lang=[^&]*/)||''))]));
await p.click('#destination');await s(1500);
console.log('after focus',await p.evaluate(()=>[DESTINATIONS.length,hotelIndex.size,Object.keys(SLUGS).length]));
await p.keyboard.type('Kyoto');await s(800);
console.log('options',await p.evaluate(()=>[...document.querySelectorAll('#city-options .option span')].slice(0,3).map(e=>e.textContent)));
await p.keyboard.press('Enter');await s(3000);
console.log('city',await p.evaluate(()=>[currentCity,document.getElementById('city-title').textContent,document.querySelectorAll('#cards article').length,location.search,(document.getElementById('city-page-link')||{}).href]));
// near-you / unknown city via renderCity
await p.goto(base+'/?city=kyoto',{waitUntil:'load'});await s(3000);
console.log('deeplink',await p.evaluate(()=>[currentCity,DESTINATIONS.length,document.querySelectorAll('#cards article').length]));
// save hotel then reload
await p.goto(base+'/',{waitUntil:'load'});await s(1500);
await p.evaluate(()=>document.querySelector('[data-save]').click());await s(500);
await p.reload({waitUntil:'load'});await s(2500);
console.log('saved',await p.evaluate(()=>[savedHotels.size,document.getElementById('saved-toggle').textContent,document.querySelectorAll('#saved-list li strong').length,(window.__T3D||{}).full]));
await p.evaluate(()=>{localStorage.clear()});
// currency / lang links
console.log('links',await p.evaluate(()=>[[...document.querySelectorAll('a[hreflang],a[href^="/es"],a[href^="/de"]')].slice(0,7).map(a=>a.getAttribute('href')).join(' '),!!document.querySelector('[data-currency],select[id*=cur],#t3-cur,.cur')]));
console.log('errs',errs);await b.close();
