import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

export function registerCorePrompts(server: McpServer): void {
    server.registerPrompt(
        'vlossom-new-project',
        {
            title: 'Start a new Vlossom project',
            description: 'Scaffold a Vlossom-first project setup, validate it, then search for components to build the UI.',
        },
        () => ({
            messages: [
                {
                    role: 'user' as const,
                    content: {
                        type: 'text' as const,
                        text: "Set up a new project with Vlossom. Call scaffold_vlossom_code(kind:'project-setup') for the latest stable version, then validate_vlossom_usage(kind:'project-setup') on the result. Only after that passes, use search_vlossom(intent:'build-ui') to find components before writing any UI.",
                    },
                },
            ],
        }),
    );

    server.registerPrompt(
        'vlossom-migrate',
        {
            title: 'Migrate to a newer Vlossom version',
            description: 'Diff the component API between the installed and target Vlossom version, then fix each reported usage.',
            argsSchema: z.object({
                fromVersion: z.string().optional().describe('Currently installed vlossom version'),
                toVersion: z.string().optional().describe("Target version; defaults to 'latest'"),
            }),
        },
        ({ fromVersion, toVersion }) => {
            const target = toVersion ?? 'latest';
            const versionArg = fromVersion ? `, version:'${fromVersion}'` : '';
            return {
                messages: [
                    {
                        role: 'user' as const,
                        content: {
                            type: 'text' as const,
                            text: `Migrate this project's Vlossom usage${fromVersion ? ` from v${fromVersion}` : ''} to ${target === 'latest' ? 'the latest stable release' : `v${target}`}. Start with get_vlossom_reference(type:'changelog', compareTo:'${target}'${versionArg}) to see the structured component API diff (componentsAdded/Removed, propsAdded/Removed, eventsAdded/Removed). Then run validate_vlossom_usage(kind:'project-setup'), and fix each reported usage with get_vlossom_reference before revalidating with validate_vlossom_usage.`,
                        },
                    },
                ],
            };
        },
    );
}
