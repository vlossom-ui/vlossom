import dayjs from 'dayjs';

export function formatValue(value: unknown): string {
    if (value === undefined) {
        return '';
    }
    if (value === '') {
        return 'Empty';
    }
    if (typeof value === 'function') {
        // String(함수)는 소스 코드 전체를 돌려준다
        return `[Function ${value.name || 'anonymous'}]`;
    }
    if (Object.prototype.toString.call(value) === '[object Date]') {
        return dayjs(value as Date).format('YYYY-MM-DD HH:mm:ss');
    }
    return String(value);
}
