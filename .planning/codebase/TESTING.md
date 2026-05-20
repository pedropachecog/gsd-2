# Testing Map

Generated: 2026-05-11

Scope: current working tree at `/d/Pedro/Repos/exper/gsd-2`.

## Test Commands

- `npm run test:unit` runs GSD extension tests and root tests through Node's test runner.
- `npm run test:integration` runs integration-labeled GSD and root tests.
- `npm run test` runs unit then integration tests.
- `npm run test:coverage` runs c8 coverage with thresholds.
- `npm run test:smoke` runs `tests/smoke/run.ts`.
- `npm run test:fixtures` runs fixture playback through `tests/fixtures/run.ts`.
- `npm run test:live` and `npm run test:live-regression` run live provider-oriented suites.
- `npm run test:browser-tools` runs browser tools tests.
- `npm run test:native` runs selected native wrapper tests.
- `npm run test:secret-scan` runs the secret scan test.

## Build And Typecheck Commands

- `npm run build:pi` builds native package wrappers and vendored Pi packages.
- `npm run build` builds packages, root TypeScript, resources, themes, export HTML, and stale web assets.
- `npm run typecheck:extensions` typechecks extension/resource code through `tsconfig.extensions.json`.
- `npm --prefix web run build` builds the Next web app.
- `npm run validate-pack` validates publish packaging.
- `npm run secret-scan` runs shell-based secret scanning.

## Main Test Areas

- `src/resources/extensions/gsd/tests` is the largest suite and covers auto mode, state derivation, parser behavior, worktrees, migrations, queues, commands, dashboards, budgets, recovery, preferences, and verification gates.
- `src/tests` covers root runtime behavior: extension discovery, web mode, MCP server, update checks, search providers, token counting, resource loading, onboarding, terminal parsing, secret scans, and smoke contracts.
- `packages/pi-agent-core/src/agent.test.ts` covers core agent behavior.
- `packages/pi-coding-agent/src/core/*test.ts` covers Pi runtime infrastructure.
- `packages/native/src/__tests__` covers native TypeScript wrappers.
- `src/resources/extensions/browser-tools/tests` covers browser automation tools.

## Integration Harnesses

- `src/tests/integration` contains pack install, web mode assembled/runtime, and E2E smoke harnesses.
- `tests/fixtures` contains record/playback infrastructure for deterministic agent behavior.
- `tests/live` contains live Anthropic and OpenAI round-trip checks.
- `tests/repro-worktree-bug` contains reproduction and verification scripts for worktree issues.
- `tests/smoke` checks help, init, and version behavior.

## Coverage Expectations

- Current coverage thresholds in `package.json` are 50 percent statements, 50 percent lines, 20 percent branches, and 20 percent functions.
- Coverage excludes GSD extension tests, root tests, scripts, native code, and node_modules paths.
- This threshold is intentionally modest because the repo includes a large amount of integration-heavy runtime behavior.

## Testing Risks

- The full suite can be expensive because it touches worktrees, native modules, web mode, extension loading, and provider behavior.
- Live tests require external credentials and should not be assumed safe for local CI.
- Native tests may depend on built Rust artifacts and platform-specific optional dependencies.
- Web builds can be sensitive to Node and Next versions.
- The current checkout is dirty, so failures may reflect local uncommitted changes.

## Practical Test Selection

- For core GSD workflow changes, start with focused files in `src/resources/extensions/gsd/tests`.
- For search provider changes, run `src/tests/search-*.test.ts`, `src/tests/llm-context-*.test.ts`, and `src/tests/native-search.test.ts`.
- For CLI startup changes, run smoke tests plus startup, loader, resource, and postinstall tests.
- For web changes, run `src/tests/web-*.test.ts` and the relevant Next build or lint command.
- For native changes, run package-native tests and the Rust/native build path.
- For release changes, run build, typecheck, secret scan, and validate-pack.
