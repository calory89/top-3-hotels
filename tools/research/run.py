"""Research "best hotel <feature>" per city with the Claude API (web search + web fetch).

Runs outside Claude Code (e.g. GitHub Actions) so it spends API credit, not chat usage.
Writes data/<kind>/<slug>.json files that pass data/<kind>/validate.py, and appends one line per
city to data/<kind>/_runs.jsonl with tokens, searches and cost.

Usage (repo root):
  ANTHROPIC_API_KEY=... python3 tools/research/run.py --kind pools --limit 10
  python3 tools/research/run.py --kind gyms --slugs seattle-unitedstates,da-nang-vietnam
Options: --model claude-haiku-5-5 | claude-sonnet-5-5   --max-usd 5   --workers 2   --redo
"""
import argparse, datetime, importlib.util, json, os, pathlib, re, sys, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parents[2]
API = "https://api.anthropic.com/v1/messages"
# USD per million tokens (input, output); Haiku 5.5 is dearer when one request's prompt is over 100K tokens.
PRICES = {
    "claude-haiku-5-5": (0.10, 0.50, 0.50, 2.50),
    "claude-sonnet-5-5": (2.0, 10.0, 2.0, 10.0),
    "claude-opus-5-5": (4.0, 20.0, 4.0, 20.0),
}
SEARCH_USD = 0.01
# Cost caps (8-nov-2026): searches are $10 per 1,000 and were 61% of API spend; one request over 100K prompt
# tokens makes Haiku 5.5 five times dearer (465 of 1,337 pool cities crossed it). Keep both low.
MAX_SEARCH = 2
MAX_FETCH = 3
FETCH_TOKENS = 2500
SKIP_AFTER_FAILS = 2  # a city that failed this many times is skipped unless --redo or --slugs
FETCH_DOMAINS = [
    "booking.com", "travelmyth.co.uk", "travelmyth.com", "expedia.com", "expedia.co.uk", "hotels.com",
    "hotelgyms.com", "trip.com", "tripadvisor.com", "priceline.com", "kayak.com",
    "timeout.com", "fodors.com", "oyster.com",
]
FEATURE = {"gyms": "gym", "pools": "pool"}
LOCK = threading.Lock()
STATE = {"usd": 0.0, "stop": False}


def tools(variant, kind):
    if variant == "new":
        return [
            {"type": "web_search_20260318", "name": "web_search", "max_uses": MAX_SEARCH, "allowed_callers": ["direct"]},
            {"type": "web_fetch_20260318", "name": "web_fetch", "max_uses": MAX_FETCH, "max_content_tokens": FETCH_TOKENS,
             "allowed_domains": FETCH_DOMAINS, "allowed_callers": ["direct"]},
        ]
    return [
        {"type": "web_search_20250305", "name": "web_search", "max_uses": MAX_SEARCH},
        {"type": "web_fetch_20250910", "name": "web_fetch", "max_uses": MAX_FETCH, "max_content_tokens": FETCH_TOKENS,
         "allowed_domains": FETCH_DOMAINS},
    ]


def call(body, key, beta=None):
    hdr = {"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"}
    if beta:
        hdr["anthropic-beta"] = beta
    data = json.dumps(body).encode()
    for attempt in range(8):
        req = urllib.request.Request(API, data=data, headers=hdr, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:500]
            if e.code in (429, 500, 502, 503, 529):
                wait = int(e.headers.get("retry-after") or 0) or min(120, 10 * 2 ** attempt)
                print(f"  http {e.code}, waiting {wait}s", flush=True)
                time.sleep(wait)
                continue
            bad = re.search(r"not accessible to our user agent: \[([^\]]*)\]", msg)
            if e.code == 400 and bad:
                drop = set(re.findall(r"'([^']+)'", bad.group(1)))
                print(f"  dropping refused domains {sorted(drop)}", flush=True)
                for d in drop:
                    if d in FETCH_DOMAINS:
                        FETCH_DOMAINS.remove(d)
                for t in body.get("tools", []):
                    if "allowed_domains" in t:
                        t["allowed_domains"] = [x for x in t["allowed_domains"] if x not in drop]
                data = json.dumps(body).encode()
                continue
            raise RuntimeError(f"http {e.code}: {msg}")
        except (urllib.error.URLError, TimeoutError) as e:
            time.sleep(10 * (attempt + 1))
    raise RuntimeError("api unreachable")


