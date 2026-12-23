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

    it('isEqualWithFileRef는 File을 참조로 비교하고 나머지는 깊게 비교한다', () => {
        const file = new File(['a'], 'a.txt');
        const same = new File(['a'], 'a.txt');

        expect(objectUtil.isEqualWithFileRef(file, file)).toBe(true);
        expect(objectUtil.isEqualWithFileRef(file, same)).toBe(false);
        expect(objectUtil.isEqualWithFileRef([file], [file])).toBe(true);
        expect(objectUtil.isEqualWithFileRef([file], [same])).toBe(false);
        expect(objectUtil.isEqualWithFileRef({ a: [1] }, { a: [1] })).toBe(true);
    });

    it('isThenable은 then 메서드가 있는 값만 true로 판정한다', () => {
        expect(objectUtil.isThenable(Promise.resolve())).toBe(true);
        expect(objectUtil.isThenable({ then: () => {} })).toBe(true);
        expect(objectUtil.isThenable({ then: true })).toBe(false);
        expect(objectUtil.isThenable(true)).toBe(false);
        expect(objectUtil.isThenable(null)).toBe(false);
        expect(objectUtil.isThenable(undefined)).toBe(false);
    });

    it('copyIfArray는 배열만 얕게 복사하고 나머지는 그대로 돌려준다', () => {
        const item = { a: 1 };
        const list = [item];
        const copied = objectUtil.copyIfArray(list);

        expect(copied).toEqual(list);
        expect(copied).not.toBe(list);
        expect(copied[0]).toBe(item);
        expect(objectUtil.copyIfArray(item)).toBe(item);
    });
});
