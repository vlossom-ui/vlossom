import { readFileSync } from 'fs';
import { resolve } from 'path';
import { McpServer } from '@modelcontextprotocol/server';
import { registerCorePrompts } from './prompts/core-prompts';
import { registerCoreResources } from './resources/core-resources';
import { registerGetVlossomReference } from './tools/get-vlossom-reference';
import { registerScaffoldVlossomCode } from './tools/scaffold-vlossom-code';
import { registerSearchVlossom } from './tools/search-vlossom';
import { registerValidateVlossomUsage } from './tools/validate-vlossom-usage';

const { version } = JSON.parse(readFileSync(resolve(__dirname, '../package.json'), 'utf8')) as { version: string };

const INSTRUCTIONS = `vlossom-mcp returns source-of-truth facts for the Vlossom Vue UI library.

Workflow: search_vlossom -> get_vlossom_reference -> (scaffold_vlossom_code) -> validate_vlossom_usage.
- Pass packageJson or version so answers match the installed Vlossom.
- Use Vlossom components for UI patterns Vlossom covers; native or third-party UI only when the user asks (context.vlossomFirst:'off').
- Never invent component APIs; use only what get_vlossom_reference or validation returns.
- New project or migration: scaffold_vlossom_code kind:'project-setup' (latest stable), then validate kind:'project-setup'.`;

const LIST_CACHE = { ttlMs: 24 * 60 * 60_000, cacheScope: 'public' } as const;

export function createServer(): McpServer {
    const server = new McpServer(
        { name: 'vlossom-mcp', version },
        {
            instructions: INSTRUCTIONS,
            cacheHints: {
                'tools/list': LIST_CACHE,
                'resources/list': LIST_CACHE,
                'resources/templates/list': LIST_CACHE,
            },
        },
    );

    registerSearchVlossom(server);
    registerGetVlossomReference(server);
    registerScaffoldVlossomCode(server);
    registerValidateVlossomUsage(server);
    registerCoreResources(server);
    registerCorePrompts(server);

    return server;
}
