import type { ComputedRef, InjectionKey } from 'vue';
import type { TableViewerContext } from './types';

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

export const TABLE_VIEWER_CONTEXT: InjectionKey<ComputedRef<TableViewerContext>> = Symbol('vs-table-viewer');
