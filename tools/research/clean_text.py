"""Remove research meta-talk from summaries in data/<kind>/*.json (missing-info notes, source names)."""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
META = re.compile(
    r"(were|was|are|is|could) not (found|confirmed|published|listed|be confirmed|verified)|no (guest )?reviews?\b.*\b(found|available)|"
    r"\bsources?\b|star ratings? (differ|vary)|ratings? differ|details (conflict|are limited)|not published|"
    r"no (size|hours|details|information)|unverified|could not|"
    r"no se (encontr|confirm|public|pudo)|no (están|está|fueron|han sido) (confirmad|publicad|encontrad)|\bfuentes?\b|"
    r"(no|sin) (hay )?(datos|detalles|información|opiniones) (sobre|de|del|disponibles)|clasificación .*(difiere|varía)|estrellas (difieren|varían)|"
    r"sin confirmar|no constan|^no\b.*\b(were|was|is|are) (found|listed|published|available)|\bnot confirmed\b|questioned|star rating (is )?(disputed|unclear)|"
    r"^no se (han|ha) encontrado|^no hay (datos|detalles)", re.I)
SUBS = [
    (r"Guest reviews on (Travelmyth|Booking\.com|Booking|Tripadvisor|TripAdvisor|Expedia|Hotels\.com|Trip\.com)", "Guest reviews"),
    (r"(Reviews|reviews) on (Travelmyth|Booking\.com|Booking|Tripadvisor|TripAdvisor|Expedia|Hotels\.com|Trip\.com)", r"\1"),
    (r"\b(Listed|listed) on (Travelmyth|Booking\.com|Tripadvisor|Expedia|Hotels\.com|Trip\.com) (with|as)", r"\1 \3"),
    (r" (on|by|in) (Travelmyth|Tripadvisor|TripAdvisor)\b", ""),
    (r"[Ll]as opiniones (de|en) (Travelmyth|Booking\.com|Booking|Tripadvisor|TripAdvisor|Expedia|Hotels\.com|Trip\.com)", "Las opiniones"),
    (r"(opiniones|reseñas) (de|en) (Travelmyth|Tripadvisor|TripAdvisor|Booking\.com|Booking)", r"\1"),
    (r" (en|según) (Travelmyth|Tripadvisor|TripAdvisor)\b", ""),
    (r"Travelmyth", "guest"),
]
def clean(s):
    if not s: return s
    for a, b in SUBS:
        s = re.sub(a, b, s)
    sents = re.split(r"(?<=[.!?])\s+", s.strip())
    keep = [x for x in sents if not META.search(x)]
    out = " ".join(keep or sents[:1])
    if META.search(out):
        out = re.split(r"[,;]\s*(?=[^,;]*$)", out)[0].rstrip(".") + "." if keep == [] else out
    return re.sub(r"\s{2,}", " ", out).strip()
n = 0
for kind in sys.argv[1:] or ["pools", "gyms"]:
    for p in sorted((ROOT / "data" / kind).glob("[a-z]*.json")):
        d = json.loads(p.read_text()); ch = False
        for k in ("bestReason_en", "bestReason_es"):
            v = clean(d.get(k))
            if v != d.get(k): d[k] = v; ch = True
        for t in (d.get("tiers") or {}).values():
            if not t: continue
            for k in ("summary_en", "summary_es"):
                v = clean(t.get(k))
                if v != t.get(k): t[k] = v; ch = True
        if ch:
            n += 1; p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
print(n, "files cleaned")
