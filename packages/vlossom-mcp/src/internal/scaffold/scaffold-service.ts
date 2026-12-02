import {
    getComponentMeta,
    getLatestStableVersion,
    loadSetupExample,
    loadVlossomPackageJson,
    resolveGitHubVersionContext,
} from '../../services/github-registry-service';
import type { ComponentMeta } from '../../types/meta';
import type { FacadeResultBase, VersionContext } from '../types';
import { compactVersionContext, getVersionSupport, resolveVersionContext } from '../version/version-service';

export type ScaffoldKind = 'component-usage' | 'style-set' | 'project-setup';

export interface ScaffoldVlossomCodeInput {
    kind: ScaffoldKind;
    description?: string;
    components?: string[];
    component?: string;
    context?: {
        framework?: 'vite' | 'nuxt';
        typescript?: boolean;
        version?: string;
        packageJson?: string;
        lockfile?: string;
    };
}

export interface ScaffoldVlossomCodeResult extends FacadeResultBase {
    kind: ScaffoldKind;
    code?: string;
    files?: Array<{ path: string; content: string }>;
    dependencies?: Record<string, string>;
    commands?: string[];
    notes?: string[];
    error?: string;
    unknownComponents?: string[];
    unsupportedComponents?: string[];
}

const NUXT_PLUGIN = `import { createVlossom, VlossomComponents } from 'vlossom';
import 'vlossom/styles';

export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.use(createVlossom({ components: VlossomComponents }));
});`;

function toKebab(value: string): string {
    return value.replace(/([A-Z])/g, '-$1').toLowerCase();
}

function hasVModel(meta: ComponentMeta): boolean {
    return meta.props.some((prop) => prop.name === 'modelValue');
}

/** Derives only what metadata proves: v-model support, required props, and a default slot. */
function componentTag(meta: ComponentMeta, index: number): string {
    const attrs: string[] = [];
    if (hasVModel(meta)) attrs.push(`v-model="value${index}"`);
    for (const prop of meta.props) {
        if (prop.required && prop.name !== 'modelValue') attrs.push(`:${toKebab(prop.name)}="${prop.name}"`);
    }
    const open = `<${meta.kebabName}${attrs.length ? ` ${attrs.join(' ')}` : ''}`;
    return meta.slots.some((slot) => slot.name === 'default')
        ? `${open}><!-- content --></${meta.kebabName}>`
        : `${open} />`;
}

function componentUsageCode(components: ComponentMeta[], typescript: boolean): string {
    const refs = components.flatMap((meta, index) => (hasVModel(meta) ? [`const value${index} = ref();`] : []));
    const script = [
        `<script setup${typescript ? ' lang="ts"' : ''}>`,
        ...(refs.length
            ? ["import { ref } from 'vue';", '', ...refs]
            : ['// Components are registered globally by createVlossom.']),
        '</script>',
    ];
    return [
        '<template>',
        '    <div>',
        ...components.map((meta, index) => `        ${componentTag(meta, index)}`),
        '    </div>',
        '</template>',
        '',
        ...script,
    ].join('\n');
}

function styleSetCode(meta: ComponentMeta): string {
    const variable = `${meta.name.charAt(0).toLowerCase()}${meta.name.slice(1)}StyleSet`;
    return [
        `import type { ${meta.name}StyleSet } from 'vlossom';`,
        '',
        `const ${variable}: ${meta.name}StyleSet = {`,
        "    // Root CSS properties go directly here, e.g. width: '100%'. Prefer var(--vs-*) tokens.",
        ...meta.styleSet.keys.map(({ key, type }) => `    ${key}: {}, // ${type}`),
        '};',
    ].join('\n');
}

function errorResult(
    kind: ScaffoldKind,
    error: string,
    versionContext: VersionContext | undefined,
    extra: Partial<ScaffoldVlossomCodeResult> = {},
): ScaffoldVlossomCodeResult {
    return {
        status: 'error',
        kind,
        error,
        ...extra,
        versionContext: versionContext && compactVersionContext(versionContext),
        next_actions: [{ tool: 'search_vlossom', reason: 'find valid component ids for this version' }],
    };
}

