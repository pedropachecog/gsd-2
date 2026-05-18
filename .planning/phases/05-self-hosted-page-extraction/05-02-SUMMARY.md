---
phase: 05-self-hosted-page-extraction
plan: 02
subsystem: search
tags: [page-extraction, jina, searxng, local-first, ssrf]

requires:
  - phase: 05-self-hosted-page-extraction
    provides: Page extraction provider selection contract from 05-01.
  - phase: 03-local-search-and-read
    provides: Shared `fetchOnePage()` path used by SearXNG-backed `search_and_read`.
provides:
  - Local-first page extraction dispatch through self-hosted Jina or direct extraction.
  - Explicit hosted Jina and Ollama Cloud page extraction compatibility paths.
  - JINA_BASE_URL setup/key-manager registry entries and fork docs.
affects: [search-the-web, fetch_page, search_and_read, fork-docs, phase-06-onboarding]

tech-stack:
  added: []
  patterns: [call-time provider resolution, explicit hosted provider preference, provider-aware page cache keys]

key-files:
  created:
    - .planning/phases/05-self-hosted-page-extraction/05-02-SUMMARY.md
  modified:
    - src/resources/extensions/search-the-web/tool-fetch-page.ts
    - src/tests/fetch-page-provider.test.ts
    - src/tests/llm-context-searxng.test.ts
    - src/resources/extensions/gsd/commands-config.ts
    - src/resources/extensions/gsd/key-manager.ts
    - docker/.env.example
    - docker/docker-compose.yml
    - docs/fork/LOCAL_FIRST_POLICY.md
    - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
    - docs/fork/UPSTREAM_MERGE_STRATEGY.md

key-decisions:
  - "Auto page extraction now uses self-hosted Jina only when JINA_BASE_URL is configured; otherwise it uses direct local extraction."
  - "Hosted Jina and Ollama Cloud page fetch are explicit fetch_page/helper provider preferences, not auto fallbacks."
  - "Self-hosted Jina failure falls back only to direct extraction with structured providerWarning details."

patterns-established:
  - "Provider-aware page cache keys include provider identity and effective self-hosted base URL."
  - "fetch_page exposes provider selection while search_and_read remains auto/local-first through shared fetchOnePage()."

requirements-completed: [PAGE-01, PAGE-02, PAGE-03, PAGE-04, PAGE-05]

duration: 10min
completed: 2026-05-18
---

# Phase 05 Plan 02: Self-Hosted Page Extraction Runtime Summary

**Local-first page extraction now routes through self-hosted Jina when configured, otherwise direct extraction, with hosted Jina and Ollama Cloud kept explicit.**

## Performance

- **Duration:** 10 min
- **Started:** 2026-05-18T23:06:23Z
- **Completed:** 2026-05-18T23:15:51Z
- **Tasks:** 3
- **Files modified:** 10

## Accomplishments

- Reworked `fetchOnePage()` to resolve provider details after the SSRF guard and dispatch to self-hosted Jina, direct extraction, hosted Jina, or Ollama Cloud according to the 05-01 contract.
- Added runtime tests for auto self-hosted routing, auto direct routing, self-hosted fallback, explicit hosted branches, blocked URLs, and `fetch_page` provider forwarding.
- Added `JINA_BASE_URL` setup/key-manager entries and updated fork policy, inventory, and merge strategy docs.

## Task Commits

1. **Task 1 RED: failing tests for page extraction dispatch** - `60779044f` (test)
2. **Task 1 GREEN: local-first page extraction dispatch** - `cf5bb2ffd` (feat)
3. **Task 2: setup config surfaces** - `3f61ca3d6` (feat)
4. **Task 3: fork docs and handoff guidance** - `391acf2a5` (docs)

**Plan metadata:** committed in final metadata commit.

## Files Created/Modified

- `src/resources/extensions/search-the-web/tool-fetch-page.ts` - Provider-aware dispatch, cache keys, details, render tags, and `fetch_page` provider parameter.
- `src/tests/fetch-page-provider.test.ts` - Runtime provider matrix coverage for page extraction.
- `src/tests/llm-context-searxng.test.ts` - Updated SearXNG search-and-read expectations for auto/direct page extraction.
- `src/resources/extensions/gsd/commands-config.ts` - `JINA_BASE_URL` setup entry and hosted Jina label.
- `src/resources/extensions/gsd/key-manager.ts` - `JINA_BASE_URL` provider registry entry and hosted Jina label.
- `docker/.env.example` and `docker/docker-compose.yml` - Optional self-hosted Reader base URL handoff.
- `docs/fork/*.md` - Local-first page extraction policy, inventory, and merge evidence.

## Verification

- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/fetch-page-provider.test.ts` - PASS
- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts` - PASS
- `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/url-utils.test.ts src/tests/llm-context-searxng.test.ts` - PASS
- Plan grep verification for provider labels, `JINA_BASE_URL`, and docs - PASS

## Decisions Made

Followed the plan-specified provider precedence. `search_and_read` still has no hosted page-extraction selector; it inherits auto/local-first behavior through `fetchOnePage(result.url, { signal })`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Removed stale git index lock**
- **Found during:** Task 1 RED commit
- **Issue:** `git commit` failed because `.git/index.lock` existed from a defunct git process.
- **Fix:** Verified no active git process was using the lock, removed only `.git/index.lock`, then committed normally with hooks.
- **Files modified:** `.git/index.lock` removed
- **Verification:** Commit `60779044f` completed with hooks.
- **Committed in:** Not applicable; lock file was transient git metadata.

---

**Total deviations:** 1 auto-fixed (Rule 3).
**Impact on plan:** No product scope change.

## Issues Encountered

The Docker files had line-ending churn after Task 2. The final metadata pass normalized the files back to the committed content so no unrelated Docker diffs remained.

## Known Stubs

None.

## Threat Flags

None. The new self-hosted Reader boundary was already in the plan threat model and is documented in the policy/inventory updates.

## User Setup Required

Optional for self-hosted Reader quality: run the official OSS Jina Reader service outside this agent container and set `JINA_BASE_URL`, for example `http://127.0.0.1:3000`, in the persistent environment where GSD runs.

## Next Phase Readiness

Phase 05-03 can now add broader verification around direct/local fallback, private/internal URL boundaries, and shared `fetch_page` / `search_and_read` behavior using `src/tests/fetch-page-provider.test.ts` and `src/tests/llm-context-searxng.test.ts`.

## Self-Check: PASSED

- Found created/modified files on disk.
- Found task commits: `60779044f`, `cf5bb2ffd`, `3f61ca3d6`, `391acf2a5`.
- Confirmed no remaining uncommitted diffs in the plan-owned Docker files.

---
*Phase: 05-self-hosted-page-extraction*
*Completed: 2026-05-18*
