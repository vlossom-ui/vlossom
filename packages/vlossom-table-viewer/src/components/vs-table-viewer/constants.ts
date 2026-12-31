import type { ComputedRef, InjectionKey } from 'vue';
import type { ColorScheme } from 'vlossom';
import type { OptionResolver } from '@/utils/option-util';
import type { VsTableViewerSlots, VsTableViewerStyleSet } from './types';

export const ValueElement = {
    Array: 'array',
    Boolean: 'boolean',
    DateTime: 'date',
    Map: 'map',
    MultiLine: 'multi-line',
    Null: 'null',
    Number: 'number',
    Object: 'object',
    ObjectArray: 'object-array',
    Set: 'set',
    String: 'string',
    Unknown: 'unknown',
} as const;

export interface TableViewerContext {
    colorScheme: ColorScheme | undefined;
    resolveOption: OptionResolver;
    openDepth: number;
    showMore: number;
    nestedShowMore: number;
    slots: VsTableViewerSlots;
    styleSet: Pick<VsTableViewerStyleSet, '$header' | '$key' | '$cell'>;
}

export const TABLE_VIEWER_CONTEXT: InjectionKey<ComputedRef<TableViewerContext>> = Symbol('vs-table-viewer');
