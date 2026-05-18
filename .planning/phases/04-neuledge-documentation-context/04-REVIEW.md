---
phase: 04-neuledge-documentation-context
reviewed: 2026-05-18T17:45:24Z
depth: standard
files_reviewed: 16
files_reviewed_list:
  - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  - docs/fork/UPSTREAM_MERGE_STRATEGY.md
  - src/resources/extensions/context7/backend.ts
  - src/resources/extensions/context7/command-docs-backend.ts
  - src/resources/extensions/context7/context7-backend.ts
  - src/resources/extensions/context7/format.ts
  - src/resources/extensions/context7/index.ts
  - src/resources/extensions/context7/neuledge-backend.ts
  - src/resources/extensions/gsd/commands-config.ts
  - src/resources/extensions/gsd/key-manager.ts
  - src/resources/extensions/gsd/preferences-models.ts
  - src/resources/extensions/gsd/preferences-types.ts
  - src/resources/extensions/gsd/preferences-validation.ts
  - src/tests/docs-backend-provider.test.ts
  - src/tests/docs-context7-compat.test.ts
  - src/tests/docs-neuledge.test.ts
findings:
  critical: 0
  warning: 2
  info: 0
  total: 2
status: issues_found
---

# Phase 04: Code Review Report

**Reviewed:** 2026-05-18T17:45:24Z
**Depth:** standard
**Files Reviewed:** 16
**Status:** issues_found

## Summary

Reviewed the documentation backend adapter, Neuledge integration, preference plumbing, key surfaces, fork docs, and focused tests. The implementation is generally narrow and adapter-based, but two issues need attention: per-call backend overrides are currently shadowed by persisted/global configuration, and the new Neuledge tests hardcode POSIX-only `/tmp` executable paths.

## Warnings

### WR-01: Tool Backend Override Is Ignored When A Preference Exists

**File:** `src/resources/extensions/context7/backend.ts:102`
**Issue:** `resolveEffectivePreference()` checks `DOCUMENTATION_BACKEND`, `preferences.md`, and stored `documentation_backend` before the tool-level `overridePreference`. That means the new `backend` parameter exposed by `resolve_library` and `get_library_docs` cannot actually override an existing configured preference, despite being named and described as an override. This differs from the existing search provider resolver, where the tool override wins first, and can make diagnostics or explicit one-off hosted/local calls route to the wrong backend.
**Fix:**
```ts
function resolveEffectivePreference(
	overridePreference?: string,
	authPath?: string,
): DocumentationBackendPreference {
	const override = toDocumentationBackendPreference(overridePreference);
	if (override) return override;

	const envPreference = toDocumentationBackendPreference(process.env.DOCUMENTATION_BACKEND);
	if (envPreference) return envPreference;

	const mdPreference = resolveDocumentationBackendFromPreferences();
	if (mdPreference) return mdPreference;

	const storedPreference = getDocumentationBackendPreference(authPath);
	if (storedPreference !== "auto") return storedPreference;

	return "auto";
}
```

### WR-02: New Neuledge Tests Use POSIX-Only Temporary Executable Paths

**File:** `src/tests/docs-neuledge.test.ts:6`
**Issue:** The tests hardcode `/tmp/gsd-test-context` and execute it through a shebang plus `chmodSync`. That is not portable to Windows, which this project explicitly supports, and can make the new focused test suite fail outside POSIX environments. `src/tests/docs-context7-compat.test.ts:5` has the same hardcoded executable path.
**Fix:** Allocate test paths with `mkdtempSync(join(tmpdir(), ...))` and create a platform-appropriate executable or wrapper path, for example:
```ts
const testDir = mkdtempSync(join(tmpdir(), "gsd-docs-context-"));
const testBin = join(testDir, process.platform === "win32" ? "context.cmd" : "context");
```
Then write a `.cmd` wrapper on Windows or spawn a Node script through a platform-compatible shim, and clean up the temporary directory in `finally`.

---

_Reviewed: 2026-05-18T17:45:24Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
