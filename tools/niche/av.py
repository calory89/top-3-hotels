import json,re,os
src=open('rv.py').read().replace("out='rv.json'","out='rv_new.json'")
exec(src)
