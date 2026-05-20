---
phase: 01-local-first-fork-baseline
reviewed: 2026-05-12T22:19:44Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  - docs/fork/LOCAL_FIRST_POLICY.md
  - docs/fork/UPSTREAM_MERGE_STRATEGY.md
  - docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md
findings:
  critical: 0
  warning: 3
  info: 0
  total: 3
status: issues_found
---

# Phase 1: Code Review Report

**Reviewed:** 2026-05-12T22:19:44Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

Reviewed the four fork-baseline documentation files for stale claims, missing source evidence, secret leakage risk, and maintainability problems. No real secrets or realistic tokens were found in the reviewed files, and the archived roadmap evidence matches the cited git commit. The main issue is that the cloud dependency inventory is intended to be authoritative, but several hosted/network surfaces are either not covered by its reproducible audit commands or not cited in the relevant inventory rows.

## Warnings

### WR-01: Inventory Audit Commands Do Not Cover The Declared Scope

**File:** `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md:18`
**Issue:** The documented audit commands only scan `src packages web docs .github scripts tests`, but this inventory is scoped to the full fork baseline and includes rows sourced from files outside that command set, such as `Dockerfile`. Re-running the documented commands will miss root and workspace surfaces like `Dockerfile`, `package.json`, `native/`, `studio/`, and `vscode-extension/`, which makes future inventory updates easy to under-scope.
**Fix:**
```bash
rg -n "https?://" package.json Dockerfile src packages web native studio vscode-extension docs .github scripts tests --glob '!**/node_modules/**' --glob '!dist/**' --glob '!build/**'
rg -n "API_KEY|TOKEN|BASE_URL|WEBHOOK|SECRET|GITHUB|NPM|CONTEXT7|JINA|TAVILY|BRAVE|OLLAMA|GEMINI|SLACK|DISCORD|TELEGRAM|GROQ" package.json Dockerfile src packages web native studio vscode-extension docs .github scripts tests --glob '!**/node_modules/**' --glob '!dist/**' --glob '!build/**'
```

### WR-02: npm Update Row Omits Web And Slash-Command Update Paths

**File:** `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md:66`
**Issue:** The `npm update checks` row describes only the CLI update checker and cites `src/update-check.ts` / `src/update-cmd.ts`. Current code also has a web update service that fetches `https://registry.npmjs.org/gsd-pi/latest` and spawns `npm install -g gsd-pi@latest` (`src/web/update-service.ts:5`, `src/web/update-service.ts:23`, `src/web/update-service.ts:72`), plus a `/gsd update` handler that shells out to npm (`src/resources/extensions/gsd/commands-handlers.ts:380`, `src/resources/extensions/gsd/commands-handlers.ts:397`). The row under-reports runtime surfaces that can reach npm.
**Fix:** Update the row to describe CLI, web, and slash-command update paths, and add the missing source citations above.

### WR-03: Share Row Omits The Hosted Viewer URL Boundary

**File:** `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md:52`
**Issue:** The `GitHub gist sharing` row documents the private gist upload but not the hosted viewer URL path. The implementation builds share links with `PI_SHARE_VIEWER_URL`, defaulting to `https://pi.dev/session/` (`packages/pi-coding-agent/src/config.ts:178`, `packages/pi-coding-agent/src/config.ts:182`). That is a separate hosted/configurable boundary because the generated share URL can expose the gist identifier to the configured viewer service.
**Fix:** Add `PI_SHARE_VIEWER_URL` to the row's env/config field, describe the default viewer behavior, and cite `packages/pi-coding-agent/src/config.ts:178` and `packages/pi-coding-agent/src/config.ts:182`.

---

_Reviewed: 2026-05-12T22:19:44Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
