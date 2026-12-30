import { toRaw } from 'vue';
import { isKeyedObject } from './value-type-util';

// JSON.stringify는 Map과 Set을 {}로 바꾸고, bigint와 순환 참조에서는 에러를 낸다
function toPlain(value: unknown, ancestors: unknown[]): unknown {
    if (typeof value === 'bigint') {
        return String(value);
    }
    if (typeof value !== 'object' || value === null) {
        return value;
    }
    const raw = toRaw(value);
    if (ancestors.includes(raw)) {
        return '[Circular]';
    }
    if ('toJSON' in value && typeof value.toJSON === 'function') {
        return value.toJSON();
    }
    const convert = (item: unknown) => toPlain(item, [...ancestors, raw]);
    if (Array.isArray(value)) {
        return value.map(convert);
    }
    if (isKeyedObject(value)) {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, convert(item)]));
    }
    const tag = Object.prototype.toString.call(value);
    if (tag === '[object Map]' || tag === '[object Set]') {
        return [...(value as Iterable<unknown>)].map(convert);
    }
    return String(value);
}

/** 값을 텍스트로 바꾼다. 객체는 JSON이 된다. */
export function toText(value: unknown, space?: number): string {
    if (typeof value !== 'object' || value === null) {
        return String(value);
    }
    try {
        const plain = toPlain(value, []);
        return typeof plain === 'string' ? plain : JSON.stringify(plain, null, space);
    } catch {
        // getter나 toJSON이 에러를 낼 수 있다
        return Object.prototype.toString.call(value);
    }
}
