import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { McpServer } from '@modelcontextprotocol/server';
import { getVlossomReference } from '../dist/internal/reference/reference-service';
import { scaffoldVlossomCode } from '../dist/internal/scaffold/scaffold-service';
import { searchVlossom } from '../dist/internal/search/component-search-service';
import { validateVlossomUsage } from '../dist/internal/validation/validate-vlossom-usage';
import { createServer } from '../dist/server';
import { RECIPES } from '../dist/data/recipes';
import { parseReleases } from '../dist/services/github-reference-service';
import { toolResult } from '../dist/utils/mcp-response';
import { installLocalFetch, localVersion } from './helpers/local-github';

const packageRoot = process.cwd();
const packageJson = JSON.stringify({ dependencies: { vlossom: localVersion, vue: '^3.5.0' } });

let restore: () => void;
before(() => {
    restore = installLocalFetch();
});
after(() => restore());

function collectRegistrations() {
    const tools: Array<{ name: string; config: { annotations?: Record<string, boolean> } }> = [];
    const resources: string[] = [];
    const prompts: string[] = [];
    const proto = McpServer.prototype as unknown as Record<string, unknown>;
    const originals = {
        registerTool: proto.registerTool,
        registerResource: proto.registerResource,
        registerPrompt: proto.registerPrompt,
    };
    proto.registerTool = (name: string, config: { annotations?: Record<string, boolean> }) =>
        tools.push({ name, config });
    proto.registerResource = (name: string) => resources.push(name);
    proto.registerPrompt = (name: string) => prompts.push(name);
    try {
        createServer();
    } finally {
        Object.assign(proto, originals);
    }
    return { tools, resources, prompts };
}

function errors(result: { issues: Array<{ severity: string; ruleId: string; message: string }> }) {
    return result.issues.filter((issue) => issue.severity === 'error');
}

// ---------------------------------------------------------------------------
// Server surface
// ---------------------------------------------------------------------------

test('only the four read-only core tools are registered', () => {
    const { tools, resources, prompts } = collectRegistrations();
    assert.deepEqual(
        tools.map((tool) => tool.name),
        ['search_vlossom', 'get_vlossom_reference', 'scaffold_vlossom_code', 'validate_vlossom_usage'],
    );
    for (const tool of tools)
        assert.equal(tool.config.annotations?.readOnlyHint, true, `${tool.name} should be read-only`);
    assert.deepEqual(resources, [
        'vlossom.components',
        'vlossom.component',
        'vlossom.tokens.css',
        'vlossom.options.create-vlossom',
        'vlossom.changelog',
        'vlossom.rules.coding',
        'vlossom.rules.vlossom-first',
        'vlossom.rules.style-set',
        'vlossom.mcp.usage-examples',
    ]);
    assert.deepEqual(prompts, ['vlossom-new-project', 'vlossom-migrate']);
});

test('build output contains only current tool modules', () => {
    const toolModules = readdirSync(path.join(packageRoot, 'dist/tools'))
        .filter((name) => name.endsWith('.js'))
        .sort();
    assert.deepEqual(toolModules, [
        'get-vlossom-reference.js',
        'scaffold-vlossom-code.js',
        'search-vlossom.js',
        'shared.js',
        'validate-vlossom-usage.js',
    ]);
});

test('tool results drop undefined fields and mirror structuredContent', () => {
    const result = toolResult({ status: 'ok', empty: undefined, list: [1] });
    assert.equal(result.content[0]?.text, '{"status":"ok","list":[1]}');
    assert.deepEqual(result.structuredContent, { status: 'ok', list: [1] });
});

// ---------------------------------------------------------------------------
// Search and reference payloads
// ---------------------------------------------------------------------------

test('component search returns compact entries with real catalog descriptions', async () => {
    const result = await searchVlossom({ query: 'select', packageJson });
    const select = result.results.find((entry) => entry.id === 'VsSelect');
    assert.ok(select);
    assert.ok(select.description, 'description should come from the README catalog');
    assert.equal(Object.hasOwn(select, 'type'), false);
    assert.equal(Object.hasOwn(result, 'resourceUris'), false);
});

test('build-ui coverage lists component names and only existing components', async () => {
    const result = await searchVlossom({ query: 'date picker and file upload form', intent: 'build-ui', packageJson });
    const components = result.coverage?.flatMap((entry) => entry.components) ?? [];
    assert.ok(components.includes('VsDatePicker'));
    assert.ok(components.includes('VsFileInput'));
    assert.ok(components.includes('VsForm'));
});

