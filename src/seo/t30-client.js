/* Tanda 30 (ronda 2, 8-dic-2026): conversion and trust in the click. Nothing is stored or sent by this script.
   T30.4 Booking.com opens in the currency the visitor chose on the page (or the one the page guessed from the browser
         language, the same one the prices are painted in); the language already matches the page.
   T30.42 a pressed Booking button says it is opening (aria-busy) until the new tab or page takes over. */
(function(){
var OK=/^(EUR|GBP|USD|DKK|SEK|NOK|CHF)$/;
function cur(){var c=null;try{c=JSON.parse(localStorage.getItem('t3-cur')||'null')}catch(_){try{c=localStorage.getItem('t3-cur')}catch(__){}}
 if(c&&OK.test(c))return c;var l=(navigator.language||'').toLowerCase();
 if(/-gb$/.test(l))return'GBP';if(/-us$/.test(l))return'USD';if(/^da/.test(l))return'DKK';if(/^sv/.test(l))return'SEK';if(/^(nb|nn|no)/.test(l))return'NOK';if(/-ch$/.test(l))return'CHF';return'EUR'}
function fix(a){try{var u=new URL(a.href),c=cur();
 if(/(^|\.)anrdoezrs\.net$/.test(u.hostname)){var inner=u.searchParams.get('url');if(!inner)return;var b=new URL(inner);if(!/(^|\.)booking\.com$/.test(b.hostname)||b.searchParams.get('selected_currency')===c)return;b.searchParams.set('selected_currency',c);u.searchParams.set('url',b.toString());a.href=u.toString()}
 else if(/(^|\.)booking\.com$/.test(u.hostname)&&u.searchParams.get('selected_currency')!==c){u.searchParams.set('selected_currency',c);a.href=u.toString()}}catch(_){}}
function on(e){var a=e.target&&e.target.closest?e.target.closest('a[href*="anrdoezrs.net"],a[href*="booking.com"]'):null;if(!a)return;fix(a);
 if(e.type==='click'&&a.classList.contains('btn')&&!a.hasAttribute('aria-busy')){a.setAttribute('aria-busy','true');a.classList.add('t30go');setTimeout(function(){a.removeAttribute('aria-busy');a.classList.remove('t30go')},2500)}}
['mousedown','touchstart','keydown','click'].forEach(function(t){document.addEventListener(t,on,{capture:true,passive:true})});
addEventListener('pageshow',function(){[].forEach.call(document.querySelectorAll('.t30go'),function(a){a.removeAttribute('aria-busy');a.classList.remove('t30go')})});
})();
