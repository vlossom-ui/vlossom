import type { ComposableMeta, CssToken, DirectiveMeta, VersionContext, VlossomPluginMeta } from '../internal/types';
import type {
    ComponentMeta,
    ComponentSummary,
    EventMeta,
    MethodMeta,
    PropMeta,
    SlotMeta,
    StyleSetMeta,
} from '../types/meta';
import { compareVersions, getCandidateRefs, normalizeVersionRange } from '../internal/version/version-service';
import { isPinnedRef, readDiskCache, writeDiskCache } from './disk-cache';
import { fetchGitHubJson, fetchGitHubRawText, fetchGitHubTree, fetchNpmDistTags } from './github-client';

const PACKAGE_PATH = 'packages/vlossom';
const SRC_PATH = `${PACKAGE_PATH}/src`;

const refCache = new Map<string, Promise<VersionContext>>();
const rawCache = new Map<string, Promise<string>>();
const treeCache = new Map<string, Promise<Set<string>>>();
const memo = new Map<string, Promise<unknown>>();
let latestStablePromise: Promise<string | undefined> | undefined;

/** Caches a per-ref computation; failed promises are evicted so the next call retries. */
function cached<T>(key: string, compute: () => Promise<T>): Promise<T> {
    const hit = memo.get(key);
    if (hit) return hit as Promise<T>;
    const promise = compute().catch((error: unknown) => {
        memo.delete(key);
        throw error;
    });
    memo.set(key, promise);
    return promise;
}

export function kebabToPascalCase(kebab: string): string {
    return kebab
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
}

export function toKebabCase(name: string): string {
    return name
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
        .toLowerCase();
}

export function normalizeComponentName(name: string): string {
    const trimmed = name.trim();
    return trimmed.includes('-') ? kebabToPascalCase(trimmed) : trimmed;
}

// ---------------------------------------------------------------------------
// Fetching
// ---------------------------------------------------------------------------

async function fetchRaw(path: string, ref: string): Promise<string> {
    const cacheKey = `${ref}:${path}`;
    const hit = rawCache.get(cacheKey);
    if (hit) return hit;
    const promise = (async () => {
        if (isPinnedRef(ref)) {
            const cached = readDiskCache(ref, cacheKey);
            if (cached !== undefined) return cached;
        }
        const text = await fetchGitHubRawText(path, ref);
        if (isPinnedRef(ref)) writeDiskCache(ref, cacheKey, text);
        return text;
    })().catch((error: unknown) => {
        rawCache.delete(cacheKey);
        throw error;
    });
    rawCache.set(cacheKey, promise);
    return promise;
}

/** One GitHub API call lists every file under packages/vlossom/src for the ref. */
async function loadSourceTree(ref: string): Promise<Set<string>> {
    const hit = treeCache.get(ref);
    if (hit) return hit;
    const cacheKey = 'source-tree';
    const promise = (async () => {
        if (isPinnedRef(ref)) {
            const cached = readDiskCache(ref, cacheKey);
            if (cached !== undefined) return new Set(JSON.parse(cached) as string[]);
        }
        const entries = await fetchGitHubTree(SRC_PATH, ref);
        const paths = entries.filter((entry) => entry.type === 'blob').map((entry) => entry.path);
        if (isPinnedRef(ref)) writeDiskCache(ref, cacheKey, JSON.stringify(paths));
        return new Set(paths);
    })().catch((error: unknown) => {
        treeCache.delete(ref);
        throw error;
    });
    treeCache.set(ref, promise);
    return promise;
}

/** Fetches a file under packages/vlossom/src only when the tree says it exists. */
async function fetchSrcFile(relativePath: string, ref: string): Promise<string> {
    const tree = await loadSourceTree(ref);
    if (!tree.has(relativePath)) return '';
    return fetchRaw(`${SRC_PATH}/${relativePath}`, ref);
}

async function listSrcDirs(ref: string, parent: string, fileName: string): Promise<string[]> {
    const tree = await loadSourceTree(ref);
    const dirs = new Set<string>();
    const prefix = `${parent}/`;
    for (const path of tree) {
        if (!path.startsWith(prefix) || !path.endsWith(`/${fileName}`)) continue;
        const rest = path.slice(prefix.length).split('/');
        if (rest.length === 2 && rest[0]) dirs.add(rest[0]);
    }
    return [...dirs].sort();
}

function refOf(context: VersionContext): string {
    return context.resolvedRef ?? 'main';
}

