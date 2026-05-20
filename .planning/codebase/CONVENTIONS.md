# Conventions Map

Generated: 2026-05-11

Scope: current working tree at `/d/Pedro/Repos/exper/gsd-2`.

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
