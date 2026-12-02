import { normalizeComponentName } from '../../services/github-registry-service';
import { lineNumber } from './issue';

export interface TemplateAttribute {
    /** Attribute name as written, e.g. ":options", "@click-option", "v-model:open" */
    name: string;
    /** Static attribute value; undefined for bound, valueless, or directive attributes */
    value?: string;
}

export interface VlossomTag {
    name: string;
    line: number;
    attributes: TemplateAttribute[];
    /** Inner template between the open and the matching close tag; empty for self-closing tags */
    inner: string;
}

const QUOTED_TAG_BODY = String.raw`((?:[^>"']|"[^"]*"|'[^']*')*)`;
const VLOSSOM_OPEN_TAG = new RegExp(String.raw`<\s*(vs-[a-z0-9-]+|Vs[A-Z][A-Za-z0-9]*)\b${QUOTED_TAG_BODY}>`, 'g');
const ATTRIBUTE = /([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

export function kebabToCamelCase(value: string): string {
    return value.replace(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());
}

export function parseAttributes(body: string): TemplateAttribute[] {
    return [...body.replace(/\/\s*$/, '').matchAll(ATTRIBUTE)].map((match) => {
        const name = match[1] ?? '';
        const value = match[2] ?? match[3] ?? match[4];
        const isStatic = !/^[:@#]|^v-/.test(name);
        return { name, value: isStatic ? value : undefined };
    });
}

function findInner(code: string, rawTag: string, openEnd: number): string {
    const pattern = new RegExp(String.raw`<\s*(/?)\s*${rawTag}(?![\w-])${QUOTED_TAG_BODY}>`, 'g');
    pattern.lastIndex = openEnd;
    let depth = 1;
    for (const match of code.matchAll(pattern)) {
        if ((match.index ?? 0) < openEnd) continue;
        if (match[1]) depth -= 1;
        else if (!/\/\s*$/.test(match[2] ?? '')) depth += 1;
        if (depth === 0) return code.slice(openEnd, match.index);
    }
    return '';
}

export function extractVlossomTags(code: string): VlossomTag[] {
    return [...code.matchAll(VLOSSOM_OPEN_TAG)].map((match) => {
        const rawTag = match[1] ?? '';
        const body = match[2] ?? '';
        const openEnd = (match.index ?? 0) + match[0].length;
        return {
            name: normalizeComponentName(rawTag),
            line: lineNumber(code, match.index ?? 0),
            attributes: parseAttributes(body),
            inner: /\/\s*$/.test(body) ? '' : findInner(code, rawTag, openEnd),
        };
    });
}

export function extractVlossomImports(code: string): Array<{ name: string; line: number }> {
    const entries: Array<{ name: string; line: number }> = [];
    for (const match of code.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]vlossom['"]/g)) {
        const line = lineNumber(code, match.index ?? 0);
        for (const part of (match[1] ?? '').split(',')) {
            const name =
                part
                    .trim()
                    .split(/\s+as\s+/)[0]
                    ?.trim() ?? '';
            if (/^Vs[A-Z]/.test(name) && !/StyleSet$/.test(name)) entries.push({ name, line });
        }
    }
    return entries;
}

/** Slot names used directly inside a component: `<template #name>` or `<template v-slot:name>`. */
export function extractSlotUsages(inner: string): string[] {
    const names: string[] = [];
    let depth = 0;
    for (const match of inner.matchAll(/<\s*(\/?)\s*([A-Za-z][\w-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
        const closing = Boolean(match[1]);
        const selfClosing = /\/\s*$/.test(match[3] ?? '');
        if (closing) {
            depth -= 1;
            continue;
        }
        if (depth === 0 && match[2] === 'template') {
            const slot = (match[3] ?? '').match(/(?:^|\s)(?:#|v-slot:)([\w-]+)/);
            if (slot?.[1]) names.push(slot[1]);
        }
        if (!selfClosing && !/^(input|img|br|hr|meta|link|source|col|area|wbr)$/i.test(match[2] ?? '')) depth += 1;
    }
    return names;
}
