/* home-v4: hotels first, extras after; dates are not shown or remembered */
(function(){
  try{localStorage.removeItem('t3-plan')}catch(_){}
  var res=document.getElementById('results'),cards=document.getElementById('cards');
  if(res&&cards){var note=document.getElementById('listing-note'),anchor=note||cards;
    ['.decision-toolbar','#comparison','#saved-panel','#share-panel','#v2-filters','#v2-filter-note'].forEach(function(s){var n=res.querySelector(s);if(n&&anchor.parentNode===res){res.insertBefore(n,anchor.nextSibling);anchor=n}})}
})();
(function(){var c=document.getElementById('cards');if(!c||document.querySelector('.t3-pricenote'))return;
  var es=/^\/es(\/|$)/.test(location.pathname)||document.documentElement.lang==='es';
  var p=document.createElement('p');p.className='t3-pricenote';
  p.textContent=es?'Precios aproximados por noche según Booking.com. Confirma el precio final al reservar.':'Approximate nightly prices from Booking.com. Confirm the final price when you book.';
  c.parentNode.insertBefore(p,c.nextSibling)})();
/* mobile carousel: container follows the height of the card in view, so no blank gap under shorter cards */
(function(){var c=document.getElementById('cards');if(!c)return;var mq=matchMedia('(max-width:760px)');
  function fit(){if(!mq.matches){c.style.height='';return}var a=[].slice.call(c.querySelectorAll('article'));if(!a.length)return;
    var x=c.scrollLeft,best=a[0],d=1e9;a.forEach(function(e){var k=Math.abs(e.offsetLeft-c.offsetLeft-x);if(k<d){d=k;best=e}});c.style.height=(best.offsetHeight+12)+'px'}
  var t;c.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(fit,120)},{passive:true});
  new MutationObserver(function(){setTimeout(fit,60)}).observe(c,{childList:true});addEventListener('resize',fit);c.addEventListener('toggle',fit,true);setTimeout(fit,300)})();
