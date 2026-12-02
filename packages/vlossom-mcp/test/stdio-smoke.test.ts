import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { InMemoryTransport, type JSONRPCMessage } from '@modelcontextprotocol/server';
import { createServer } from '../dist/server';
import { installLocalFetch } from './helpers/local-github';

/**
 * Drives the real server over the wire (initialize, tools/call, prompts/list, prompts/get)
 * through a linked in-memory transport pair, so new input shapes (ids, lockfile, recipe,
 * prompts) are proven through JSON-RPC, not just through the internal service functions.
 * installLocalFetch keeps this network-free like every other test in the suite.
 */

interface JsonRpcResponse {
    id?: number;
    result?: Record<string, unknown>;
    error?: unknown;
}

let restoreFetch: () => void;
let clientTransport: InMemoryTransport;
let nextId = 1;
const pending = new Map<number, (value: JsonRpcResponse) => void>();

function request(method: string, params: Record<string, unknown>): Promise<JsonRpcResponse> {
    return new Promise((resolve) => {
        const id = nextId++;
        pending.set(id, resolve);
        void clientTransport.send({ jsonrpc: '2.0', id, method, params } as JSONRPCMessage);
    });
}

before(async () => {
    restoreFetch = installLocalFetch();
    const [serverTransport, linkedClientTransport] = InMemoryTransport.createLinkedPair();
    clientTransport = linkedClientTransport;
    clientTransport.onmessage = (message) => {
        const response = message as JsonRpcResponse;
        if (response.id !== undefined) pending.get(response.id)?.(response);
    };
    await createServer().connect(serverTransport);
    await clientTransport.start();

    await request('initialize', {
        protocolVersion: '2025-11-25',
        capabilities: {},
        clientInfo: { name: 'stdio-smoke-test', version: '0.0.0' },
    });
    void clientTransport.send({ jsonrpc: '2.0', method: 'notifications/initialized' } as JSONRPCMessage);
});

after(async () => {
    await clientTransport.close();
    restoreFetch();
});

test('prompts/list exposes the two core prompts', async () => {
    const response = await request('prompts/list', {});
    const names = (response.result?.['prompts'] as Array<{ name: string }>).map((entry) => entry.name);
    assert.deepEqual(names, ['vlossom-new-project', 'vlossom-migrate']);
});

test('prompts/get returns a usable message for vlossom-migrate', async () => {
    const response = await request('prompts/get', {
        name: 'vlossom-migrate',
        arguments: { fromVersion: '2.0.0', toVersion: '2.3.1' },
    });
    const text = (response.result?.['messages'] as Array<{ content: { text: string } }>)[0]?.content.text ?? '';
    assert.match(text, /compareTo:'2\.3\.1'/);
    assert.match(text, /version:'2\.0\.0'/);
});

test('tools/call get_vlossom_reference with ids over the wire', async () => {
    const response = await request('tools/call', {
        name: 'get_vlossom_reference',
        arguments: { type: 'component', ids: ['VsButton', 'VsInput'] },
    });
    const structured = response.result?.['structuredContent'] as { entries?: Array<{ id: string }> };
    assert.deepEqual(
        structured.entries?.map((entry) => entry.id),
        ['VsButton', 'VsInput'],
    );
});

test('tools/call get_vlossom_reference type:recipe over the wire', async () => {
    const response = await request('tools/call', {
        name: 'get_vlossom_reference',
        arguments: { type: 'recipe', id: 'form-with-validation' },
    });
    const structured = response.result?.['structuredContent'] as { found?: boolean };
    assert.equal(structured.found, true);
});

test('tools/call validate_vlossom_usage with lockfile over the wire', async () => {
    const lockfile = `importers:\n  .:\n    dependencies:\n      vlossom:\n        specifier: ^2.0.0\n        version: 2.3.1\n`;
    const response = await request('tools/call', {
        name: 'validate_vlossom_usage',
        arguments: { kind: 'sfc', code: '<template><vs-button>Save</vs-button></template>', lockfile },
    });
    const structured = response.result?.['structuredContent'] as { versionContext?: { detectedVersion?: string } };
    assert.equal(structured.versionContext?.detectedVersion, '2.3.1');
});
