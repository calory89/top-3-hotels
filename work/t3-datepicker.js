/* Top3Hotels range date picker: one sheet for check-in + check-out, replaces the native date pickers.
   The real <input type=date> fields stay in the DOM (hidden) so every existing handler keeps working. */
(function () {
  if (window.T3DP) return;
  var L = (document.documentElement.lang || 'en').slice(0, 2);
  var TX = {
    en: { add: 'Add date', ci: 'Check in', co: 'Check out', n1: 'night', n: 'nights', clear: 'Clear', done: 'Done', pickCo: 'Now pick your check-out', pickCi: 'Pick your check-in', max: 'Max. 30 nights' },
    es: { add: 'Elegir fecha', ci: 'Entrada', co: 'Salida', n1: 'noche', n: 'noches', clear: 'Borrar', done: 'Listo', pickCo: 'Ahora elige la salida', pickCi: 'Elige la entrada', max: 'Máx. 30 noches' },
    de: { add: 'Datum wählen', ci: 'Anreise', co: 'Abreise', n1: 'Nacht', n: 'Nächte', clear: 'Löschen', done: 'Fertig', pickCo: 'Jetzt Abreise wählen', pickCi: 'Anreise wählen', max: 'Max. 30 Nächte' },
    fr: { add: 'Choisir', ci: 'Arrivée', co: 'Départ', n1: 'nuit', n: 'nuits', clear: 'Effacer', done: 'OK', pickCo: 'Choisissez le départ', pickCi: "Choisissez l'arrivée", max: '30 nuits max.' },
    it: { add: 'Scegli data', ci: 'Arrivo', co: 'Partenza', n1: 'notte', n: 'notti', clear: 'Cancella', done: 'Fatto', pickCo: 'Ora scegli la partenza', pickCi: "Scegli l'arrivo", max: 'Max 30 notti' },
    pt: { add: 'Escolher', ci: 'Entrada', co: 'Saída', n1: 'noite', n: 'noites', clear: 'Limpar', done: 'Pronto', pickCo: 'Agora escolha a saída', pickCi: 'Escolha a entrada', max: 'Máx. 30 noites' },
    da: { add: 'Vælg dato', ci: 'Indtjekning', co: 'Udtjekning', n1: 'nat', n: 'nætter', clear: 'Ryd', done: 'Færdig', pickCo: 'Vælg nu udtjekning', pickCi: 'Vælg indtjekning', max: 'Maks. 30 nætter' }
  };
  var t = TX[L] || TX.en;
  var loc = document.documentElement.lang || 'en';
  var DAY = 864e5;
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parse(s) { if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function nights(a, b) { return Math.round((b - a) / DAY); }
  var fmtShort = new Intl.DateTimeFormat(loc, { weekday: 'short', day: 'numeric', month: 'short' });
  var fmtMonth = new Intl.DateTimeFormat(loc, { month: 'long', year: 'numeric' });
  var wk = []; for (var i = 0; i < 7; i++) wk.push(new Intl.DateTimeFormat(loc, { weekday: 'narrow' }).format(new Date(2024, 0, 1 + i)));
  function fire(el) { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }

  /* sheet */
  var sh, st = {};
  function build() {
    sh = document.createElement('div'); sh.className = 't3dp'; sh.hidden = true;
    sh.innerHTML = '<div class="t3dp-bd" data-x></div><div class="t3dp-p" role="dialog" aria-modal="true" aria-label="' + t.ci + ' / ' + t.co + '">' +
      '<div class="t3dp-h"><button type="button" class="t3dp-s" data-s="0"><small>' + t.ci + '</small><b></b></button><span class="t3dp-ar">→</span><button type="button" class="t3dp-s" data-s="1"><small>' + t.co + '</small><b></b></button><button type="button" class="t3dp-c" data-x aria-label="Close">✕</button></div>' +
      '<p class="t3dp-hint" aria-live="polite"></p><div class="t3dp-wk"></div><div class="t3dp-nav"><button type="button" data-m="-1" aria-label="Previous month">‹</button><button type="button" data-m="1" aria-label="Next month">›</button></div><div class="t3dp-ms"></div>' +
      '<div class="t3dp-f"><button type="button" class="t3dp-clr">' + t.clear + '</button><span class="t3dp-n"></span><button type="button" class="t3dp-ok">' + t.done + '</button></div></div>';
    document.body.appendChild(sh);
    sh.querySelector('.t3dp-wk').innerHTML = wk.map(function (w) { return '<span>' + w + '</span>'; }).join('');
    sh.addEventListener('click', function (e) {
      var x = e.target.closest('[data-x]'); if (x) return close();
      var d = e.target.closest('button[data-d]'); if (d && !d.disabled) return pick(parse(d.dataset.d));
      var m = e.target.closest('[data-m]'); if (m) { st.off = Math.max(0, st.off + (+m.dataset.m)); return render(); }
      var s = e.target.closest('[data-s]'); if (s) { st.phase = +s.dataset.s; if (st.phase === 0) { } return render(); }
      if (e.target.closest('.t3dp-clr')) { st.a = st.b = null; st.phase = 0; return render(); }
      if (e.target.closest('.t3dp-ok')) return apply(true);
    });
    sh.addEventListener('mouseover', function (e) { var d = e.target.closest('button[data-d]'); if (d && st.phase === 1 && st.a) { st.hov = parse(d.dataset.d); paint(); } });
    document.addEventListener('keydown', function (e) { if (!sh.hidden && e.key === 'Escape') close(); });
  }
  function monthHTML(y, m) {
    var first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), td = today(), h = '';
    for (var i = 0; i < lead; i++) h += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var dt = new Date(y, m, d), k = iso(dt), dis = dt < td || (st.phase === 1 && st.a && dt > st.a && nights(st.a, dt) > 30);
      h += '<button type="button" data-d="' + k + '"' + (dis ? ' disabled' : '') + (+dt === +td ? ' class="td"' : '') + ' aria-label="' + fmtShort.format(dt) + '">' + d + '</button>';
    }
    return '<div class="t3dp-m"><h4>' + fmtMonth.format(first) + '</h4><div class="t3dp-g">' + h + '</div></div>';
  }
  function render() {
    var base = today(), many = matchMedia('(max-width: 720px)').matches, n = many ? 12 : 2, h = '';
    for (var i = 0; i < n; i++) { var dm = new Date(base.getFullYear(), base.getMonth() + (many ? 0 : st.off) + i, 1); h += monthHTML(dm.getFullYear(), dm.getMonth()); }
    var ms = sh.querySelector('.t3dp-ms'); ms.innerHTML = h;
    sh.querySelector('.t3dp-nav').hidden = true;
    if (!many) {
      var hs = ms.querySelectorAll('.t3dp-m h4');
      hs[0].insertAdjacentHTML('afterbegin', '<button type="button" class="t3dp-mv l" data-m="-1" aria-label="Previous month"' + (st.off <= 0 ? ' disabled' : '') + '>‹</button>');
      hs[hs.length - 1].insertAdjacentHTML('beforeend', '<button type="button" class="t3dp-mv r" data-m="1" aria-label="Next month">›</button>');
    }
    paint();
  }
  function paint() {
    var a = st.a, b = st.b || (st.phase === 1 && a && st.hov && st.hov > a ? st.hov : null);
    sh.querySelectorAll('button[data-d]').forEach(function (el) {
      var d = parse(el.dataset.d), on = a && +d === +a, off = b && +d === +b;
      el.classList.toggle('a', !!on); el.classList.toggle('b', !!off); el.classList.toggle('lone', !!(on && !b));
      el.classList.toggle('in', !!(a && b && d > a && d < b));
      el.classList.toggle('pv', !!(a && !st.b && b && d > a && d <= b));
    });
    var s = sh.querySelectorAll('.t3dp-s');
    s[0].querySelector('b').textContent = st.a ? fmtShort.format(st.a) : t.add;
    s[1].querySelector('b').textContent = st.b ? fmtShort.format(st.b) : t.add;
    s[0].classList.toggle('on', st.phase === 0); s[1].classList.toggle('on', st.phase === 1);
    var nn = st.a && st.b ? nights(st.a, st.b) : 0;
    sh.querySelector('.t3dp-n').textContent = nn ? nn + ' ' + (nn === 1 ? t.n1 : t.n) : '';
    sh.querySelector('.t3dp-hint').textContent = st.phase === 1 && st.a && !st.b ? t.pickCo + ' · ' + t.max : (!st.a ? t.pickCi : '');
    sh.querySelector('.t3dp-ok').disabled = !(st.a && st.b);
  }
  function pick(d) {
    if (st.phase === 0 || !st.a || d <= st.a) { st.a = d; st.b = null; st.phase = 1; st.hov = null; render(); return; }
    st.b = d; st.hov = null; paint();
    apply(false); setTimeout(close, 260);
  }
  function apply(andClose) {
    if (!st.a || !st.b || !st.pair) return;
    var ci = st.pair.ci, co = st.pair.co;
    ci.value = iso(st.a); fire(ci);
    co.value = iso(st.b); fire(co);
    sync(st.pair);
    try { document.dispatchEvent(new CustomEvent('t3:dates', { detail: { root: st.pair.root, ci: ci.value, co: co.value } })); } catch (_) {}
    if (andClose) close();
  }
  function open(pair, phase) {
    if (!sh) build();
    st.pair = pair; st.a = parse(pair.ci.value); st.b = parse(pair.co.value);
    if (st.a && st.a < today()) { st.a = st.b = null; }
    st.phase = phase === 1 && st.a ? 1 : 0; if (st.phase === 0) { } st.off = 0; st.hov = null;
    if (st.a) { var td = today(); st.off = Math.max(0, (st.a.getFullYear() - td.getFullYear()) * 12 + st.a.getMonth() - td.getMonth()); }
    sh.hidden = false; document.documentElement.classList.add('t3dp-open');
    render();
    if (matchMedia('(max-width: 720px)').matches && st.a) {
      var el = sh.querySelector('[data-d="' + iso(st.a) + '"]'); if (el) { var m = el.closest('.t3dp-m'); if (m) m.scrollIntoView({ block: 'start' }); }
    } else sh.querySelector('.t3dp-ms').scrollTop = 0;
  }
  function close() { if (!sh) return; sh.hidden = true; document.documentElement.classList.remove('t3dp-open'); }

  /* attach to every check-in/check-out pair */
  function label(el) { var d = parse(el.value); return d ? fmtShort.format(d) : t.add; }
  function sync(pair) { pair.bi.textContent = label(pair.ci); pair.bo.textContent = label(pair.co); pair.bi.classList.toggle('empty', !pair.ci.value); pair.bo.classList.toggle('empty', !pair.co.value); }
  function q(root, k) { return root.querySelector('#' + k + ',[name=' + k + '],[data-sync=' + k + ']'); }
  function attach(root) {
    var ci = q(root, 'checkin'), co = q(root, 'checkout');
    if (!ci || !co || ci.dataset.t3dp || ci.type !== 'date') return;
    var pair = { ci: ci, co: co, root: root }; root.__t3pair = pair;
    [ci, co].forEach(function (inp, k) {
      inp.dataset.t3dp = '1'; inp.classList.add('t3dp-real'); inp.style.display = 'none'; inp.tabIndex = -1; inp.setAttribute('aria-hidden', 'true');
      var b = document.createElement('button'); b.type = 'button'; b.className = 't3dp-btn';
      b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-label', k ? t.co : t.ci);
      inp.insertAdjacentElement('afterend', b);
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(pair, k); });
      inp.addEventListener('change', function () { sync(pair); }); inp.addEventListener('input', function () { sync(pair); });
      if (k) pair.bo = b; else pair.bi = b;
    });
    var lab = root.querySelectorAll('label[for="checkin"],label[for="checkout"]');
    lab.forEach(function (l) { l.addEventListener('click', function (e) { e.preventDefault(); open(pair, l.getAttribute('for') === 'checkout' ? 1 : 0); }); });
    sync(pair);
    setInterval(function () { sync(pair); }, 1500);
  }
  function scan() { document.querySelectorAll('.search,.t3-citybar,form').forEach(attach); }
  window.T3DP = { scan: scan, open: open, openFor: function (root, ph) { scan(); if (root && root.__t3pair) open(root.__t3pair, ph || 0); } };
  var hero = document.querySelector('.hero');
  if (hero && document.querySelector('.hero .search') && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { document.body.classList.toggle('t3-herovis', es[0].isIntersecting); }, { threshold: 0.15 }).observe(hero);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  new MutationObserver(function () { clearTimeout(scan.t); scan.t = setTimeout(scan, 120); }).observe(document.documentElement, { childList: true, subtree: true });
})();
