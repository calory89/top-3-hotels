"""Check data/pools/<slug>.json files against RULES.md. Usage: python3 validate.py [slug ...]"""
import json, sys, pathlib, re

D = pathlib.Path(__file__).parent
cities = {c["slug"]: c for c in json.load(open(D / "_cities.json"))}
TIERS = ("luxury", "standard", "budget")


def check(p):
    errs = []
    try:
        d = json.load(open(p))
    except Exception as e:
        return [f"bad json: {e}"]
    slug = p.stem
    if d.get("slug") != slug:
        errs.append("slug mismatch")
    if slug not in cities:
        errs.append("unknown city")
    if d.get("status") not in ("ok", "no_data"):
        errs.append("bad status")
    t = d.get("tiers") or {}
    names = []
    for k in TIERS:
        e = t.get(k)
        if e is None:
            continue
        for f in ("hotel", "summary_en", "summary_es", "sources", "pool", "confidence"):
            if not e.get(f):
                errs.append(f"{k}: missing {f}")
        if e.get("confidence") not in ("high", "medium", "low"):
            errs.append(f"{k}: bad confidence")
        names.append((e.get("hotel") or "").lower())
        st = e.get("stars")
        if st is not None and k == "budget" and st > 3:
            errs.append(f"budget has {st} stars")
        if st is not None and k == "standard" and st != 4:
            errs.append(f"standard has {st} stars")
        if st is not None and k == "luxury" and st < 4:
            errs.append(f"luxury has {st} stars")
    if len(set(names)) != len(names):
        errs.append("same hotel in two tiers")
    has = any(t.get(k) for k in TIERS)
    if d.get("status") == "ok" and not has:
        errs.append("status ok but no tiers")
    if d.get("best") and not t.get(d["best"]):
        errs.append("best points to empty tier")
    if "—" in json.dumps(d, ensure_ascii=False):
        errs.append("em dash")
    return errs


if __name__ == "__main__":
    files = [D / f"{s}.json" for s in sys.argv[1:]] or sorted(p for p in D.glob("*.json") if not p.name.startswith("_"))
    bad = 0
    for p in files:
        e = check(p)
        if e:
            bad += 1
            print(p.stem, "|", "; ".join(e))
    done = len([p for p in D.glob("*.json") if not p.name.startswith("_")])
    print(f"checked {len(files)} files, {bad} with problems; {done}/{len(cities)} cities done")
