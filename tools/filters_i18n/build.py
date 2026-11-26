"""T7.2-T7.5: packs the translated gym and pool texts (data/filters_i18n/<lang>.json, faithful translations
of the English texts of the 300 most visited cities per filter, data/filters_i18n/top300.json) into hashed
static files and writes src/generated/filters-i18n-index.json. Run from the repo root."""
import hashlib, json, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
top = json.loads((R / "data/filters_i18n/top300.json").read_text())
out = R / "public/assets/t3d"
for f in out.glob("filters-*.json"):
    f.unlink()
files = {}
for L in ["de", "fr", "it", "pt", "da"]:
    d = json.loads((R / f"data/filters_i18n/{L}.json").read_text())
    for v in list(d["t"].values()) + list(d["v"].values()):
        assert "—" not in v, v
    b = json.dumps(d, ensure_ascii=False, separators=(",", ":")).encode()
    h = hashlib.sha1(b).hexdigest()[:10]
    (out / f"filters-{L}.{h}.json").write_bytes(b)
    files[L] = f"/assets/t3d/filters-{L}.{h}.json"
idx = {"files": files, "gyms": sorted(top["gyms"]), "pools": sorted(top["pools"])}
(R / "src/generated/filters-i18n-index.json").write_text(json.dumps(idx, ensure_ascii=False))
print(files, len(idx["gyms"]), len(idx["pools"]))
