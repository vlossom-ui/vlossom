// 타입이 섞여 있어도 정렬 결과가 결정적이도록(추이성 보장) 타입끼리의 순서를 고정한다
const KIND_ORDER = ['boolean', 'number', 'bigint', 'string', 'date', 'object', 'other'] as const;
type ValueKind = (typeof KIND_ORDER)[number];

function getKind(value: unknown): ValueKind {
    if (value instanceof Date) {
        return 'date';
    }
    const type = typeof value;
    if (type === 'boolean' || type === 'number' || type === 'bigint' || type === 'string' || type === 'object') {
        return type;
    }
    return 'other';
}

function compareValues(aValue: unknown, bValue: unknown): number {
    const aNullish = aValue === null || aValue === undefined;
    const bNullish = bValue === null || bValue === undefined;
    if (aNullish || bNullish) {
        return Number(aNullish) - Number(bNullish);
    }

    const aKind = getKind(aValue);
    const bKind = getKind(bValue);
    if (aKind !== bKind) {
        return KIND_ORDER.indexOf(aKind) - KIND_ORDER.indexOf(bKind);
    }

    switch (aKind) {
        case 'string':
            return (aValue as string).localeCompare(bValue as string);
        case 'number':
            return (aValue as number) - (bValue as number);
        case 'bigint':
            return aValue === bValue ? 0 : (aValue as bigint) < (bValue as bigint) ? -1 : 1;
        case 'date':
            return (aValue as Date).getTime() - (bValue as Date).getTime();
        case 'boolean':
            return Number(aValue) - Number(bValue);
        case 'object':
            return JSON.stringify(aValue).localeCompare(JSON.stringify(bValue));
        default:
            return String(aValue).localeCompare(String(bValue));
    }
}

export const compareUtil = {
    compareValues,
};
