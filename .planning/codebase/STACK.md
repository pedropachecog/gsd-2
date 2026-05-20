# Stack Map

Generated: 2026-05-11

Scope: current working tree at `/d/Pedro/Repos/exper/gsd-2`.

Note: this checkout is dirty and on `feature/searxng-provider`; this map describes the files currently on disk, not only committed upstream state.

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
