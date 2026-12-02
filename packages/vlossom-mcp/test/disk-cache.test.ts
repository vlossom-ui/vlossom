import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { isPinnedRef, readDiskCache, writeDiskCache } from '../dist/services/disk-cache';

let dir: string;
let previous: string | undefined;
before(() => {
    previous = process.env['VLOSSOM_MCP_CACHE_DIR'];
    dir = mkdtempSync(path.join(tmpdir(), 'vlossom-mcp-cache-test-'));
    process.env['VLOSSOM_MCP_CACHE_DIR'] = dir;
});
after(() => {
    rmSync(dir, { recursive: true, force: true });
    if (previous === undefined) delete process.env['VLOSSOM_MCP_CACHE_DIR'];
    else process.env['VLOSSOM_MCP_CACHE_DIR'] = previous;
});

test('version tags are pinned refs; main is not', () => {
    assert.equal(isPinnedRef('vlossom-v2.3.1'), true);
    assert.equal(isPinnedRef('v2.3.1'), true);
    assert.equal(isPinnedRef('2.3.1'), true);
    assert.equal(isPinnedRef('main'), false);
});

test('a written entry is readable back for the same ref and key', () => {
    assert.equal(readDiskCache('vlossom-v2.3.1', 'packages/vlossom/README.md'), undefined);
    writeDiskCache('vlossom-v2.3.1', 'packages/vlossom/README.md', '# Vlossom');
    assert.equal(readDiskCache('vlossom-v2.3.1', 'packages/vlossom/README.md'), '# Vlossom');
    assert.equal(readDiskCache('vlossom-v2.3.2', 'packages/vlossom/README.md'), undefined);
});