test('component reference is compact by default and honors include', async () => {
    const full = await getVlossomReference({ type: 'component', id: 'vs-select', packageJson });
    const reference = full.reference as Record<string, unknown>;
    const props = reference.props as Array<Record<string, unknown>>;
    assert.ok(props.some((prop) => prop.name === 'placeholder'));
    assert.ok(props.every((prop) => prop.required !== false));
    assert.match(String(reference.styleSet), /interface VsSelectStyleSet extends CSSProperties/);
    assert.match(String(reference.example), /<vs-select/);

    const propsOnly = await getVlossomReference({ type: 'component', id: 'VsSelect', include: ['props'], packageJson });
    assert.deepEqual(
        Object.keys(toolResult(propsOnly.reference ?? {}).structuredContent).sort(),
        ['description', 'availableVersion', 'kebabName', 'name', 'props'].sort(),
    );
});

test('sub-components in shared directories resolve', async () => {
    const result = await getVlossomReference({
        type: 'component',
        id: 'VsCheckboxSet',
        include: ['props'],
        packageJson,
    });
    assert.equal(result.found, true);
    assert.ok((result.reference?.props as unknown[]).length > 0);
});

test('a lockfile version takes priority over a packageJson range', async () => {
    const lockfile = `lockfileVersion: '9.0'\n\nimporters:\n  .:\n    dependencies:\n      vlossom:\n        specifier: ^2.0.0\n        version: ${localVersion}\n`;
    const result = await searchVlossom({
        query: 'button',
        packageJson: JSON.stringify({ dependencies: { vlossom: '^2.0.0' } }),
        lockfile,
    });
    assert.equal(result.versionContext?.detectedVersion, localVersion);
    assert.equal(result.versionContext?.source, 'lockfile');
});

test('ids fetches several component references in one call', async () => {
    const result = await getVlossomReference({
        type: 'component',
        ids: ['VsSelect', 'VsButton', 'does-not-exist'],
        include: ['props'],
        packageJson,
    });
    assert.ok(result.entries);
    assert.equal(result.entries?.length, 3);
    assert.equal(result.entries?.[0]?.id, 'VsSelect');
    assert.equal(result.entries?.[0]?.found, true);
    assert.equal(result.entries?.[2]?.found, false);
    assert.ok(result.entries?.[2]?.message);
});

test('token index groups tokens and summarizes the palette', async () => {
    const result = await getVlossomReference({ type: 'token', packageJson });
    const reference = result.reference as {
        tokens: Record<string, Record<string, string>>;
        palette: { pattern: string; count: number };
    };
    assert.equal(reference.palette.pattern, '--vs-{color}-{shade}');
    assert.ok(reference.palette.count > 100);
    assert.equal(Object.hasOwn(reference.tokens, 'palette'), false);
});

test('composable index lists only public composables with brief descriptions', async () => {
    const result = await getVlossomReference({ type: 'composable', packageJson });
    const composables = (result.reference as { composables: Array<{ name: string; description: string }> }).composables;
    assert.ok(composables.length > 0);
    for (const composable of composables) assert.ok(composable.description.length <= 140, composable.name);
});

// ---------------------------------------------------------------------------
// Version guidance (#734)
// ---------------------------------------------------------------------------

test('migration search and project-setup validation report the latest stable version', async () => {
    const oldPackage = JSON.stringify({ dependencies: { vlossom: '2.0.0', vue: '^3.5.0' } });

    const search = await searchVlossom({ intent: 'migration', target: 'changelog', packageJson: oldPackage });
    assert.equal(search.versionContext?.latestStable, localVersion);
    assert.ok(search.versionContext?.warnings?.some((warning) => warning.includes(`v${localVersion}`)));

    const setup = await validateVlossomUsage({ kind: 'project-setup', packageJson: oldPackage });
    assert.equal(setup.versionContext?.latestStable, localVersion);
    assert.ok(setup.versionContext?.warnings?.some((warning) => warning.includes(`v${localVersion}`)));
});

test('a caret range resolves to the latest stable release it allows', async () => {
    const result = await searchVlossom({
        query: 'button',
        packageJson: JSON.stringify({ dependencies: { vlossom: '^2.0.0' } }),
    });
    assert.equal(result.versionContext?.detectedVersion, localVersion);
});

test('every curated recipe example validates cleanly', async () => {
    for (const recipe of RECIPES) {
        const result = await validateVlossomUsage({ kind: 'sfc', packageJson, code: recipe.example });
        assert.deepEqual(errors(result), [], `${recipe.id}: ${JSON.stringify(errors(result))}`);
    }
});

test("search_vlossom intent:'build-ui' surfaces matching recipe ids", async () => {
    const result = await searchVlossom({ query: 'login form with validation', intent: 'build-ui', packageJson });
    assert.ok(result.recipes?.some((recipe) => recipe.id === 'form-with-validation'));
});

