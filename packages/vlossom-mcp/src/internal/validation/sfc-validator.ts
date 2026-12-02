import { getComponentMeta } from '../../services/github-registry-service';
import type { ComponentMeta } from '../../types/meta';
import type { VersionContext } from '../types';
import { getVersionSupport } from '../version/version-service';
import { issue, lineNumber, type VlossomFirstMode, type VlossomValidationIssue } from './issue';
import { validateScript } from './script-validator';
import {
    extractSlotUsages,
    extractVlossomImports,
    extractVlossomTags,
    kebabToCamelCase,
    type VlossomTag,
} from './template-parser';
import { validateVlossomFirst } from './vlossom-first-validator';

interface SfcValidationOptions {
    vlossomFirst: VlossomFirstMode;
    versionContext: VersionContext;
}

// Attributes every element accepts; Vlossom metadata does not own them.
const UNIVERSAL_ATTRIBUTES = new Set(['id', 'key', 'ref', 'class', 'style', 'slot', 'is', 'title', 'role', 'tabindex']);

/** `update:model-value` and `click-option` become `update:modelValue` and `clickOption`. */
function normalizeEventName(name: string): string {
    return name
        .split(':')
        .map((part) => kebabToCamelCase(part))
        .join(':');
}

function slotMatcher(slots: ComponentMeta['slots']): (name: string) => boolean {
    const exact = new Set<string>();
    const prefixes: string[] = [];
    for (const slot of slots) {
        const dynamic = slot.name.search(/[[{$]/);
        if (dynamic === -1) exact.add(slot.name);
        else prefixes.push(slot.name.slice(0, dynamic));
    }
    return (name) => name === 'default' || exact.has(name) || prefixes.some((prefix) => name.startsWith(prefix));
}

/** Parses a `'a' | 'b' | 'c'` prop type string into its literal values; undefined for any other type. */
function literalUnionValues(type: string): string[] | undefined {
    const trimmed = type.trim();
    if (!/^'[^']*'(\s*\|\s*'[^']*')*$/.test(trimmed)) return undefined;
    return [...trimmed.matchAll(/'([^']*)'/g)].map((match) => match[1] ?? '');
}

/** Checks a static attribute value against a prop's literal union type, e.g. size="xl" against 'xs'|'sm'|...|'xl'. */
function validateLiteralValue(
    meta: ComponentMeta,
    prop: string,
    value: string,
    line: number,
): VlossomValidationIssue[] {
    const propMeta = meta.props.find((entry) => entry.name === prop);
    const values = propMeta && literalUnionValues(propMeta.type);
    if (!values || values.includes(value)) return [];
    return [
        issue(
            'PROP_VALUE_TYPE',
            'error',
            `${meta.name} prop '${prop}' does not accept '${value}'.`,
            `Allowed values: ${values.join(', ')}.`,
            line,
        ),
    ];
}

function validateAttributes(meta: ComponentMeta, tag: VlossomTag): VlossomValidationIssue[] {
    const issues: VlossomValidationIssue[] = [];
    const propNames = new Set(meta.props.map((prop) => prop.name));
    const eventNames = new Set(meta.events.map((event) => normalizeEventName(event.name)));
    const provided = new Set<string>();
    const propsHint = `Check get_vlossom_reference(type:'component', id:'${meta.name}', include:['props']).`;
    let hasSpread = false;

    for (const { name, value } of tag.attributes) {
        const model = name.match(/^v-model(?::([\w-]+))?/);
        if (model) {
            const prop = model[1] ? kebabToCamelCase(model[1]) : 'modelValue';
            provided.add(prop);
            if (meta.propsDocumented && !propNames.has(prop)) {
                issues.push(
                    issue(
                        'VMODEL_SUPPORT',
                        'error',
                        `${meta.name} has no '${prop}' prop for v-model.`,
                        propsHint,
                        tag.line,
                    ),
                );
            }
            continue;
        }

        const listener = name.match(/^(?:@|v-on:)([\w:-]+)/);
        if (listener) {
            const event = normalizeEventName(listener[1] ?? '');
            // Single-word lowercase listeners (click, focus, keydown) can fall through to the root element.
            if (/^[a-z]+$/.test(event) || meta.events.length === 0 || eventNames.has(event)) continue;
            issues.push(
                issue(
                    'EVENT_EXISTS',
                    'warning',
                    `${meta.name} does not document event '${listener[1]}'.`,
                    `Documented events: ${[...meta.events.map((entry) => entry.name)].join(', ')}.`,
                    tag.line,
                ),
            );
            continue;
        }

        if (name === 'v-bind' || name.startsWith('v-bind=')) {
            hasSpread = true;
            continue;
        }
        if (name.startsWith('#') || (name.startsWith('v-') && !name.startsWith('v-bind:'))) continue;

        const bound = /^(?::|v-bind:)/.test(name);
        const prop = kebabToCamelCase(name.replace(/^(?::|v-bind:)/, '').replace(/\..*$/, ''));
        if (!prop || /^(data|aria)[A-Z-]/.test(prop) || UNIVERSAL_ATTRIBUTES.has(prop)) continue;
        provided.add(prop);
        if (!meta.propsDocumented || propNames.has(prop)) {
            if (meta.propsDocumented && propNames.has(prop) && !bound && value !== undefined) {
                issues.push(...validateLiteralValue(meta, prop, value, tag.line));
            }
            continue;
        }

        if (bound) {
            issues.push(
                issue('PROP_EXISTS', 'error', `${meta.name} does not declare prop '${prop}'.`, propsHint, tag.line),
            );
        } else {
            issues.push(
                issue(
                    'PROP_EXISTS',
                    'warning',
                    `${meta.name} does not declare prop '${prop}'; it falls through as an HTML attribute${value ? '' : ' (boolean)'}.`,
                    `Keep it only if a fallthrough attribute is intended. ${propsHint}`,
                    tag.line,
                ),
            );
        }
    }

    if (meta.propsDocumented && !hasSpread) {
        for (const prop of meta.props) {
            if (prop.required && !provided.has(prop.name)) {
                issues.push(
                    issue('PROP_REQUIRED', 'error', `${meta.name} requires prop '${prop.name}'.`, undefined, tag.line),
                );
            }
        }
    }
    return issues;
}

function validateSlots(meta: ComponentMeta, tag: VlossomTag): VlossomValidationIssue[] {
    if (!tag.inner || meta.slots.length === 0) return [];
    const isKnown = slotMatcher(meta.slots);
    return extractSlotUsages(tag.inner)
        .filter((slot) => !isKnown(slot))
        .map((slot) =>
            issue(
                'SLOT_EXISTS',
                'error',
                `${meta.name} does not declare slot '${slot}'.`,
                `Use one of: ${meta.slots.map((entry) => entry.name).join(', ')}.`,
                tag.line,
            ),
        );
}

function validateInlineStyle(meta: ComponentMeta, tag: VlossomTag, mode: VlossomFirstMode): VlossomValidationIssue[] {
    if (mode === 'off' || !tag.attributes.some((attribute) => attribute.name === 'style' && attribute.value)) return [];
    return [
        issue(
            'PREFER_STYLE_SET',
            mode === 'strict' ? 'error' : 'warning',
            `<${meta.kebabName}> uses inline style="..." instead of :style-set.`,
            `Move customization into :style-set (get_vlossom_reference include:['styleSet']) or --vs-* tokens.`,
            tag.line,
        ),
    ];
}

function validateInternalCssSelectors(code: string): VlossomValidationIssue[] {
    return [...code.matchAll(/<style[\s\S]*?\.vs-[\w-]+/gi)].map((match) =>
        issue(
            'STYLESET_ONLY',
            'error',
            'CSS targets an internal .vs-* selector.',
            'Use :style-set or --vs-* tokens instead of Vlossom implementation classes.',
            lineNumber(code, match.index ?? 0),
        ),
    );
}

export async function validateSfc(code: string, options: SfcValidationOptions): Promise<VlossomValidationIssue[]> {
    const { versionContext, vlossomFirst } = options;
    const tags = extractVlossomTags(code);
    const issues: VlossomValidationIssue[] = [];
    const checked = new Map<string, ComponentMeta | undefined>();

    for (const { name, line } of [...extractVlossomImports(code), ...tags]) {
        if (checked.has(name)) continue;
        const meta = await getComponentMeta(name, versionContext);
        checked.set(name, meta);
        if (!meta) {
            issues.push(
                issue(
                    'COMPONENT_EXISTS',
                    'error',
                    `Component '${name}' is not present in Vlossom.`,
                    `Use search_vlossom(query:'${name}') and only returned component ids.`,
                    line,
                ),
            );
            continue;
        }
        const support = getVersionSupport(meta.availableVersion, versionContext);
        if (support.status === 'unsupported') {
            issues.push(
                issue(
                    'VERSION_UNSUPPORTED',
                    'error',
                    `${meta.name} is not available in this version.`,
                    support.message,
                    line,
                ),
            );
        }
    }

    for (const tag of tags) {
        const meta = checked.get(tag.name);
        if (!meta) continue;
        issues.push(
            ...validateAttributes(meta, tag),
            ...validateSlots(meta, tag),
            ...validateInlineStyle(meta, tag, vlossomFirst),
        );
    }

    issues.push(
        ...validateInternalCssSelectors(code),
        ...(await validateVlossomFirst(code, vlossomFirst, versionContext)),
        ...(await validateScript(code, versionContext)),
    );
    return issues;
}
