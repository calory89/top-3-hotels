/* home-v5: one button does it all; picking a city always lands on the three hotels */
(function(){
  var dst=document.getElementById('destination'),go=document.getElementById('v5-go'),res=document.getElementById('results');
  if(!dst||!go)return;
  function nrm(x){return String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim()}
  function toResults(){if(!res)return;var y=res.getBoundingClientRect().top+scrollY-70;window.scrollTo({top:Math.max(0,y),behavior:'smooth'})}
  function find(q){q=nrm(String(q).split(',')[0]);if(!q||typeof DESTINATIONS==='undefined')return null;var best=null,sc=-1;
    DESTINATIONS.forEach(function(c){var n=nrm(c.city),a=(c.aliases||[]).map(nrm),s=n===q||a.indexOf(q)>=0?3:n.indexOf(q)===0?2:(n+' '+nrm(c.country)).indexOf(q)>=0?1:0;if(s&&(s>sc||(s===sc&&(c.p||0)>(best.p||0)))){sc=s;best=c}});return best}
  dst.placeholder='Type a city, e.g. Paris';var keep='';
  function clr(){if(dst.value&&/, /.test(dst.value)){keep=dst.value;dst.value=''}}
  dst.addEventListener('focus',clr);dst.addEventListener('click',clr);
  dst.addEventListener('blur',function(){setTimeout(function(){if(!dst.value.trim())dst.value=keep},250)});
  go.addEventListener('click',function(){
    var c=find(dst.value||keep),cur=(typeof currentCity!=='undefined')?currentCity:null;
    if(c&&c.id!==cur&&typeof renderCity==='function'){renderCity(c.id)}
    var o=document.getElementById('city-options');if(o)o.hidden=true;dst.setAttribute('aria-expanded','false');
    setTimeout(toResults,450);try{t3track('v5_go',{city:c?c.id:''})}catch(_){}
  });
  document.addEventListener('click',function(e){if(e.target.closest('#city-options .option')||e.target.closest('.hero .popular .city-chip:not([href])'))setTimeout(toResults,700)});
  dst.addEventListener('keydown',function(e){if(e.key==='Enter')setTimeout(toResults,700)});
})();
function cj(u,sid){try{if(/anrdoezrs\.net/.test(u))return u;var x=new URL(u);if(!/booking\.com$/.test(x.hostname))return u;x.searchParams.delete('aid');x.searchParams.delete('label');return 'https://www.anrdoezrs.net/click-101900239-17293132?sid='+sid+'&url='+encodeURIComponent(x.toString())}catch(_){return u}}
/* the whole hotel card (and its button) goes straight to the hotel on Booking.com, no in-between window */
(function(){var cards=document.getElementById('cards');if(!cards)return;
  cards.addEventListener('click',function(e){
    var art=e.target.closest('article');if(!art)return;
    var btn=e.target.closest('button,a,summary,details,input,select,label');
    if(btn&&!btn.matches('button.availability'))return;
    try{if(String(getSelection()).length>2)return}catch(_){}
    var a=art.querySelector('button.availability[data-hotel]');if(!a||typeof openHotel!=='function')return;
    e.preventDefault();e.stopImmediatePropagation();
    openHotel(Number(a.dataset.hotel));
    var bl=document.getElementById('booking-link'),dlg=document.getElementById('hotel-dialog');
    if(bl&&!bl.hidden&&bl.href){bl.href=cj(bl.href,'t3home');bl.click();if(dlg&&dlg.open)dlg.close()}
  },true);
})();
