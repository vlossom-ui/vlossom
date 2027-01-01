import type { ComponentPublicInstance, CSSProperties, Ref, Slot } from 'vue';
import type { ColorScheme, VsSearchInputStyleSet } from 'vlossom';
import type { OptionResolver } from '@/utils/option-util';
import type { ValueType } from '@/utils/value-type-util';
import type VsTableViewer from './VsTableViewer.vue';

declare module 'vue' {
    interface GlobalComponents {
        VsTableViewer: typeof VsTableViewer;
    }
}

declare module 'vlossom' {
    interface VlossomExternalStyleSets {
        VsTableViewer: VsTableViewerStyleSet;
    }
}

export interface VsTableViewerRef extends ComponentPublicInstance<typeof VsTableViewer> {}

export interface VsTableViewerStyleSet extends CSSProperties {
    $header?: CSSProperties;
    $headerHeight?: string;
    $search?: VsSearchInputStyleSet;
    $key?: CSSProperties;
    $cell?: CSSProperties;
}

export type VsTableViewerValueType = ValueType;

export interface VsTableViewerPathArgs<T = any> {
    path: string[];
    value: T;
    depth: number;
}

export interface VsTableViewerSlots {
    toolbar?: Slot<VsTableViewerPathArgs>;
    actions?: Slot<VsTableViewerPathArgs>;
}

type ValueOrFunction<R, T> = R | ((value: T) => R);

export interface VsTableViewerOption<T = any> {
    path: string | ((args: VsTableViewerPathArgs<T>) => boolean);
    type?: VsTableViewerValueType;
    style?: ValueOrFunction<CSSProperties, T>;
    copy?: ValueOrFunction<boolean, T>;

    // 표
    title?: ValueOrFunction<string, T>;
    open?: ValueOrFunction<boolean, T>;
    showMore?: ValueOrFunction<number, T>;
    search?: ValueOrFunction<boolean, T>;
    keys?: ValueOrFunction<string[], T>;
    actions?: ValueOrFunction<boolean, T>;
    openStep?: ValueOrFunction<boolean, T>;

    // 값
    formatter?: (value: T) => string;
    format?: ValueOrFunction<string, T>;
    timezone?: ValueOrFunction<string, T>;
    decimal?: ValueOrFunction<number, T>;
    locales?: ValueOrFunction<string, T>;
    zeroCharacter?: ValueOrFunction<string, T>;
    url?: ValueOrFunction<string, T>;
    linkText?: ValueOrFunction<string, T>;
}

export interface TableState {
    path: Readonly<Ref<string[]>>;
    depth: Readonly<Ref<number>>;
    isOpen: Ref<boolean>;
    // 버튼으로 펼치거나 접은 단계. 이 값보다 얕은 표만 펼친 채로 새로 나타난다
    openLevel: Ref<number | undefined>;
}

export interface TableViewerContext {
    colorScheme: ColorScheme | undefined;
    resolveOption: OptionResolver;
    openDepth: number;
    showMore: number;
    nestedShowMore: number;
    slots: VsTableViewerSlots;
    tables: Set<TableState>;
    styleSet: Pick<VsTableViewerStyleSet, '$header' | '$search' | '$key' | '$cell'>;
}
