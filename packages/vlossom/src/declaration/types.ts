import type { Component, MaybeRefOrGetter, Ref } from 'vue';
import type { VsComponentRegistry } from '@/components/component-map';
import type { ALIGNMENTS, COLOR_SCHEMES, PLACEMENTS, SIZES, TEXT_ALIGNMENTS, VERTICAL_ALIGNMENTS } from './constants';
import type { VsComponent } from './enums';
import type { VlossomMessages } from './messages';

export type ColorScheme = (typeof COLOR_SCHEMES)[number];

export type Theme = 'light' | 'dark';

export type GlobalColorSchemes = { [K in VsComponent]?: ColorScheme } & { default?: ColorScheme };

// 레지스트리에 없는 컴포넌트(plugin 다이얼로그 등)는 StyleSet 타입을 prop에서 얻을 수 없어 넓게 둔다
type ComponentStyleSet<K extends VsComponent> = K extends keyof VsComponentRegistry
    ? PropsOf<K> extends { styleSet?: infer S }
        ? Exclude<NonNullable<S>, string>
        : never
    : Record<string, any>;

export type GlobalStyleSets = {
    [styleSetName: string]: { [K in VsComponent]?: ComponentStyleSet<K> };
};

export interface VlossomOptions {
    components: { [key: string]: Component };
    colorScheme?: GlobalColorSchemes;
    styleSet?: GlobalStyleSets;
    theme?: Theme;
    radiusRatio?: number;
    messages?: Partial<VlossomMessages>;
}

export type CssPosition = 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky';

export type Placement = (typeof PLACEMENTS)[number];

export type Alignment = (typeof ALIGNMENTS)[number];

export type TextAlignment = (typeof TEXT_ALIGNMENTS)[number];

export type VerticalAlignment = (typeof VERTICAL_ALIGNMENTS)[number];

export interface BarLayout {
    position: CssPosition;
    height: string;
}

export type DrawerPlacement = 'top' | 'bottom' | 'left' | 'right';

export type PushContainer = boolean | 'responsive';

export type OverlayTuple = [string, Ref<OverlayCallbacks>];

export type OverlayCallbacks<T = unknown> = { [eventName: string]: (...args: any[]) => T | Promise<T> };

export interface DrawerLayout {
    isOpen: boolean;
    pushContainer: PushContainer;
    placement: DrawerPlacement;
    size: string;
    resizing: boolean;
}

export type DrawerLayouts = { [key in DrawerPlacement]: DrawerLayout };

export type Size = (typeof SIZES)[number];

export type SizeProp = Size | string | number;

export interface Breakpoints {
    xs?: string | number;
    sm?: string | number;
    md?: string | number;
    lg?: string | number;
    xl?: string | number;
}

export type UIState = 'idle' | 'success' | 'info' | 'error' | 'warning';

export interface StateMessage<T extends string = UIState> {
    state: T;
    text: string;
}

export type ValueOrFunction<T = any, V = any> = V | ((value: T) => V) | ((value: T) => PromiseLike<V>);

export type Rule<T = any> = ((v: T) => string) | ((v: T) => PromiseLike<string>);

export type Message<T = any> = ValueOrFunction<T, StateMessage>;

export type PropsOf<K extends keyof VsComponentRegistry> = InstanceType<VsComponentRegistry[K]>['$props'];

// rest of the component 'props' bypassed to the component
export type AttrsOf<K extends keyof VsComponentRegistry> = InstanceType<VsComponentRegistry[K]>['$attrs'];

export type EmitsOf<K extends keyof VsComponentRegistry> = InstanceType<VsComponentRegistry[K]>['$emit'];

export type SlotsOf<K extends keyof VsComponentRegistry> = InstanceType<VsComponentRegistry[K]>['$slots'];

export interface InputComponentParams<T = unknown> {
    inputValue: Ref<T>;
    modelValue: Ref<T>;
    id?: Ref<string>;
    disabled?: Ref<boolean>;
    readonly?: Ref<boolean>;
    messages?: Ref<Message<T>[]>;
    rules?: Ref<Rule<T>[]>;
    defaultRules?: Ref<Rule<T>[]>;
    noDefaultRules?: Ref<boolean>;
    state?: Ref<UIState>;
    callbacks?: {
        onBeforeMount?: () => void;
        onMounted?: () => void;
        onChange?: (newValue: T, oldValue: T) => void;
        onClear?: () => void;
        onBeforeUnmount?: () => void;
        onUnmounted?: () => void;
    };
}

export interface InputParams<T = unknown> {
    modelValue: Ref<T>;
    normalize?: (value: T) => T;
    emptyValue: MaybeRefOrGetter<T>;
    isEqual?: (a: T, b: T) => boolean;
    getInitialValue?: () => T;
    beforeChange?: Ref<((from: T, to: T, optionValue?: any) => unknown) | null | undefined>;
    onClear?: () => void;
    id?: Ref<string>;
    disabled?: Ref<boolean>;
    readonly?: Ref<boolean>;
    messages?: Ref<Message<T>[]>;
    rules?: Ref<Rule<T>[]>;
    defaultRules?: Ref<Rule<T>[]>;
    noDefaultRules?: Ref<boolean>;
    state?: Ref<UIState>;
}

export interface FormChildRef {
    validate: () => Promise<boolean>;
    clear: () => void;
    reset: () => void;
}

export interface FormField extends FormChildRef {
    id: Ref<string>;
    valid: Ref<boolean>;
    changed: Ref<boolean>;
}

export interface FormContext {
    disabled: Ref<boolean>;
    readonly: Ref<boolean>;
    // 없으면 다른 입력의 안쪽이라는 뜻이다. 바깥 입력이 대표하므로 등록하지 않는다
    register?: (field: FormField) => () => void;
}

export interface FocusableRef {
    focus: () => void;
    blur: () => void;
}

export interface StringModifiers {
    capitalize?: boolean;
    lower?: boolean;
    upper?: boolean;
}

export interface SearchOptions {
    useRegex?: boolean;
    useCaseSensitive?: boolean;
    placeholder?: string;
    extraKeys?: string[];
}

export type SearchProps = boolean | SearchOptions;

export interface OptionItem {
    id: string;
    item: any;
    label: string;
    value: any;
    index: number;
    disabled: boolean;
}

export type MessageParams = Record<string, string | number>;
export type VlossomMessage<P = MessageParams> = string | ((params: P) => string);
