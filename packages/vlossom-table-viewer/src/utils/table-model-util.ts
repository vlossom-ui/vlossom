import { toRaw } from 'vue';
import { getValueType, isKeyedObject, type ValueType } from './value-type-util';

export interface TableCell {
    value: unknown;
    path: string[];
}

export interface TableRow {
    // 검색으로 행이 걸러져도 바뀌지 않는 원래 순서
    index: number;
    label?: string;
    // 항목 하나를 여러 열로 나눈 행에만 있는 원래 항목
    item?: TableCell;
    cells: TableCell[];
}

export interface TableModel {
    columns: string[];
    colspan: number;
    rows: TableRow[];
}

const TABLE_TYPES: ValueType[] = ['array', 'map', 'object', 'object-array', 'set'];

export function isTableType(type: ValueType): boolean {
    return TABLE_TYPES.includes(type);
}

/** type 옵션을 적용한 타입. 값을 그릴 수 없는 타입을 지정하면 무시한다. */
export function resolveType(value: unknown, optionType?: ValueType): ValueType {
    const type = getValueType(value);
    if (!optionType || type === 'null' || type === 'undefined') {
        return type;
    }
    if (isTableType(optionType)) {
        return Array.isArray(value) && ['array', 'object-array'].includes(optionType) ? optionType : type;
    }
    return optionType;
}

// keys에 적은 getter는 실행 중에 에러가 날 수 있으므로, 표 전체가 깨지지 않게 에러를 값으로 보여준다
function readKey(value: Record<string, unknown>, key: string): unknown {
    try {
        return value[key];
    } catch {
        try {
            // private 필드를 읽는 getter는 reactive proxy를 통하면 실패한다
            return toRaw(value)[key];
        } catch (error) {
            return error;
        }
    }
}

export function getItemCount(value: unknown): number {
    if (Array.isArray(value)) {
        return value.length;
    }
    if (isKeyedObject(value)) {
        return Object.keys(value).length;
    }
    return (value as Map<unknown, unknown> | Set<unknown>).size;
}

function createObjectModel(
    value: Record<string, unknown>,
    path: string[],
    limit: number,
    keys = Object.keys(value),
): TableModel {
    const rows = keys
        .slice(0, limit)
        .map((key, index) => ({ index, label: key, cells: [{ value: readKey(value, key), path: [...path, key] }] }));

    return { columns: [], colspan: 2, rows };
}

function createMapModel(value: Map<unknown, unknown>, path: string[], limit: number): TableModel {
    const rows = [...value].slice(0, limit).map(([key, item], index) => ({
        index,
        cells: [
            { value: key, path: [...path, `[${index}]`, 'Key'] },
            { value: item, path: [...path, `[${index}]`, 'Value'] },
        ],
    }));

    return { columns: ['Key', 'Value'], colspan: 2, rows };
}

function getColumns(items: unknown[]): string[] {
    // 더 보기를 눌러도 열이 바뀌지 않도록, 보이는 행이 아니라 전체 항목에서 열을 모은다
    const columns = new Set<string>();
    items.forEach((item) => {
        if (isKeyedObject(item)) {
            Object.keys(item).forEach((key) => columns.add(key));
        }
    });
    return [...columns];
}

function createListModel(
    items: unknown[],
    path: string[],
    limit: number,
    columns: string[],
    keys?: string[],
): TableModel {
    const rows = items.slice(0, limit).map((item, index) => {
        const itemPath = [...path, `[${index}]`];
        if (columns.length === 0 || !isKeyedObject(item)) {
            return { index, cells: [{ value: item, path: itemPath }] };
        }
        return {
            index,
            item: { value: item, path: itemPath },
            cells: columns.map((column) => ({
                // keys로 지정하지 않은 열은 constructor처럼 prototype의 값으로 채워지지 않게 한다
                value: keys || Object.hasOwn(item, column) ? readKey(item, column) : undefined,
                path: [...itemPath, column],
            })),
        };
    });

    return { columns, colspan: Math.max(columns.length, 1), rows };
}

export function createTableModel(
    value: unknown,
    type: ValueType,
    path: string[],
    limit: number,
    keys?: string[],
): TableModel {
    switch (type) {
        case 'object':
            return createObjectModel(value as Record<string, unknown>, path, limit, keys);
        case 'map':
            return createMapModel(value as Map<unknown, unknown>, path, limit);
        case 'object-array':
            return createListModel(value as unknown[], path, limit, keys ?? getColumns(value as unknown[]), keys);
        default:
            return createListModel([...(value as Iterable<unknown>)], path, limit, []);
    }
}
