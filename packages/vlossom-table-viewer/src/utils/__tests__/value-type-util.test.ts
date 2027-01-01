import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { reactive } from 'vue';
import { getValueType } from '../value-type-util';

class User {
    #secret = 'hidden';

    constructor(public name: string) {}

    get secret() {
        return this.#secret;
    }
}

class Admin extends User {
    role = 'admin';
}

class Tagged {
    id = 1;

    get [Symbol.toStringTag]() {
        return 'Tagged';
    }
}

describe('getValueType', () => {
    it.each([
        ['null', null, 'null'],
        ['undefined', undefined, 'undefined'],
        ['true', true, 'boolean'],
        ['false', false, 'boolean'],
        ['0', 0, 'number'],
        ['NaN', NaN, 'number'],
        ['Infinity', Infinity, 'number'],
        ['bigint', 10n, 'number'],
        ['timestamp', 1630454400000, 'number'],
        ['빈 문자열', '', 'string'],
        ['문자열', 'hello', 'string'],
        ['함수', () => {}, 'unknown'],
        ['symbol', Symbol('a'), 'unknown'],
    ])('원시값과 함수: %s', (_, value, expected) => {
        expect(getValueType(value)).toBe(expected);
    });

    describe('날짜', () => {
        it.each([
            '2021-09-01',
            '2024-02-29',
            '2021-09-01T10:20',
            '2021-09-01 10:20:30',
            '2021-09-01T00:00:00.000Z',
            '2021-09-01T09:00:00+09:00',
            '0001-01-01T00:00:00',
        ])('ISO 형식 문자열 %s은 date다', (value) => {
            expect(getValueType(value)).toBe('date');
        });

        it.each([
            'User 1',
            'Tom 3',
            '42',
            '2021',
            '2021-09',
            '1.2.3',
            '2021-02-29',
            '2021-02-30',
            '2021-13-01',
            '2021-09-01T25:00',
            '2021-09-01 회의록',
        ])('날짜가 아닌 문자열 %s은 string이다', (value) => {
            expect(getValueType(value)).toBe('string');
        });

        it('Date 객체는 유효하지 않아도 date다', () => {
            expect(getValueType(new Date())).toBe('date');
            expect(getValueType(new Date('invalid'))).toBe('date');
        });
    });

    describe('객체', () => {
        it.each([
            ['일반 객체', { a: 1 }],
            ['빈 객체', {}],
            ['prototype이 없는 객체', Object.create(null)],
            ['constructor 키를 가진 객체', { constructor: 'Hyundai' }],
            ['class instance', new User('Tom')],
            ['상속한 class instance', new Admin('Tom')],
            ['필드가 없는 class instance', new (class Empty {})()],
            ['Symbol.toStringTag를 정의한 class instance', new Tagged()],
            ['reactive로 감싼 class instance', reactive(new User('Tom'))],
        ])('%s는 object다', (_, value) => {
            expect(getValueType(value)).toBe('object');
        });

        it.each([
            ['Map', new Map([['a', 1]]), 'map'],
            ['Map을 상속한 class', new (class extends Map {})(), 'map'],
            ['reactive로 감싼 Map', reactive(new Map()), 'map'],
            ['Set', new Set([1]), 'set'],
            ['Error', new Error('fail'), 'unknown'],
            ['필드를 추가한 Error', Object.assign(new Error('fail'), { code: 500 }), 'unknown'],
            ['RegExp', /a/, 'unknown'],
            ['URL', new URL('https://example.com'), 'unknown'],
            ['Promise', Promise.resolve(), 'unknown'],
        ])('내장 객체 %s를 빈 object로 보지 않는다', (_, value, expected) => {
            expect(getValueType(value)).toBe(expected);
        });

        it('다른 realm에서 만든 값도 구분한다', () => {
            expect(getValueType(runInNewContext('new Date()'))).toBe('date');
            expect(getValueType(runInNewContext('new Map()'))).toBe('map');
            expect(getValueType(runInNewContext('({ a: 1 })'))).toBe('object');
            expect(getValueType(runInNewContext('[{ a: 1 }]'))).toBe('object-array');
        });
    });

    describe('배열', () => {
        it.each([
            ['빈 배열', [], 'array'],
            ['원시값 배열', [1, 'a', null], 'array'],
            ['중첩 배열', [[{ a: 1 }]], 'array'],
            ['Date 배열', [new Date()], 'array'],
            ['객체 배열', [{ a: 1 }], 'object-array'],
            ['class instance 배열', [new User('Tom')], 'object-array'],
            ['객체가 하나라도 섞인 배열', [null, 1, { a: 1 }], 'object-array'],
        ])('%s', (_, value, expected) => {
            expect(getValueType(value)).toBe(expected);
        });
    });
});
