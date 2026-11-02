"""Home v4 patch (run after build-home-v2.py / build-ux.py). Idempotent.
Injects work/home-v4.css + home-v4.js and makes the hero go straight to the hotels (no calendar first)."""
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
H = ROOT / 'src' / 'generated' / 'home.html'
s = H.read_text()
MARK = 'home-v4-2026-11-02'
if MARK in s:
    print('already v4'); sys.exit(0)
css = (ROOT / 'work' / 'home-v4.css').read_text()
js = (ROOT / 'work' / 'home-v4.js').read_text()
old = "if(a&&b&&!(a.value&&b.value&&b.value>a.value)&&window.T3DP&&T3DP.openFor){T3DP.openFor(document.querySelector('.hero .search'),0)}else enter(true)}"
if s.count(old) != 1: raise SystemExit('anchor heroNext: found %d' % s.count(old))
s = s.replace(old, "enter(true)}")
i = s.rfind('</style>'); s = s[:i] + f'/* {MARK} */\n{css}' + s[i:]
i = s.rfind('</body>'); s = s[:i] + f'<script>/* {MARK} */\n{js}</script>' + s[i:]
H.write_text(s); print('v4 applied')
