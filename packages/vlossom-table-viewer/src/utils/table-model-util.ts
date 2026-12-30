import { isKeyedObject, type ValueType } from './value-type-util';

export interface TableCell {
    value: unknown;
    path: string[];
}

export interface TableRow {
    label?: string;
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

export function getItemCount(value: unknown): number {
    if (Array.isArray(value)) {
        return value.length;
    }
    if (isKeyedObject(value)) {
        return Object.keys(value).length;
    }
    return (value as Map<unknown, unknown> | Set<unknown>).size;
}

function createObjectModel(value: Record<string, unknown>, path: string[], limit: number): TableModel {
    const rows = Object.keys(value)
        .slice(0, limit)
        .map((key) => ({ label: key, cells: [{ value: value[key], path: [...path, key] }] }));

    return { columns: [], colspan: 2, rows };
}

function createMapModel(value: Map<unknown, unknown>, path: string[], limit: number): TableModel {
    const rows = [...value].slice(0, limit).map(([key, item], index) => ({
        cells: [
            { value: key, path: [...path, `[${index}]`, 'Key'] },
            { value: item, path: [...path, `[${index}]`, 'Value'] },
        ],
    }));

    return { columns: ['Key', 'Value'], colspan: 2, rows };
}

function createListModel(items: unknown[], path: string[], limit: number): TableModel {
    // 더 보기를 눌러도 열이 바뀌지 않도록, 보이는 행이 아니라 전체 항목에서 열을 모은다
    const columnSet = new Set<string>();
    items.forEach((item) => {
        if (isKeyedObject(item)) {
            Object.keys(item).forEach((key) => columnSet.add(key));
        }
    });
    const columns = [...columnSet];

    const rows = items.slice(0, limit).map((item, index) => {
        const itemPath = [...path, `[${index}]`];
        if (columns.length === 0 || !isKeyedObject(item)) {
            return { cells: [{ value: item, path: itemPath }] };
        }
        return {
            cells: columns.map((column) => ({
                // 데이터에 없는 열이 constructor처럼 prototype의 값으로 채워지지 않게 한다
                value: Object.hasOwn(item, column) ? item[column] : undefined,
                path: [...itemPath, column],
            })),
        };
    });

    return { columns, colspan: Math.max(columns.length, 1), rows };
}

export function createTableModel(value: unknown, path: string[], limit: number): TableModel {
    if (Array.isArray(value)) {
        return createListModel(value, path, limit);
    }
    if (isKeyedObject(value)) {
        return createObjectModel(value, path, limit);
    }
    if (Object.prototype.toString.call(value) === '[object Map]') {
        return createMapModel(value as Map<unknown, unknown>, path, limit);
    }
    return createListModel([...(value as Set<unknown>)], path, limit);
}
