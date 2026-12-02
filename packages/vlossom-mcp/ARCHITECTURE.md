# vlossom-mcp Architecture

This document maps the current implementation. For mission, non-goals, and policy rationale, see [PHILOSOPHY.md](./PHILOSOPHY.md).

## Runtime Surface

`src/server.ts` registers the default surface in this order:

1. `search_vlossom`
2. `get_vlossom_reference`
3. `scaffold_vlossom_code`
4. `validate_vlossom_usage`
5. core resources
6. core prompts

The old granular public tool surface and side-workflow tools have been removed rather than kept as opt-in modes.

The server uses the MCP TypeScript SDK v2 (`@modelcontextprotocol/server`). `src/index.ts` calls `serveStdio(createServer)`, which serves both stateless `2026-07-28` clients and `2025-11-25` clients that send `initialize`. The server keeps no session state. `tools/list` and resource lists carry cache hints; resources carry their own `cacheHint`.

## Facade Tools

| Tool                     | Implementation Role                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `search_vlossom`         | Ranks the component index (or an explicit target) and returns ids, one-line descriptions, and categories. `intent:'build-ui'` also matches curated multi-component recipe ids. |
| `get_vlossom_reference`  | Returns one compact reference, several with `ids`, or a compact index when `id` is omitted. `include` limits component fields. `type:'changelog'` with `compareTo` returns a structured component API diff instead of release notes. |
| `scaffold_vlossom_code`  | Builds project setup from the latest stable release, or component tags and StyleSet objects from metadata.   |
| `validate_vlossom_usage` | Runs setup, SFC/snippet, StyleSet, version-support, prop, event, slot, and default Vlossom-first validators. |

All four tools are annotated read-only and idempotent. Each returns compact JSON text and the same object as `structuredContent` (`utils/mcp-response.ts`), plus `next_actions` for agent routing.

## Internal Modules

```txt
src/internal/
  reference/
    reference-service.ts
  scaffold/
    scaffold-service.ts
  search/
    component-search-service.ts
    coverage-resolver.ts
  utils/
    brief.ts
    synonym-expander.ts
  validation/
    issue.ts
    project-setup-validator.ts
    rule-registry.ts
    script-validator.ts
    sfc-validator.ts
    style-set-validator.ts
    template-parser.ts
    validate-vlossom-usage.ts
    vlossom-first-validator.ts
  version/
    version-service.ts
```

`src/services/github-registry-service.ts` owns fetching, caching, and parsing of Vlossom source at a ref. `src/services/github-reference-service.ts` parses GitHub releases into the changelog. Tool registration lives in `src/tools`, shared types in `src/types`, and resources in `src/resources`.

## Data Sources

Runtime Vlossom API data is GitHub-backed and resolved for the project version. The MCP no longer bundles generated `src/data/*.json` or `dist/data/*.json` metadata. Curated MCP-policy data (option descriptions, rules, synonyms) still lives under `src/data/` as TypeScript constants.

The runtime registry checks GitHub refs in this order:

```txt
vlossom-v{version} -> v{version} -> {version} -> main
```

If no version-specific ref exists, the registry falls back to `main` and adds a warning to `versionContext.warnings`. A caret or tilde range from `packageJson` first resolves to the latest stable release it allows.

One GitHub tree call (`/git/trees/{ref}:packages/vlossom/src?recursive=1`) lists every source file for a ref. Files absent from the tree are never requested, and present files are read from `raw.githubusercontent.com`.

### GitHub-derived (per resolved ref)

