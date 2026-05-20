<!-- GSD:project-start source:PROJECT.md -->
## Project

**GSD 2 Fork Maintenance**

This project is the working plan for maintaining this GSD 2 fork: a standalone TypeScript coding-agent CLI built on vendored Pi packages, bundled workflow extensions, a Next.js web mode, native Rust helpers, and editor integrations. The immediate focus is to keep the fork aligned with current upstream while preserving the local search-provider work, especially SearXNG support, and making future planning artifacts visible in git.

**Core Value:** The fork must stay safely portable to upstream GSD 2 while retaining the local capabilities that matter.

### Constraints

- **Brownfield safety**: Existing semantic local changes must not be reverted or mixed into planning or sync commits. Verify `git status` first; do not assume the checkout is dirty by default.
- **Upstream compatibility**: Local changes should be small, portable patches against current upstream GSD 2.
- **Runtime compatibility**: Node.js 22+ and npm remain the expected baseline because they are declared in `package.json`.
- **Startup performance**: Loader and extension entrypoints should preserve lazy-loading patterns to avoid CLI startup regressions.
- **Platform support**: Windows, macOS, and Linux behavior must stay covered because native modules, paths, shells, and symlinks are platform-sensitive.
- **Security**: Search/provider work must avoid leaking API keys, tokens, or local secrets into logs, docs, tests, or commits.
<!-- GSD:project-end -->

## Fork Sync Trigger Contract

When the user says any plain-English variant of "update the fork", "sync upstream", "catch up with upstream", "bring in upstream/main", "keep the repo up to date", or "run the fork sync", treat it as a request to use the saved fork maintenance framework.

Default action unless the user explicitly says status-only, preflight-only, or do-not-merge:

1. Run `npm run fork:preflight -- upstream/main`.
2. Run `npm run fork:impact -- upstream/main`.
3. Create a sync worktree with `npm run fork:start-worktree -- sync/upstream-YYYYMMDD upstream/main`.
4. Merge `upstream/main` inside the sync worktree.
5. Preserve the deltas in `docs/fork/FORK_DELTA_MANIFEST.json`, especially `.planning/**`, `docs/fork/**`, `AGENTS.md`, SearXNG, Neuledge, self-hosted page extraction, and local-first onboarding/provider UX.
6. Run `npm run fork:verify-local-first`.
7. Commit the verified sync result.

Status-only phrases such as "check fork sync status", "how far behind are we", "what would change", or "preflight only" mean run preflight and impact reporting without merging.

Do not redesign this process from scratch. `docs/fork/FORK_MAINTENANCE.md` is the operating model, and `docs/fork/FORK_DELTA_MANIFEST.json` is the machine-readable preservation source.

<!-- GSD:stack-start source:codebase/STACK.md -->
## Technology Stack

## Runtime
- Primary runtime is Node.js, with `package.json` requiring `node >=22.0.0`.
- Package manager is npm, currently declared as `npm@10.9.3`.
- Root package is `gsd-pi`, an ESM package with CLI bins `gsd` and `gsd-cli` pointing at `dist/loader.js`.
- TypeScript is the main implementation language for CLI, agent, extensions, tests, and web services.
- Rust provides native performance modules under `native/crates/*`, exported to TypeScript through `@gsd/native`.
## Monorepo Shape
- Workspaces are declared for `packages/*` and `studio`.
- Root application code lives in `src/`.
- Vendored Pi packages live under `packages/pi-coding-agent`, `packages/pi-agent-core`, `packages/pi-ai`, and `packages/pi-tui`.
- Native bindings live in `packages/native` with Rust implementation under `native/`.
- Browser web UI lives in `web/`.
- Electron desktop experiment lives in `studio/`.
- VS Code integration lives in `vscode-extension/`.
## Frontend
- `web/` is a Next.js app using React 19, Next 16, TypeScript, Radix UI, Tailwind CSS 4, lucide-react, xterm, CodeMirror, and motion.
- Main web UI files are in `web/app`, `web/components/gsd`, `web/components/ui`, and `web/lib`.
- Web API routes under `web/app/api/*` bridge to GSD services in `src/web/*`.
- `studio/` uses Electron, Vite, React 19, Zustand, and Tailwind CSS.
- `vscode-extension/` uses the VS Code extension API and TypeScript.
## Backend And Agent Core
- `src/loader.ts` is the fast bootstrapper and environment setup layer.
- `src/cli.ts` wires the Pi SDK managers, resource loader, onboarding, web mode, and interactive or headless modes.
- `packages/pi-agent-core/src/agent.ts` and `agent-loop.ts` contain the provider/tool execution loop.
- `packages/pi-coding-agent/src/core/*` contains session, tool, extension, settings, compaction, LSP, export, and runtime infrastructure.
- `packages/pi-ai/src/*` contains multi-provider LLM abstractions and provider implementations.
## Native Stack
- Rust workspace is declared in `native/Cargo.toml`.
- Main N-API engine crate is `native/crates/engine`.
- Native modules include grep, glob, process listing, AST search, diff, syntax highlighting, HTML, image, text, fd, JSON parse, stream process, truncate, TTSR, and GSD parser helpers.
- TypeScript wrappers live in `packages/native/src/*`.
## Testing And Tooling
- Root tests use Node's built-in test runner with TypeScript stripping and `src/resources/extensions/gsd/tests/resolve-ts.mjs`.
- Coverage uses `c8`.
- Web linting uses ESLint through `web/package.json`.
- CI workflows live in `.github/workflows`.
- Security scanning is handled by `scripts/secret-scan.sh`, `scripts/base64-scan.sh`, and `src/tests/secret-scan.test.ts`.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

