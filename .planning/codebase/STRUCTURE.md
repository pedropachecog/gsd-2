# Structure Map

Generated: 2026-05-11

Scope: current working tree at `/d/Pedro/Repos/exper/gsd-2`.

## Top-Level Directories

- `.github/` contains issue/PR templates, CODEOWNERS, funding metadata, and CI workflows.
- `.gsd/` contains active GSD runtime/project state when present.
- `.planning/` is the planning bootstrap area used by this command.
- `.plans/` contains historical or working design plans.
- `docker/` contains sandbox/runtime Docker configuration.
- `docs/` contains product, user, architecture, and extension documentation.
- `native/` contains Rust crates, native package metadata, and native build scripts.
- `packages/` contains vendored Pi packages and native TypeScript wrappers.
- `scripts/` contains build, release, scan, validation, and local development scripts.
- `src/` contains root GSD CLI, web services, resources, tests, and bundled extensions.
- `studio/` contains the Electron/Vite desktop app.
- `tests/` contains smoke, fixture, live, and regression harnesses.
- `vscode-extension/` contains the VS Code extension.
- `web/` contains the Next.js web frontend.

## Root Source

- `src/loader.ts` is the fast CLI bootstrap.
- `src/cli.ts` is the full CLI entry after environment setup.
- `src/app-paths.ts`, `src/resource-loader.ts`, and `src/tool-bootstrap.ts` handle paths, bundled resource sync, and managed tools.
- `src/cli-web-branch.ts`, `src/web-mode.ts`, and `src/web/*` implement web mode.
- `src/mcp-server.ts` implements MCP server mode.
- `src/tests/*` contains root-level unit and integration tests.

## Bundled Resources

- `src/resources/extensions` contains all bundled extensions.
- `src/resources/agents` contains bundled agent instructions.
- `src/resources/skills` contains bundled skills and skill rule packs.
- `src/resources/GSD-WORKFLOW.md` is the manual bootstrap protocol referenced by the loader.

## Core Extension

- `src/resources/extensions/gsd/index.ts` is the extension entry point.
- `src/resources/extensions/gsd/bootstrap` registers commands, tools, hooks, shortcuts, system context, journal tools, DB tools, and write gates.
- `src/resources/extensions/gsd/commands` contains command catalog, dispatcher, context, and handler modules.
- `src/resources/extensions/gsd/auto` contains the auto-loop pipeline modules.
- `src/resources/extensions/gsd/prompts` contains prompt templates for workflow phases.
- `src/resources/extensions/gsd/tests` contains extensive workflow, parser, state, git, auto, and dashboard tests.

## Pi Packages

- `packages/pi-coding-agent` owns CLI runtime, SDK, session manager, tools, extension loader, settings, LSP, export, compaction, and TUI integration.
- `packages/pi-agent-core` owns the provider-agnostic agent loop and event stream.
- `packages/pi-ai` owns model/provider definitions, streaming APIs, OAuth, API key resolution, and provider payload transformations.
- `packages/pi-tui` owns terminal rendering primitives, overlays, editor, autocomplete, keybindings, images, and terminal utilities.
- `packages/native` owns TypeScript wrappers for Rust native modules.

## Web Package

- `web/app` contains Next layout, page, global styles, proxy, and API routes.
- `web/components/gsd` contains domain components for dashboard, terminal, files, roadmap, diagnostics, settings, onboarding, visualizer, and app shell.
- `web/components/ui` contains reusable Radix/shadcn-style UI primitives.
- `web/lib` contains contracts, pty management, workspace store, command execution, visualizer types, settings types, auth, and URL helpers.
- `web/public` contains icons and logo assets.

## Desktop And Editor Packages

- `studio/src/main`, `studio/src/preload`, and `studio/src/renderer` split Electron main, preload, and React renderer code.
- `vscode-extension/src/extension.ts` activates the extension.
- `vscode-extension/src/chat-participant.ts` registers the `@gsd` chat participant.
- `vscode-extension/src/sidebar.ts` implements sidebar webview behavior.
- `vscode-extension/src/gsd-client.ts` handles process/RPC integration with the GSD binary.

## Tests

- Root tests are under `src/tests`.
- GSD workflow tests are under `src/resources/extensions/gsd/tests`.
- Browser extension tests are under `src/resources/extensions/browser-tools/tests`.
- Native wrapper tests are under `packages/native/src/__tests__`.
- Smoke tests are under `tests/smoke`.
- Live provider tests are under `tests/live` and `tests/live-regression`.
