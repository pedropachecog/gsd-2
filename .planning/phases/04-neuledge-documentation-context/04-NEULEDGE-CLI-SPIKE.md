# Phase 04 Neuledge CLI/API Spike

**Recorded:** 2026-05-18
**Scope:** Version/help-only verification for the Neuledge `context` CLI.

## Command Boundary

This spike intentionally ran only version and help commands:

- `context --version`
- `context --help`
- `context list --help`
- `context query --help`
- `npx --yes @neuledge/context --version`
- `npx --yes @neuledge/context --help`

Do not call context browse or context install during automatic docs lookup.

No package names, topics, queries, registry browse requests, package installs, API keys, bearer tokens, or local private paths were used.

## Local `context` CLI Evidence

`command -v context` found an installed executable:

```text
/home/agent/.npm-global/bin/context
```

### `context --version`

```text
0.5.1
```

### `context --help`

```text
Usage: context [options] [command]

Local-first documentation for AI agents

Options:
  -V, --version                          output the version number
  -h, --help                             display help for command

Commands:
  add [options] <source>                 Install a documentation package from file, URL, GitHub, git repo, or local directory
  list                                   Show installed packages
  remove <name>                          Remove a documentation package
  serve [options]                        Start the MCP server
  query <library> <topic>                Query documentation from an installed package
  browse [options] <package>             Search for packages available on the registry server
  install [options] <package> [version]  Download and install a package from the registry server
  help [command]                         display help for command
```

### `context list --help`

```text
Usage: context list [options]

Show installed packages

Options:
  -h, --help  display help for command
```

### `context query --help`

```text
Usage: context query [options] <library> <topic>

Query documentation from an installed package

Arguments:
  library     Package name with version (e.g., nextjs@15.0)
  topic       Use a short API name, keyword, or phrase (for example:
              'createServer', 'cors middleware'). Search terms are all matched
              together, so extra words will narrow but can also eliminate
              results.

Options:
  -h, --help  display help for command
```

## `npx --yes @neuledge/context` Evidence

### `npx --yes @neuledge/context --version`

The command emitted a Node color-environment warning in this terminal, then:

```text
0.5.1
```

### `npx --yes @neuledge/context --help`

The command emitted the same Node color-environment warning in this terminal, then:

```text
Usage: context [options] [command]

Local-first documentation for AI agents

Options:
  -V, --version                          output the version number
  -h, --help                             display help for command

Commands:
  add [options] <source>                 Install a documentation package from file, URL, GitHub, git repo, or local directory
  list                                   Show installed packages
  remove <name>                          Remove a documentation package
  serve [options]                        Start the MCP server
  query <library> <topic>                Query documentation from an installed package
  browse [options] <package>             Search for packages available on the registry server
  install [options] <package> [version]  Download and install a package from the registry server
  help [command]                         display help for command
```

## Phase 4 Usage Decision

Phase 4 can use `context list` and `context query` through `NEULEDGE_CONTEXT_BIN` when that environment variable points at a user-provided Neuledge `context` executable.

The backend must not call `context browse` or `context install` during automatic documentation lookup because those commands are registry-facing. Automatic docs lookup should remain installed-package-only for Neuledge.

## Parser Contract

Downstream implementation should parse and normalize only these fields:

- **package id:** stable package identifier accepted by `context query`, including version when present.
- **title/name:** display name from `context list` output. If only one name is available, use it for both title and package id derivation as appropriate.
- **version:** package version when present in `context list` output or embedded in the package id.
- **optional description:** human-readable package description when present in `context list` output.
- **docs text stdout:** raw stdout returned by `context query <library> <topic>`, passed through the shared documentation formatting and truncation path.

Parser expectations should stay tolerant because the help text confirms the command shape, not a formal machine-readable output format. The adapter should treat stderr or non-zero exit codes as Neuledge backend errors and should not leak local paths or command environment values in user-visible error text.
