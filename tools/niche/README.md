# Niche pages (sauna, hot tub, rooftop/indoor pool, yoga, adults only, hot springs)
Order: scan.py (cities) -> fac.py (hotels by facility) -> pickc.py (candidate cities) -> det.py (details) -> rv.py, rv2.py (reviews) -> build.py (picks) -> export.py (src/generated/niche.json).
All calls go through https://www.top3hotels.com/api/hphoto (Worker top3-live), about 7 requests per second.
Rating: average of the latest reviews (`av`), NOT the LiteAPI hotel rating, which is rounded (KPM Berlin: 10 against 9.34).
ROOM, PRIV, FEE in export.py and EXC in sel.py were read by hand: read the reviews again when picks change.
