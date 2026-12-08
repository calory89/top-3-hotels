"""T11.38/T11.49: events check (run by .github/workflows/events-check.yml, or by hand).
- warns when an official edition ends in the next 30 days or has ended (time to add the next edition's dates);
- checks that every official source link still answers (HTTP < 400).
Exit code 1 only for real breakage (T39.48, 8-dic-2026): an official link that answers 404/410, or an edition that ended more than
21 days ago with no next one. Editions ending soon, links that block robots (401/403/429) or time out are warnings in the summary,
because the pages already fall back to the season text (nextEd). Nothing is sent anywhere."""
import re, sys, datetime, urllib.request
src = open("src/seo/events.ts", encoding="utf-8").read()
today = datetime.date.today()
warn = []
fail = []
blocks = re.split(r'\n  \{ slug: ', src)
for b in blocks[1:]:
    slug = b.split('"')[1]
    for st, en, url in re.findall(r'start: "(\d{4}-\d\d-\d\d)", end: "(\d{4}-\d\d-\d\d)", src: "([^"]+)"', b):
        end = datetime.date.fromisoformat(en)
        nxt = [e for s2, e, _u in re.findall(r'start: "(\d{4}-\d\d-\d\d)", end: "(\d{4}-\d\d-\d\d)", src: "([^"]+)"', b) if datetime.date.fromisoformat(e) >= today]
        if end < today and (today - end).days > 21 and not nxt:
            fail.append(f"- FAIL {slug}: edition {st} to {en} ended {(today - end).days} days ago; add the next official dates or remove the edition")
        elif end < today:
            warn.append(f"- {slug}: edition {st} to {en} has ended; add the next official dates or leave the season text")
        elif (end - today).days <= 30:
            warn.append(f"- {slug}: edition ends {en} (in {(end - today).days} days); look for the next official dates")
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Top3Hotels link check)"}), timeout=30)
            code = r.status
        except urllib.error.HTTPError as e:
            code = e.code
        except Exception as e:
            code = str(e)[:60]
        if code in (404, 410):
            fail.append(f"- FAIL {slug}: official link {url} answered {code}")
        elif not (isinstance(code, int) and code < 400):
            warn.append(f"- {slug}: official link {url} answered {code} (robot block or timeout; check by hand)")
out = "## Events check " + today.isoformat() + "\n\n" + ("\n".join(fail + warn) if (fail or warn) else "All editions current and all official links answer.") + "\n"
print(out)
import os
if os.environ.get("GITHUB_STEP_SUMMARY"):
    open(os.environ["GITHUB_STEP_SUMMARY"], "a").write(out)
sys.exit(1 if fail else 0)
