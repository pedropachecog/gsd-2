# Architecture Map

Generated: 2026-05-11

Scope: current working tree at `/d/Pedro/Repos/exper/gsd-2`.

## System Overview

GSD 2 is a branded coding agent application built on vendored Pi packages.

The root CLI boot path is `src/loader.ts` -> `src/cli.ts` -> Pi session creation.

`src/loader.ts` stays lightweight and sets process-level environment before importing SDK-heavy code.

`src/cli.ts` parses CLI flags, handles subcommands, web mode, onboarding, resource sync, model selection, and session mode.

The Pi agent core manages LLM streaming, tool calls, session persistence, UI rendering, extension loading, and transport modes.

The bundled GSD extension adds project workflow, auto mode, worktrees, planning documents, verification, dashboards, and custom workflow support.

## Control Flow

1. `dist/loader.js` or `src/loader.ts` starts the CLI.
2. Loader discovers bundled extensions and writes `GSD_BUNDLED_EXTENSION_PATHS`.
3. Loader imports `src/cli.ts`.
4. CLI initializes resources and SDK managers.
5. Interactive, print, RPC, MCP, web, or subcommand mode starts.
6. Extensions register tools, commands, hooks, shortcuts, and UI components.
7. Agent sessions run through `packages/pi-agent-core/src/agent-loop.ts`.
8. Tool calls are mediated by Pi coding-agent runtime infrastructure.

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
