#!/usr/bin/env bash
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

UPSTREAM_REF="${1:-upstream/main}"
LOCAL_REF="${2:-HEAD}"

git config core.autocrlf false
git config core.eol lf

echo "[fork-sync] Fetching upstream"
git fetch upstream --prune

echo
echo "[fork-sync] Refs"
printf "local:    %s\n" "$(git rev-parse "$LOCAL_REF")"
printf "upstream: %s\n" "$(git rev-parse "$UPSTREAM_REF")"
printf "base:     %s\n" "$(git merge-base "$LOCAL_REF" "$UPSTREAM_REF")"
printf "upstream commits ahead of base: %s\n" "$(git rev-list --count "$LOCAL_REF..$UPSTREAM_REF")"
printf "fork commits ahead of upstream: %s\n" "$(git rev-list --count "$UPSTREAM_REF..$LOCAL_REF")"

echo
echo "[fork-sync] Workspace checks"
if [ -f .gitattributes ]; then
  echo "ok: .gitattributes exists"
else
  echo "warn: .gitattributes missing"
fi

if git diff --check; then
  echo "ok: no whitespace or line-ending diff errors"
else
  echo "fail: git diff --check found issues"
  exit 1
fi

unstaged="$(git diff --name-only)"
staged="$(git diff --cached --name-only)"

if [ -n "$unstaged" ]; then
  echo
  echo "warn: unstaged semantic changes exist:"
  printf "%s\n" "$unstaged" | sed -n '1,80p'
fi

if [ -n "$staged" ]; then
  echo
  echo "warn: staged changes exist:"
  printf "%s\n" "$staged" | sed -n '1,80p'
fi

echo
node scripts/fork-sync/impact-report.mjs "$UPSTREAM_REF" "$LOCAL_REF"
