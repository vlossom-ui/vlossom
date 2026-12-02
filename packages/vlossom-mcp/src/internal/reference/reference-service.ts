import {
    fetchComponentSource,
    getComponentIndex,
    getComponentMeta,
    loadComposables,
    loadCssTokens,
    loadDirectives,
    loadPlugins,
    loadSetupExample,
    loadVlossomOptionKeys,
    normalizeComponentName,
    resolveGitHubVersionContext,
} from '../../services/github-registry-service';
import { fetchChangelog } from '../../services/github-reference-service';
import { OPTION_DESCRIPTIONS } from '../../data/option-descriptions';
import type { ComponentMeta, PropMeta } from '../../types/meta';
import type { NextActionItem } from '../../types/next-action';
import type {
    ChangelogEntryRaw,
    CssToken,
    FacadeResultBase,
    ReferenceInclude,
    ReferenceType,
    VersionContext,
} from '../types';
import {
    compactVersionContext,
    compareVersions,
    resolveVersionContext,
    unsupportedOnly,
} from '../version/version-service';
import { getRule, getRuleRegistry } from '../validation/rule-registry';
import { brief } from '../utils/brief';

export interface GetVlossomReferenceInput {
    type: ReferenceType;
    id?: string;
    ids?: string[];
    include?: ReferenceInclude[];
    version?: string;
    packageJson?: string;
    lockfile?: string;
}

export interface GetVlossomReferenceEntry {
    id: string;
    found: boolean;
    reference?: Record<string, unknown>;
    message?: string;
}

export interface GetVlossomReferenceResult extends FacadeResultBase {
    found: boolean;
    type: ReferenceType;
    id?: string;
    reference?: Record<string, unknown>;
    /** Present only when `ids` was passed: one entry per requested id, in the same order. */
    entries?: GetVlossomReferenceEntry[];
    message?: string;
}

const DEFAULT_COMPONENT_INCLUDE: ReferenceInclude[] = ['api', 'examples'];
const VALIDATE_NEXT: NextActionItem = { tool: 'validate_vlossom_usage', reason: 'validate code that uses this API' };
/** Keeps a batch lookup an index-sized call, not a way to fetch the whole catalog in one shot. */
const MAX_IDS = 20;

function notFound(type: ReferenceType, id: string | undefined, message: string): GetVlossomReferenceResult {
    return {
        status: 'error',
        found: false,
        type,
        id,
        message,
        next_actions: [{ tool: 'search_vlossom', reason: `find a valid ${type} id` }],
    };
}

function ok(
    type: ReferenceType,
    id: string | undefined,
    reference: Record<string, unknown>,
    next_actions: NextActionItem[] = [VALIDATE_NEXT],
): GetVlossomReferenceResult {
    return { status: 'ok', found: true, type, id, reference, next_actions };
}

/** Omits `required:false` and empty defaults; they carry no information. */
function compactProp(
    prop: Pick<PropMeta, 'name' | 'type' | 'default' | 'required' | 'description'>,
): Record<string, unknown> {
    return {
        name: prop.name,
        type: prop.type,
        default: meaningful(prop.default),
        ...(prop.required ? { required: true } : {}),
        description: prop.description,
    };
}

function meaningful(value: string): string | undefined {
    return value && !/^[-—]$/.test(value) ? value : undefined;
}

function nonEmpty<T>(value: T[]): T[] | undefined {
    return value.length ? value : undefined;
}

async function buildComponentReference(
    meta: ComponentMeta,
    include: Set<ReferenceInclude>,
    versionContext: VersionContext,
): Promise<Record<string, unknown>> {
    const api = include.has('api');
    const reference: Record<string, unknown> = {
        name: meta.name,
        kebabName: meta.kebabName,
        description: meta.description,
        availableVersion: meta.availableVersion || undefined,
        versionSupport: unsupportedOnly(meta.availableVersion, versionContext),
    };

    if (api || include.has('props')) {
        reference.props = meta.propsDocumented ? meta.props.map(compactProp) : undefined;
        if (!meta.propsDocumented) reference.propsNote = 'No props table in README; read source for props.';
    }
    if (api || include.has('events')) {
        reference.events = nonEmpty(meta.events.map((event) => ({ ...event, payload: meaningful(event.payload) })));
    }
    if (api || include.has('slots')) reference.slots = nonEmpty(meta.slots);
    if (api || include.has('methods')) {
        reference.methods = nonEmpty(
            meta.methods.map((method) => ({ ...method, parameters: meaningful(method.parameters) })),
        );
    }
    if (api || include.has('styleSet')) reference.styleSet = meta.styleSet.raw || undefined;
    if (include.has('examples')) reference.example = meta.example || undefined;

    if (include.has('source')) {
        try {
            reference.source = await fetchComponentSource(meta, versionContext);
        } catch (error) {
            reference.source = { missing: true, message: error instanceof Error ? error.message : 'Source not found.' };
        }
    }
    return reference;
}

