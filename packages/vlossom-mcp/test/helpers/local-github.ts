import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

/**
 * Serves GitHub tree/raw and npm dist-tags requests from the local monorepo,
 * so tests run the real fetch-and-parse path against the current vlossom source.
 */

// The current vlossom version is a real semver, so the disk cache would treat it as a
// pinned ref. Point it at a throwaway directory so tests never touch the real user cache.
process.env['VLOSSOM_MCP_CACHE_DIR'] ??= mkdtempSync(path.join(tmpdir(), 'vlossom-mcp-cache-'));

export const repoRoot = path.resolve(process.cwd(), '../..');
export const vlossomRoot = path.join(repoRoot, 'packages/vlossom');
export const localVersion: string = JSON.parse(readFileSync(path.join(vlossomRoot, 'package.json'), 'utf8')).version;

export interface FetchOverrides {
    /** Return a Response-like object to override a URL, or undefined to fall through. */
    [urlFragment: string]: unknown;
}

function walk(dir: string, base: string): Array<{ path: string; type: 'blob' | 'tree' }> {
    const entries: Array<{ path: string; type: 'blob' | 'tree' }> = [];
    for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        const rel = path.relative(base, full).replace(/\\/g, '/');
        if (statSync(full).isDirectory()) {
            entries.push({ path: rel, type: 'tree' }, ...walk(full, base));
        } else {
            entries.push({ path: rel, type: 'blob' });
        }
    }
    return entries;
}

export function response(body: unknown, status = 200) {
    const text = typeof body === 'string' ? body : JSON.stringify(body);
    return {
        ok: status >= 200 && status < 300,
        status,
        json: async () => JSON.parse(text),
        text: async () => text,
    };
}

export function localFetch(overrides: FetchOverrides = {}) {
    return (async (input: string | URL) => {
        const href = String(input);
        for (const [fragment, value] of Object.entries(overrides)) {
            if (href.includes(fragment)) return value;
        }

        if (href.startsWith('https://registry.npmjs.org/-/package/vlossom/dist-tags')) {
            return response({ latest: localVersion });
        }

        const tree = href.match(/\/git\/trees\/([^?]+)\?recursive=1/);
        if (tree) {
            const [, treePath = ''] = decodeURIComponent(tree[1] ?? '').split(':');
            const dir = path.join(repoRoot, treePath);
            if (!existsSync(dir)) return response({}, 404);
            return response({ tree: walk(dir, dir), truncated: false });
        }

        const raw = href.match(/^https:\/\/raw\.githubusercontent\.com\/vlossom-ui\/vlossom\/[^/]+\/(.+)$/);
        if (raw) {
            const file = path.join(repoRoot, decodeURIComponent(raw[1] ?? ''));
            return existsSync(file) ? response(readFileSync(file, 'utf8')) : response('', 404);
        }

        if (href.includes('/releases')) return response([]);
        return response({}, 404);
    }) as typeof fetch;
}

/** Installs the local fetch for the whole test file; restore in `after`. */
export function installLocalFetch(overrides?: FetchOverrides): () => void {
    const original = globalThis.fetch;
    globalThis.fetch = localFetch(overrides);
    return () => {
        globalThis.fetch = original;
    };
}