async function scaffoldProjectSetup(input: ScaffoldVlossomCodeInput): Promise<ScaffoldVlossomCodeResult> {
    const latest = await getLatestStableVersion();
    const versionContext = await resolveGitHubVersionContext(resolveVersionContext({ version: latest })).catch(
        () => undefined,
    );
    const [pkg, setupExample] = versionContext
        ? await Promise.all([loadVlossomPackageJson(versionContext), loadSetupExample(versionContext)])
        : [{}, ''];

    const framework = input.context?.framework ?? 'vite';
    const vlossomRange = latest ? `^${latest}` : 'latest';
    const vueRange = (pkg as { peerDependencies?: Record<string, string> }).peerDependencies?.['vue'] ?? '^3.5.0';
    const file =
        framework === 'nuxt'
            ? { path: 'plugins/vlossom.ts', content: NUXT_PLUGIN }
            : { path: 'src/main.ts', content: setupExample.replace(/^\/\/\s*main\.ts\n/, '') };

    return {
        status: file.content ? 'ok' : 'error',
        kind: 'project-setup',
        files: [file],
        dependencies: { vlossom: vlossomRange, vue: vueRange },
        commands: [`npm install vlossom@${vlossomRange} vue@${vueRange}`],
        notes: [
            'Add colorScheme, styleSet, theme, or messages options only when needed (get_vlossom_reference type:option).',
        ],
        versionContext: versionContext && compactVersionContext({ ...versionContext, latestStable: latest }),
        next_actions: [
            {
                tool: 'validate_vlossom_usage',
                reason: "validate package.json and src/main.ts with kind:'project-setup'",
            },
        ],
    };
}

export async function scaffoldVlossomCode(input: ScaffoldVlossomCodeInput): Promise<ScaffoldVlossomCodeResult> {
    if (input.kind === 'project-setup') {
        try {
            return await scaffoldProjectSetup(input);
        } catch (error) {
            return errorResult(
                input.kind,
                error instanceof Error ? error.message : 'Setup data could not be loaded.',
                undefined,
            );
        }
    }

    const unresolved = resolveVersionContext({
        version: input.context?.version,
        packageJson: input.context?.packageJson,
        lockfile: input.context?.lockfile,
    });
    if (!unresolved.requestedVersion && !unresolved.packageVersionRange && !unresolved.detectedVersion) {
        return {
            status: 'skipped',
            kind: input.kind,
            error: 'Vlossom is not installed (no lockfile, packageJson with vlossom, or version was provided).',
            next_actions: [{ tool: 'scaffold_vlossom_code', reason: "run kind:'project-setup' first" }],
        };
    }

    let versionContext: VersionContext;
    try {
        versionContext = await resolveGitHubVersionContext(unresolved);
    } catch (error) {
        return errorResult(
            input.kind,
            error instanceof Error ? error.message : 'GitHub data could not be loaded.',
            unresolved,
        );
    }

    const names =
        input.kind === 'style-set' ? [input.component ?? input.components?.[0] ?? ''] : (input.components ?? []);
    if (!names.some(Boolean)) {
        return errorResult(
            input.kind,
            input.kind === 'style-set'
                ? "component is required for kind:'style-set'."
                : 'Pass components ids from search_vlossom.',
            versionContext,
        );
    }

    const metas = await Promise.all(
        names.map(async (name) => ({ name, meta: await getComponentMeta(name, versionContext) })),
    );
    const unknownComponents = metas.filter((entry) => !entry.meta).map((entry) => entry.name);
    if (unknownComponents.length)
        return errorResult(input.kind, 'Unknown Vlossom component.', versionContext, { unknownComponents });

    const components = metas.map((entry) => entry.meta as ComponentMeta);
    const unsupportedComponents = components
        .filter((meta) => getVersionSupport(meta.availableVersion, versionContext).status === 'unsupported')
        .map((meta) => `${meta.name} (${meta.availableVersion})`);
    if (unsupportedComponents.length) {
        return errorResult(input.kind, 'Components are not available in this Vlossom version.', versionContext, {
            unsupportedComponents,
        });
    }

    const [first] = components;
    if (input.kind === 'style-set' && first && !first.styleSet.raw) {
        return errorResult(input.kind, `${first.name} does not expose a StyleSet.`, versionContext);
    }

    return {
        status: 'ok',
        kind: input.kind,
        code:
            input.kind === 'style-set' && first
                ? styleSetCode(first)
                : componentUsageCode(components, input.context?.typescript !== false),
        versionContext: compactVersionContext(versionContext),
        next_actions: [
            { tool: 'validate_vlossom_usage', reason: 'validate after filling in state, props, and content' },
        ],
    };
}
