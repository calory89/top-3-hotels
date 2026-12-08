#!/usr/bin/env bash
# T39.43 (adelantado en T38, 8-dic-2026): every local check of a session in one command.
# Build, local server on :8787, crawl of the 7 sitemaps + 800 hotel pages, tools tests (Playwright), T38 tool checks and the T39 site checks.
# Usage: bash tools/check-all.sh   (needs playwright in $(npm root -g); axe-core optional, in AXE_DIR/node_modules)
set -u
cd "$(dirname "$0")/.."
fail=0
step() { echo; echo "== $1"; }
step build; NITRO_PRESET=cloudflare-pages npm run build > /tmp/check-all-build.log 2>&1 || { echo "build failed (see /tmp/check-all-build.log)"; exit 1; }
step server; pkill -f docs/tandas/serve.mjs 2>/dev/null; (node docs/tandas/serve.mjs > /tmp/check-all-serve.log 2>&1 &); sleep 5
step crawl; python3 docs/tandas/crawl.py | tail -4 || fail=1
export NODE_PATH="$(npm root -g)${AXE_DIR:+:$AXE_DIR/node_modules}"
step tools; node tools/t27/tools.cjs http://localhost:8787 ${AXE_DIR:+--axe} > /tmp/check-all-tools.json || { fail=1; echo "tools: see /tmp/check-all-tools.json"; }
step site39; TODAY=$(date -u +%F) python3 tools/t39/site39.py http://localhost:8787 /tmp/check-all-site39.json | tail -3 || fail=1
echo; [ $fail = 0 ] && echo "check-all: OK" || echo "check-all: FAIL"
exit $fail
