import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { scaffoldVlossomCode } from '../internal/scaffold/scaffold-service';
import { toolResult } from '../utils/mcp-response';
import { READ_ONLY, versionFields } from './shared';

const inputSchema = z.object({
    kind: z.enum(['component-usage', 'style-set', 'project-setup']),
    description: z.string().optional(),
    components: z.array(z.string()).optional().describe('component-usage: ids from search_vlossom'),
    component: z.string().optional().describe('style-set: component id'),
    context: z
        .object({
            framework: z.enum(['vite', 'nuxt']).optional(),
            typescript: z.boolean().optional(),
            ...versionFields,
        })
        .optional(),
});

export function registerScaffoldVlossomCode(server: McpServer): void {
    server.registerTool(
        'scaffold_vlossom_code',
        {
            title: 'Scaffold Vlossom code',
            description:
                'Starting code derived from metadata: project-setup (latest stable vlossom, main.ts), component-usage (tags with v-model and required props), or style-set (typed object with $ keys). Component kinds need context.packageJson or context.version.',
            inputSchema,
            annotations: READ_ONLY,
        },
        async (input) => toolResult(await scaffoldVlossomCode(input)),
    );
}
