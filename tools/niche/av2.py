import json
src=open('rv.py').read().replace("out='rv.json'","out='rv_new.json'").replace("out='rv_new.json';","ids=list(json.load(open('rv_old.json')));out='rv_new.json';")
exec(src)
