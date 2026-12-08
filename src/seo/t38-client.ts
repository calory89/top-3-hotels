// T38 (8-dic-2026): client helpers of the travel tools, kept in a module without imports so the bundle can evaluate it first.
/* ---------- client helpers (T38.17, T38.37, T38.41, T38.43, T38.44, T38.39)
// T38.41 shortcut: Alt+Shift+F puts the focus on the tool's first field (with a modifier, so it never fires while typing; "/" stays the site's city search). ---------- */
// Location is asked only on click and only used in the browser to find the nearest covered city from /api/map.json; nothing is sent or stored.
// Usage measurement: one t3track("tool_use", {tool}) event per form sent, through the site's consent-gated tracker; no cookie is set by the tools.
export const JS38 = `(function(){var d=document;function T(e,p){try{window.t3track&&t3track(e,p)}catch(_){}}
d.addEventListener('submit',function(e){var f=e.target;if(f&&f.closest&&f.closest('.t19'))T('tool_use',{tool:location.pathname.replace(/^\\/(es|de|fr|it|pt|da)(?=\\/)/,'')})},true);
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-print38],[data-share38],.t38tip>button,[data-geo38]');if(!b)return;
if(b.hasAttribute('data-print38')){window.print();return}
if(b.hasAttribute('data-share38')){var u=b.getAttribute('data-share38'),st=d.getElementById('t38st');if(navigator.share){navigator.share({title:d.title,url:u}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){if(st)st.textContent=b.getAttribute('data-copied');b.textContent='✓ '+b.getAttribute('data-copied')})}return}
if(b.parentNode.classList.contains('t38tip')){b.parentNode.classList.add('on');return}
if(b.hasAttribute('data-geo38')){var inp=b.form&&b.form.querySelector('input[name='+b.getAttribute('data-geo38')+']');if(!navigator.geolocation||!inp)return;b.disabled=true;navigator.geolocation.getCurrentPosition(function(p){fetch('/api/map.json').then(function(r){return r.json()}).then(function(rs){var la=p.coords.latitude,lo=p.coords.longitude,best=null,bd=1e9;rs.forEach(function(c){var x=(c[4]-lo)*Math.cos((la+c[3])*Math.PI/360),y=c[3]-la,dd=x*x+y*y;if(dd<bd){bd=dd;best=c}});if(best){inp.value=best[1];inp.focus()}b.disabled=false}).catch(function(){b.disabled=false})},function(){b.disabled=false;alert(b.getAttribute('data-err'))},{maximumAge:600000,timeout:10000})}});
d.addEventListener('keydown',function(e){if(e.key==='Escape'){var o=d.querySelector('.t38tip.on');if(o){o.classList.remove('on')}return}
var a=d.activeElement,tg=a&&a.tagName;if(e.altKey&&e.shiftKey&&(e.code==='KeyF'||e.key==='F'||e.key==='f')){var f=d.querySelector('.t19 form input:not([type=hidden]),.t19 form select');if(f){e.preventDefault();f.focus()}}});
d.querySelectorAll('.t38tip').forEach(function(s){s.addEventListener('mouseenter',function(){s.classList.add('on')});s.addEventListener('mouseleave',function(){if(!s.contains(d.activeElement))s.classList.remove('on')});s.addEventListener('focusin',function(){s.classList.add('on')});s.addEventListener('focusout',function(){s.classList.remove('on')})});
d.querySelectorAll('[data-geo38]').forEach(function(b){if(navigator.geolocation)b.hidden=false});
var gf=d.querySelector('.t19 form input[name=from]');if(gf&&navigator.geolocation&&!d.querySelector('[data-geo38]')){var gb=d.createElement('button');gb.type='button';gb.className='btn ghost';gb.setAttribute('data-geo38','from');gb.setAttribute('data-err','Location not available');gb.textContent='📍 '+(d.documentElement.lang.indexOf('es')===0?'Usar mi ubicación':'Use my location');gf.parentNode.parentNode.insertBefore(gb,gf.parentNode.nextSibling)}})();`;

