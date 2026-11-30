/**
 * Component metadata parsed from the Vlossom component README and types.ts
 * at the resolved GitHub ref.
 */
export interface ComponentMeta {
    /** PascalCase component name (e.g. "VsButton") */
    name: string;
    /** kebab-case tag name (e.g. "vs-checkbox-set") */
    kebabName: string;
    /** Component directory that owns the README and types.ts (e.g. "vs-checkbox") */
    dir: string;
    description: string;
    /** Minimum version, e.g. "2.0.0+" */
    availableVersion: string;
    /** False when the README has no props table for this component, so prop checks are skipped. */
    propsDocumented: boolean;
    props: PropMeta[];
    styleSet: StyleSetMeta;
    events: EventMeta[];
    slots: SlotMeta[];
    methods: MethodMeta[];
    /** First fenced block under `## Basic Usage` */
    example: string;
}

export interface PropMeta {
    name: string;
    type: string;
    default: string;
    required: boolean;
    description: string;
}

/** v2 StyleSet: `interface VsXStyleSet extends CSSProperties { $key?: ... }` */
export interface StyleSetMeta {
    /** Raw TypeScript interface, empty when the component has no StyleSet */
    raw: string;
    /** Top-level `$` keys and their declared types */
    keys: Array<{ key: string; type: string }>;
    /** Referenced child component StyleSets, e.g. ["VsLoadingStyleSet"] */
    childRefs: string[];
}

export interface EventMeta {
    name: string;
    payload: string;
    description: string;
}

export interface SlotMeta {
    name: string;
    /** Slot props, e.g. "{ item, index }"; omitted when the slot has none */
    props?: string;
    description: string;
}

export interface MethodMeta {
    name: string;
    parameters: string;
    description: string;
}

/** Compact component index entry used by search and coverage responses. */
export interface ComponentSummary {
    name: string;
    kebabName: string;
    description?: string;
    category?: string;
}
