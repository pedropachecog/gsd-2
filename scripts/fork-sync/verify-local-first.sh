#!/usr/bin/env bash
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

TESTS=(
  src/tests/provider.test.ts
  src/tests/search-provider-command.test.ts
  src/tests/search-searxng.test.ts
  src/tests/search-tavily.test.ts
  src/tests/llm-context-searxng.test.ts
  src/tests/llm-context-tavily.test.ts
  src/tests/docs-backend-provider.test.ts
  src/tests/docs-neuledge.test.ts
  src/tests/docs-context7-compat.test.ts
  src/tests/fetch-page-provider.test.ts
  src/tests/url-utils.test.ts
  src/tests/onboarding-local-first.test.ts
  src/tests/web-onboarding-contract.test.ts
  src/tests/integration/web-onboarding-presentation.test.ts
  src/tests/integration/web-mode-onboarding.test.ts
  src/resources/extensions/gsd/tests/key-manager.test.ts
  src/resources/extensions/gsd/tests/doctor-providers.test.ts
  src/tests/welcome-screen.test.ts
)

REQUIRED_DOCS=(
  docs/fork/LOCAL_FIRST_POLICY.md
  docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  docs/fork/UPSTREAM_MERGE_STRATEGY.md
  docs/fork/FORK_MAINTENANCE.md
  docs/fork/FORK_DELTA_MANIFEST.json
)

missing=0
for file in "${REQUIRED_DOCS[@]}" "${TESTS[@]}"; do
  if [ ! -e "$file" ]; then
    echo "missing: $file" >&2
    missing=1
  fi
done

if [ "$missing" -ne 0 ]; then
  exit 1
fi

node -e 'JSON.parse(require("node:fs").readFileSync("docs/fork/FORK_DELTA_MANIFEST.json", "utf8"));'

rg -n "SearXNG|Neuledge|Jina|search_and_read|Context7|Tavily|Brave|Ollama" \
  docs/fork/CLOUD_DEPENDENCY_INVENTORY.md \
  docs/fork/UPSTREAM_MERGE_STRATEGY.md \
  docs/fork/FORK_MAINTENANCE.md >/dev/null

CMD=(
  node
  --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs
  --experimental-strip-types
  --experimental-test-isolation=process
  --test
  "${TESTS[@]}"
)

if [ "${1:-}" = "--dry-run" ]; then
  printf '%q ' "${CMD[@]}"
  printf '\n'
  exit 0
fi

"${CMD[@]}"