test('get_vlossom_reference type:recipe returns the full example for one id', async () => {
    const index = await getVlossomReference({ type: 'recipe', packageJson });
    assert.ok((index.reference?.recipes as unknown[]).length > 0);

    const one = await getVlossomReference({ type: 'recipe', id: 'table-with-pagination', packageJson });
    assert.equal(one.found, true);
    assert.match(String((one.reference?.recipe as { example: string }).example), /<vs-table/);
});

test('changelog compareTo diffs the component API between two versions', async () => {
    const selfDiff = await getVlossomReference({ type: 'changelog', compareTo: localVersion, packageJson });
    assert.equal(selfDiff.found, true);
    const diff = (selfDiff.reference as { diff: Record<string, unknown> }).diff;
    assert.equal(diff.from, localVersion);
    assert.equal(diff.to, localVersion);
    assert.equal(diff.componentsAdded, undefined);
    assert.equal(diff.componentsRemoved, undefined);
    assert.equal(diff.components, undefined);

    const missingVersion = await getVlossomReference({ type: 'changelog', compareTo: localVersion });
    assert.equal(missingVersion.status, 'error');
});

test('changelog parsing ignores other package releases and strips links', () => {
    const data = parseReleases([
        {
            tag_name: 'vlossom-mcp-v0.14.0',
            draft: false,
            prerelease: false,
            published_at: '2026-11-26T00:00:00Z',
            body: '### Features\n\n* mcp',
        },
        {
            tag_name: 'vlossom-v2.3.1',
            draft: false,
            prerelease: false,
            published_at: '2026-11-25T00:00:00Z',
            body: '### Bug Fixes\n\n* **VsInput:** keep clear button ([#809](https://x/809)) ([43e5692](https://x/c/43e5692))',
        },
    ]);
    assert.deepEqual(
        data.entries.map((entry) => entry.version),
        ['2.3.1'],
    );
    assert.deepEqual(data.entries[0]?.fixes, ['VsInput: keep clear button (#809)']);
    assert.equal(data.latestStable, '2.3.1');
});

// ---------------------------------------------------------------------------
// Validation accuracy (#586)
// ---------------------------------------------------------------------------

test('attribute parsing ignores words inside quoted values and arrow functions', async () => {
    const result = await validateVlossomUsage({
        kind: 'sfc',
        packageJson,
        code: `<template><vs-select v-model="v" :options="opts" label="Choose your fruit" :options-disabled="(o) => o.x > 1" /></template>`,
    });
    assert.deepEqual(result.issues, []);
});

test('unknown static attributes warn as fallthrough while unknown bound props error', async () => {
    const result = await validateVlossomUsage({
        kind: 'sfc',
        packageJson,
        code: `<template><vs-select v-model="v" autocomplete="off" :not-a-prop="1" /></template>`,
    });
    const autocomplete = result.issues.find((issue) => issue.message.includes("'autocomplete'"));
    const bound = result.issues.find((issue) => issue.message.includes("'notAProp'"));
    assert.equal(autocomplete?.severity, 'warning');
    assert.equal(bound?.severity, 'error');
});

test('kebab-case events, v-slot syntax, dynamic slots, and sub-components validate', async () => {
    const result = await validateVlossomUsage({
        kind: 'sfc',
        packageJson,
        code: `<template>
  <vs-select v-model="v" :options="o" @click-option="pick" @update:model-value="set">
    <template v-slot:option="{ label }">{{ label }}</template>
    <template #options-header>Header</template>
  </vs-select>
  <vs-checkbox-set v-model="checked" :options="o" />
  <vs-table :columns="c" :items="i"><template #header-name>Name</template></vs-table>
</template>`,
    });
    assert.deepEqual(errors(result), []);
    assert.deepEqual(result.issues, []);
});

test('unknown slots, events, and components are reported', async () => {
    const result = await validateVlossomUsage({
        kind: 'sfc',
        packageJson,
        code: `<template><vs-select :options="o" @made-up-event="x"><template #nope>x</template></vs-select><vs-made-up /></template>`,
    });
    const ruleIds = result.issues.map((issue) => `${issue.ruleId}:${issue.severity}`);
    assert.ok(ruleIds.includes('SLOT_EXISTS:error'));
    assert.ok(ruleIds.includes('EVENT_EXISTS:warning'));
    assert.ok(ruleIds.includes('COMPONENT_EXISTS:error'));
});

test('native and third-party UI follow the Vlossom-first mode', async () => {
    const code = `<template><button>Save</button><el-table /></template>`;
    const strict = await validateVlossomUsage({ kind: 'sfc', packageJson, code });
    assert.equal(errors(strict).length, 2);
    const off = await validateVlossomUsage({ kind: 'sfc', packageJson, code, context: { vlossomFirst: 'off' } });
    assert.deepEqual(off.issues, []);
});

