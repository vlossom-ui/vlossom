import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';
import type { ResolvedOption } from './option-util';
import type { ValueType } from './value-type-util';

dayjs.extend(utc);
dayjs.extend(timezone);

const DEFAULT_DATE_FORMAT = 'YYYY-MM-DD HH:mm:ss';

function formatDate(value: unknown, option: ResolvedOption): string {
    if (typeof value === 'string' && !option.format && !option.timezone) {
        return value;
    }
    const date = dayjs(value as string | number | Date);
    if (!date.isValid()) {
        return 'Invalid Date';
    }
    return (option.timezone ? date.tz(option.timezone) : date).format(option.format || DEFAULT_DATE_FORMAT);
}

function formatNumber(value: number | bigint, { decimal, locales, zeroCharacter }: ResolvedOption): string {
    if (zeroCharacter !== undefined && Number(value) === 0) {
        return zeroCharacter;
    }
    if (decimal === undefined && locales === undefined) {
        return String(value);
    }
    // Intl은 기본으로 소수 셋째 자리에서 반올림하므로, decimal이 없으면 값을 줄이지 않는다
    return new Intl.NumberFormat(locales, { maximumFractionDigits: decimal ?? 20 }).format(value);
}

function stringify(value: object): string {
    try {
        return JSON.stringify(value) ?? '';
    } catch {
        // 순환 참조나 bigint가 있으면 JSON으로 바꿀 수 없다
        return Object.prototype.toString.call(value);
    }
}

export function formatValue(value: unknown, type: ValueType, option: ResolvedOption = {}): string {
    if (option.formatter) {
        return option.formatter(value);
    }
    if (value === undefined) {
        return '';
    }
    if (value === '') {
        return 'Empty';
    }
    if (type === 'date') {
        return formatDate(value, option);
    }
    if (type === 'number') {
        // type 옵션으로 지정한 숫자 문자열도 숫자로 표시한다
        const number = typeof value === 'bigint' ? value : Number(value);
        return typeof number === 'number' && Number.isNaN(number) ? String(value) : formatNumber(number, option);
    }
    if (typeof value === 'function') {
        // String(함수)는 소스 코드 전체를 돌려준다
        return `[Function ${value.name || 'anonymous'}]`;
    }
    if (type !== 'unknown' && typeof value === 'object' && value !== null) {
        // type 옵션으로 객체를 표 대신 텍스트로 보여주는 경우
        return stringify(value);
    }
    return String(value);
}
