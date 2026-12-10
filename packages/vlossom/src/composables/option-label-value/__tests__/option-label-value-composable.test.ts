import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { useOptionLabelValue } from './../option-label-value-composable';

class User {
    constructor(
        public id: number,
        public name: string,
    ) {}

    get displayName() {
        return `${this.name} (#${this.id})`;
    }
}

describe('useInputOption', () => {
    describe('class instance 옵션', () => {
        it('optionLabel, optionValue로 속성과 getter 값을 읽는다', () => {
            // given
            const { getOptionLabel, getOptionValue } = useOptionLabelValue(ref('displayName'), ref('id'));
            const user = new User(1, 'Jane');

            // when, then
            expect(getOptionLabel(user)).toBe('Jane (#1)');
            expect(getOptionValue(user)).toBe(1);
        });

        it('optionValue가 원시값이면 그 값으로 키를 만든다', () => {
            // given
            const { getOptionKey } = useOptionLabelValue(ref('name'), ref('id'));

            // when, then
            expect(getOptionKey(new User(1, 'Jane'))).toBe('number:1');
            expect(getOptionKey(new User(2, 'John'))).toBe('number:2');
        });

        it('optionValue가 없으면 instance마다 다른 키를 가진다', () => {
            // given
            const { getOptionKey } = useOptionLabelValue(ref('name'), ref(''));
            const jane = new User(1, 'Jane');

            // when, then
            expect(getOptionKey(jane)).toBe(getOptionKey(jane));
            expect(getOptionKey(jane)).not.toBe(getOptionKey(new User(2, 'John')));
        });
    });

    describe('getOptionLabel', () => {
        describe('문자열 옵션', () => {
            it('문자열 옵션의 라벨을 반환한다', () => {
                // given
                const optionLabel = ref('');
                const optionValue = ref('');
                const { getOptionLabel } = useOptionLabelValue(optionLabel, optionValue);

                // when
                const label = getOptionLabel('Option A');

                // then
                expect(label).toBe('Option A');
            });

            it('숫자 옵션을 문자열로 변환한다', () => {
                // given
                const optionLabel = ref('');
                const optionValue = ref('');
                const { getOptionLabel } = useOptionLabelValue(optionLabel, optionValue);

                // when
                const label = getOptionLabel(1);

                // then
                expect(label).toBe('1');
            });
        });

        describe('객체 옵션', () => {
            it('optionLabel이 지정되면 해당 속성을 라벨로 사용한다', () => {
                // given
                const optionLabel = ref('name');
                const optionValue = ref('id');
                const { getOptionLabel } = useOptionLabelValue(optionLabel, optionValue);

                // when
                const label = getOptionLabel({ id: 1, name: 'Option A' });

                // then
                expect(label).toBe('Option A');
            });

            it('중첩된 속성에서 라벨을 추출할 수 있다', () => {
                // given
                const optionLabel = ref('user.name');
                const optionValue = ref('id');
                const { getOptionLabel } = useOptionLabelValue(optionLabel, optionValue);

                // when
                const label = getOptionLabel({ id: 1, user: { name: 'John' } });

                // then
                expect(label).toBe('John');
            });

            it('optionLabel이 없으면 객체를 JSON 문자열로 반환한다', () => {
                // given
                const optionLabel = ref('');
                const optionValue = ref('');
                const { getOptionLabel } = useOptionLabelValue(optionLabel, optionValue);

                // when
                const label = getOptionLabel({ id: 1, name: 'Option A' });

                // then
                expect(label).toBe('{"id":1,"name":"Option A"}');
            });

            it('라벨이 문자열이 아니면 JSON으로 변환한다', () => {
                // given
                const optionLabel = ref('count');
                const optionValue = ref('id');
                const { getOptionLabel } = useOptionLabelValue(optionLabel, optionValue);

                // when
                const label = getOptionLabel({ id: 1, count: 100 });

                // then
                expect(label).toBe('100');
            });

            it.each([
                [0, '0'],
                ['', ''],
                [false, 'false'],
            ])('라벨이 falsy 값(%j)이어도 에러 없이 라벨로 사용한다', (rawLabel, expected) => {
                // given
                const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
                const { getOptionLabel } = useOptionLabelValue(ref('label'), ref('value'));

                // when
                const label = getOptionLabel({ label: rawLabel, value: 'zero' });

                // then
                expect(label).toBe(expected);
                expect(errorSpy).not.toHaveBeenCalled();
                errorSpy.mockRestore();
            });

            it('라벨 속성이 없으면 에러를 기록하고 객체를 JSON 문자열로 반환한다', () => {
                // given
                const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
                const { getOptionLabel } = useOptionLabelValue(ref('label'), ref('value'));

                // when
                const label = getOptionLabel({ value: 'zero' });

                // then
                expect(label).toBe('{"value":"zero"}');
                expect(errorSpy).toHaveBeenCalledTimes(1);
                errorSpy.mockRestore();
            });
        });
    });

    describe('getOptionKey', () => {
        describe('원시값 옵션', () => {
            it('타입 접두사를 포함한 키를 반환한다', () => {
                const { getOptionKey } = useOptionLabelValue(ref(''), ref(''));
                expect(getOptionKey('A')).toBe('string:A');
                expect(getOptionKey(1)).toBe('number:1');
                expect(getOptionKey(true)).toBe('boolean:true');
            });

            it('문자열 표현이 같아도 타입이 다른 원시값은 다른 키를 가진다(1 vs "1")', () => {
                const { getOptionKey } = useOptionLabelValue(ref(''), ref(''));
                expect(getOptionKey(1)).not.toBe(getOptionKey('1'));
            });

            it('같은 원시값은 항상 같은 키를 반환한다', () => {
                const { getOptionKey } = useOptionLabelValue(ref(''), ref(''));
                expect(getOptionKey('apple')).toBe(getOptionKey('apple'));
            });
        });

        describe('객체 옵션 + 원시 optionValue', () => {
            it('optionValue 경로가 원시값이면 그 값의 타입 접두사 키를 반환한다', () => {
                const { getOptionKey } = useOptionLabelValue(ref('name'), ref('id'));
                expect(getOptionKey({ id: 1, name: 'A' })).toBe('number:1');
                expect(getOptionKey({ id: 'x', name: 'B' })).toBe('string:x');
            });

            it('optionValue 경로의 값이 원시값이면 참조가 바뀌어도 키가 안정적이다', () => {
                const { getOptionKey } = useOptionLabelValue(ref('name'), ref('id'));
                const key1 = getOptionKey({ id: 42, name: 'A' });
                const key2 = getOptionKey({ id: 42, name: 'A' }); // 다른 참조, 같은 내용
                expect(key1).toBe(key2);
            });
        });

        describe('객체 옵션 (optionValue 없음 또는 비원시 optionValue)', () => {
            it('optionValue가 없으면 같은 객체 참조는 같은 키를 가진다', () => {
                const { getOptionKey } = useOptionLabelValue(ref('name'), ref(''));
                const obj = { name: 'A' };
                expect(getOptionKey(obj)).toBe(getOptionKey(obj));
            });

            it('내용이 같아도 다른 참조는 다른 키를 가진다', () => {
                const { getOptionKey } = useOptionLabelValue(ref('name'), ref(''));
                const a = { name: 'same' };
                const b = { name: 'same' };
                expect(getOptionKey(a)).not.toBe(getOptionKey(b));
            });

            it('객체 참조가 유지되는 한 options 순서가 바뀌어도 키가 안정적이다', () => {
                const { getOptionKey } = useOptionLabelValue(ref('name'), ref(''));
                const obj = { name: 'A' };
                const key1 = getOptionKey(obj);
                const key2 = getOptionKey(obj); // 재호출
                expect(key1).toBe(key2);
            });
        });
    });

    describe('getOptionValue', () => {
        describe('문자열 옵션', () => {
            it('문자열 옵션 자체를 값으로 반환한다', () => {
                // given
                const optionLabel = ref('');
                const optionValue = ref('');
                const { getOptionValue } = useOptionLabelValue(optionLabel, optionValue);

                // when
                const value = getOptionValue('A');

                // then
                expect(value).toBe('A');
            });
        });

        describe('객체 옵션', () => {
            it('optionValue가 지정되면 해당 속성을 값으로 사용한다', () => {
                // given
                const optionLabel = ref('name');
                const optionValue = ref('id');
                const { getOptionValue } = useOptionLabelValue(optionLabel, optionValue);

                // when
                const value = getOptionValue({ id: 1, name: 'Option A' });

                // then
                expect(value).toBe(1);
            });

            it('중첩된 속성에서 값을 추출할 수 있다', () => {
                // given
                const optionLabel = ref('name');
                const optionValue = ref('user.id');
                const { getOptionValue } = useOptionLabelValue(optionLabel, optionValue);

                // when
                const value = getOptionValue({ user: { id: 100 }, name: 'John' });

                // then
                expect(value).toBe(100);
            });

            it('optionValue가 없으면 객체 자체를 반환한다', () => {
                // given
                const optionLabel = ref('name');
                const optionValue = ref('');
                const { getOptionValue } = useOptionLabelValue(optionLabel, optionValue);
                const option = { id: 1, name: 'Option A' };

                // when
                const value = getOptionValue(option);

                // then
                expect(value).toBe(option);
            });
        });
    });
});