// ---------------------------------------------------------------------------
// Version resolution
// ---------------------------------------------------------------------------

export function getLatestStableVersion(): Promise<string | undefined> {
    latestStablePromise ??= fetchNpmDistTags()
        .then((tags) => tags['latest'])
        .catch(async () => {
            const releases =
                await fetchGitHubJson<Array<{ tag_name: string; prerelease: boolean; draft: boolean }>>(
                    '/releases?per_page=30',
                );
            return releases
                .filter((release) => !release.draft && !release.prerelease && /^vlossom-v\d/.test(release.tag_name))
                .map((release) => release.tag_name.replace(/^vlossom-v/, ''))
                .sort((a, b) => compareVersions(b, a) ?? 0)[0];
        })
        .catch(() => {
            latestStablePromise = undefined;
            return undefined;
        });
    return latestStablePromise;
}

function rangeAllows(range: string, version: string): boolean {
    const lower = normalizeVersionRange(range);
    if (!lower) return false;
    const [lowerMajor, lowerMinor] = lower.split('.').map(Number);
    const [major, minor] = version.split('.').map(Number);
    if ((compareVersions(version, lower) ?? -1) < 0) return false;
    if (range.trim().startsWith('^')) return major === lowerMajor && (lowerMajor !== 0 || minor === lowerMinor);
    if (range.trim().startsWith('~')) return major === lowerMajor && minor === lowerMinor;
    return false;
}

/** A caret/tilde range installs the newest matching release, not the range's lower bound. */
async function resolveRangeToInstallable(context: VersionContext): Promise<VersionContext> {
    const range = context.packageVersionRange;
    if (context.source !== 'packageJson' || !range || !/^[\^~]/.test(range.trim())) return context;
    const latestStable = await getLatestStableVersion();
    if (!latestStable || latestStable === context.detectedVersion || !rangeAllows(range, latestStable)) return context;
    return {
        ...context,
        detectedVersion: latestStable,
        warnings: [
            ...context.warnings,
            `Resolved '${range}' to v${latestStable}, the latest stable release in that range. Pass version with the lockfile version for exact metadata.`,
        ],
    };
}

export async function resolveGitHubVersionContext(input: VersionContext): Promise<VersionContext> {
    if (input.resolvedRef) return input;
    const context = await resolveRangeToInstallable(input);

    const cacheKey = context.detectedVersion ?? 'main';
    let pending = refCache.get(cacheKey);
    if (!pending) {
        pending = (async () => {
            for (const ref of getCandidateRefs(context.detectedVersion)) {
                try {
                    await fetchRaw(`${PACKAGE_PATH}/package.json`, ref);
                    return {
                        source: context.source,
                        resolvedRef: ref,
                        fallbackRef: context.detectedVersion && ref === 'main' ? 'main' : undefined,
                        warnings:
                            context.detectedVersion && ref === 'main'
                                ? [
                                      `Could not find a GitHub ref for Vlossom v${context.detectedVersion}; falling back to main, so version-specific guidance may be weakened.`,
                                  ]
                                : [],
                    } satisfies VersionContext;
                } catch {
                    // try the next candidate ref
                }
            }
            throw new Error('GitHub repository data could not be loaded for Vlossom.');
        })();
        pending.catch(() => refCache.delete(cacheKey));
        refCache.set(cacheKey, pending);
    }

    const resolved = await pending;
    return {
        ...context,
        resolvedRef: resolved.resolvedRef,
        fallbackRef: resolved.fallbackRef,
        warnings: [...context.warnings, ...resolved.warnings],
    };
}

export async function loadVlossomPackageJson(context: VersionContext): Promise<{
    version?: string;
    peerDependencies?: Record<string, string>;
}> {
    try {
        return JSON.parse(await fetchRaw(`${PACKAGE_PATH}/package.json`, refOf(context)));
    } catch {
        return {};
    }
}

// ---------------------------------------------------------------------------
// Markdown helpers
// ---------------------------------------------------------------------------

function stripBackticks(value: string): string {
    return value.replace(/^`+|`+$/g, '').trim();
}

function parseTableRow(line: string): string[] {
    const placeholder = '\x00PIPE\x00';
    const inner = line.trim().replace(/^\|/, '').replace(/\|$/, '');
    return inner
        .replace(/\\\|/g, placeholder)
        .split('|')
        .map((cell) => cell.trim().split(placeholder).join('|'));
}