test('<script setup> composable and directive imports are checked against the registry', async () => {
    const code = `<script setup>
import { useClickOutside, useNotARealComposable } from 'vlossom';
import { shake as vShake, bogus as vBogus } from 'vlossom';
</script>
<template><div>content</div></template>`;
    const result = await validateVlossomUsage({ kind: 'sfc', packageJson, code });
    const issueCodes = errors(result).map((entry) => entry.ruleId);
    assert.ok(issueCodes.includes('COMPOSABLE_EXISTS'));
    assert.ok(issueCodes.includes('DIRECTIVE_EXISTS'));
    assert.ok(!result.issues.some((entry) => entry.message.includes('useClickOutside')));
    assert.ok(!result.issues.some((entry) => entry.message.includes("'shake'")));
});

test('a StyleSet object typed in <script setup> is validated like a standalone StyleSet', async () => {
    const code = `<script setup lang="ts">
import type { VsButtonStyleSet } from 'vlossom';
const buttonStyleSet: VsButtonStyleSet = { $bogusKey: {} };
</script>
<template><vs-button :style-set="buttonStyleSet">Save</vs-button></template>`;
    const result = await validateVlossomUsage({ kind: 'sfc', packageJson, code });
    assert.ok(errors(result).some((entry) => entry.ruleId === 'STYLESET_INTERFACE_KEY'));
});

test('a static attribute value is checked against a literal union prop type', async () => {
    const invalid = await validateVlossomUsage({
        kind: 'sfc',
        packageJson,
        code: `<template><vs-button size="xxl">Save</vs-button></template>`,
    });
    const typeIssue = errors(invalid).find((entry) => entry.ruleId === 'PROP_VALUE_TYPE');
    assert.ok(typeIssue, 'expected a PROP_VALUE_TYPE error for an invalid size');
    assert.match(typeIssue.message, /size/);

    const valid = await validateVlossomUsage({
        kind: 'sfc',
        packageJson,
        code: `<template><vs-button size="lg">Save</vs-button></template>`,
    });
    assert.equal(errors(valid).some((entry) => entry.ruleId === 'PROP_VALUE_TYPE'), false);
});

test('v2 StyleSet validation allows root CSS and checks $ keys and the legacy shape', async () => {
    const valid = await validateVlossomUsage({
        kind: 'style-set',
        packageJson,
        code: `const s: VsSelectStyleSet = { width: '100%', $option: { backgroundColor: 'var(--vs-blue-100)', $selected: { fontWeight: 600 } } }`,
    });
    assert.deepEqual(valid.issues, []);

    const invalid = await validateVlossomUsage({
        kind: 'style-set',
        packageJson,
        code: `const s: VsSelectStyleSet = {\n  variables: { color: 'red' },\n  $bogus: {},\n}`,
    });
    assert.deepEqual(
        errors(invalid)
            .map((issue) => issue.ruleId)
            .sort(),
        ['STYLESET_INTERFACE_KEY', 'STYLESET_LEGACY_SHAPE'],
    );
});

test('project-setup validation does not require tailwindcss', async () => {
    const result = await validateVlossomUsage({
        kind: 'project-setup',
        packageJson,
        files: [
            {
                path: 'src/main.ts',
                content: "import 'vlossom/styles';\napp.use(createVlossom({ components: VlossomComponents }));",
            },
        ],
    });
    assert.equal(result.valid, true, JSON.stringify(result.issues));
});

// ---------------------------------------------------------------------------
// Scaffolding
// ---------------------------------------------------------------------------

test('component scaffolds require an installed Vlossom', async () => {
    const result = await scaffoldVlossomCode({ kind: 'component-usage', components: ['VsButton'] });
    assert.equal(result.status, 'skipped');
    assert.equal(result.code, undefined);
});

test('component-usage and style-set scaffolds pass validation', async () => {
    const usage = await scaffoldVlossomCode({
        kind: 'component-usage',
        components: ['VsSelect', 'VsButton'],
        context: { packageJson },
    });
    assert.equal(usage.status, 'ok');
    assert.match(usage.code ?? '', /<vs-select v-model="value0"/);
    assert.doesNotMatch(usage.code ?? '', /from 'vlossom'/);
    assert.deepEqual(errors(await validateVlossomUsage({ kind: 'sfc', code: usage.code, packageJson })), []);

    const styleSet = await scaffoldVlossomCode({ kind: 'style-set', component: 'VsSelect', context: { packageJson } });
    assert.match(styleSet.code ?? '', /\$option: \{\}/);
    assert.deepEqual(errors(await validateVlossomUsage({ kind: 'style-set', code: styleSet.code, packageJson })), []);
});

test('unknown components are not scaffolded', async () => {
    const result = await scaffoldVlossomCode({
        kind: 'component-usage',
        components: ['VsVisibleRender'],
        context: { packageJson },
    });
    assert.equal(result.status, 'error');
    assert.deepEqual(result.unknownComponents, ['VsVisibleRender']);
});
