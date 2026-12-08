#!/usr/bin/env bash
# T39.27 (8-dic-2026): dated copy of the data the site generates and serves (open data JSON/CSV, llms.txt, feeds, sitemap index)
# into data/backup/<date>/ (gzip). The picks and prices live in Supabase and in the Worker KV; this copy is the public, verifiable
# snapshot that lets a session compare or restore what was live on a given day. Keeps the last 8 snapshots (older ones are removed).
# Usage: bash tools/t39/backup_data.sh [base]   then commit data/backup/
set -euo pipefail
cd "$(dirname "$0")/../.."
base="${1:-https://www.top3hotels.com}"; d="data/backup/$(date -u +%F)"; mkdir -p "$d"
ua="Mozilla/5.0 (X11; Linux x86_64) Chrome/131 top3hotels-backup"
for p in data/top3hotels.json data/top3hotels.csv llms.txt events.atom feed.json sitemap.xml; do
  f="$d/$(echo "$p" | tr '/' '_').gz"
  code=$(curl -s -A "$ua" -o "$d/tmp" -w '%{http_code}' "$base/$p"); [ "$code" = 200 ] && gzip -9c "$d/tmp" > "$f" && echo "$p $(stat -c %s "$f") bytes" || echo "$p answered $code"
  rm -f "$d/tmp"; sleep 2
done
( cd "$d" && sha256sum *.gz > SHA256SUMS )
ls -1d data/backup/20* | sort | head -n -8 | xargs -r rm -rf
