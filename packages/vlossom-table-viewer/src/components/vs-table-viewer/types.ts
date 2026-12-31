import type { ComponentPublicInstance, CSSProperties, Slot } from 'vue';
import type { ColorScheme } from 'vlossom';
import type { OptionResolver } from '@/utils/option-util';
import type { ValueType } from '@/utils/value-type-util';
import type VsTableViewer from './VsTableViewer.vue';

declare module 'vue' {
    interface GlobalComponents {
        VsTableViewer: typeof VsTableViewer;
    }
}

export interface VsTableViewerRef extends ComponentPublicInstance<typeof VsTableViewer> {}

export interface VsTableViewerStyleSet extends CSSProperties {
    $header?: CSSProperties;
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

export interface TableViewerContext {
    colorScheme: ColorScheme | undefined;
    resolveOption: OptionResolver;
    openDepth: number;
    showMore: number;
    nestedShowMore: number;
    slots: VsTableViewerSlots;
    styleSet: Pick<VsTableViewerStyleSet, '$header' | '$key' | '$cell'>;
}
