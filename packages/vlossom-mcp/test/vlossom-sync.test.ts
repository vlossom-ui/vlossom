import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { OPTION_DESCRIPTIONS } from '../dist/data/option-descriptions';
import { SYNONYM_MAP } from '../dist/data/search-synonyms';
import { UI_PATTERN_COVERAGE } from '../dist/internal/search/coverage-resolver';
import { scaffoldVlossomCode } from '../dist/internal/scaffold/scaffold-service';
import { validateVlossomUsage } from '../dist/internal/validation/validate-vlossom-usage';
import { resolveVersionContext } from '../dist/internal/version/version-service';
import {
    getComponentIndex,
    getComponentMeta,
    loadComposables,
    loadCssTokens,
    loadDirectives,
    loadPlugins,
    loadSetupExample,
    loadVlossomOptionKeys,
    resolveGitHubVersionContext,
} from '../dist/services/github-registry-service';
import { installLocalFetch, localVersion, vlossomRoot } from './helpers/local-github';

// These tests parse the local packages/vlossom source through the same code
// paths the server uses at runtime, so CI fails when vlossom drifts from the MCP.

let restore: () => void;
let context: Awaited<ReturnType<typeof resolveGitHubVersionContext>>;
const packageJson = JSON.stringify({ dependencies: { vlossom: localVersion, vue: '^3.5.0' } });

before(async () => {
    restore = installLocalFetch();
    context = await resolveGitHubVersionContext(resolveVersionContext({ version: localVersion }));
});

after(() => restore());

function readLocal(relativePath: string): string {
    return readFileSync(path.join(vlossomRoot, relativePath), 'utf8');
}

test('component index follows component-map.ts and the README catalog', async () => {
    const index = await getComponentIndex(context);
    const mapNames = [...readLocal('src/components/component-map.ts').matchAll(/^import\s+(Vs\w+)\s+from/gm)].map(
        (match) => match[1],
    );
    assert.deepEqual(index.map((entry) => entry.name).sort(), [...mapNames].sort());

    const catalogTags = [...readLocal('README.md').matchAll(/^\|\s*\[(vs-[\w-]+)\]/gm)].map((match) => match[1]);
    const kebabNames = new Set(index.map((entry) => entry.kebabName));
    const staleCatalogRows = catalogTags.filter((tag) => !kebabNames.has(tag));
    assert.deepEqual(staleCatalogRows, [], 'README component catalog lists components that do not exist');

    const undescribed = index
        .filter((entry) => entry.dir === entry.kebabName && !entry.description)
        .map((entry) => entry.name);
    assert.deepEqual(undescribed, [], 'README component catalog is missing components');
});

