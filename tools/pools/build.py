"""Pack data/pools/<slug>.json (status ok) into src/generated/pools.json for the site.

Run from the repo root: python3 tools/pools/build.py
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "data" / "pools"
OUT = ROOT / "src" / "generated" / "pools.json"
TIERS = ("luxury", "standard", "budget")

out = {}
for p in sorted(SRC.glob("*.json")):
    if p.name.startswith("_"):
        continue
    d = json.loads(p.read_text())
    tiers = {k: d["tiers"].get(k) for k in TIERS}
    if d.get("status") != "ok" or not any(tiers.values()):
        continue
    for k, t in tiers.items():
        if not t:
            continue
        t["sources"] = [s for s in t.get("sources", []) if s.startswith("http")][:4]
    out[d["slug"]] = {
        "city": d["city"],
        "country": d["country"],
        "checked": d.get("checked"),
        "best": d.get("best"),
        "bestReason_en": d.get("bestReason_en"),
        "bestReason_es": d.get("bestReason_es"),
        "luxuryNote": d.get("luxuryNote"),
        "tiers": tiers,
    }

OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print(f"{len(out)} cities with pool data -> {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)")
(OUT.parent / "pools-index.json").write_text(json.dumps({k: v["city"] for k, v in out.items()}, ensure_ascii=False, separators=(",", ":")))
