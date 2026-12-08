import { describe, it, expect } from 'vitest';
import { objectUtil } from './../object-util';

// objectUtil은 radash를 다시 내보내므로, Vlossom이 기대하는 동작만 계약으로 고정한다
describe('object-util', () => {
    it('isEqual은 객체와 배열을 깊게 비교한다', () => {
        expect(objectUtil.isEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })).toBe(true);
        expect(objectUtil.isEqual({ a: 1 }, { a: 2 })).toBe(false);
    });

    it('isObject는 plain object만 true로 판정한다', () => {
        expect(objectUtil.isObject({})).toBe(true);
        expect(objectUtil.isObject([])).toBe(false);
        expect(objectUtil.isObject(null)).toBe(false);
    });

    it('get은 점 표기 경로로 중첩 값을 읽는다', () => {
        expect(objectUtil.get({ a: { b: { c: 3 } } }, 'a.b.c')).toBe(3);
        expect(objectUtil.get({ a: {} }, 'a.b.c')).toBeUndefined();
    });

    it('shake는 undefined 값을 가진 키를 제거한다', () => {
        expect(objectUtil.shake({ a: 1, b: undefined, c: null })).toEqual({ a: 1, c: null });
    });

    it('assign은 원본을 바꾸지 않고 중첩 객체를 깊게 병합한다', () => {
        const base = { a: { x: 1, y: 1 } };
        const merged = objectUtil.assign(base, { a: { y: 2 } } as any);

        expect(merged).toEqual({ a: { x: 1, y: 2 } });
        expect(base).toEqual({ a: { x: 1, y: 1 } });
    });

    it('clone은 같은 값을 가진 새 객체를 만든다', () => {
        const original = { a: 1 };
        const cloned = objectUtil.clone(original);

        expect(cloned).toEqual(original);
        expect(cloned).not.toBe(original);
    });
});