function isSeparatorRow(line: string): boolean {
    return /^\s*\|[\s|:-]+\|\s*$/.test(line);
}

function parseTableAt(lines: string[], headerIndex: number): Record<string, string>[] {
    const headers = parseTableRow(lines[headerIndex] ?? '').map((header) => header.toLowerCase());
    const rows: Record<string, string>[] = [];
    for (let index = headerIndex + 1; index < lines.length; index += 1) {
        const line = (lines[index] ?? '').trim();
        if (!line.startsWith('|')) break;
        if (isSeparatorRow(line)) continue;
        const cells = parseTableRow(line);
        const row: Record<string, string> = {};
        headers.forEach((header, cellIndex) => {
            row[header] = cells[cellIndex] ?? '';
        });
        rows.push(row);
    }
    return rows;
}

interface Section {
    start: number;
    end: number;
}

/** Finds `## {name}` and returns the line range up to the next `## ` heading. */
function findSection(lines: string[], name: string): Section | undefined {
    const start = lines.findIndex((line) => new RegExp(`^##\\s+${name}\\b`, 'i').test(line.trim()));
    if (start === -1) return undefined;
    let end = lines.length;
    for (let index = start + 1; index < lines.length; index += 1) {
        if (/^##\s/.test((lines[index] ?? '').trim())) {
            end = index;
            break;
        }
    }
    return { start, end };
}

function firstTableIndex(lines: string[], from: number, to: number): number | undefined {
    for (let index = from; index < to; index += 1) {
        if ((lines[index] ?? '').trim().startsWith('|')) return index;
    }
    return undefined;
}

/**
 * Picks the table for a component inside a section. Multi-component READMEs
 * (e.g. VsCheckbox + VsCheckboxSet) use `### {Name} {Section}` subsections.
 */