async function componentReference(
    input: GetVlossomReferenceInput,
    versionContext: VersionContext,
): Promise<GetVlossomReferenceResult> {
    if (!input.id) {
        const index = await getComponentIndex(versionContext);
        return ok('component', undefined, { components: index.map((entry) => entry.name) }, [
            { tool: 'get_vlossom_reference', reason: 'retry with a component id' },
        ]);
    }

    const meta = await getComponentMeta(normalizeComponentName(input.id), versionContext);
    if (!meta) return notFound('component', input.id, `Component '${input.id}' was not found.`);

    const include = new Set(input.include?.length ? input.include : DEFAULT_COMPONENT_INCLUDE);
    return ok('component', meta.name, await buildComponentReference(meta, include, versionContext));
}

async function directiveReference(
    input: GetVlossomReferenceInput,
    versionContext: VersionContext,
): Promise<GetVlossomReferenceResult> {
    const directives = await loadDirectives(versionContext);
    if (!input.id) {
        return ok(
            'directive',
            undefined,
            {
                directives: directives.map((directive) => ({
                    name: directive.name,
                    description: brief(directive.description),
                    versionSupport: unsupportedOnly(directive.availableVersion, versionContext),
                })),
            },
            [{ tool: 'get_vlossom_reference', reason: 'retry with a directive id for bindings and example' }],
        );
    }

    const normalized = input.id.startsWith('v-') ? input.id : `v-${input.id}`;
    const directive = directives.find((entry) => entry.name === normalized || entry.kebabName === input.id);
    if (!directive) return notFound('directive', input.id, `Directive '${input.id}' was not found.`);

    return ok('directive', directive.name, {
        ...directive,
        versionSupport: unsupportedOnly(directive.availableVersion, versionContext),
    });
}

async function composableReference(
    input: GetVlossomReferenceInput,
    versionContext: VersionContext,
): Promise<GetVlossomReferenceResult> {
    const composables = (await loadComposables(versionContext)).filter((entry) => entry.isPublic);
    if (!input.id) {
        return ok(
            'composable',
            undefined,
            {
                composables: composables.map((composable) => ({
                    name: composable.name,
                    description: brief(composable.description),
                    versionSupport: unsupportedOnly(composable.availableVersion, versionContext),
                })),
            },
            [{ tool: 'get_vlossom_reference', reason: 'retry with a composable id for args and returns' }],
        );
    }

    const id = input.id.toLowerCase();
    const composable = composables.find((entry) => entry.name.toLowerCase() === id || entry.dirName === id);
    if (!composable) return notFound('composable', input.id, `Public composable '${input.id}' was not found.`);

    return ok('composable', composable.name, {
        name: composable.name,
        description: composable.description,
        availableVersion: composable.availableVersion,
        versionSupport: unsupportedOnly(composable.availableVersion, versionContext),
        args: composable.args.map(compactProp),
        returns: composable.returns,
        example: composable.example || undefined,
    });
}

function paletteSummary(tokens: CssToken[]): Record<string, unknown> {
    const colors = new Set<string>();
    const shades = new Set<string>();
    for (const token of tokens) {
        const match = token.name.match(/^--vs-([a-z]+)-(\d+)$/);
        if (match) {
            colors.add(match[1] ?? '');
            shades.add(match[2] ?? '');
        }
    }
    return {
        pattern: '--vs-{color}-{shade}',
        colors: [...colors],
        shades: [...shades].sort((a, b) => Number(a) - Number(b)),
        count: tokens.length,
    };
}

async function tokenReference(
    input: GetVlossomReferenceInput,
    versionContext: VersionContext,
): Promise<GetVlossomReferenceResult> {
    const tokens = await loadCssTokens(versionContext);
    const next: NextActionItem[] = [{ tool: 'scaffold_vlossom_code', reason: 'scaffold a StyleSet with token values' }];

    if (!input.id) {
        const byCategory: Record<string, Record<string, string>> = {};
        const dark: Record<string, string> = {};
        for (const token of tokens) {
            if (token.category === 'palette') continue;
            (byCategory[token.category] ??= {})[token.name] = token.defaultValue;
            if (token.darkValue) dark[token.name] = token.darkValue;
        }
        return ok(
            'token',
            undefined,
            {
                tokens: byCategory,
                dark: Object.keys(dark).length ? dark : undefined,
                palette: paletteSummary(tokens.filter((token) => token.category === 'palette')),
            },
            next,
        );
    }

    const exact = tokens.find((token) => token.name === input.id);
    const matches = exact ? [exact] : tokens.filter((token) => token.name.includes(input.id ?? ''));
    if (matches.length === 0) return notFound('token', input.id, `CSS token '${input.id}' was not found.`);
    return ok('token', input.id, { tokens: matches }, next);
}

