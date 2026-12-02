# vlossom-mcp

[![npm version](https://img.shields.io/npm/v/vlossom-mcp)](https://www.npmjs.com/package/vlossom-mcp)
[![license](https://img.shields.io/npm/l/vlossom-mcp)](./LICENSE)
[![node](https://img.shields.io/node/v/vlossom-mcp)](https://nodejs.org)

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io) server for AI agents building with [Vlossom UI](https://github.com/vlossom-ui/vlossom).

`vlossom-mcp` is a compact source-of-truth harness. It helps agents discover, reference, scaffold setup shapes, and validate Vlossom APIs without inventing component contracts.

It is not a documentation chatbot. It is not a generic Vue generator. It is not a GitHub issue bot.

## Install

Run it directly:

```bash
npx vlossom-mcp
```

Register it in Claude Code:

```bash
claude mcp add vlossom -- npx -y vlossom-mcp@latest
```

Or add it to an MCP config file:

```json
{
    "mcpServers": {
        "vlossom": {
            "command": "npx",
            "args": ["-y", "vlossom-mcp@latest"]
        }
    }
}
```

## Public Contract

The default public MCP surface is intentionally limited to four tools:

| Tool                     | Role                                                                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `search_vlossom`         | Return compact ids and one-line descriptions for components (default), directives, composables, tokens, options, changelog, or rules. `intent:'build-ui'` also matches curated recipe ids. |
| `get_vlossom_reference`  | Return the exact API for one id, or several ids of the same type with `ids`. Without an id, return a compact index of that type. `include` selects component fields. |
| `scaffold_vlossom_code`  | Create a project setup pinned to the latest stable Vlossom, a v2 StyleSet object, or component tags derived from metadata.              |
| `validate_vlossom_usage` | Validate SFCs, snippets, StyleSets, and project setup against metadata for the installed version, with the default Vlossom-first guard. |

The public workflow is:

```txt
Search -> Reference -> Scaffold -> Validate
```

1. Search with `search_vlossom`.
2. Reference exact APIs and rules with `get_vlossom_reference`.
3. Scaffold a Vlossom-native starting point with `scaffold_vlossom_code`.
4. Validate before finalizing with `validate_vlossom_usage`.

## Vlossom-First Harness Defaults

When an agent uses this MCP, Vlossom-first is the default. The MCP should keep UI work on registry-backed Vlossom components whenever the detected Vlossom version has coverage.

This is still a harness, not a generic code-style reviewer. It reports Vlossom-specific facts and violations such as native controls or third-party UI where Vlossom coverage exists. Use `context.vlossomFirst: "off"` only for explicit user exceptions.

For a new project:

```txt
scaffold_vlossom_code(kind: "project-setup")
  -> validate_vlossom_usage(kind: "project-setup")
  -> search_vlossom(intent: "build-ui")
```

For a migration:

```txt
validate_vlossom_usage(kind: "project-setup")
  -> search_vlossom(intent: "build-ui")
  -> get_vlossom_reference
  -> validate_vlossom_usage
```

For feature work:

```txt
search_vlossom(intent: "build-ui")
  -> get_vlossom_reference(type: "component", id: "VsSelect")
  -> scaffold_vlossom_code(kind: "component-usage", components: ["VsSelect"])
  -> validate_vlossom_usage
```

`validate_vlossom_usage` treats empty code as `status: "skipped"` with `valid: false`. Empty input is never valid.

Validation reports an unknown static attribute as a warning, because Vue passes it through to the root element. Unknown bound props (`:prop`), unknown slots, and unknown components are errors. Undocumented events are warnings.

## Token Budget

Responses are compact JSON. Fields with no information are omitted: undefined values, `required: false`, empty defaults, and a `versionSupport` that is supported.

- `search_vlossom` returns ids, one-line descriptions, and categories only.
- `get_vlossom_reference` defaults to `include: ["api", "examples"]` for components. Pass `include: ["props"]` (or `events`, `slots`, `methods`, `styleSet`, `source`) to fetch only what you need.
- Without an id, `get_vlossom_reference` returns an index: public composables, directives, CSS tokens grouped by category with a palette summary, or `createVlossom` options with plugin method names.
- The changelog returns releases newer than the detected version, or the latest five releases.

Run `pnpm measure` to print per-call payload sizes.

## Installed Version

Vlossom metadata is resolved from GitHub for the user's installed version. The facade tools return `versionContext` when a project version is provided or detected.

Pass the user's installed Vlossom version through `lockfile`, `version`, or `packageJson`:

```ts
search_vlossom({ query: 'button', target: 'component', packageJson });
get_vlossom_reference({ type: 'component', id: 'VsButton', version: '2.3.1' });
scaffold_vlossom_code({ kind: 'component-usage', components: ['VsButton'], context: { packageJson } });
validate_vlossom_usage({ kind: 'sfc', code, packageJson, lockfile });
```

A caret or tilde range in `packageJson` (for example `^2.0.0`) resolves to the latest stable release that the range allows, because that is what a fresh install gets. This is a guess about what a fresh install receives, not the version actually on disk. Pass `lockfile` (the contents of `pnpm-lock.yaml`, `package-lock.json`, `npm-shrinkwrap.json`, or `yarn.lock`) for the exact installed version instead; it takes priority over the `packageJson` range.

The runtime checks refs in this order: `vlossom-v{version}`, `v{version}`, `{version}`, then `main`. If it falls back to `main`, `versionContext.warnings` states that the version-specific guarantee is weakened.

An entry carries `versionSupport` only when it is unavailable in the detected version. Scaffolding and validation report unsupported components, while the agent decides whether to upgrade, replace, or avoid that API.

`search_vlossom` with `intent: "setup"` or `"migration"`, and `validate_vlossom_usage` with `kind: "project-setup"`, add `versionContext.latestStable` from the npm registry. If the project is older, they add a warning that names the latest stable version.

## Prompts

Two MCP prompts give clients a one-click entry into the workflows above, without adding a tool:

- `vlossom-new-project` — scaffold, validate, then search for components.
- `vlossom-migrate(fromVersion?, toVersion?)` — diff the component API with `get_vlossom_reference(type:'changelog', compareTo)`, then validate project setup.

## Runtime Data

Component, directive, composable, token, source, and release references are fetched from GitHub on demand instead of bundled into generated JSON data files. One GitHub tree call lists the source files for a ref; files are then read from `raw.githubusercontent.com` and cached in memory, plus on disk for version-pinned refs (not `main`) so a new session does not refetch data for an already-seen version.

Set `VLOSSOM_GITHUB_TOKEN` to raise the GitHub API rate limit. Set `VLOSSOM_MCP_CACHE_DIR` to change the disk cache location (default `~/.cache/vlossom-mcp`).

## Local Development

```bash
cd packages/vlossom-mcp
pnpm install
pnpm build
pnpm test
pnpm verify
pnpm measure
node dist/index.js
```

Local MCP config:

```json
{
    "mcpServers": {
        "vlossom": {
            "command": "node",
            "args": ["packages/vlossom-mcp/dist/index.js"]
        }
    }
}
```

## Document Map

- [PHILOSOPHY.md](./PHILOSOPHY.md) explains the mission, non-goals, Vlossom-first harness policy, validation policy, and side-effect policy.
- [ARCHITECTURE.md](./ARCHITECTURE.md) maps the current implementation surface and internal modules.
- [DECISIONS.md](./DECISIONS.md) is a chronological decision log and may mention historical tool names.

## Requirements

- Node.js 24+
- An MCP client that speaks protocol `2025-11-25` or `2026-07-28`

## License

MIT
