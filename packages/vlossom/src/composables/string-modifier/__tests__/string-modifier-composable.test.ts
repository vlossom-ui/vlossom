import { ref } from 'vue';
import { describe, expect, it } from 'vitest';
import { useStringModifier } from './../string-modifier-composable';

describe('useStringModifier', () => {
    describe('string modifier', () => {
        describe('modifyStringValue()', () => {
            it('modifier를 지정하지 않으면 값이 그대로 반환된다', () => {
                // given
                const modifiers = ref({});
                const { modifyStringValue } = useStringModifier(modifiers);
                const value = 'test';

                // when
                const result = modifyStringValue(value);

                // then
                expect(result).toBe(value);
            });

            it('modifier에 capitalize를 적용할 수 있다', () => {
                // given
                const modifiers = ref({ capitalize: true });
                const { modifyStringValue } = useStringModifier(modifiers);
                const value = 'test';

                // when
                const result = modifyStringValue(value);

                // then
                expect(result).toBe('Test');
            });

            it('modifier에 lower를 적용할 수 있다', () => {
                // given
                const modifiers = ref({ lower: true });
                const { modifyStringValue } = useStringModifier(modifiers);
                const value = 'TEST';

                // when
                const result = modifyStringValue(value);

                // then
                expect(result).toBe('test');
            });

            it('modifier에 upper를 적용할 수 있다', () => {
                // given
                const modifiers = ref({ upper: true });
                const { modifyStringValue } = useStringModifier(modifiers);
                const value = 'test';

                // when
                const result = modifyStringValue(value);

                // then
                expect(result).toBe('TEST');
            });

            it.each([
                [{ lower: true, capitalize: true }, 'HELLO wORLD', 'Hello world'],
                [{ capitalize: true, lower: true }, 'HELLO wORLD', 'hello world'],
                [{ lower: true, upper: true }, 'Hello', 'HELLO'],
                [{ upper: true, lower: true }, 'Hello', 'hello'],
            ])(
                'modifier를 조합하면 선언 순서대로 이전 결과에 이어서 적용된다 (%j)',
                (modifierFlags, value, expected) => {
                    // given
                    const { modifyStringValue } = useStringModifier(ref(modifierFlags));

                    // when
                    const result = modifyStringValue(value);

                    // then
                    expect(result).toBe(expected);
                },
            );

            it('false인 modifier는 적용하지 않는다', () => {
                // given
                const { modifyStringValue } = useStringModifier(ref({ upper: false, lower: true }));

                // when
                const result = modifyStringValue('Hello');

                // then
                expect(result).toBe('hello');
            });
        });
    });
});
