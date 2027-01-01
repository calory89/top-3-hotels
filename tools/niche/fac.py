import sys,json;from scan import *
top=json.load(open('top.json'));by={c['slug']:c for c in C}
for name,ids in [x.split('=') for x in sys.argv[1:]]:
    run(f'f_{name}.json',[(s,f"near=1&fac={ids}&la={ll(by[s])[0]:.3f}&lo={ll(by[s])[1]:.3f}") for s in top])