test('every component README parses into props, StyleSet, and an example', async () => {
    const problems: string[] = [];
    for (const entry of await getComponentIndex(context)) {
        const meta = await getComponentMeta(entry.name, context);
        if (!meta) {
            problems.push(`${entry.name}: not resolvable`);
            continue;
        }
        const readme = readLocal(`src/components/${entry.dir}/README.md`);
        if (!/\*\*Available Version\*\*/.test(readme)) problems.push(`${entry.name}: missing Available Version`);
        if (/^## Props/m.test(readme) && !meta.propsDocumented) problems.push(`${entry.name}: props table not found`);
        if (!meta.description) problems.push(`${entry.name}: missing description`);

        const types = readLocal(`src/components/${entry.dir}/types.ts`);
        const declared = new RegExp(`interface ${entry.name}StyleSet\\b`).test(types);
        if (declared && !meta.styleSet.raw) problems.push(`${entry.name}: StyleSet not parsed`);
        if (/\b(variables|component)\?:/.test(meta.styleSet.raw.split('\n').slice(0, 3).join('\n'))) {
            problems.push(`${entry.name}: StyleSet uses the legacy shape`);
        }
    }
    assert.deepEqual(problems, []);
});

test('README Basic Usage examples pass validation', async () => {
    const failures: string[] = [];
    let checked = 0;
    for (const entry of await getComponentIndex(context)) {
        const meta = await getComponentMeta(entry.name, context);
        if (!meta?.example || !/<template>/.test(meta.example)) continue;
        checked += 1;
        const result = await validateVlossomUsage({
            kind: 'sfc',
            code: meta.example,
            context: { vlossomFirst: 'off', version: meta.availableVersion },
        });
        for (const issue of result.issues.filter((item) => item.severity === 'error')) {
            failures.push(`${entry.name}: ${issue.message}`);
        }
    }
    assert.ok(checked >= 30, `only ${checked} examples were validated`);
    assert.deepEqual(failures, []);
});

test('curated component names exist in vlossom', async () => {
    const names = new Set((await getComponentIndex(context)).map((entry) => entry.name));
    const missing = UI_PATTERN_COVERAGE.flatMap((pattern) => pattern.components).filter((name) => !names.has(name));
    assert.deepEqual(missing, [], 'coverage-resolver references missing components');

    const kebabNames = (await getComponentIndex(context)).map((entry) => entry.kebabName);
    const generic = new Set(['data', 'grid', 'layout', 'input', 'bar', 'color-scheme']);
    const deadTargets = [...new Set(Object.values(SYNONYM_MAP).flat())].filter(
        (target) => !generic.has(target) && !kebabNames.some((name) => name.includes(target)),
    );
    assert.deepEqual(deadTargets, [], 'search-synonyms points at components that do not exist');
});

test('createVlossom option descriptions match VlossomOptions', async () => {
    const keys = (await loadVlossomOptionKeys(context)).map((option) => option.name);
    assert.ok(keys.includes('components'));
    assert.deepEqual([...keys].sort(), Object.keys(OPTION_DESCRIPTIONS).sort());
});

test('README setup block and project-setup scaffold pass project-setup validation', async () => {
    const setupExample = await loadSetupExample(context);
    assert.match(setupExample, /createVlossom/);

    const setup = await validateVlossomUsage({
        kind: 'project-setup',
        packageJson,
        files: [{ path: 'src/main.ts', content: setupExample }],
    });
    assert.equal(setup.valid, true, JSON.stringify(setup.issues));

    const scaffold = await scaffoldVlossomCode({ kind: 'project-setup' });
    const peerVue = JSON.parse(readLocal('package.json')).peerDependencies.vue;
    assert.deepEqual(scaffold.dependencies, { vlossom: `^${localVersion}`, vue: peerVue });

    const roundTrip = await validateVlossomUsage({
        kind: 'project-setup',
        packageJson: JSON.stringify({ dependencies: scaffold.dependencies }),
        files: scaffold.files,
    });
    assert.equal(roundTrip.valid, true, JSON.stringify(roundTrip.issues));
});

test('directive, composable, plugin, and token sources parse', async () => {
    const directives = await loadDirectives(context);
    assert.ok(directives.length > 0);
    for (const directive of directives) {
        assert.ok(directive.options.length > 0, `${directive.name} binding table not parsed`);
        assert.ok(directive.example, `${directive.name} example not parsed`);
    }

    const composables = (await loadComposables(context)).filter((composable) => composable.isPublic);
    assert.ok(composables.length > 0);
    for (const composable of composables) {
        assert.match(composable.name, /^use[A-Z]/, `${composable.dirName} title not parsed`);
        assert.ok(composable.description, `${composable.name} description not parsed`);
    }

    const plugins = await loadPlugins(context);
    assert.ok(plugins.length > 0);
    for (const plugin of plugins) assert.ok(plugin.methods.length > 0, `${plugin.name} methods not parsed`);

    const tokens = await loadCssTokens(context);
    assert.ok(tokens.some((token) => token.category === 'palette'));
    assert.ok(
        tokens.some((token) => token.darkValue),
        'dark token values are not parsed',
    );
});