| Source                                                          | Purpose                                                                                             |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `packages/vlossom/src/components/component-map.ts`              | Component index, including sub-components that share a directory (for example `VsCheckboxSet`).     |
| `packages/vlossom/README.md` (`## Components` tables)           | One-line component descriptions and categories used by search.                                      |
| `packages/vlossom/src/components/*/README.md` and `types.ts`    | Props, slots, events, methods, Basic Usage example, and the v2 StyleSet interface (`$` child keys). |
| `packages/vlossom/src/directives/*/README.md`                   | Directive description, binding table, and example.                                                  |
| `packages/vlossom/src/composables/*/README.md`                  | Composable args, return refs and methods, and example.                                              |
| `packages/vlossom/src/composables/index.ts`                     | Public composable allowlist, derived from the `export * from './<dir>/...'` lines.                  |
| `packages/vlossom/src/plugins/*-plugin/README.md`               | `$vs` plugin methods, availableVersion, and example.                                                |
| `packages/vlossom/src/declaration/types.ts`                     | `createVlossom` option names, types, and optionality (`interface VlossomOptions`).                  |
| `packages/vlossom/README.md` (`## Setup` fenced block)          | Setup snippet for `get_vlossom_reference({type:'option'})` and the project-setup scaffold.          |
| `packages/vlossom/package.json`                                 | Ref probe and the `vue` peer range used by the project-setup scaffold.                              |
| `packages/vlossom/src/styles/*.css`                             | CSS tokens, including dark values from `.vs-dark` blocks.                                           |
| `api.github.com/repos/vlossom-ui/vlossom/releases?per_page=100` | Changelog entries for `vlossom-v*` tags only.                                                       |
| `registry.npmjs.org/-/package/vlossom/dist-tags`                | `latestStable` for setup and migration flows, with GitHub releases as the fallback.                 |

### Curated, manually maintained

These are the only data points that don't follow the GitHub source-of-truth pattern. `test/vlossom-sync.test.ts` fails when a curated component name or option key no longer matches the vlossom source.

| Source                                                                                                      | Purpose                                                                                  | Update trigger                                         |
| ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `src/data/option-descriptions.ts`                                                                           | One-line descriptions for `createVlossom` options.                                       | `VlossomOptions` gains or loses a key.                 |
| `src/data/coding-rules.ts`                                                                                  | Vlossom-first rule data exposed via `get_vlossom_reference({type:'rule'})`.              | Vlossom-first philosophy changes.                      |
| `src/data/search-synonyms.ts`                                                                               | Natural-language to Vlossom-concept keyword expansion used by `search_vlossom`.          | New UI concept appears or a query misses the registry. |
| `src/data/recipes.ts`                                                                                        | Multi-component patterns (`get_vlossom_reference(type:'recipe')`), surfaced by id in `search_vlossom(intent:'build-ui')`. Composed from the involved components' own Basic Usage examples. | A common multi-component pattern is missing, or a composed example drifts from the components' current Basic Usage. |
| `src/internal/search/coverage-resolver.ts` `UI_PATTERN_COVERAGE`                                            | UI requirement to component mapping for `intent:'build-ui'` and the Vlossom-first guard. | A component covers a new UI pattern.                   |
| `src/internal/validation/vlossom-first-validator.ts` `NATIVE_TAGS`                                          | Native HTML controls Vlossom can replace; surfaced as `PREFER_VLOSSOM_COMPONENT`.        | HTML adds a new native interactive control.            |
| `src/internal/validation/vlossom-first-validator.ts` `THIRD_PARTY_UI_PACKAGES` / `THIRD_PARTY_TAG_PATTERNS` | Third-party Vue UI packages and tag prefixes detected as Vlossom-first violations.       | A Vue UI library reaches notable adoption.             |

The registry uses process memory cache first. For version-pinned refs (`vlossom-v{version}`, `v{version}`, or a bare version — never `main`), reads also go through a disk cache at `VLOSSOM_MCP_CACHE_DIR` (default `~/.cache/vlossom-mcp/{ref}/`, see `src/services/disk-cache.ts`), so a fresh `npx vlossom-mcp` process does not refetch data for a ref whose content cannot change. Failed fetches are evicted from the memory cache so the next call retries; the disk cache is best-effort and never blocks a fetch on write failure.

