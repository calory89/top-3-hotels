"""Photo pass helper for data/pools.

  python3 tools/pools/photos.py todo            -> JSON list [{key, url}] of picks with bookingUrl and no photo
  python3 tools/pools/photos.py apply FILE.json -> writes results [{key, photo, gym, stars}] back into the city files

key = "<slug>|<tier>". The browser step (fetching Booking hotel pages) happens outside this script.
"""
import json, pathlib, sys

D = pathlib.Path(__file__).resolve().parents[2] / "data" / "pools"
TIERS = ("luxury", "standard", "budget")


def clean(u: str) -> str:
    u = u.split("?")[0].split("#")[0]
    import re
    u = re.sub(r"^https?://[a-z0-9-]+\.booking\.com/", "https://www.booking.com/", u)
    u = re.sub(r"\.[a-z]{2}(-[a-z]{2})?\.html$", ".html", u)
    for suf in (".en-gb.html", ".es.html", ".en-us.html"):
        if u.endswith(suf):
            u = u[: -len(suf)] + ".html"
    return u


def todo():
    out = []
    for p in sorted(D.glob("*.json")):
        if p.name.startswith("_"):
            continue
        d = json.loads(p.read_text())
        for t in TIERS:
            e = (d.get("tiers") or {}).get(t)
            if e and e.get("bookingUrl") and not e.get("photo") and "/hotel/" in e["bookingUrl"]:
                out.append({"key": f"{p.stem}|{t}", "url": clean(e["bookingUrl"])})
    return out


def apply(path):
    res = json.loads(pathlib.Path(path).read_text())
    n = 0
    for r in res:
        if not r.get("photo"):
            continue
        slug, t = r["key"].split("|")
        p = D / f"{slug}.json"
        d = json.loads(p.read_text())
        e = d["tiers"][t]
        e["photo"] = {"url": r["photo"], "gym": bool(r.get("gym"))}
        p.write_text(json.dumps(d, ensure_ascii=False, indent=2))
        n += 1
    print(f"photos applied: {n} of {len(res)}")


if __name__ == "__main__":
    if sys.argv[1] == "todo":
        print(json.dumps(todo()))
    else:
        apply(sys.argv[2])
