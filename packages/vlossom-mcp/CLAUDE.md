# vlossom-mcp Development Rules

Applies only to `packages/vlossom-mcp`.

## Working Principle

Prefer deletion, consolidation, or source-of-truth reuse before adding another rule, document section, data file, or tool. If a file is no longer needed, remove it and update the small set of callers that depended on it. Do not preserve obsolete behavior by adding a new guardrail around it.

## Public Surface

The default public MCP surface is limited to four facade tools:

1. `search_vlossom`
2. `get_vlossom_reference`
3. `scaffold_vlossom_code`
4. `validate_vlossom_usage`

Side-workflow tools are not part of the surface.

## Agent Policy

Treat this package as a Vlossom-first source-of-truth harness. Do not invent component names or APIs; get exact data from `search_vlossom`, `get_vlossom_reference`, resources, or validation output.

Pass the user's installed Vlossom version whenever possible. Use `packageJson` or `version` so tools can return `versionContext`, annotate `versionSupport`, and report APIs unavailable in that project version.

When this MCP is in use, generated or reviewed UI should remain Vlossom-first by default. Use native controls or third-party UI only for explicit user exceptions, migration staging, or uncovered requirements.

Before relying on a component API, call `get_vlossom_reference`. Before treating generated or user-written Vlossom code as final, call `validate_vlossom_usage`.

## Change Discipline

When changing behavior, update only the documents that directly own that behavior:

- User-facing install or usage: `README.md`
- Runtime/module map: `ARCHITECTURE.md`
- Mission or policy: `PHILOSOPHY.md`
- Historical rationale: `DECISIONS.md`
- Agent editing rules: this file

Do not update every document by default. `DECISIONS.md` is historical and may mention removed tools.

Before adding a tool, verify the behavior cannot be expressed through the four facade tools, a resource, or an internal service. Before adding a rule, verify the simpler fix is not deleting stale code or data.

## Manual data to maintain

Most reference data is GitHub-sourced at runtime. The following are hand-curated and need a hand-edit when the conditions in `ARCHITECTURE.md` (`Curated, manually maintained` section) are met:

- `src/data/option-descriptions.ts`
- `src/data/search-synonyms.ts`
- `src/data/coding-rules.ts`
- `src/data/recipes.ts` — keep each example composed from the involved components' own Basic Usage examples, not invented
- `src/internal/search/coverage-resolver.ts` — `UI_PATTERN_COVERAGE`
- `src/internal/validation/vlossom-first-validator.ts` — `NATIVE_TAGS`, `THIRD_PARTY_UI_PACKAGES`, `THIRD_PARTY_TAG_PATTERNS`

Before adding another hand-curated entry, verify the vlossom repo cannot provide it as source-of-truth at the resolved ref. When a vlossom change breaks `test/vlossom-sync.test.ts`, fix the parser or the vlossom docs; do not loosen the test.

## Response Size

Every tool response is read by a model, so keep payloads small. Omit fields that carry no information, return indexes when no id is given, and add detail only behind an explicit `id` or `include`. Check the effect with `pnpm measure`; CI runs it (`vlossom-mcp-measure` in `.github/workflows/ci.yml`) and fails past the budgets in `scripts/measure-payload.ts`. Raise a budget deliberately, with a `DECISIONS.md` note, rather than loosen a failing check silently.

## Validation

Run the narrowest useful checks for the change, and run the full package test before release-sensitive edits:

```bash
pnpm build
pnpm verify
pnpm test
npx tsc -p tsconfig.scripts.json
```