## TypeScript
- The repo uses ESM and TypeScript with `module` and `moduleResolution` set to `NodeNext`.
- Source imports generally include `.js` extensions even when importing TypeScript source.
- Root TypeScript target is ES2022.
- Root `tsconfig.json` is strict and emits declarations.
- Extension typechecking uses `tsconfig.extensions.json` with `allowImportingTsExtensions`, `allowJs`, and `noEmit`.
- Public surfaces are commonly preserved through barrel files while implementation moves into focused modules.
## File Organization
- Root app code is organized by entrypoint and service area in `src/`.
- GSD extension modules are organized by workflow concern in `src/resources/extensions/gsd`.
- Tests are colocated by subsystem in `src/tests`, `src/resources/extensions/gsd/tests`, or package-local `__tests__`.
- Web UI separates domain components in `web/components/gsd` from reusable primitives in `web/components/ui`.
- Native Rust implementation and TypeScript wrapper surfaces are kept separate.
## Naming
- CLI and workflow files use kebab-case filenames.
- TypeScript exports use camelCase for functions and PascalCase for classes/types.
- GSD workflow IDs and document names use stable uppercase artifacts where user-facing, such as `PROJECT.md`, `REQUIREMENTS.md`, `GRAPH.yaml`, and `DEFINITION.yaml`.
- YAML workflow definitions use snake_case externally and are converted to camelCase TypeScript types internally.
## Error Handling
- Core GSD errors use typed error classes and constants under `src/resources/extensions/gsd/errors.ts`.
- Many persistence operations prefer graceful degradation with warnings where failure should not crash the CLI.
- Git operations normalize locale-sensitive errors and wrap merge conflict conditions in specific error classes.
- Provider and search integrations classify auth, rate limit, network, timeout, and provider errors into structured detail fields.
## Persistence
- Runtime workflow state is disk-first, especially under `.gsd/`.
- Writes that affect workflow state often use atomic write helpers.
- Registry writes use temp files and rename semantics.
- JSON and JSONL helpers exist for persisted state and activity logs.
- Worktree state is tracked with explicit directories and branch naming conventions.
## Extension Patterns
- Extensions register through a default function receiving `ExtensionAPI`.
- Manifest-enabled extensions include `extension-manifest.json`.
- Package-level extension entrypoints can be declared through `package.json` `pi.extensions`.
- Extensions use hooks such as `session_start`, `session_shutdown`, `before_provider_request`, `model_select`, and `agent_end`.
- Heavy tools are often lazily imported after session start to reduce startup cost.
## Testing Style
- Node's built-in test runner is the default for TypeScript tests.
- Test scripts use `--experimental-strip-types` and the repo-specific resolver hook.
- Integration tests are separated by naming and script selection.
- Native tests often build native dev artifacts before running package-local tests.
- Web behavior is covered by API/contract tests in `src/tests/web-*` and runtime harnesses under `src/tests/integration`.
## Build And Release
- Workspace package builds precede root build.
- Resource copying is explicit: resources, themes, and export HTML each have scripts.
- Web assets are built or staged through dedicated scripts rather than relying only on Next defaults.
- Version sync scripts update package and platform metadata before publish.
- Release and changelog generation are scripted.
## Security And Safety
- Secret scanning is part of the root scripts and test suite.
- Prompt injection scanning exists for docs-oriented workflows.
- Git helpers avoid prompting by setting no-prompt environment constants.
- Worktree and branch helpers validate names and detect stale directories.
- The project includes explicit data-loss-prevention logic around auto mode, worktree merge, and task closeout.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

