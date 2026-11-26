"""T11.38/T11.49: events check (run by .github/workflows/events-check.yml, or by hand).
- warns when an official edition ends in the next 30 days or has ended (time to add the next edition's dates);
- checks that every official source link still answers (HTTP < 400).
Exit code 1 when something needs attention, so the workflow run shows red. Nothing is sent anywhere."""
import re, sys, datetime, urllib.request
src = open("src/seo/events.ts", encoding="utf-8").read()
today = datetime.date.today()
warn = []
blocks = re.split(r'\n  \{ slug: ', src)
for b in blocks[1:]:
    slug = b.split('"')[1]
    for st, en, url in re.findall(r'start: "(\d{4}-\d\d-\d\d)", end: "(\d{4}-\d\d-\d\d)", src: "([^"]+)"', b):
        end = datetime.date.fromisoformat(en)
        if end < today:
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
        if not (isinstance(code, int) and code < 400):
            warn.append(f"- {slug}: official link {url} answered {code}")
out = "## Events check " + today.isoformat() + "\n\n" + ("\n".join(warn) if warn else "All editions current and all official links answer.") + "\n"
print(out)
import os
if os.environ.get("GITHUB_STEP_SUMMARY"):
    open(os.environ["GITHUB_STEP_SUMMARY"], "a").write(out)
sys.exit(1 if warn else 0)
