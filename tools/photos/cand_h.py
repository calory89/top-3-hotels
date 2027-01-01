import json,time,urllib.request,re,unicodedata
UA={'User-Agent':'Mozilla/5.0 Chrome/130'}
def get(q):
  for k in range(4):
    try: return json.load(urllib.request.urlopen(urllib.request.Request('https://www.top3hotels.com/api/hphoto?'+q,headers=UA),timeout=40))
    except Exception as e: time.sleep(4);err=e
  return {'err':str(err)}
NC=lambda s:re.sub('[^a-z0-9]+',' ',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode()).strip()
