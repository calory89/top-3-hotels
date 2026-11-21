# claude-ops job: deploy top3-live (g100) + KV data + cron, then verify. Old script kept in out/g100/worker_raw.bin for rollback.
import os, json, urllib.request, uuid, time, random
A=os.environ['CLOUDFLARE_ACCOUNT_ID']; T=os.environ['CLOUDFLARE_API_TOKEN']; NS='2e68901d7b41436a913a7e4ac6046855'; ZONE='bf8241246cd3c20bc44724eba3aba45b'
def cf(path, method='GET', data=None, ct=None):
    h={'Authorization':'Bearer '+T}
    if ct: h['Content-Type']=ct
    r=urllib.request.urlopen(urllib.request.Request('https://api.cloudflare.com/client/v4'+path, data=data, method=method, headers=h), timeout=180)
    b=r.read()
    try: return json.loads(b)
    except Exception: return b
D='data/g100/'
if os.path.exists(D+'gdata.json'):
    r=cf(f'/accounts/{A}/storage/kv/namespaces/{NS}/values/g%2Fdata', 'PUT', open(D+'gdata.json','rb').read())
    print('kv g/data', r.get('success') if isinstance(r,dict) else r[:200])
if os.path.exists(D+'worker.js'):
    code=open(D+'worker.js','rb').read(); bd='----t3'+uuid.uuid4().hex
    meta={'main_module':'worker.js','compatibility_date':'2026-10-01','keep_bindings':['secret_text','plain_text'],'bindings':[{'type':'kv_namespace','name':'T3KV','namespace_id':NS}]}
    body=(f'--{bd}\r\nContent-Disposition: form-data; name="metadata"\r\nContent-Type: application/json\r\n\r\n'+json.dumps(meta)+f'\r\n--{bd}\r\nContent-Disposition: form-data; name="worker.js"; filename="worker.js"\r\nContent-Type: application/javascript+module\r\n\r\n').encode()+code+f'\r\n--{bd}--\r\n'.encode()
    r=cf(f'/accounts/{A}/workers/scripts/top3-live','PUT',body,'multipart/form-data; boundary='+bd)
    print('script', r.get('success'), r.get('errors'), (r.get('result') or {}).get('etag'))
    r=cf(f'/accounts/{A}/workers/scripts/top3-live/schedules','PUT',json.dumps([{'cron':'*/30 * * * *'}]).encode(),'application/json')
    print('schedules', r.get('success'), r.get('result'), r.get('errors'))
s=cf(f'/accounts/{A}/workers/scripts/top3-live/settings')['result']
print('bindings', [(x['name'],x['type']) for x in s.get('bindings',[])])
if os.path.exists(D+'purge'):
    print('purge', cf(f'/zones/{ZONE}/purge_cache','POST',json.dumps({'purge_everything':True}).encode(),'application/json').get('success'))
time.sleep(5)
UA={'User-Agent':'Mozilla/5.0 claude-ops check'}
for p in open(D+'check.txt').read().split():
    u='https://www.top3hotels.com'+p+('&' if '?' in p else '?')+'cb='+str(random.randint(1,10**9))
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60); b=r.read().decode('utf-8','replace')
        import re; t=re.search(r'<title>(.*?)</title>',b,re.S)
        print(r.status, r.headers.get('x-t3-live'), r.headers.get('x-t3-grow'), len(b), p, '|', (t.group(1)[:80] if t else ''), '| pc' if 'id="price-check"' in b else '', '| more' if 'id="g3more"' in b else '', '| sticky' if 'g3sticky' in b else '')
    except Exception as e: print('FAIL', p, e)
try:
    r=urllib.request.urlopen(urllib.request.Request('https://www.top3hotels.com/api/avail?city=rome&ci=2026-12-15&co=2026-12-17&adults=2',headers=UA),timeout=60); print('avail', r.read()[:200])
except Exception as e: print('avail fail', e)