function findComponentTable(
    lines: string[],
    sectionName: string,
    componentName: string,
    isPrimary: boolean,
): number | undefined {
    const section = findSection(lines, sectionName);
    if (!section) return undefined;
    for (let index = section.start + 1; index < section.end; index += 1) {
        const heading = (lines[index] ?? '').trim().match(/^###\s+(\S+)/);
        if (heading?.[1] === componentName) {
            let end = section.end;
            for (let next = index + 1; next < section.end; next += 1) {
                if (/^###\s/.test((lines[next] ?? '').trim())) {
                    end = next;
                    break;
                }
            }
            return firstTableIndex(lines, index + 1, end);
        }
    }
    const hasSubsections = lines
        .slice(section.start + 1, section.end)
        .some((line) => /^###\s+Vs[A-Z]\w*\s/.test(line.trim()));
    if (hasSubsections && !isPrimary) return undefined;
    return firstTableIndex(lines, section.start + 1, section.end);
}

function rowsFor(
    lines: string[],
    sectionName: string,
    componentName: string,
    isPrimary: boolean,
    requiredColumn: string,
): Record<string, string>[] | undefined {
    const tableIndex = findComponentTable(lines, sectionName, componentName, isPrimary);
    if (tableIndex === undefined) return undefined;
    return parseTableAt(lines, tableIndex).filter((row) => stripBackticks(row[requiredColumn] ?? ''));
}

function extractFenceAfter(lines: string[], startIndex: number): string {
    if (startIndex < 0) return '';
    const body: string[] = [];
    let inFence = false;
    for (let index = startIndex + 1; index < lines.length; index += 1) {
        const line = lines[index] ?? '';
        if (line.startsWith('```')) {
            if (inFence) break;
            inFence = true;
            continue;
        }
        if (!inFence && /^##\s/.test(line)) break;
        if (inFence) body.push(line);
    }
    return body.join('\n').trim();
}

function basicUsageExample(lines: string[]): string {
    return extractFenceAfter(
        lines,
        lines.findIndex((line) => /^## Basic Usage/.test(line)),
    );
}

function firstParagraph(lines: string[]): string {
    const h1 = lines.findIndex((line) => /^# /.test(line));
    return (
        lines
            .slice(h1 + 1)
            .map((line) => line.trim())
            .find((line) => line && !/^[#>|`]/.test(line) && !line.startsWith('**')) ?? ''
    );
}

function availableVersionOf(readme: string): string {
    return readme.match(/\*\*Available Version\*\*[:\s]+([^\n]+)/)?.[1]?.trim() ?? '2.0.0+';
}

function isRequiredCell(value: string | undefined): boolean {
    return /^(yes|y|o|✓|✔|true|required)$/i.test(stripBackticks(value ?? ''));
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

export interface ComponentIndexEntry extends ComponentSummary {
    dir: string;
}

function parseComponentMap(content: string): Array<{ name: string; dir: string }> {
    const entries: Array<{ name: string; dir: string }> = [];
    for (const match of content.matchAll(/^import\s+(Vs\w+)\s+from\s+['"]\.\/(vs-[\w-]+)\/[\w-]+\.vue['"]/gm)) {
        if (match[1] && match[2]) entries.push({ name: match[1], dir: match[2] });
    }
    return entries;
}

/** `## Components` tables in packages/vlossom/README.md: `### Category` + `| [vs-x](...) | Description |`. */
function parseComponentCatalog(readme: string): Map<string, { description: string; category: string }> {
    const catalog = new Map<string, { description: string; category: string }>();
    const lines = readme.split('\n');
    const section = findSection(lines, 'Components');
    if (!section) return catalog;
    let category = '';
    for (let index = section.start + 1; index < section.end; index += 1) {
        const line = (lines[index] ?? '').trim();
        const heading = line.match(/^###\s+(.+)$/);
        if (heading?.[1]) category = heading[1].trim().toLowerCase();
        const row = line.match(/^\|\s*\[(vs-[\w-]+)\][^|]*\|\s*([^|]+?)\s*\|$/);
        if (row?.[1] && row[2]) catalog.set(row[1], { description: row[2], category });
    }
    return catalog;
}

export function getComponentIndex(context: VersionContext): Promise<ComponentIndexEntry[]> {
    const ref = refOf(context);
    return cached(`${ref}:component-index`, async () => {
        const [mapSource, readme] = await Promise.all([
            fetchSrcFile('components/component-map.ts', ref),
            fetchRaw(`${PACKAGE_PATH}/README.md`, ref).catch(() => ''),
        ]);
        let entries = parseComponentMap(mapSource);
        if (entries.length === 0) {
            entries = (await listSrcDirs(ref, 'components', 'README.md'))
                .filter((dir) => dir.startsWith('vs-'))
                .map((dir) => ({ name: kebabToPascalCase(dir), dir }));
        }
        const catalog = parseComponentCatalog(readme);
        return entries
            .map(({ name, dir }) => {
                const kebabName = toKebabCase(name);
                const own = catalog.get(kebabName);
                return {
                    name,
                    kebabName,
                    dir,
                    description: own?.description,
                    category: own?.category ?? catalog.get(dir)?.category,
                };
            })
            .sort((a, b) => a.name.localeCompare(b.name));
    });
}

function interfaceBlock(content: string, interfaceName: string): string {
    const match = new RegExp(String.raw`(?:export\s+)?interface\s+${interfaceName}\b[^{]*\{`).exec(content);
    if (!match) return '';
    let depth = 0;
    for (let index = match.index + match[0].length - 1; index < content.length; index += 1) {
        if (content[index] === '{') depth += 1;
        if (content[index] === '}') {
            depth -= 1;
            if (depth === 0) return content.slice(match.index, index + 1).replace(/^export\s+/, '');
        }
    }
    return '';
}

export function parseStyleSet(source: string, componentName: string): StyleSetMeta {
    const interfaceName = `${componentName}StyleSet`;
    const raw = interfaceBlock(source, interfaceName);
    if (!raw) return { raw: '', keys: [], childRefs: [] };

    const keys: Array<{ key: string; type: string }> = [];
    let depth = 0;
    for (const line of raw.split('\n')) {
        if (depth === 1) {
            const match = line.match(/^\s*(\$[\w$]+)\??\s*:\s*(.+?)\s*;?\s*$/);
            if (match?.[1] && match[2]) keys.push({ key: match[1], type: match[2].replace(/\{$/, '{ ... }') });
        }
        depth += (line.match(/\{/g)?.length ?? 0) - (line.match(/\}/g)?.length ?? 0);
    }

    const childRefs = [...new Set([...raw.matchAll(/\b(Vs\w+StyleSet)\b/g)].map((match) => match[1] ?? ''))].filter(
        (ref) => ref && ref !== interfaceName,
    );
    return { raw, keys, childRefs };
}

export function parseComponentReadme(
    entry: { name: string; kebabName: string; dir: string },
    readme: string,
    types: string,
): ComponentMeta {
    const lines = readme.split('\n');
    const isPrimary = kebabToPascalCase(entry.dir) === entry.name;
    const propRows = rowsFor(lines, 'Props', entry.name, isPrimary, 'prop');
    const props: PropMeta[] = (propRows ?? []).map((row) => ({
        name: stripBackticks(row['prop'] ?? ''),
        type: stripBackticks(row['type'] ?? ''),
        default: stripBackticks(row['default'] ?? ''),
        required: isRequiredCell(row['required']),
        description: (row['description'] ?? '').trim(),
    }));
    const events: EventMeta[] = (rowsFor(lines, 'Events', entry.name, true, 'event') ?? []).map((row) => ({
        name: stripBackticks(row['event'] ?? ''),
        payload: stripBackticks(row['payload'] ?? ''),
        description: (row['description'] ?? '').trim(),
    }));
    const slots: SlotMeta[] = (rowsFor(lines, 'Slots', entry.name, true, 'slot') ?? []).map((row) => ({
        name: stripBackticks(row['slot'] ?? ''),
        props: stripBackticks(row['slot props'] ?? '') || undefined,
        description: (row['description'] ?? '').trim(),
    }));
    const methods: MethodMeta[] = (rowsFor(lines, 'Methods', entry.name, true, 'method') ?? []).map((row) => ({
        name: stripBackticks(row['method'] ?? ''),
        parameters: stripBackticks(row['parameters'] ?? ''),
        description: (row['description'] ?? '').trim(),
    }));

    return {
        name: entry.name,
        kebabName: entry.kebabName,
        dir: entry.dir,
        description: firstParagraph(lines),
        availableVersion: availableVersionOf(readme),
        propsDocumented: propRows !== undefined,
        props,
        styleSet: parseStyleSet(types || readme, entry.name),
        events,
        slots,
        methods,
        example: basicUsageExample(lines),
    };
}

export async function getComponentMeta(name: string, context: VersionContext): Promise<ComponentMeta | undefined> {
    const normalized = normalizeComponentName(name);
    if (!normalized) return undefined;
    const ref = refOf(context);
    const entry = (await getComponentIndex(context)).find((component) => component.name === normalized);
    if (!entry) return undefined;
    return cached(`${ref}:component:${entry.name}`, async () => {
        const [readme, types] = await Promise.all([
            fetchSrcFile(`components/${entry.dir}/README.md`, ref),
            fetchSrcFile(`components/${entry.dir}/types.ts`, ref),
        ]);
        return parseComponentReadme(entry, readme, types);
    });
}

// ---------------------------------------------------------------------------
// Directives, composables, plugins
// ---------------------------------------------------------------------------

export function parseDirectiveReadme(readme: string, name: string, kebabName: string): DirectiveMeta {
    const lines = readme.split('\n');
    const rows = rowsFor(lines, 'Binding', name, true, 'binding') ?? rowsFor(lines, 'Options', name, true, 'binding');
    const options = (rows ?? []).map((row) => ({
        binding: stripBackticks(row['binding'] ?? ''),
        type: stripBackticks(row['type'] ?? ''),
        default: stripBackticks(row['default'] ?? ''),
        description: row['description'] ?? '',
    }));
    return {
        name,
        kebabName,
        description: firstParagraph(lines),
        availableVersion: availableVersionOf(readme),
        options,
        example: basicUsageExample(lines),
    };
}

export function loadDirectives(context: VersionContext): Promise<DirectiveMeta[]> {
    const ref = refOf(context);
    return cached(`${ref}:directives`, async () => {
        const dirs = (await listSrcDirs(ref, 'directives', 'README.md')).filter((dir) => dir.startsWith('vs-'));
        return Promise.all(
            dirs.map(async (dir) =>
                parseDirectiveReadme(await fetchSrcFile(`directives/${dir}/README.md`, ref), `v-${dir.slice(3)}`, dir),
            ),
        );
    });
}

export function parseComposableReadme(readme: string, dirName: string, isPublic: boolean): ComposableMeta {
    const lines = readme.split('\n');
    const name =
        lines
            .find((line) => /^# /.test(line))
            ?.replace(/^# /, '')
            .trim() ?? '';
    const args = (rowsFor(lines, 'Args', name, true, 'arg') ?? []).map((row) => ({
        name: stripBackticks(row['arg'] ?? row['name'] ?? ''),
        type: stripBackticks(row['type'] ?? ''),
        default: stripBackticks(row['default'] ?? ''),
        required: isRequiredCell(row['required']),
        description: row['description'] ?? '',
    }));
    const returns = [
        ...(rowsFor(lines, 'Return Refs', name, true, 'reftype') ?? []).map((row) => ({
            name: stripBackticks(row['reftype'] ?? ''),
            type: stripBackticks(row['type'] ?? ''),
            description: (row['description'] ?? '').trim(),
        })),
        ...(rowsFor(lines, 'Return Methods', name, true, 'method') ?? []).map((row) => ({
            name: stripBackticks(row['method'] ?? ''),
            type: `(${stripBackticks(row['parameters'] ?? '').replace(/^-$/, '')}) => ...`,
            description: (row['description'] ?? '').trim(),
        })),
    ];
    return {
        name,
        dirName,
        description: firstParagraph(lines),
        availableVersion: availableVersionOf(readme),
        isPublic,
        args,
        returns,
        example: basicUsageExample(lines),
    };
}

// The public surface follows composables/index.ts exports for the resolved ref.
function parsePublicComposableDirs(indexSource: string): Set<string> {
    const dirs = new Set<string>();
    for (const match of indexSource.matchAll(/from\s+['"]\.\/([^/'"]+)\/[^'"]+['"]/g)) {
        if (match[1]) dirs.add(match[1]);
    }
    return dirs;
}

export function loadComposables(context: VersionContext): Promise<ComposableMeta[]> {
    const ref = refOf(context);
    return cached(`${ref}:composables`, async () => {
        const [indexSource, dirs] = await Promise.all([
            fetchSrcFile('composables/index.ts', ref),
            listSrcDirs(ref, 'composables', 'README.md'),
        ]);
        const publicDirs = parsePublicComposableDirs(indexSource);
        return Promise.all(
            dirs.map(async (dir) =>
                parseComposableReadme(
                    await fetchSrcFile(`composables/${dir}/README.md`, ref),
                    dir,
                    publicDirs.has(dir),
                ),
            ),
        );
    });
}

function simplifyPluginParameters(parameters: string): string {
    const cleaned = parameters.trim();
    if (!cleaned || cleaned === '-') return '';
    return cleaned
        .split(',')
        .map((part) => {
            const trimmed = part.trim();
            const colonIndex = trimmed.indexOf(':');
            return colonIndex === -1 ? trimmed : trimmed.slice(0, colonIndex).trim();
        })
        .filter(Boolean)
        .join(', ');
}

export function parsePluginReadme(readme: string, property: string): VlossomPluginMeta {
    const lines = readme.split('\n');
    const methods = (rowsFor(lines, 'Methods', property, true, 'method') ?? []).map((row) => {
        const methodName = stripBackticks(row['method'] ?? '');
        return {
            name: `${methodName}(${simplifyPluginParameters(stripBackticks(row['parameters'] ?? ''))})`,
            description: (row['description'] ?? '').trim(),
        };
    });
    return {
        name: `$vs.${property}`,
        property,
        description: firstParagraph(lines),
        availableVersion: availableVersionOf(readme),
        methods,
        example: basicUsageExample(lines),
    };
}

export function loadPlugins(context: VersionContext): Promise<VlossomPluginMeta[]> {
    const ref = refOf(context);
    return cached(`${ref}:plugins`, async () => {
        const dirs = (await listSrcDirs(ref, 'plugins', 'README.md')).filter((dir) => dir.endsWith('-plugin'));
        return Promise.all(
            dirs.map(async (dir) =>
                parsePluginReadme(await fetchSrcFile(`plugins/${dir}/README.md`, ref), dir.replace(/-plugin$/, '')),
            ),
        );
    });
}

const SETUP_EXAMPLE_FALLBACK = `import { createApp } from 'vue';
import { createVlossom, VlossomComponents } from 'vlossom';
import 'vlossom/styles';
import App from './App.vue';

createApp(App).use(createVlossom({ components: VlossomComponents })).mount('#app');`;

export function parseSetupExample(readme: string): string {
    const lines = readme.split('\n');
    return extractFenceAfter(
        lines,
        lines.findIndex((line) => /^##\s+Setup\b/i.test(line)),
    );
}

/** The `## Setup` block of packages/vlossom/README.md at the resolved ref. */
export function loadSetupExample(context: VersionContext): Promise<string> {
    const ref = refOf(context);
    return cached(`${ref}:setup-example`, async () => {
        const readme = await fetchRaw(`${PACKAGE_PATH}/README.md`, ref).catch(() => '');
        return parseSetupExample(readme) || SETUP_EXAMPLE_FALLBACK;
    });
}

/** Keys of `interface VlossomOptions` in src/declaration/types.ts. */
export function parseVlossomOptionKeys(
    declarationSource: string,
): Array<{ name: string; type: string; required: boolean }> {
    const block = interfaceBlock(declarationSource, 'VlossomOptions');
    return [...block.matchAll(/^\s*(\w+)(\??)\s*:\s*(.+?);\s*$/gm)].map((match) => ({
        name: match[1] ?? '',
        required: match[2] !== '?',
        type: match[3] ?? '',
    }));
}

export function loadVlossomOptionKeys(
    context: VersionContext,
): Promise<Array<{ name: string; type: string; required: boolean }>> {
    const ref = refOf(context);
    return cached(`${ref}:options`, async () =>
        parseVlossomOptionKeys(await fetchSrcFile('declaration/types.ts', ref)),
    );
}

// ---------------------------------------------------------------------------
// CSS tokens
// ---------------------------------------------------------------------------

const PALETTE_COLORS =
    'white|black|gray|red|brown|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';

function categorizeToken(name: string): string {
    if (new RegExp(`^--vs-(${PALETTE_COLORS})-`).test(name)) return 'palette';
    if (/^--vs-(font-size|font-weight|line-height|white-space)/.test(name)) return 'typography';
    if (/^--vs-radius/.test(name)) return 'radius';
    if (/^--vs-padding/.test(name)) return 'spacing';
    if (/^--vs-(comp-height|size|default-comp)/.test(name)) return 'size';
    if (/-z-index/.test(name)) return 'z-index';
    if (/^--vs-(comp|area|line|font|shadow|cs|app-bg|no-color)-?/.test(name)) return 'color-scheme';
    return 'misc';
}

export function parseCssVars(cssText: string): Array<{ name: string; value: string; inDark: boolean }> {
    const tokens: Array<{ name: string; value: string; inDark: boolean }> = [];
    let inDarkBlock = false;
    let braceDepth = 0;
    let darkBraceDepth = 0;
    for (const rawLine of cssText.split('\n')) {
        const line = rawLine.trim();
        if (/@variant dark|\.vs-dark|\[data-theme=['"]?dark/.test(line)) {
            inDarkBlock = true;
            darkBraceDepth = braceDepth + 1;
        }
        braceDepth += (line.match(/\{/g)?.length ?? 0) - (line.match(/\}/g)?.length ?? 0);
        if (inDarkBlock && braceDepth < darkBraceDepth) inDarkBlock = false;
        const match = line.match(/^(--vs-[\w-]+)\s*:\s*([^;]+)\s*;/);
        if (match) tokens.push({ name: match[1] ?? '', value: (match[2] ?? '').trim(), inDark: inDarkBlock });
    }
    return tokens;
}

export function loadCssTokens(context: VersionContext): Promise<CssToken[]> {
    const ref = refOf(context);
    return cached(`${ref}:tokens`, async () => {
        const files = ['variables.css', 'palette.css', 'color-scheme-variables.css'];
        const sources = await Promise.all(files.map((file) => fetchSrcFile(`styles/${file}`, ref).catch(() => '')));
        const map = new Map<string, CssToken>();
        for (const css of sources) {
            for (const token of parseCssVars(css)) {
                const entry = map.get(token.name) ?? {
                    name: token.name,
                    defaultValue: '',
                    category: categorizeToken(token.name),
                };
                if (token.inDark) entry.darkValue = token.value;
                else entry.defaultValue = token.value;
                map.set(token.name, entry);
            }
        }
        return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
    });
}

// ---------------------------------------------------------------------------
// Component source
// ---------------------------------------------------------------------------

export function getComponentSourcePath(meta: Pick<ComponentMeta, 'name' | 'dir'>): string {
    return `${SRC_PATH}/components/${meta.dir}/${meta.name}.vue`;
}

export async function fetchComponentSource(
    meta: Pick<ComponentMeta, 'name' | 'dir'>,
    context: VersionContext,
): Promise<{ path: string; ref: string; source: string }> {
    const ref = refOf(context);
    const path = getComponentSourcePath(meta);
    return { path, ref, source: await fetchRaw(path, ref) };
}
