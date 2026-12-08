#!/usr/bin/env python3
"""T40.2 (8-dic-2026): HTML snapshot of 200 local URLs to prove a refactor changes nothing.

Usage:
  python3 tools/t40/html_snapshot.py snap  http://localhost:8788 /tmp/snap-before
  python3 tools/t40/html_snapshot.py snap  http://localhost:8787 /tmp/snap-after
  python3 tools/t40/html_snapshot.py diff  /tmp/snap-before /tmp/snap-after

The URL list is deterministic (seed 40): 170 from the 7 language sitemaps, 30 hotel pages,
plus the 404 and a few tools. Values that change on every request (nonces, request ids,
timestamps of the response) are normalised before comparing.
"""
import concurrent.futures as cf, hashlib, os, random, re, sys, urllib.request, urllib.error


class NR(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


OP = urllib.request.build_opener(NR)
NORM = [
    (re.compile(r'nonce="[^"]*"'), 'nonce=""'),
    (re.compile(r'"requestId":"[^"]*"'), '"requestId":""'),
    (re.compile(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z'), 'TS'),
]


def get(base, p):
    try:
        r = OP.open(base + p, timeout=120)
        return r.status, r.read().decode('utf8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf8', 'replace')
    except Exception as e:  # noqa: BLE001
        return 0, str(e)


def urls(base):
    out = []
    for L in ['en', 'es', 'de', 'fr', 'it', 'pt', 'da']:
        s = get(base, f'/sitemap-{L}.xml')[1]
        out += [u.split('.com', 1)[1] for u in re.findall(r'<loc>([^<]+)</loc>', s)]
    h = get(base, '/sitemap-hotels.xml')[1]
    hu = [u.split('.com', 1)[1] for u in re.findall(r'<loc>([^<]+)</loc>', h)]
    random.seed(40)
    pick = random.sample(sorted(set(out)), min(170, len(set(out)))) + random.sample(sorted(set(hu)), min(30, len(hu)))
    # every guide page too (T40.2 moved that family to src/seo/guides.ts)
    guides = sorted(u for u in set(out) if '/guides' in u and u not in pick)
    return pick + guides + ['/this-page-does-not-exist-t40', '/tools', '/es/tools', '/about']


def name(p):
    return hashlib.sha1(p.encode()).hexdigest()[:16] + '.html'


def snap(base, d):
    os.makedirs(d, exist_ok=True)
    lst = urls(base)
    open(os.path.join(d, 'urls.txt'), 'w').write('\n'.join(lst) + '\n')

    def one(p):
        st, b = get(base, p)
        for rx, rep in NORM:
            b = rx.sub(rep, b)
        open(os.path.join(d, name(p)), 'w').write(f'<!-- {st} {p} -->\n' + b)
        return st

    with cf.ThreadPoolExecutor(6) as ex:
        sts = list(ex.map(one, lst))
    print(f'{len(lst)} URL guardadas en {d}; estados: ' + ', '.join(f'{s}x{sts.count(s)}' for s in sorted(set(sts))))


def diff(a, b):
    lst = open(os.path.join(a, 'urls.txt')).read().split()
    bad = [p for p in lst if open(os.path.join(a, name(p))).read() != open(os.path.join(b, name(p))).read()]
    print(f'{len(lst)} URL comparadas, {len(bad)} con diferencias')
    for p in bad[:20]:
        print('  ', p)
    return 1 if bad else 0


if __name__ == '__main__':
    if sys.argv[1] == 'snap':
        snap(sys.argv[2], sys.argv[3])
    else:
        sys.exit(diff(sys.argv[2], sys.argv[3]))
