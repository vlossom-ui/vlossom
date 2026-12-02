import { getComponentMeta, loadComposables, loadDirectives, normalizeComponentName } from '../../services/github-registry-service';
import type { VersionContext } from '../types';
import { issue, lineNumber, type VlossomValidationIssue } from './issue';
import { findTypedStyleSetObjects, validateKeys, validateTokens } from './style-set-validator';

/** `vs-scroll-shadow` exports as `scrollShadow`; `vs-shake` exports as `shake`. */
function directiveExportName(kebabName: string): string {
    return kebabName.replace(/^vs-/, '').replace(/-([a-z0-9])/g, (_match, char: string) => char.toUpperCase());
}

function scriptSetupContent(code: string): { content: string; offset: number } | undefined {
    const match = /<script[^>]*\bsetup\b[^>]*>([\s\S]*?)<\/script>/.exec(code);
    if (!match) return undefined;
    const content = match[1] ?? '';
    return { content, offset: (match.index ?? 0) + match[0].indexOf(content) };
}

async function validateVlossomImports(code: string, versionContext: VersionContext): Promise<VlossomValidationIssue[]> {
    const script = scriptSetupContent(code);
    if (!script) return [];

    const imports = [...script.content.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]vlossom['"]/g)];
    if (imports.length === 0) return [];

    const [composables, directives] = await Promise.all([
        loadComposables(versionContext).then((list) => list.filter((entry) => entry.isPublic)),
        loadDirectives(versionContext),
    ]);
    const composableNames = new Set(composables.map((entry) => entry.name));
    const directiveExportNames = new Set(directives.map((entry) => directiveExportName(entry.kebabName)));

    const issues: VlossomValidationIssue[] = [];
    for (const match of imports) {
        const line = lineNumber(code, script.offset + (match.index ?? 0));
        for (const part of (match[1] ?? '').split(',')) {
            const [rawName, rawAlias] = part.trim().split(/\s+as\s+/);
            const name = rawName?.trim();
            const alias = rawAlias?.trim() || name;
            if (!name || !alias) continue;

            if (/^use[A-Z]/.test(name) && !composableNames.has(name)) {
                issues.push(
                    issue(
                        'COMPOSABLE_EXISTS',
                        'error',
                        `'${name}' is not a public Vlossom composable.`,
                        "Use search_vlossom(target:'composable') for valid names.",
                        line,
                    ),
                );
                continue;
            }
            if (/^v[A-Z]/.test(alias) && !directiveExportNames.has(name)) {
                issues.push(
                    issue(
                        'DIRECTIVE_EXISTS',
                        'error',
                        `'${name}' is not a Vlossom directive export.`,
                        "Use search_vlossom(target:'directive') for valid names.",
                        line,
                    ),
                );
            }
        }
    }
    return issues;
}

async function validateInlineStyleSets(code: string, versionContext: VersionContext): Promise<VlossomValidationIssue[]> {
    const issues: VlossomValidationIssue[] = [];
    for (const { componentName, start, end } of findTypedStyleSetObjects(code)) {
        const meta = await getComponentMeta(normalizeComponentName(componentName), versionContext);
        if (!meta?.styleSet.raw) continue;
        issues.push(...validateKeys(code, meta, start), ...validateTokens(code.slice(start, end)));
    }
    return issues;
}

/** Checks `<script setup>` composable/directive imports and StyleSet object literals declared in script. */
export async function validateScript(code: string, versionContext: VersionContext): Promise<VlossomValidationIssue[]> {
    const [importIssues, styleSetIssues] = await Promise.all([
        validateVlossomImports(code, versionContext),
        validateInlineStyleSets(code, versionContext),
    ]);
    return [...importIssues, ...styleSetIssues];
}
