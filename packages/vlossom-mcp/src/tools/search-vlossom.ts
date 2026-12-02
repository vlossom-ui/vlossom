import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { searchVlossom } from '../internal/search/component-search-service';
import { toolResult } from '../utils/mcp-response';
import { READ_ONLY, versionFields } from './shared';

const inputSchema = z.object({
    query: z.string().optional(),
    target: z.enum(['component', 'directive', 'composable', 'token', 'option', 'changelog', 'rule', 'all']).optional(),
    intent: z
        .enum(['lookup', 'build-ui', 'style', 'setup', 'migration', 'validate'])
        .optional()
        .describe('build-ui adds UI-pattern coverage; setup/migration add latestStable'),
    limit: z.number().int().min(1).max(60).optional(),
    ...versionFields,
});

export function registerSearchVlossom(server: McpServer): void {
    server.registerTool(
        'search_vlossom',
        {
            title: 'Search Vlossom',
            description:
                'Find Vlossom components (default), directives, composables, tokens, options, changelog, or rules. Empty query lists the target. Returns ids only; read APIs with get_vlossom_reference.',
            inputSchema,
            annotations: READ_ONLY,
        },
        async (input) => toolResult(await searchVlossom(input)),
    );
}
