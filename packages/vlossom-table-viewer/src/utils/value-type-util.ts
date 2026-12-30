export type ValueType =
    | 'array'
    | 'boolean'
    | 'date'
    | 'map'
    | 'multi-line'
    | 'null'
    | 'number'
    | 'object'
    | 'object-array'
    | 'set'
    | 'string'
    | 'undefined'
    | 'unknown';

const ISO_DATE =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

// Date나 dayjs의 파싱 결과로 판별하면 'User 1', '42' 같은 문자열도 날짜가 되므로 ISO 형식만 인정한다
function isIsoDateString(value: string): boolean {
    const match = ISO_DATE.exec(value);
    if (!match) {
        return false;
    }
    // Date는 2월 30일을 3월로 넘기므로, 월과 일이 그대로인지 확인한다
    const [month, day] = [Number(match[2]), Number(match[3])];
    const date = new Date(0);
    date.setUTCFullYear(Number(match[1]), month - 1, day);
    return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// instanceof와 달리 iframe 등 다른 realm에서 온 값도 구분한다
function getTag(value: object): string {
    return Object.prototype.toString.call(value).slice(8, -1);
}

/**
 * 키와 값으로 펼쳐서 보여줄 수 있는 객체인지 확인한다.
 * vlossom의 objectUtil.isObject는 constructor가 Object인 값만 인정해서 class instance를 놓친다.
 */
export function isKeyedObject(value: unknown): value is Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
    }
    const tag = getTag(value);
    if (tag === 'Object') {
        return true;
    }
    // Symbol.toStringTag를 정의한 class는 태그가 제각각이라 키가 있는지로 판별한다.
    // URL, RegExp, Promise 등은 펼칠 키가 없어 여기서 걸러진다.
    return !['Date', 'Error', 'Map', 'Set'].includes(tag) && Object.keys(value).length > 0;
}

function getObjectType(value: object): ValueType {
    if (Array.isArray(value)) {
        return value.some(isKeyedObject) ? 'object-array' : 'array';
    }
    if (isKeyedObject(value)) {
        return 'object';
    }
    switch (getTag(value)) {
        case 'Date':
            return 'date';
        case 'Map':
            return 'map';
        case 'Set':
            return 'set';
        default:
            return 'unknown';
    }
}

export function getValueType(value: unknown): ValueType {
    if (value === null) {
        return 'null';
    }
    switch (typeof value) {
        case 'undefined':
            return 'undefined';
        case 'boolean':
            return 'boolean';
        case 'bigint':
        case 'number':
            return 'number';
        case 'string':
            return isIsoDateString(value) ? 'date' : 'string';
        case 'object':
            return getObjectType(value);
        default:
            return 'unknown';
    }
}
