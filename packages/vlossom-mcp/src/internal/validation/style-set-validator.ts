import { getComponentMeta, normalizeComponentName } from '../../services/github-registry-service';
import type { ComponentMeta } from '../../types/meta';
import type { VersionContext } from '../types';
import { getVersionSupport } from '../version/version-service';
import { issue, lineNumber, type VlossomValidationIssue } from './issue';

export interface StyleSetValidationOptions {
    components?: string[];
    versionContext: VersionContext;
}

interface KeyOccurrence {
    key: string;
    line: number;
}

// Keys from the pre-v2 StyleSet shape (`{ variables: {...}, component: {...} }`).
const LEGACY_KEYS = new Set(['variables', 'component']);

/** Index just past the `}` that closes the object opened at `openBraceIndex`, ignoring braces in strings. */
function objectEnd(code: string, openBraceIndex: number): number {
    let depth = 0;
    for (let index = openBraceIndex; index < code.length; index += 1) {
        const char = code[index];
        if (char === '"' || char === "'" || char === '`') {
            const end = code.indexOf(char, index + 1);
            index = end === -1 ? code.length - 1 : end;
            continue;
        }
        if (char === '{') depth += 1;
        else if (char === '}') {
            depth -= 1;
            if (depth === 0) return index + 1;
        }
    }
    return code.length;
}

