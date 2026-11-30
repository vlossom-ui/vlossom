import { ResourceTemplate, type McpServer } from '@modelcontextprotocol/server';
import { getComponentIndex, resolveGitHubVersionContext } from '../services/github-registry-service';
import { getVlossomReference } from '../internal/reference/reference-service';
import { getRule, getRuleRegistry } from '../internal/validation/rule-registry';
import { resolveVersionContext } from '../internal/version/version-service';

// Resources take no version input, so they always preview the main branch.
const MAIN_CACHE = { ttlMs: 10 * 60_000, cacheScope: 'public' } as const;
const STATIC_CACHE = { ttlMs: 24 * 60 * 60_000, cacheScope: 'public' } as const;

function jsonResource(uri: string, data: unknown) {
    return { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(data) }] };
}

function markdownResource(uri: string, text: string) {
    return { contents: [{ uri, mimeType: 'text/markdown', text }] };
}

async function referenceData(type: Parameters<typeof getVlossomReference>[0]['type'], id?: string) {
    const result = await getVlossomReference({ type, id });
    return result.reference ?? { message: result.message };
}

const STYLE_SET_RULES = `# Vlossom StyleSet Rules

- A StyleSet object is \`VsXStyleSet extends CSSProperties\`: non-\`$\` keys are root CSS properties.
- Child styles go under the \`$\` keys declared by the component interface (get_vlossom_reference include:['styleSet']).
- The pre-v2 \`variables\` and \`component\` keys are removed.
- Prefer var(--vs-*) tokens for theme-aware values.
- Do not target internal .vs-* selectors from arbitrary CSS.
`;

const USAGE_EXAMPLES = `# vlossom-mcp Usage Examples

## Implement UI

1. search_vlossom({ intent: "build-ui", query: "<requirements>", packageJson })
2. get_vlossom_reference({ type: "component", id: "<returned id>", packageJson })
3. scaffold_vlossom_code({ kind: "component-usage", components: ["<id>"], context: { packageJson } })
4. validate_vlossom_usage({ kind: "sfc", code: "<candidate code>", packageJson })

## Set up or migrate

1. scaffold_vlossom_code({ kind: "project-setup" })
2. validate_vlossom_usage({ kind: "project-setup", packageJson, files: [{ path: "src/main.ts", content }] })
`;

export function registerCoreResources(server: McpServer): void {
    server.registerResource(
        'vlossom.components',
        'vlossom://components',
        {
            title: 'Vlossom Components',
            description: 'Component index (main branch).',
            mimeType: 'application/json',
            cacheHint: MAIN_CACHE,
        },
        async (uri) => {
            const index = await getComponentIndex(await resolveGitHubVersionContext(resolveVersionContext()));
            return jsonResource(
                uri.href,
                index.map(({ dir: _dir, ...entry }) => entry),
            );
        },
    );

    server.registerResource(
        'vlossom.component',
        new ResourceTemplate('vlossom://components/{name}', {
            list: undefined,
            complete: {
                name: async (value) => {
                    const index = await getComponentIndex(await resolveGitHubVersionContext(resolveVersionContext()));
                    return index
                        .map((entry) => entry.name)
                        .filter((name) => name.toLowerCase().startsWith(value.toLowerCase()))
                        .slice(0, 20);
                },
            },
        }),
        {
            title: 'Vlossom Component Reference',
            description: 'Component API (main branch).',
            mimeType: 'application/json',
            cacheHint: MAIN_CACHE,
        },
        async (uri, variables) =>
            jsonResource(uri.href, await referenceData('component', String(variables['name'] ?? ''))),
    );

    server.registerResource(
        'vlossom.tokens.css',
        'vlossom://tokens/css',
        {
            title: 'Vlossom CSS Tokens',
            description: 'CSS tokens (main branch).',
            mimeType: 'application/json',
            cacheHint: MAIN_CACHE,
        },
        async (uri) => jsonResource(uri.href, await referenceData('token')),
    );

    server.registerResource(
        'vlossom.options.create-vlossom',
        'vlossom://options/create-vlossom',
        {
            title: 'createVlossom Options',
            description: 'Setup options and $vs plugins (main branch).',
            mimeType: 'application/json',
            cacheHint: MAIN_CACHE,
        },
        async (uri) => jsonResource(uri.href, await referenceData('option')),
    );

    server.registerResource(
        'vlossom.changelog',
        'vlossom://changelog',
        {
            title: 'Vlossom Changelog',
            description: 'Latest releases.',
            mimeType: 'application/json',
            cacheHint: MAIN_CACHE,
        },
        async (uri) => jsonResource(uri.href, await referenceData('changelog')),
    );

    server.registerResource(
        'vlossom.rules.coding',
        'vlossom://rules/coding',
        {
            title: 'Vlossom Coding Rules',
            description: 'Rules used by validation.',
            mimeType: 'application/json',
            cacheHint: STATIC_CACHE,
        },
        (uri) => jsonResource(uri.href, getRuleRegistry()),
    );

    server.registerResource(
        'vlossom.rules.vlossom-first',
        'vlossom://rules/vlossom-first',
        {
            title: 'Vlossom-First Guidance',
            description: 'Default guard for covered UI patterns.',
            mimeType: 'application/json',
            cacheHint: STATIC_CACHE,
        },
        (uri) => jsonResource(uri.href, getRule('PREFER_VLOSSOM_COMPONENT')),
    );

    server.registerResource(
        'vlossom.rules.style-set',
        'vlossom://rules/style-set',
        {
            title: 'Vlossom StyleSet Rules',
            description: 'v2 StyleSet shape rules.',
            mimeType: 'text/markdown',
            cacheHint: STATIC_CACHE,
        },
        (uri) => markdownResource(uri.href, STYLE_SET_RULES),
    );

    server.registerResource(
        'vlossom.mcp.usage-examples',
        'vlossom://mcp/usage-examples',
        {
            title: 'vlossom-mcp Usage Examples',
            description: 'Tool workflow examples.',
            mimeType: 'text/markdown',
            cacheHint: STATIC_CACHE,
        },
        (uri) => markdownResource(uri.href, USAGE_EXAMPLES),
    );
}
