"""T32 (8-dic 07:15): cuenta enlaces de una página a ciudades y fichas. Uso: lk.py BASE path..."""
import re,sys,urllib.request
B=sys.argv[1]
cities=set(l.strip() for l in open('/tmp/claude-0/en.txt') if re.fullmatch(r'/[a-z0-9-]+',l.strip()))
def get(p):
  try: return urllib.request.urlopen(B+p,timeout=60).read().decode('utf8','replace')
  except Exception as e: return ''
for p in sys.argv[2:]:
  h=get(p); body=h.split('<main',1)[-1].split('</main>')[0] if '<main' in h else h
  hs=re.findall(r'href="([^"#?]+)',body)
  L=re.match(r'/(es|de|fr|it|pt|da)/',p); pre='/'+L.group(1) if L else ''
  c=[x for x in hs if x[len(pre):] in cities and x.startswith(pre)]
  f=[x for x in hs if '/hotel/' in x]
  print(f"{p}\tcities={len(set(c))}\tfichas={len(set(f))}\tlinks={len(hs)}")
