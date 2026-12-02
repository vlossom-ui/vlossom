import { findCoverageForAlternative } from '../search/coverage-resolver';
import type { VersionContext } from '../types';
import { issue, lineNumber, type VlossomFirstMode, type VlossomValidationIssue } from './issue';

// Native elements with a Vlossom counterpart; each needs a matching `alternatives` entry in coverage-resolver.
const NATIVE_TAGS = ['button', 'input', 'textarea', 'select', 'form', 'table', 'dialog', 'progress', 'details'];

export const THIRD_PARTY_UI_PACKAGES = [
    'element-plus',
    'vuetify',
    'ant-design-vue',
    'naive-ui',
    'quasar',
    'primevue',
    'bootstrap-vue',
    '@headlessui/vue',
    'radix-vue',
    '@oruga-ui/oruga-next',
    'flowbite-vue-3',
    'varlet-ui',
    'vant',
    'view-ui-plus',
];

const THIRD_PARTY_TAG_PATTERNS = [
    /^el-/, // Element Plus
    /^v-[a-z]/, // Vuetify; Vue directives are attributes, not tags
    /^n-/, // Naive UI
    /^a-/, // Ant Design Vue
    /^q-/, // Quasar
    /^p-/, // PrimeVue
    /^o-/, // Oruga
    /^var-/, // Varlet
    /^van-/, // Vant
    /^iv-/, // View UI Plus
];

export async function validateVlossomFirst(
    code: string,
    mode: VlossomFirstMode,
    versionContext: VersionContext,
): Promise<VlossomValidationIssue[]> {
    if (mode === 'off') return [];
    const severity = mode === 'strict' ? 'error' : 'warning';
    const issues: VlossomValidationIssue[] = [];

    for (const match of code.matchAll(/<\s*([a-z][a-z0-9-]*)(?=[\s/>])/g)) {
        const tag = match[1] ?? '';
        const isNative = NATIVE_TAGS.includes(tag);
        if (!isNative && !THIRD_PARTY_TAG_PATTERNS.some((pattern) => pattern.test(tag))) continue;

        const line = lineNumber(code, match.index ?? 0);
        const coverage = await findCoverageForAlternative(tag, versionContext);
        if (coverage) {
            issues.push(
                issue(
                    'PREFER_VLOSSOM_COMPONENT',
                    severity,
                    `<${tag}> is covered by Vlossom (${coverage.requirement}).`,
                    `Use ${coverage.components.join(' or ')} unless the user explicitly asked for <${tag}>.`,
                    line,
                ),
            );
        } else if (!isNative) {
            issues.push(
                issue(
                    'PREFER_VLOSSOM_COMPONENT',
                    severity,
                    `Third-party UI tag <${tag}> was found.`,
                    `Use search_vlossom(query:'${tag}', intent:'build-ui') to find a Vlossom equivalent.`,
                    line,
                ),
            );
        }
    }

    for (const match of code.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
        const source = match[1] ?? '';
        if (!THIRD_PARTY_UI_PACKAGES.some((pkg) => source === pkg || source.startsWith(`${pkg}/`))) continue;
        issues.push(
            issue(
                'PREFER_VLOSSOM_COMPONENT',
                severity,
                `Third-party UI library import '${source}' was found.`,
                "Use search_vlossom(intent:'build-ui') and replace covered UI patterns with Vlossom components.",
                lineNumber(code, match.index ?? 0),
            ),
        );
    }

    return issues;
}
