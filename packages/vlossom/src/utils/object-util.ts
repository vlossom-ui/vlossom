import { assign, clone, crush, get, isEmpty, isEqual, isObject, omit, shake } from 'radash';

// File은 own key가 없어서 radash isEqual이 서로 다른 인스턴스끼리도 동등 판정한다
function isEqualWithFileRef(a: unknown, b: unknown): boolean {
    if (a instanceof File && b instanceof File) {
        return a === b;
    }
    if (Array.isArray(a) && Array.isArray(b) && a.some((v) => v instanceof File)) {
        return a.length === b.length && a.every((v, i) => v === b[i]);
    }
    return isEqual(a, b);
}

function copyIfArray<T>(value: T): T {
    return Array.isArray(value) ? ([...value] as T) : value;
}

function isThenable<R>(value: R | PromiseLike<R>): value is PromiseLike<R> {
    return typeof (value as PromiseLike<R> | null | undefined)?.then === 'function';
}

export const objectUtil = {
    assign,
    clone,
    copyIfArray,
    crush,
    get,
    isEmpty,
    isEqual,
    isEqualWithFileRef,
    isObject,
    isThenable,
    omit,
    shake,
};
