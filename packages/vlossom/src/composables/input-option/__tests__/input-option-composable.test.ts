import { describe, expect, it, vi } from 'vitest';
import { ref, nextTick } from 'vue';
import { useInputOption } from './../input-option-composable';

describe('useInputOption', () => {
    describe('computedOptionKeys', () => {
        describe('원시값 옵션', () => {
            it('각 원시값 옵션에 고유한 키를 반환한다', () => {
                const options = ref(['A', 'B', 'C']);
                const { computedOptionKeys } = useInputOption(ref(null), options, ref(''), ref(''));
                const keys = computedOptionKeys.value;
                expect(new Set(keys).size).toBe(3);
            });

            it('중복 원시값이 있으면 키에 출현 순서 suffix(#1, #2, ...)를 붙여 고유하게 만든다', () => {
                const options = ref(['A', 'A', 'B']);
                const { computedOptionKeys } = useInputOption(ref(null), options, ref(''), ref(''));
                const [k0, k1, k2] = computedOptionKeys.value;
                expect(k0).not.toBe(k1); // 첫 번째와 두 번째 'A'는 달라야 한다
                expect(k1).toBe(`${k0}#1`); // 두 번째는 첫 번째에 #1이 붙은 것
                expect(new Set([k0, k1, k2]).size).toBe(3);
            });

            it('문자열 1과 숫자 1은 다른 키를 가진다', () => {
                const options = ref([1, '1']);
                const { computedOptionKeys } = useInputOption(ref(null), options, ref(''), ref(''));
                const [k0, k1] = computedOptionKeys.value;
                expect(k0).not.toBe(k1);
            });
        });

        describe('객체 옵션 + 원시 optionValue', () => {
            it('참조가 바뀌어도 optionValue가 같으면 같은 기본 키를 가져 안정적이다', () => {
                const options = ref([{ id: 1, name: 'A' }, { id: 2, name: 'B' }]);
                const { computedOptionKeys } = useInputOption(ref(null), options, ref('name'), ref('id'));
                const [k0_before, k1_before] = computedOptionKeys.value;

                // 참조만 바꾸고 내용은 동일
                options.value = options.value.map((o) => ({ ...o }));

                const [k0_after, k1_after] = computedOptionKeys.value;
                expect(k0_after).toBe(k0_before);
                expect(k1_after).toBe(k1_before);
            });
        });

        describe('객체 옵션 (optionValue 없음)', () => {
            it('같은 참조는 options 순서가 바뀌어도 같은 키를 유지한다', () => {
                const a = { name: 'A' };
                const b = { name: 'B' };
                const options = ref([a, b]);
                const { computedOptionKeys } = useInputOption(ref(null), options, ref('name'), ref(''));

                const keyA = computedOptionKeys.value[0];
                const keyB = computedOptionKeys.value[1];

                options.value = [b, a];

                expect(computedOptionKeys.value[0]).toBe(keyB);
                expect(computedOptionKeys.value[1]).toBe(keyA);
            });

            it('내용이 같아도 다른 참조는 다른 키를 가진다', () => {
                const options = ref([{ name: 'same' }, { name: 'same' }]);
                const { computedOptionKeys } = useInputOption(ref(null), options, ref('name'), ref(''));
                const [k0, k1] = computedOptionKeys.value;
                expect(k0).not.toBe(k1);
            });
        });

        describe('중복 value 경고', () => {
            it('중복 원시값이 있으면 dev 환경에서 경고를 출력한다', () => {
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const options = ref(['A', 'A', 'B']);
                const { computedOptionKeys } = useInputOption(ref(null), options, ref(''), ref(''));
                // computed를 평가
                void computedOptionKeys.value;
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Duplicate option value'));
                warnSpy.mockRestore();
            });

            it('중복이 없으면 경고를 출력하지 않는다', () => {
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const options = ref(['A', 'B', 'C']);
                const { computedOptionKeys } = useInputOption(ref(null), options, ref(''), ref(''));
                void computedOptionKeys.value;
                expect(warnSpy).not.toHaveBeenCalled();
                warnSpy.mockRestore();
            });
        });
    });

    describe('isOptionValue', () => {
        it('optionValue 기준으로 현재 options에 있는 값인지 판단한다', async () => {
            // given
            const options = ref([
                { id: 1, name: 'A' },
                { id: 2, name: 'B' },
            ]);
            const { isOptionValue } = useInputOption(ref(null), options, ref('name'), ref('id'));

            // then
            expect(isOptionValue(1)).toBe(true);
            expect(isOptionValue(3)).toBe(false);

            // when
            options.value = [{ id: 3, name: 'C' }];
            await nextTick();

            // then
            expect(isOptionValue(1)).toBe(false);
            expect(isOptionValue(3)).toBe(true);
        });
    });

    describe('partitionOptionValues', () => {
        it('options에 있는 값과 없는 값으로 순서를 유지해 나눈다', () => {
            // given
            const { partitionOptionValues } = useInputOption(ref([]), ref(['A', 'B']), ref(''), ref(''));

            // when
            const result = partitionOptionValues(['B', 'X', 'A', 'Y']);

            // then
            expect(result).toEqual({ kept: ['B', 'A'], removed: ['X', 'Y'] });
        });
    });

    describe('options watch - 옵션 변경 시 inputValue 정리', () => {
        describe('multiple이 false인 경우', () => {
            it('options가 변경되고 현재 inputValue가 새 options에 없으면 null로 설정한다', async () => {
                // given
                const inputValue = ref('A');
                const options = ref(['A', 'B', 'C']);
                const optionLabel = ref('');
                const optionValue = ref('');
                useInputOption(inputValue, options, optionLabel, optionValue);

                // when
                options.value = ['D', 'E', 'F']; // 'A'가 없음
                await nextTick();

                // then
                expect(inputValue.value).toBeNull();
            });

            it('options가 빈 배열로 바뀌면 불러오는 중일 수 있어 inputValue를 정리하지 않는다', async () => {
                // given
                const inputValue = ref('A');
                const options = ref(['A', 'B']);
                useInputOption(inputValue, options, ref(''), ref(''));

                // when
                options.value = [];
                await nextTick();

                // then
                expect(inputValue.value).toBe('A');
            });

            it('emptyValue가 주어지면 null 대신 emptyValue로 설정하고, 이미 emptyValue면 경고하지 않는다', async () => {
                // given
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const inputValue = ref('');
                const options = ref(['A', 'B', 'C']);
                useInputOption(inputValue, options, ref(''), ref(''), ref(false), ref(''));

                // when
                options.value = ['D', 'E', 'F'];
                await nextTick();

                // then
                expect(inputValue.value).toBe('');
                expect(warnSpy).not.toHaveBeenCalled();
                warnSpy.mockRestore();
            });

            it('options가 변경되고 현재 inputValue가 새 options에 있으면 유지한다', async () => {
                // given
                const inputValue = ref('B');
                const options = ref(['A', 'B', 'C']);
                const optionLabel = ref('');
                const optionValue = ref('');
                useInputOption(inputValue, options, optionLabel, optionValue);

                // when
                options.value = ['B', 'D', 'E']; // 'B'는 있음
                await nextTick();

                // then
                expect(inputValue.value).toBe('B');
            });

            it('객체 옵션에서 deep equality로 비교한다', async () => {
                // given
                const inputValue = ref(1);
                const options = ref([
                    { id: 1, name: 'A' },
                    { id: 2, name: 'B' },
                ]);
                const optionLabel = ref('name');
                const optionValue = ref('id');
                useInputOption(inputValue, options, optionLabel, optionValue);

                // when
                options.value = [
                    { id: 3, name: 'C' },
                    { id: 4, name: 'D' },
                ];
                await nextTick();

                // then
                expect(inputValue.value).toBeNull();
            });
        });

        describe('multiple이 true인 경우', () => {
            it('options가 변경되면 새 options에 없는 값들을 제거한다', async () => {
                // given
                const inputValue = ref(['A', 'B', 'C']);
                const options = ref(['A', 'B', 'C', 'D']);
                const optionLabel = ref('');
                const optionValue = ref('');
                const multiple = ref(true);
                useInputOption(inputValue, options, optionLabel, optionValue, multiple);

                // when
                options.value = ['B', 'D', 'E']; // 'A'와 'C'가 없음
                await nextTick();

                // then
                expect(inputValue.value).toEqual(['B']);
            });

            it('options가 변경되고 모든 값이 유효하면 유지한다', async () => {
                // given
                const inputValue = ref(['A', 'B']);
                const options = ref(['A', 'B', 'C']);
                const optionLabel = ref('');
                const optionValue = ref('');
                const multiple = ref(true);
                useInputOption(inputValue, options, optionLabel, optionValue, multiple);

                // when
                options.value = ['A', 'B', 'D'];
                await nextTick();

                // then
                expect(inputValue.value).toEqual(['A', 'B']);
            });

            it('options가 변경되고 모든 값이 무효하면 빈 배열이 된다', async () => {
                // given
                const inputValue = ref(['A', 'B']);
                const options = ref(['A', 'B', 'C']);
                const optionLabel = ref('');
                const optionValue = ref('');
                const multiple = ref(true);
                useInputOption(inputValue, options, optionLabel, optionValue, multiple);

                // when
                options.value = ['D', 'E', 'F'];
                await nextTick();

                // then
                expect(inputValue.value).toEqual([]);
            });

            it('객체 옵션에서 deep equality로 필터링한다', async () => {
                // given
                const inputValue = ref([1, 2, 3]);
                const options = ref([
                    { id: 1, name: 'A' },
                    { id: 2, name: 'B' },
                    { id: 3, name: 'C' },
                ]);
                const optionLabel = ref('name');
                const optionValue = ref('id');
                const multiple = ref(true);
                useInputOption(inputValue, options, optionLabel, optionValue, multiple);

                // when
                options.value = [
                    { id: 2, name: 'B' },
                    { id: 4, name: 'D' },
                ];
                await nextTick();

                // then
                expect(inputValue.value).toEqual([2]);
            });
        });

        describe('options 변경 시 invalid value 경고', () => {
            it('single 모드에서 options에 없는 값이 있으면 경고를 출력한다', async () => {
                // given
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const inputValue = ref('A');
                const options = ref(['A', 'B', 'C']);
                const optionLabel = ref('');
                const optionValue = ref('');
                useInputOption(inputValue, options, optionLabel, optionValue);

                // when
                options.value = ['D', 'E', 'F'];
                await nextTick();

                // then
                expect(warnSpy).toHaveBeenCalledWith(
                    expect.stringContaining('Current value "A" is no longer in options'),
                );
                warnSpy.mockRestore();
            });

            it('single 모드에서 options에 값이 있으면 경고를 출력하지 않는다', async () => {
                // given
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const inputValue = ref('A');
                const options = ref(['A', 'B', 'C']);
                const optionLabel = ref('');
                const optionValue = ref('');
                useInputOption(inputValue, options, optionLabel, optionValue);

                // when
                options.value = ['A', 'D', 'E'];
                await nextTick();

                // then
                expect(warnSpy).not.toHaveBeenCalled();
                warnSpy.mockRestore();
            });

            it('single 모드에서 inputValue가 null이면 경고를 출력하지 않는다', async () => {
                // given
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const inputValue = ref(null);
                const options = ref(['A', 'B', 'C']);
                const optionLabel = ref('');
                const optionValue = ref('');
                useInputOption(inputValue, options, optionLabel, optionValue);

                // when
                options.value = ['D', 'E', 'F'];
                await nextTick();

                // then
                expect(warnSpy).not.toHaveBeenCalled();
                warnSpy.mockRestore();
            });

            it('multiple 모드에서 options에 없는 값이 있으면 경고를 출력한다', async () => {
                // given
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const inputValue = ref(['A', 'B', 'C']);
                const options = ref(['A', 'B', 'C', 'D']);
                const optionLabel = ref('');
                const optionValue = ref('');
                const multiple = ref(true);
                useInputOption(inputValue, options, optionLabel, optionValue, multiple);

                // when
                options.value = ['B', 'D', 'E'];
                await nextTick();

                // then
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('no longer in options'));
                warnSpy.mockRestore();
            });

            it('multiple 모드에서 모든 값이 options에 있으면 경고를 출력하지 않는다', async () => {
                // given
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const inputValue = ref(['A', 'B']);
                const options = ref(['A', 'B', 'C']);
                const optionLabel = ref('');
                const optionValue = ref('');
                const multiple = ref(true);
                useInputOption(inputValue, options, optionLabel, optionValue, multiple);

                // when
                options.value = ['A', 'B', 'D'];
                await nextTick();

                // then
                expect(warnSpy).not.toHaveBeenCalled();
                warnSpy.mockRestore();
            });
        });

        describe('options가 같은 값으로 변경되는 경우', () => {
            it('deep equality로 같으면 inputValue를 변경하지 않는다', async () => {
                // given
                const inputValue = ref('A');
                const options = ref(['A', 'B', 'C']);
                const optionLabel = ref('');
                const optionValue = ref('');
                useInputOption(inputValue, options, optionLabel, optionValue);

                const initialValue = inputValue.value;

                // when
                options.value = ['A', 'B', 'C']; // 같은 값
                await nextTick();

                // then
                expect(inputValue.value).toBe(initialValue);
            });
        });
    });
});