async function optionReference(
    input: GetVlossomReferenceInput,
    versionContext: VersionContext,
): Promise<GetVlossomReferenceResult> {
    const [optionKeys, plugins, setupExample] = await Promise.all([
        loadVlossomOptionKeys(versionContext),
        loadPlugins(versionContext),
        loadSetupExample(versionContext),
    ]);
    const options = optionKeys.map((option) => ({
        name: option.name,
        type: option.type,
        required: option.required || undefined,
        description: OPTION_DESCRIPTIONS[option.name] ?? '',
    }));
    const next: NextActionItem[] = [
        { tool: 'validate_vlossom_usage', reason: "validate setup with kind:'project-setup'" },
    ];

    if (input.id) {
        const option = options.find((entry) => entry.name === input.id);
        if (option) return ok('option', option.name, { option }, next);

        const id = input.id.replace(/^\$vs\./, '').replace(/-plugin$/, '');
        const plugin = plugins.find((entry) => entry.name === id || entry.property === id);
        if (plugin) {
            return ok('option', plugin.property, {
                plugin: { ...plugin, versionSupport: unsupportedOnly(plugin.availableVersion, versionContext) },
            });
        }
        return notFound('option', input.id, `createVlossom option or plugin '${input.id}' was not found.`);
    }

    return ok(
        'option',
        undefined,
        {
            options,
            plugins: plugins.map((plugin) => ({
                property: `$vs.${plugin.property}`,
                methods: plugin.methods.map((method) => method.name),
            })),
            setupExample,
        },
        next,
    );
}

async function changelogReference(
    input: GetVlossomReferenceInput,
    versionContext: VersionContext,
): Promise<GetVlossomReferenceResult> {
    const data = await fetchChangelog();
    const header = { latestStable: data.latestStable, latestPrerelease: data.latestPrerelease };
    const compact = (entry: ChangelogEntryRaw) => ({
        version: entry.version,
        date: entry.date,
        prerelease: entry.prerelease || undefined,
        breaking: nonEmpty(entry.breaking),
        features: nonEmpty(entry.features),
        fixes: nonEmpty(entry.fixes),
        notes: entry.notes,
    });

    if (input.id) {
        const entry = data.entries.find((candidate) => candidate.version === input.id?.replace(/^v/, ''));
        if (!entry) return notFound('changelog', input.id, `Changelog version '${input.id}' was not found.`);
        return ok('changelog', entry.version, { ...header, versions: [compact(entry)] });
    }

    const detected = versionContext.detectedVersion;
    const newer = detected
        ? data.entries.filter((entry) => !entry.prerelease && (compareVersions(entry.version, detected) ?? 0) > 0)
        : [];
    return ok('changelog', undefined, {
        ...header,
        scope: newer.length ? `releases newer than v${detected}` : 'latest 5 releases',
        versions: (newer.length ? newer : data.entries.slice(0, 5)).map(compact),
    });
}

function ruleReference(input: GetVlossomReferenceInput): GetVlossomReferenceResult {
    if (input.id) {
        const rule = getRule(input.id);
        if (!rule) return notFound('rule', input.id, `Rule '${input.id}' was not found.`);
        return ok('rule', rule.id, { rule });
    }
    return ok('rule', undefined, { rules: getRuleRegistry() });
}

function resolveByType(
    input: GetVlossomReferenceInput,
    versionContext: VersionContext,
): Promise<GetVlossomReferenceResult> {
    switch (input.type) {
        case 'component':
            return componentReference(input, versionContext);
        case 'directive':
            return directiveReference(input, versionContext);
        case 'composable':
            return composableReference(input, versionContext);
        case 'token':
            return tokenReference(input, versionContext);
        case 'option':
            return optionReference(input, versionContext);
        case 'changelog':
            return changelogReference(input, versionContext);
        case 'rule':
            return Promise.resolve(ruleReference(input));
    }
}

export async function getVlossomReference(input: GetVlossomReferenceInput): Promise<GetVlossomReferenceResult> {
    const unresolvedVersionContext = resolveVersionContext({
        version: input.version,
        packageJson: input.packageJson,
        lockfile: input.lockfile,
    });

    try {
        const versionContext = await resolveGitHubVersionContext(unresolvedVersionContext);

        const ids = input.ids?.length ? [...new Set(input.ids)].slice(0, MAX_IDS) : undefined;
        if (ids) {
            const entries = await Promise.all(
                ids.map(async (id): Promise<GetVlossomReferenceEntry> => {
                    const result = await resolveByType({ ...input, id, ids: undefined }, versionContext);
                    return { id: result.id ?? id, found: result.found, reference: result.reference, message: result.message };
                }),
            );
            return {
                status: entries.some((entry) => entry.found) ? 'ok' : 'empty',
                found: entries.some((entry) => entry.found),
                type: input.type,
                entries,
                versionContext: compactVersionContext(versionContext),
                next_actions: [VALIDATE_NEXT],
            };
        }

        const result = await resolveByType(input, versionContext);
        return { ...result, versionContext: compactVersionContext(versionContext) };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'GitHub repository data could not be loaded.';
        return {
            status: 'error',
            found: false,
            type: input.type,
            id: input.id,
            message,
            versionContext: compactVersionContext(unresolvedVersionContext),
            next_actions: [{ tool: 'search_vlossom', reason: 'retry when GitHub is reachable' }],
        };
    }
}
