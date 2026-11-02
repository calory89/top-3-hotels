"""Home v5 redesign (2-nov-2026). Run after build-home-v4.py. Idempotent.
- Simple hero: one city box + one big button, 6 popular cities, no dates/guests on screen.
- Order: hero, the three hotels, trust cards, how, map, destinations, band, press logos (bottom), footer.
- Injects work/home-v5.css + home-v5.js."""
import re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
H = ROOT / 'src' / 'generated' / 'home.html'
s = H.read_text()
MARK = 'home-v5-2026-11-02'
if MARK in s:
    print('already v5'); sys.exit(0)

def cut(start):
    global s
    i = s.find(start)
    if i < 0: raise SystemExit('missing ' + start)
    j = s.find('</section>', i) + len('</section>')
    block = s[i:j]; s = s[:i] + s[j:]
    return block

def one(old, new, label):
    global s
    n = s.count(old)
    if n != 1: raise SystemExit(f'anchor {label}: found {n}')
    s = s.replace(old, new)

press = cut('<section class="press"')
why = cut('<section class="why"')
# trust cards right after the hotels, press logos at the very bottom (just before the footer)
one('<section class="map-section"', why + '<section class="map-section"', 'map')
one('<footer class="v3">', press + '<footer class="v3">', 'footer')

# hero copy: plain words, one promise
s = re.sub(r'<div class="eyebrow">[^<]*</div>', '', s, count=1)
one('<h1 id="headline">Top 3 hotels <em>in every city.</em></h1>',
    '<h1 id="headline">The 3 best hotels <em>in any city.</em></h1>', 'h1')
s = re.sub(r'(<h1 id="headline">.*?</h1>)<p>[^<]*</p>',
           r'\1<p class="v5-sub">One cheap, one best value, one luxury. Real guest scores. You choose in 10 seconds.</p>', s, count=1, flags=re.S)
# big button next to the city box
one('<div class="suggestions" id="city-options" role="listbox" aria-label="Destinations" hidden></div></div>',
    '<div class="suggestions" id="city-options" role="listbox" aria-label="Destinations" hidden></div></div>'
    '<button type="button" class="v5-go" id="v5-go">Show the 3 hotels</button>', 'go')
# quick dates and the long foot lines go; fewer, clearer city chips
s = re.sub(r'<div class="v3-quick">.*?</div>', '', s, count=1, flags=re.S)
s = re.sub(r'<div id="date-help" class="hero-foot">.*?</div>', '', s, count=1, flags=re.S)
s = re.sub(r'<div class="hero-foot">1,295 destinations.*?</div>',
           '<ol class="v5-steps"><li><b>1</b>Type a city</li><li><b>2</b>See 3 hotels</li><li><b>3</b>Book on Booking.com</li></ol>', s, count=1, flags=re.S)
s = s.replace('<span>Some favourites:</span>', '<span>Popular:</span>', 1)

css = (ROOT / 'work' / 'home-v5.css').read_text()
js = (ROOT / 'work' / 'home-v5.js').read_text()
i = s.rfind('</style>'); s = s[:i] + f'/* {MARK} */\n{css}' + s[i:]
i = s.rfind('</body>'); s = s[:i] + f'<script>/* {MARK} */\n{js}</script>' + s[i:]
H.write_text(s); print('v5 applied')
