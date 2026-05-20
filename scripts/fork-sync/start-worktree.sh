#!/usr/bin/env bash
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

BRANCH="${1:-sync/upstream-$(date -u +%Y%m%d)}"
UPSTREAM_REF="${2:-upstream/main}"
SAFE_BRANCH="${BRANCH//\//-}"
WORKTREE_PATH="${3:-../gsd-2-${SAFE_BRANCH}}"

git fetch upstream --prune

if git show-ref --verify --quiet "refs/heads/${BRANCH}"; then
  echo "fail: branch already exists: ${BRANCH}" >&2
  exit 1
fi

git worktree add -b "$BRANCH" "$WORKTREE_PATH" HEAD

cat <<EOF
[fork-sync] Created worktree:
  path:   ${WORKTREE_PATH}
  branch: ${BRANCH}

Next:
  cd "${WORKTREE_PATH}"
  git merge "${UPSTREAM_REF}"
  node scripts/fork-sync/impact-report.mjs "${UPSTREAM_REF}"
  bash scripts/fork-sync/verify-local-first.sh
EOF
