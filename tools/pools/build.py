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

# Full data is served as a static file (keeps the worker bundle under the Pages size limit).
import hashlib
_blob = json.dumps(out, ensure_ascii=False, separators=(",", ":")).encode()
_dir = ROOT / "public" / "assets" / "t3d"
_dir.mkdir(parents=True, exist_ok=True)
for _old in _dir.glob("pools.*.json"):
    _old.unlink()
_name = f"pools.{hashlib.sha1(_blob).hexdigest()[:10]}.json"
(_dir / _name).write_bytes(_blob)
OUT.unlink(missing_ok=True)
(OUT.parent / "pools-index.json").write_text(json.dumps({"file": f"/assets/t3d/{_name}", "ids": {k: v["city"] for k, v in out.items()}}, ensure_ascii=False, separators=(",", ":")))
print(f"{len(out)} cities -> public/assets/t3d/{_name} ({len(_blob) // 1024} KB)")