def cost(model, usage):
    pin, pout, pin_big, pout_big = PRICES.get(model, PRICES["claude-sonnet-5-5"])
    prompt = usage.get("input_tokens", 0) + usage.get("cache_read_input_tokens", 0) + usage.get("cache_creation_input_tokens", 0)
    big = prompt > 100_000
    usd = prompt / 1e6 * (pin_big if big else pin) + usage.get("output_tokens", 0) / 1e6 * (pout_big if big else pout)
    stu = usage.get("server_tool_use") or {}
    usd += stu.get("web_search_requests", 0) * SEARCH_USD
    return usd, prompt, usage.get("output_tokens", 0), stu.get("web_search_requests", 0), stu.get("web_fetch_requests", 0)


def final_json(content):
    text = "\n".join(b.get("text", "") for b in content if b.get("type") == "text")
    m = re.findall(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.S)
    raw = m[-1] if m else text[text.find("{"): text.rfind("}") + 1]
    return json.loads(raw)


def research(city, kind, model, key, variant, system, total):
    feat = FEATURE[kind]
    name = city["name"]
    tm = name.replace(" ", "-")
    user = (
        f"City: {name}, {city['country']} (slug `{city['slug']}`).\n"
        f"Find the hotel with the best {feat} in each tier for this city and return the JSON file.\n"
        f"Useful pages you may fetch: https://www.travelmyth.co.uk/{tm}/Hotels/{feat} "
        f"https://www.travelmyth.co.uk/{tm}/Hotels/{feat}-five_star https://www.travelmyth.co.uk/{tm}/Hotels/{feat}-four_star "
        f"https://www.travelmyth.co.uk/{tm}/Hotels/{feat}-three_star\n"
        "Search for the Booking.com star-category pages (fivestars / fourstars / threestars city pages) and the Booking hotel URLs.\n"
        "Tiers are strict: budget is 3 stars or fewer (never 3.5 or 4); if no such hotel qualifies, set budget to null.\n"
        "Keep it efficient: at most 2 searches and 3 fetches; fetch the Travelmyth pages first, they usually give stars and pools. When done, reply with ONLY the JSON in one ```json block."
    )
    msgs = [{"role": "user", "content": user}]
    beta = None if variant == "new" else "web-fetch-2025-09-10"
    for turn in range(8):
        body = {"model": model, "max_tokens": 8000,
                "system": [{"type": "text", "text": system, "cache_control": {"type": "ephemeral"}}], "messages": msgs, "tools": tools(variant, kind)}
        r = call(body, key, beta)
        c = cost(model, r.get("usage", {}))
        for i, v in enumerate(c):
            total[i] += v
        msgs.append({"role": "assistant", "content": r["content"]})
        if r.get("stop_reason") == "pause_turn":
            continue
        try:
            return final_json(r["content"])
        except Exception:
            if turn >= 6:
                break
            msgs.append({"role": "user", "content": "Reply now with ONLY the final JSON in one ```json block."})
    raise RuntimeError("no json")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--kind", choices=list(FEATURE), required=True)
    ap.add_argument("--model", default="claude-haiku-5-5")
    ap.add_argument("--limit", type=int, default=10)
    ap.add_argument("--slugs", default="")
    ap.add_argument("--max-usd", type=float, default=5.0)
    ap.add_argument("--workers", type=int, default=2)
    ap.add_argument("--redo", action="store_true", help="also redo cities that already have a file")
    a = ap.parse_args()
    key = os.environ.get("ANTHROPIC_API_KEY")
    if not key:
        sys.exit("ANTHROPIC_API_KEY is not set")

    D = ROOT / "data" / a.kind
    spec = importlib.util.spec_from_file_location("validate", D / "validate.py")
    val = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(val)
    rules = (D / "RULES.md").read_text()
    system = (
        f"You are a careful hotel researcher for Top3Hotels. Follow these rules exactly.\n\n{rules}\n\n"
        "Use web_search and web_fetch to find sources. Never invent facts, stars or URLs. "
        "Return ONLY the final JSON object for the city in one ```json block, matching the format above."
    )
    cities = json.load(open(D / "_cities.json"))
    if a.slugs:
        want = [s.strip() for s in a.slugs.split(",") if s.strip()]
        todo = [c for c in cities if c["slug"] in want]
    else:
        fails = {}
        if (D / "_runs.jsonl").exists():
            for line in open(D / "_runs.jsonl"):
                try:
                    r = json.loads(line)
                except ValueError:
                    continue
                if str(r.get("status", "")).startswith("failed"):
                    fails[r["slug"]] = fails.get(r["slug"], 0) + 1
        todo = [c for c in cities if a.redo or (not (D / f"{c['slug']}.json").exists()
                                                and fails.get(c["slug"], 0) < SKIP_AFTER_FAILS)][: a.limit]
    print(f"{len(todo)} cities to research ({a.kind}, {a.model}, cap ${a.max_usd})", flush=True)
    variant = ["new"]
    log = open(D / "_runs.jsonl", "a")
    today = datetime.date.today().isoformat()
    stats = {"ok": 0, "no_data": 0, "failed": 0}

    def one(c):
        if STATE["stop"]:
            return
        slug = c["slug"]
        t = [0.0, 0, 0, 0, 0]
        try:
            try:
                d = research(c, a.kind, a.model, key, variant[0], system, t)
            except RuntimeError as e:
                if variant[0] == "new" and "http 400" in str(e):
                    print(f"  new tool versions refused ({e}); falling back", flush=True)
                    variant[0] = "old"
                    d = research(c, a.kind, a.model, key, variant[0], system, t)
                else:
                    raise
            d.update({"slug": slug, "city": c["name"], "country": c["country"], "checked": today})
            p = D / f"{slug}.json"
            p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
            errs = val.check(p)
            if errs:
                p.unlink()
                raise RuntimeError("invalid: " + "; ".join(errs))
            st = d.get("status")
            with LOCK:
                stats["ok" if st == "ok" else "no_data"] += 1
        except Exception as e:
            st = f"failed: {str(e)[:200]}"
            with LOCK:
                stats["failed"] += 1
        with LOCK:
            STATE["usd"] += t[0]
            if STATE["usd"] >= a.max_usd:
                STATE["stop"] = True
            log.write(json.dumps({"slug": slug, "date": today, "model": a.model, "status": st, "usd": round(t[0], 4),
                                  "prompt_tokens": t[1], "output_tokens": t[2], "searches": t[3], "fetches": t[4]}) + "\n")
            log.flush()
            print(f"{slug}: {st} ${t[0]:.3f} (searches {t[3]}, fetches {t[4]}) total ${STATE['usd']:.2f}", flush=True)

    with ThreadPoolExecutor(max_workers=a.workers) as ex:
        list(ex.map(one, todo))
    done = sum(stats.values())
    summary = (f"{a.kind}: {stats['ok']} ok, {stats['no_data']} no_data, {stats['failed']} failed; "
               f"${STATE['usd']:.2f} spent, ${STATE['usd'] / max(1, done):.3f} per city"
               + (" (stopped at budget cap)" if STATE["stop"] else ""))
    print(summary)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        open(os.environ["GITHUB_STEP_SUMMARY"], "a").write(summary + "\n")


if __name__ == "__main__":
    main()
