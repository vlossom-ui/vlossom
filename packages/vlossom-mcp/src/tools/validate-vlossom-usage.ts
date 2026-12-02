import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { validateVlossomUsage } from '../internal/validation/validate-vlossom-usage';
import { toolResult } from '../utils/mcp-response';
import { READ_ONLY } from './shared';

const inputSchema = z.object({
    kind: z.enum(['sfc', 'snippet', 'style-set', 'project-setup']),
    code: z.string().optional(),
    packageJson: z.string().optional(),
    lockfile: z
        .string()
        .optional()
        .describe('pnpm-lock.yaml, package-lock.json, npm-shrinkwrap.json, or yarn.lock contents; exact vlossom version'),
    files: z
        .array(z.object({ path: z.string(), content: z.string() }))
        .optional()
        .describe('project-setup: entry files such as src/main.ts'),
    context: z
        .object({
            version: z.string().optional(),
            components: z.array(z.string()).optional().describe('style-set: component id'),
            vlossomFirst: z.enum(['strict', 'prefer', 'off']).optional(),
        })
        .optional(),
});

export function registerValidateVlossomUsage(server: McpServer): void {
    server.registerTool(
        'validate_vlossom_usage',
        {
            title: 'Validate Vlossom usage',
            description:
                'Check SFCs/snippets (components, props, events, slots, v-model, version, native or third-party UI), StyleSet objects, or project setup (latest stable, createVlossom, styles) before finalizing code.',
            inputSchema,
            annotations: READ_ONLY,
        },
        async (input) => toolResult(await validateVlossomUsage(input)),
    );
}