## System Overview
## Control Flow
## GSD Workflow Layer
- Core workflow extension entry is `src/resources/extensions/gsd/index.ts`.
- Registration happens in `src/resources/extensions/gsd/bootstrap/register-extension.ts`.
- `/gsd` command dispatch is centralized through `src/resources/extensions/gsd/commands/*`.
- Auto mode is split under `src/resources/extensions/gsd/auto/*`.
- Legacy barrel files such as `auto-loop.ts` preserve public imports while implementation lives in focused modules.
- Workflow documents and runtime state are stored on disk, primarily under `.gsd/` for v2.
- The current `$gsd-new-project` mapping flow creates `.planning/codebase/*` as a brownfield bootstrap artifact.
## State Model
- `.gsd/` is the active source of truth for runtime workflow state.
- State derivation reads files from disk rather than trusting long-lived process memory.
- Sessions are persisted under `~/.gsd/sessions` or project-scoped directories selected by hooks.
- Resource sync copies bundled agents, skills, extensions, and workflow assets into `~/.gsd/agent`.
- Worktrees isolate long-running milestone work under `.gsd/worktrees/*` when enabled.
## Extension Model
- Extension discovery is implemented in `src/extension-discovery.ts`.
- Manifest and enable/disable state are handled by `src/extension-registry.ts`.
- Extensions can expose commands, tools, hooks, shortcuts, and custom UI.
- Bundled extension directories can be manifest-driven through `package.json` `pi.extensions` or by `index.ts` fallback.
- Core extension `gsd` cannot be disabled through the registry.
## Web Architecture
- Browser web mode has a Next.js frontend under `web/`.
- Root Next page is `web/app/page.tsx`; application shell components live in `web/components/gsd`.
- API routes in `web/app/api/*` wrap Node services in `src/web/*`.
- Terminal interaction uses pty/session managers in `web/lib/pty-manager.ts` and terminal components under `web/components/gsd`.
- `src/cli-web-branch.ts` routes CLI invocations into web mode and stop behavior.
## Native Architecture
- Rust crates in `native/crates` implement high-throughput operations.
- TypeScript wrappers in `packages/native/src` provide stable import surfaces.
- Native helpers are used for grep/glob/git/parser/process/text/image operations where speed or platform behavior matters.
## Release Shape
- Build script `npm run build` compiles workspace packages, root TypeScript, copies resources/themes/export HTML, and builds web assets if stale.
- Published package includes `dist`, `dist/web`, `packages`, `pkg`, `src/resources`, and install scripts.
- Postinstall links workspace packages and verifies native/platform assets.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

- `fork-sync`: Use when the user asks in plain English to update this fork, sync upstream, catch up with upstream/main, check how far behind the fork is, or run fork sync/preflight/status. Follow `.codex/skills/fork-sync/SKILL.md`.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.

Discussion mode rule: when a GSD workflow is set to discussion mode, never auto-accept default or recommended answers just because interactive prompts are unavailable. Use text mode instead: present numbered plain-text choices and wait for the user's explicit response. Only auto-select defaults when the user explicitly requested `--auto` or an equivalent automation mode.

Discussion choice format: when presenting GSD discussion decisions, always show all meaningful alternatives and mark exactly one option as **Recommended** with a short reason. Do not offer vague options such as "agent discretion", "you decide", or equivalent placeholders. If the user wants the agent to decide, first present the concrete alternatives and the recommendation, then let the user explicitly accept the recommendation.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
