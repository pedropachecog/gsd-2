#!/usr/bin/env bash
set -euo pipefail

UPSTREAM_REF="${1:-upstream/main}"
ORIGIN_REF="${2:-origin/main}"
EXPECTED_VERSION="${3:-}"
ORIGIN_REMOTE="${ORIGIN_REMOTE:-origin}"
UPSTREAM_REMOTE="${UPSTREAM_REMOTE:-upstream}"

fail() {
  echo "fork remote install verification failed: $*" >&2
  exit 1
}

json_version_from_ref() {
  local ref="$1"
  git show "${ref}:package.json" | node -e '
let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => input += chunk);
process.stdin.on("end", () => {
  const pkg = JSON.parse(input);
  if (!pkg.version) process.exit(2);
  process.stdout.write(String(pkg.version));
});
'
}

json_version_from_worktree() {
  node -e '
const fs = require("node:fs");
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
if (!pkg.version) process.exit(2);
process.stdout.write(String(pkg.version));
'
}

git fetch "${ORIGIN_REMOTE}" main --tags >/dev/null
git fetch "${UPSTREAM_REMOTE}" main --tags >/dev/null

if ! git merge-base --is-ancestor "${UPSTREAM_REF}" "${ORIGIN_REF}"; then
  fail "${ORIGIN_REF} does not contain ${UPSTREAM_REF}"
fi

read -r origin_only upstream_only < <(git rev-list --left-right --count "${ORIGIN_REF}...${UPSTREAM_REF}")
if [[ "${upstream_only}" != "0" ]]; then
  fail "${ORIGIN_REF} is still behind ${UPSTREAM_REF} by ${upstream_only} commits"
fi

upstream_version="$(json_version_from_ref "${UPSTREAM_REF}")"
origin_version="$(json_version_from_ref "${ORIGIN_REF}")"
expected_version="${EXPECTED_VERSION:-${upstream_version}}"

if [[ "${origin_version}" != "${expected_version}" ]]; then
  fail "${ORIGIN_REF}:package.json version is ${origin_version}, expected ${expected_version}"
fi

local_branch="$(git branch --show-current)"
if [[ "${local_branch}" != "main" ]]; then
  fail "shared checkout is on ${local_branch}, expected main"
fi

origin_head="$(git rev-parse "${ORIGIN_REF}")"
local_head="$(git rev-parse HEAD)"
if [[ "${local_head}" != "${origin_head}" ]]; then
  fail "shared checkout HEAD ${local_head} does not equal ${ORIGIN_REF} ${origin_head}"
fi

local_version="$(json_version_from_worktree)"
if [[ "${local_version}" != "${expected_version}" ]]; then
  fail "shared checkout package.json version is ${local_version}, expected ${expected_version}"
fi

release_tag="v${expected_version}"
if git ls-remote --tags "${UPSTREAM_REMOTE}" "${release_tag}" | grep -q .; then
  if ! git ls-remote --tags "${ORIGIN_REMOTE}" "${release_tag}" | grep -q .; then
    fail "${UPSTREAM_REMOTE} has ${release_tag}, but ${ORIGIN_REMOTE} does not"
  fi
fi

echo "fork remote install verification passed"
echo "- ${ORIGIN_REF} contains ${UPSTREAM_REF}"
echo "- upstream-only commits remaining: ${upstream_only}"
echo "- fork-only commits on ${ORIGIN_REF}: ${origin_only}"
echo "- package version: ${origin_version}"
echo "- shared checkout: ${local_branch} at ${local_head}"
if git ls-remote --tags "${ORIGIN_REMOTE}" "${release_tag}" | grep -q .; then
  echo "- release tag present on ${ORIGIN_REMOTE}: ${release_tag}"
fi