The package does not bundle a release snapshot for offline fallback: every Vlossom release would need its own snapshot to stay accurate, which grows the published package and goes stale between releases. The disk cache covers the common case (repeat sessions against an already-fetched version); a fully offline first run still needs network access.

Version-sensitive behavior is centralized in `internal/version/version-service.ts`. Tools resolve the user's Vlossom version from explicit `version` input or `packageJson`, return a compact `versionContext`, attach `versionSupport` only to entries unavailable in the detected version, and report those APIs during scaffolding and validation.

The build pipeline is intentionally minimal:

```txt
pnpm build     # clean dist, compile TypeScript
pnpm test      # build, type-check scripts, run contract tests
pnpm verify    # same verification path as pnpm test
pnpm measure   # build, print per-call payload sizes over stdio, exit 1 past the token budgets in scripts/measure-payload.ts (needs network)
```

`prepublishOnly` runs `pnpm verify` so the published package contains a compiled MCP server and no generated JSON data baseline.

## Resources

Resources expose stable `vlossom://` references without increasing the public tool count:

```txt
vlossom://components
vlossom://components/{name}
vlossom://tokens/css
vlossom://options/create-vlossom
vlossom://rules/coding
vlossom://rules/style-set
vlossom://rules/vlossom-first
vlossom://changelog
vlossom://mcp/usage-examples
```

## Prompts

`src/prompts/core-prompts.ts` registers two client-invokable prompts without adding a tool:

- `vlossom-new-project` — the project-setup workflow (scaffold, then validate, then search).
- `vlossom-migrate` — the migration workflow (`get_vlossom_reference(type:'changelog', compareTo)` diff, then `validate_vlossom_usage(kind:'project-setup')`), with optional `fromVersion`/`toVersion` arguments.

Resources take no version input, so data resources always read `main`.

## Validation Coverage

`validate_vlossom_usage` is a source-of-truth harness, not a general code-style or product-policy gate. It checks:

- Vlossom project setup: `vlossom` and `vue` dependencies, `createVlossom({ components })`, and `import 'vlossom/styles'`
- component existence against `component-map.ts`
- component availability against the detected Vlossom version
- props, slots (including `v-slot:` and dynamic names such as `header-[key]`), events (kebab and camel case), and `v-model`
- a static attribute value against a literal-union prop type (for example `size="xxl"` against `'xs' | 'sm' | 'md' | 'lg' | 'xl'`); bound (`:prop`) values are not checked
- v2 StyleSet shape: declared `$` keys, root CSS properties, and the removed `variables` / `component` keys
- native controls and third-party UI by default when Vlossom coverage exists
- `<script setup>` imports from `'vlossom'`: composable names (`use*`) against the public composable index, and directive imports aliased to a local directive (`v*`) against the directive export names
- a `VsXxxStyleSet`-typed object literal declared in `<script setup>`, checked the same way as `kind: 'style-set'`

`validation/template-parser.ts` parses open tags with quoted attribute values, so words or `=>` inside values never become attributes. Prop checks are skipped when a README has no props table for that component.

`PREFER_VLOSSOM_COMPONENT` is a default Vlossom-first guard. Callers can pass `context.vlossomFirst: "off"` for explicit exceptions.

## Tests

Acceptance coverage lives in `test/*.test.ts`. Tests do not call the network: `test/helpers/local-github.ts` answers GitHub tree, raw, and npm requests from the local monorepo.

Important checks include:

- only the four read-only core tools and the listed resources are registered
- `test/vlossom-sync.test.ts` parses the local `packages/vlossom` source through the runtime code paths: every component resolves, the README catalog matches `component-map.ts`, every Basic Usage example validates, curated names and option keys exist, and the setup snippet and setup scaffold pass validation
- regression cases for attribute parsing, fallthrough attributes, events, slots, StyleSet shape, and latest stable version guidance
- docs describe the same current public contract
- build output is cleaned so removed tool modules do not remain in the package tarball
- package source, scripts, and tests do not use authored JS files
