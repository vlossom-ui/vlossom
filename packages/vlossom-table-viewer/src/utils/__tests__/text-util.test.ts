import { describe, expect, it } from 'vitest';
import { reactive } from 'vue';
import { toText } from '../text-util';

describe('toText', () => {
    it.each([
        ['문자열', 'a', 'a'],
        ['숫자', 1.5, '1.5'],
        ['bigint', 10n, '10'],
        ['Date', new Date(Date.UTC(2021, 8, 1)), '2021-09-01T00:00:00.000Z'],
        ['Error', new Error('fail'), 'Error: fail'],
        ['객체', { id: 1n, name: 'Tom', at: new Date(0) }, '{"id":"1","name":"Tom","at":"1970-01-01T00:00:00.000Z"}'],
        ['Map', new Map([['a', new Set([1, 2])]]), '[["a",[1,2]]]'],
        ['Object.create(null)', Object.assign(Object.create(null), { a: 1 }), '{"a":1}'],
    ])('%s', (_, value, expected) => {
        expect(toText(value)).toBe(expected);
    });

    it('순환 참조는 [Circular]로 바꾸고, 여러 번 쓴 객체는 그대로 둔다', () => {
        const shared = { id: 1 };
        const value: Record<string, unknown> = { a: shared, b: shared };
        value.self = value;
        const expected = '{"a":{"id":1},"b":{"id":1},"self":"[Circular]"}';

        expect(toText(value)).toBe(expected);
        expect(toText(reactive(value))).toBe(expected);
    });

    it('값을 읽다가 에러가 나면 종류만 보여준다', () => {
        const value = {
            get broken() {
                throw new Error('fail');
            },
        };

        expect(toText(value)).toBe('[object Object]');
    });
});
