import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { getVlossomReference } from '../internal/reference/reference-service';
import { toolResult } from '../utils/mcp-response';
import { READ_ONLY, versionFields } from './shared';

const inputSchema = z.object({
    type: z.enum(['component', 'directive', 'composable', 'token', 'option', 'changelog', 'rule', 'recipe']),
    id: z.string().optional().describe('Omit for a compact index of the type'),
    ids: z
        .array(z.string())
        .max(20)
        .optional()
        .describe('Look up several ids of the same type in one call, e.g. the components in one form; takes priority over id'),
    include: z
        .array(z.enum(['api', 'props', 'slots', 'events', 'methods', 'styleSet', 'examples', 'source']))
        .optional()
        .describe("Component fields; default ['api','examples']"),
    compareTo: z
        .string()
        .optional()
        .describe(
            "type:'changelog' only: a target version, or 'latest', to diff against the detected version. Returns componentsAdded/componentsRemoved and per-component propsAdded/propsRemoved/eventsAdded/eventsRemoved.",
        ),
    ...versionFields,
});

export function registerGetVlossomReference(server: McpServer): void {
    server.registerTool(
        'get_vlossom_reference',
        {
            title: 'Get Vlossom reference',
            description:
                'Exact API for one id: component props/events/slots/methods/StyleSet/example, directive, composable, CSS token, createVlossom option or $vs plugin, changelog, rule, or a multi-component recipe. Use include to fetch only needed component fields.',
            inputSchema,
            annotations: READ_ONLY,
        },
        async (input) => toolResult(await getVlossomReference(input)),
    );
}
