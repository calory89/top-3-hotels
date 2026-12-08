#!/usr/bin/env python3
"""T39.29 (8-dic-2026): npm audit JSON -> markdown table (package, severity, advisory, fixed in, direct?).
Usage: python3 tools/t39/audit_report.py audit.json"""
import json, sys
d = json.load(open(sys.argv[1]))
m = d.get("metadata", {}).get("vulnerabilities", {})
print("## npm audit\n")
print("Totals: " + ", ".join(f"{k} {v}" for k, v in m.items() if k != "total") + f" (total {m.get('total', 0)})\n")
print("| Package | Severity | Direct | Advisory | Affected | Fix |\n|---|---|---|---|---|---|")
for name, v in sorted(d.get("vulnerabilities", {}).items(), key=lambda kv: ["critical", "high", "moderate", "low", "info"].index(kv[1]["severity"])):
    fix = v.get("fixAvailable")
    fix = f"{fix['name']} {fix['version']}" + (" (major)" if fix.get("isSemVerMajor") else "") if isinstance(fix, dict) else str(fix)
    for x in v.get("via", []):
        if isinstance(x, dict):
            print(f"| {name} | {v['severity']} | {'yes' if v.get('isDirect') else 'no'} | [{x.get('title','')}]({x.get('url','')}) | {x.get('range','')} | {fix} |")
