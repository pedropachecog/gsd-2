# Integration Map

Generated: 2026-05-11

Scope: current working tree at `/d/Pedro/Repos/exper/gsd-2`.

Note: this checkout is dirty and includes local SearXNG search provider work.

## LLM Providers

- Provider abstraction is in `packages/pi-ai/src`.
- Built-in exports are centralized in `packages/pi-ai/src/index.ts`.
- Provider implementations include Anthropic, Anthropic Vertex, Google, Google Vertex, Google Gemini CLI, OpenAI completions, OpenAI responses, Azure OpenAI responses, Mistral, Amazon Bedrock, and OpenAI Codex responses.
- Runtime API key loading lives in `packages/pi-ai/src/env-api-keys.ts` and web-specific variants under `web-runtime-*`.
- OAuth integrations live in `packages/pi-ai/src/utils/oauth/*`.
- Model selection and registry behavior is coordinated by `packages/pi-coding-agent/src/core/model-registry.ts`, `model-resolver.ts`, and `model-discovery.ts`.

## Search And Documentation

- `src/resources/extensions/search-the-web` registers `search-the-web`, `fetch_page`, `search_and_read`, and `web_search`.
- Search provider selection lives in `src/resources/extensions/search-the-web/provider.ts`.
- Current provider set includes Brave, Tavily, Ollama, and SearXNG.
- SearXNG support is implemented in `src/resources/extensions/search-the-web/searxng.ts` and wired through `tool-search.ts`, `tool-llm-context.ts`, and `command-search-provider.ts`.
- Context7 integration lives in `src/resources/extensions/context7` and exposes documentation lookup tools.
- Google Search integration lives in `src/resources/extensions/google-search`.

## Browser Automation

- Browser automation is bundled as `src/resources/extensions/browser-tools`.
- It depends on Playwright and optionally Sharp.
- It exposes navigation, interaction, screenshots, console/network logs, accessibility tree inspection, PDF export, route mocking, device emulation, visual diff, and test generation tools.
- Tests for the browser tools live under `src/resources/extensions/browser-tools/tests`.

## External Protocols

- MCP server mode is implemented by `src/mcp-server.ts`.
- The server maps GSD tool definitions to MCP `tools/list` and `tools/call` over stdin/stdout.
- MCP client functionality is listed as a bundled extension in docs and is part of the broader Pi extension system.
- VS Code integration lives in `vscode-extension/src` and contributes commands, chat participant `@gsd`, keybindings, and sidebar webviews.

## GitHub And Git

- GitHub sync extension lives in `src/resources/extensions/github-sync`.
- It maps local GSD milestones, slices, tasks, issues, milestones, and PRs.
- Core git behavior lives in `src/resources/extensions/gsd/git-service.ts`, `native-git-bridge.ts`, `worktree.ts`, and `worktree-manager.ts`.
- Git operations use native helpers where possible and shell commands where needed.
- CI includes PR risk analysis through `.github/workflows/pr-risk.yml` and `scripts/pr-risk-check.mjs`.

## Web Mode

- Web startup is handled by `src/web-mode.ts`, `src/cli-web-branch.ts`, and `src/web/cli-entry.ts`.
- Server-side services for web mode live under `src/web/*`.
- Next API routes in `web/app/api/*` call those services and manage terminal streams, project switching, onboarding, settings, visualizer data, updates, diagnostics, and session control.
- Web auth/session persistence includes `src/web/web-auth-storage.ts`, `web/lib/auth.ts`, and token-related tests.

## Remote And Local OS Integrations

- `remote-questions` routes questions through Slack, Discord, and Telegram adapters.
- `mac-tools` exposes macOS Accessibility automation.
- `voice` provides voice input commands and shortcuts.
- `bg-shell` and `async-jobs` provide long-running shell process orchestration.
- Native clipboard and process APIs are available through `@gsd/native`.
