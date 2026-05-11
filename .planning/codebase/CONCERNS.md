# Concerns Map

Generated: 2026-05-11

Scope: current working tree at `/d/Pedro/Repos/exper/gsd-2`.

## Working Tree State

- The current checkout is very dirty before this mapping work.
- Modified files span root config, docs, native crates, vendored Pi packages, root source, bundled skills, tests, web, studio, and VS Code extension.
- The current branch is `feature/searxng-provider`.
- Planning work should avoid staging or rewriting unrelated files.
- Any future `$gsd-new-project` planning should distinguish this local checkout from the clean upstream-port work already pushed separately.

## Architectural Size

- The repository combines CLI runtime, agent SDK, LLM providers, workflow engine, web UI, native engine, VS Code extension, and Electron app.
- Cross-cutting changes can have a wide blast radius because `src/cli.ts`, resource sync, extension loading, and Pi package exports are tightly connected.
- Some packages are vendored from Pi, so upstream compatibility and local branding changes need careful separation.

## Startup Sensitivity

- `src/loader.ts` exists specifically to avoid expensive imports before environment setup.
- Extension discovery, resource sync, provider loading, and workspace package linking all affect perceived startup time.
- Adding eager imports in CLI, loader, or extension entrypoints can regress startup.
- Search and browser tools already use lazy-loading patterns that should be preserved.

## State And Data-Loss Risk

- GSD relies on disk state under `.gsd/`, worktrees, session files, and git branches.
- Worktree merge, task closeout, completed-unit tracking, and crash recovery are safety-critical.
- The docs describe many prior data-loss fixes; new workflow changes should include regression tests around state persistence and merge anchoring.
- Dirty-tree handling must remain conservative.

## Platform Risk

- Windows path handling appears heavily tested and historically fragile.
- Native modules, symlinks/junctions, shell command spawning, and web builds differ across Windows, macOS, and Linux.
- Loader and postinstall code include platform fallbacks that should not be simplified without test coverage.
- Rust native packaging includes per-platform npm package metadata.

## Provider And Network Risk

- LLM provider support spans multiple APIs, transports, OAuth flows, and payload formats.
- Search providers include Brave, Tavily, Ollama, and SearXNG with different auth and response shapes.
- Provider changes should classify errors clearly and avoid leaking secrets into logs or test artifacts.
- Live tests should be opt-in and credential-aware.

## Web Mode Risk

- Web mode crosses the CLI process, Next app, API routes, pty sessions, auth tokens, project switching, and live terminal streaming.
- Route/service contracts in `src/tests/web-*.test.ts` are important guardrails.
- UI work should account for multi-project state and terminal lifecycle cleanup.
- Web server startup on modern Node versions has specific regression coverage.

## Native Risk

- Native Rust helpers are performance-critical and platform-sensitive.
- TypeScript wrappers must stay aligned with Rust exports and package export maps.
- Native dev builds may differ from release builds.
- Tests should cover both wrapper behavior and expected fallback behavior where applicable.

## Documentation Drift

- The repo has extensive docs and release notes, but the current source is ahead of or different from some docs.
- Planning should treat docs as useful context but verify important claims against code.
- Generated codebase maps should be refreshed after large upstream merges or vendor syncs.