/** Every `const x: VsXxxStyleSet = {...}` object literal in a <script> block, with its component name and extent. */
export function findTypedStyleSetObjects(
    code: string,
): Array<{ componentName: string; start: number; end: number }> {
    const results: Array<{ componentName: string; start: number; end: number }> = [];
    for (const match of code.matchAll(/\b(Vs[A-Z][A-Za-z0-9]*)StyleSet\b[\s\S]{0,160}?=\s*\{/g)) {
        const start = (match.index ?? 0) + match[0].length - 1;
        results.push({ componentName: match[1] ?? '', start, end: objectEnd(code, start) });
    }
    return results;
}

function findStyleSetObjectStart(code: string): number {
    const typed = /\bVs[A-Z][A-Za-z0-9]*StyleSet\b[\s\S]{0,160}?=\s*\{/.exec(code);
    if (typed) return code.indexOf('{', typed.index);
    const returned = /return\s*\{/.exec(code);
    if (returned) return code.indexOf('{', returned.index);
    return code.indexOf('{');
}

function topLevelKeys(code: string, openBraceIndex: number): KeyOccurrence[] {
    if (openBraceIndex < 0) return [];
    const keys: KeyOccurrence[] = [];
    const keyPattern = /\s*(?:"([^"]+)"|'([^']+)'|([A-Za-z_$][\w$]*))\s*:/y;
    let depth = 1;
    let expectKey = true;
    for (let index = openBraceIndex + 1; index < code.length && depth > 0; index += 1) {
        const char = code[index] ?? '';
        if (depth === 1 && expectKey) {
            keyPattern.lastIndex = index;
            const match = keyPattern.exec(code);
            if (match) {
                const key = match[1] ?? match[2] ?? match[3];
                if (key)
                    keys.push({ key, line: lineNumber(code, index + (match[0].length - match[0].trimStart().length)) });
                index = keyPattern.lastIndex - 1;
                expectKey = false;
                continue;
            }
        }
        if (char === '/' && (code[index + 1] === '/' || code[index + 1] === '*')) {
            const end = code[index + 1] === '/' ? code.indexOf('\n', index) : code.indexOf('*/', index) + 1;
            index = end <= 0 ? code.length : end;
        } else if (char === '"' || char === "'" || char === '`') {
            const end = code.indexOf(char, index + 1);
            index = end === -1 ? code.length : end;
        } else if (char === '{' || char === '[' || char === '(') {
            depth += 1;
        } else if (char === '}' || char === ']' || char === ')') {
            depth -= 1;
        } else if (char === ',' && depth === 1) {
            expectKey = true;
        }
    }
    return keys;
}

async function resolveComponent(
    code: string,
    options: StyleSetValidationOptions,
): Promise<{ meta?: ComponentMeta; issues: VlossomValidationIssue[] }> {
    const candidates = [
        ...(options.components ?? []),
        ...[...code.matchAll(/\b(Vs[A-Z][A-Za-z0-9]*)StyleSet\b/g)].map((match) => match[1] ?? ''),
    ]
        .map((name) => normalizeComponentName(name.replace(/StyleSet$/, '')))
        .filter(Boolean);

    for (const candidate of candidates) {
        const meta = await getComponentMeta(candidate, options.versionContext);
        if (meta) return { meta, issues: [] };
    }
    if (candidates.length > 0) {
        return {
            issues: [
                issue(
                    'COMPONENT_EXISTS',
                    'error',
                    `Component '${candidates[0]}' is not present in Vlossom.`,
                    'Use search_vlossom.',
                ),
            ],
        };
    }
    return {
        issues: [
            issue(
                'STYLESET_COMPONENT_CONTEXT',
                'error',
                'StyleSet validation needs a component.',
                'Pass context.components or annotate the object with its Vs*StyleSet type.',
            ),
        ],
    };
}

export function validateKeys(
    code: string,
    meta: ComponentMeta,
    objectStart: number = findStyleSetObjectStart(code),
): VlossomValidationIssue[] {
    const issues: VlossomValidationIssue[] = [];
    const allowed = new Set(meta.styleSet.keys.map((entry) => entry.key));
    const hint = `Declared $ keys: ${[...allowed].join(', ') || '(none)'}; other keys are root CSS properties.`;

    for (const { key, line } of topLevelKeys(code, objectStart)) {
        if (LEGACY_KEYS.has(key)) {
            issues.push(
                issue(
                    'STYLESET_LEGACY_SHAPE',
                    'error',
                    `'${key}' is the removed pre-v2 StyleSet shape.`,
                    `Put root CSS properties directly on the object and child styles under $ keys. ${hint}`,
                    line,
                ),
            );
        } else if (key.startsWith('$') && !allowed.has(key)) {
            issues.push(
                issue('STYLESET_INTERFACE_KEY', 'error', `${meta.name}StyleSet does not declare '${key}'.`, hint, line),
            );
        }
    }
    return issues;
}

export function validateTokens(code: string): VlossomValidationIssue[] {
    const issues: VlossomValidationIssue[] = [];
    for (const match of code.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\s*\(|hsla?\s*\(/g)) {
        issues.push(
            issue(
                'STYLESET_TOKEN',
                'warning',
                'Hardcoded color value found in StyleSet.',
                'Prefer var(--vs-*) tokens for theme-aware styling.',
                lineNumber(code, match.index ?? 0),
            ),
        );
    }
    return issues;
}

export async function validateStyleSet(
    code: string,
    options: StyleSetValidationOptions,
): Promise<VlossomValidationIssue[]> {
    const issues: VlossomValidationIssue[] = [];
    if (/<style[\s>]/i.test(code)) {
        issues.push(issue('STYLESET_ONLY', 'error', 'Received a <style> block.', 'Pass a StyleSet object instead.'));
    }

    const { meta, issues: componentIssues } = await resolveComponent(code, options);
    issues.push(...componentIssues);
    if (meta) {
        const support = getVersionSupport(meta.availableVersion, options.versionContext);
        if (support.status === 'unsupported') {
            issues.push(
                issue(
                    'VERSION_UNSUPPORTED',
                    'error',
                    `${meta.name} is not available in this version.`,
                    support.message,
                ),
            );
        }
        if (!meta.styleSet.raw) {
            issues.push(issue('STYLESET_UNSUPPORTED', 'error', `${meta.name} does not expose a StyleSet.`));
        } else {
            issues.push(...validateKeys(code, meta));
        }
    }
    issues.push(...validateTokens(code));
    return issues;
}
