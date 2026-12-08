#!/usr/bin/env bash
# T39.26 (8-dic-2026): roll back one publication of the origin (branch pub/_lovable of calory89/webs-estaticas).
# Usage: bash tools/t39/rollback_origin.sh <commit> [--push]
#   without --push (default) it is a dry run: sparse clone, git revert, shows the files and the diff size, pushes nothing.
#   with --push it pushes the revert commit (never --force); the site serves the previous origin in about 2 minutes.
# The repository is huge: the clone is sparse (only _worker.js/top3/, robots.txt) and shallow (60 commits).
set -euo pipefail
c="${1:?usage: rollback_origin.sh <commit> [--push]}"; push="${2:-}"
dir="${WORK:-/tmp/rollback-origin}"
rm -rf "$dir"
git clone -q --depth 60 --filter=blob:none --sparse --branch pub/_lovable https://github.com/calory89/webs-estaticas "$dir"
cd "$dir"
git sparse-checkout set --no-cone '/_worker.js/top3/' '/robots.txt' '/assets/' >/dev/null
git cat-file -e "$c^{commit}" 2>/dev/null || { echo "commit $c not in the last 60 commits of pub/_lovable"; exit 2; }
echo "Reverting: $(git log -1 --format='%h %ad %s' --date=short "$c")"
bad=$(git show --name-only --format= "$c" | grep -vE '^(_worker\.js/top3/|assets/|robots\.txt|brand/|og/)' || true)
[ -n "$bad" ] && { echo "commit touches files outside the top3 origin, stop:"; echo "$bad" | head; exit 3; }
git -c user.name=Claude -c user.email=noreply@anthropic.com revert --no-edit "$c" >/dev/null
git show --stat --format='%h %s' HEAD | tail -3
if [ "$push" = "--push" ]; then
  git push -q origin HEAD:pub/_lovable && echo "pushed: $(git rev-parse --short HEAD) (live in ~2 min; note it in docs/tandas/log.md)"
else
  echo "dry run: nothing pushed (add --push to publish the revert)"
fi
