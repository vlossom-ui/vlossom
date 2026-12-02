import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

/**
 * Persists GitHub reads for version-pinned refs across process restarts, so a fresh
 * `npx vlossom-mcp` session does not refetch data that cannot change for that ref.
 * `main` is never cached here because its content changes over time.
 */

function cacheRoot(): string {
    return process.env['VLOSSOM_MCP_CACHE_DIR'] || join(homedir(), '.cache', 'vlossom-mcp');
}

function encodeRefDir(ref: string): string {
    return ref.replace(/[^a-zA-Z0-9._-]/g, '_');
}

function cacheFile(ref: string, key: string): string {
    const hash = createHash('sha1').update(key).digest('hex');
    return join(cacheRoot(), encodeRefDir(ref), `${hash}.json`);
}

/** Tag refs (`vlossom-v2.3.1`, `v2.3.1`, `2.3.1`) are immutable; `main` is not. */
export function isPinnedRef(ref: string): boolean {
    return ref !== 'main' && /\d+\.\d+\.\d+/.test(ref);
}

export function readDiskCache(ref: string, key: string): string | undefined {
    try {
        const file = cacheFile(ref, key);
        if (!existsSync(file)) return undefined;
        return (JSON.parse(readFileSync(file, 'utf8')) as { value: string }).value;
    } catch {
        return undefined;
    }
}

export function writeDiskCache(ref: string, key: string, value: string): void {
    try {
        const file = cacheFile(ref, key);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, JSON.stringify({ value }), 'utf8');
    } catch {
        // best-effort; a disk cache failure must never break the fetch itself
    }
}
