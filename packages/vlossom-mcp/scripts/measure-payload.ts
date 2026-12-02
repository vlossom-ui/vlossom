import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

// Live payload measurement against GitHub data. Run after `pnpm build`:
//   node --import tsx scripts/measure-payload.ts [--json]
// Token counts are estimates (characters / 4).

const packageJson = JSON.stringify({ dependencies: { vue: '^3.5.0', vlossom: '^2.3.1' } });

const SFC = `<template>
  <vs-form>
    <vs-select v-model="fruit" :options="options" label="Fruit" placeholder="Choose your fruit" />
    <vs-button primary @click="save">Save</vs-button>
  </vs-form>
</template>`;

// Current usage (2026-12): tools/list ~1.4k, largest single call ~1.9k, total ~9.5k.
const TOOLS_LIST_TOKEN_BUDGET = 2000;
const PER_CALL_TOKEN_BUDGET = 2500;
const TOTAL_TOKEN_BUDGET = 13000;

const CASES: Array<{ label: string; name: string; args: Record<string, unknown> }> = [
    { label: 'search: button', name: 'search_vlossom', args: { query: 'button', packageJson } },
    { label: 'search: component list (limit 50)', name: 'search_vlossom', args: { limit: 50, packageJson } },
    {
        label: 'search: build-ui login form',
        name: 'search_vlossom',
        args: { query: 'login form with email input and submit button', intent: 'build-ui', packageJson },
    },
    { label: 'search: migration', name: 'search_vlossom', args: { query: 'select', intent: 'migration', packageJson } },
    {
        label: 'reference: VsSelect (default)',
        name: 'get_vlossom_reference',
        args: { type: 'component', id: 'VsSelect', packageJson },
    },
    {
        label: 'reference: VsSelect (props)',
        name: 'get_vlossom_reference',
        args: { type: 'component', id: 'VsSelect', include: ['props'], packageJson },
    },
    { label: 'reference: directives (index)', name: 'get_vlossom_reference', args: { type: 'directive', packageJson } },
    {
        label: 'reference: composables (index)',
        name: 'get_vlossom_reference',
        args: { type: 'composable', packageJson },
    },
    { label: 'reference: option', name: 'get_vlossom_reference', args: { type: 'option', packageJson } },
    { label: 'reference: changelog', name: 'get_vlossom_reference', args: { type: 'changelog', packageJson } },
    { label: 'reference: tokens (all)', name: 'get_vlossom_reference', args: { type: 'token', packageJson } },
    { label: 'validate: sfc', name: 'validate_vlossom_usage', args: { kind: 'sfc', code: SFC, packageJson } },
    {
        label: 'validate: project-setup',
        name: 'validate_vlossom_usage',
        args: {
            kind: 'project-setup',
            packageJson,
            files: [
                {
                    path: 'src/main.ts',
                    content:
                        "import { createVlossom, VlossomComponents } from 'vlossom';\nimport 'vlossom/styles';\napp.use(createVlossom({ components: VlossomComponents }));",
                },
            ],
        },
    },
    {
        label: 'scaffold: component-usage',
        name: 'scaffold_vlossom_code',
        args: {
            kind: 'component-usage',
            description: 'fruit picker',
            components: ['VsSelect', 'VsButton'],
            context: { packageJson },
        },
    },
    {
        label: 'scaffold: style-set VsSelect',
        name: 'scaffold_vlossom_code',
        args: { kind: 'style-set', description: 'compact select', component: 'VsSelect', context: { packageJson } },
    },
];

interface Row {
    label: string;
    wireBytes: number;
    textBytes: number;
    estTokens: number;
    ms: number;
    status?: string;
}

async function main(): Promise<void> {
    const child = spawn(process.execPath, ['dist/index.js'], { stdio: ['pipe', 'pipe', 'inherit'] });
    const lines = createInterface({ input: child.stdout });
    const pending = new Map<number, (line: string) => void>();
    lines.on('line', (line) => {
        const id = (JSON.parse(line) as { id?: number }).id;
        if (id !== undefined) pending.get(id)?.(line);
    });

    let nextId = 1;
    const request = (method: string, params: unknown): Promise<string> =>
        new Promise((resolve) => {
            const id = nextId++;
            pending.set(id, resolve);
            child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
        });

    await request('initialize', {
        protocolVersion: '2025-11-25',
        capabilities: {},
        clientInfo: { name: 'measure-payload', version: '0.0.0' },
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);

    const rows: Row[] = [];
    const toolsList = await request('tools/list', {});
    rows.push({
        label: 'tools/list (sent with every prompt)',
        wireBytes: Buffer.byteLength(toolsList),
        textBytes: Buffer.byteLength(toolsList),
        estTokens: Math.round(toolsList.length / 4),
        ms: 0,
    });

    for (const testCase of CASES) {
        const start = Date.now();
        const line = await request('tools/call', { name: testCase.name, arguments: testCase.args });
        const ms = Date.now() - start;
        const result = (
            JSON.parse(line) as {
                result?: { content?: Array<{ text?: string }>; structuredContent?: { status?: string } };
            }
        ).result;
        const text = (result?.content ?? []).map((block) => block.text ?? '').join('');
        rows.push({
            label: testCase.label,
            wireBytes: Buffer.byteLength(line),
            textBytes: Buffer.byteLength(text),
            estTokens: Math.round(text.length / 4),
            ms,
            status: result?.structuredContent?.status,
        });
    }

    child.kill();

    const total = rows.reduce((sum, row) => sum + row.estTokens, 0);
    if (process.argv.includes('--json')) {
        process.stdout.write(`${JSON.stringify(rows, null, 2)}\n`);
    } else {
        console.table(rows);
        console.log(`Total estimated tokens: ${total}`);
    }

    // Estimates, not exact token counts; budgets carry headroom over current usage. Raise them
    // deliberately (with a DECISIONS.md note) rather than loosen a failing check silently.
    const overBudget = rows.filter((row) =>
        row.label.startsWith('tools/list') ? row.estTokens > TOOLS_LIST_TOKEN_BUDGET : row.estTokens > PER_CALL_TOKEN_BUDGET,
    );
    if (overBudget.length > 0 || total > TOTAL_TOKEN_BUDGET) {
        console.error('\nToken budget exceeded:');
        for (const row of overBudget) {
            const budget = row.label.startsWith('tools/list') ? TOOLS_LIST_TOKEN_BUDGET : PER_CALL_TOKEN_BUDGET;
            console.error(`  ${row.label}: ${row.estTokens} tokens (budget ${budget})`);
        }
        if (total > TOTAL_TOKEN_BUDGET) console.error(`  total: ${total} tokens (budget ${TOTAL_TOKEN_BUDGET})`);
        process.exitCode = 1;
    }
}

main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
});
