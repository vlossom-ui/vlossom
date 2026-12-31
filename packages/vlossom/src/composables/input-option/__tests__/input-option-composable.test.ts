import { ref, nextTick } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useInputOption } from './../input-option-composable';

describe('useInputOption', () => {
    describe('computedOptionKeys', () => {
        describe('원시값 옵션', () => {
            it('각 원시값 옵션에 고유한 키를 반환한다', () => {
                const options = ref(['A', 'B', 'C']);
                const { computedOptionKeys } = useInputOption(options, ref(''), ref(''));
                const keys = computedOptionKeys.value;
                expect(new Set(keys).size).toBe(3);
            });

            it('중복 원시값이 있으면 키에 출현 순서 suffix(#1, #2, ...)를 붙여 고유하게 만든다', () => {
                const options = ref(['A', 'A', 'B']);
                const { computedOptionKeys } = useInputOption(options, ref(''), ref(''));
                const [k0, k1, k2] = computedOptionKeys.value;
                expect(k0).not.toBe(k1); // 첫 번째와 두 번째 'A'는 달라야 한다
                expect(k1).toBe(`${k0}#1`); // 두 번째는 첫 번째에 #1이 붙은 것
                expect(new Set([k0, k1, k2]).size).toBe(3);
            });

            it('문자열 1과 숫자 1은 다른 키를 가진다', () => {
                const options = ref([1, '1']);
                const { computedOptionKeys } = useInputOption(options, ref(''), ref(''));
                const [k0, k1] = computedOptionKeys.value;
                expect(k0).not.toBe(k1);
            });
        });

        describe('객체 옵션 + 원시 optionValue', () => {
            it('참조가 바뀌어도 optionValue가 같으면 같은 기본 키를 가져 안정적이다', () => {
                const options = ref([
                    { id: 1, name: 'A' },
                    { id: 2, name: 'B' },
                ]);
                const { computedOptionKeys } = useInputOption(options, ref('name'), ref('id'));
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
                const { computedOptionKeys } = useInputOption(options, ref('name'), ref(''));

                const keyA = computedOptionKeys.value[0];
                const keyB = computedOptionKeys.value[1];

                options.value = [b, a];

                expect(computedOptionKeys.value[0]).toBe(keyB);
                expect(computedOptionKeys.value[1]).toBe(keyA);
            });

            it('내용이 같아도 다른 참조는 다른 키를 가진다', () => {
                const options = ref([{ name: 'same' }, { name: 'same' }]);
                const { computedOptionKeys } = useInputOption(options, ref('name'), ref(''));
                const [k0, k1] = computedOptionKeys.value;
                expect(k0).not.toBe(k1);
            });
        });

        describe('중복 value 경고', () => {
            it('중복 원시값이 있으면 dev 환경에서 경고를 출력한다', () => {
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const options = ref(['A', 'A', 'B']);
                const { computedOptionKeys } = useInputOption(options, ref(''), ref(''));
                // computed를 평가
                void computedOptionKeys.value;
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Duplicate option value'));
            });

            it('중복이 없으면 경고를 출력하지 않는다', () => {
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
                const options = ref(['A', 'B', 'C']);
                const { computedOptionKeys } = useInputOption(options, ref(''), ref(''));
                void computedOptionKeys.value;
                expect(warnSpy).not.toHaveBeenCalled();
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
            const { isOptionValue } = useInputOption(options, ref('name'), ref('id'));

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

    describe('normalize', () => {
        let warnSpy: ReturnType<typeof vi.spyOn>;

        beforeEach(() => {
            warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        });

        function setup(options: any[], multiple = false, emptyValue?: any) {
            return useInputOption(
                ref(options),
                ref('name'),
                ref('id'),
                ref(multiple),
                emptyValue === undefined ? undefined : ref(emptyValue),
            );
        }

        it('single에서 options에 있으면 그대로, 없으면 경고하고 emptyValue로 정리한다', () => {
            // given
            const { normalize } = setup([{ id: 1, name: 'A' }]);

            // then
            expect(normalize(1)).toBe(1);
            expect(warnSpy).not.toHaveBeenCalled();
            expect(normalize(2)).toBeNull();
            expect(warnSpy).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('were removed: [2]'));
        });

        it('multiple에서 순서를 유지하며 options에 없는 값만 경고하고 제거한다', () => {
            // given
            const { normalize } = setup(['A', 'B'], true);

            // then
            expect(normalize(['B', 'X', 'A', 'Y'])).toEqual(['B', 'A']);
            expect(warnSpy).toHaveBeenLastCalledWith(expect.stringContaining('were removed: ["X","Y"]'));
            expect(normalize(['X'])).toEqual([]);
            expect(normalize('A')).toEqual(['A']);
        });

        it('값이 null인 option이 있으면 single에서 null을 emptyValue로 바꾸지 않는다', () => {
            expect(setup([null, 'A'], false, '').normalize(null)).toBeNull();
        });

        it.each([null, undefined])('%s는 경고 없이 emptyValue가 된다', (value) => {
            expect(setup(['A']).normalize(value)).toBeNull();
            expect(setup(['A'], true).normalize(value)).toEqual([]);
            expect(setup(['A'], false, 'none').normalize(value)).toBe('none');
            expect(warnSpy).not.toHaveBeenCalled();
        });

        it('emptyValue는 options에 없어도 경고하지 않는다', () => {
            expect(setup(['A'], false, '').normalize('')).toBe('');
            expect(setup(['A'], true, ['none']).normalize(['none'])).toEqual(['none']);
            expect(warnSpy).not.toHaveBeenCalled();
        });

        it('options가 비어 있으면 불러오는 중일 수 있어 정리하지 않는다', () => {
            expect(setup([]).normalize('A')).toBe('A');
            expect(setup([], true).normalize('A')).toEqual(['A']);
            expect(warnSpy).not.toHaveBeenCalled();
        });
    });

    describe('toggleOptionValue', () => {
        it('선택은 중복 없이 뒤에 추가하고, 해제는 같은 값을 제거한다', () => {
            const { toggleOptionValue } = useInputOption(ref([]), ref(''), ref(''), ref(true));

            expect(toggleOptionValue([{ id: 1 }], { id: 2 }, true)).toEqual([{ id: 1 }, { id: 2 }]);
            expect(toggleOptionValue([{ id: 1 }], { id: 1 }, true)).toEqual([{ id: 1 }]);
            expect(toggleOptionValue([{ id: 1 }, { id: 2 }], { id: 1 }, false)).toEqual([{ id: 2 }]);
        });
    });

    describe('getSubmitValues', () => {
        it('선택된 값을 배열로 반환하고, 빈 값은 제외한다', () => {
            const options = ref(['A', 'B']);
            const single = useInputOption(options, ref(''), ref(''));
            const multi = useInputOption(options, ref(''), ref(''), ref(true));

            expect(single.getSubmitValues('A')).toEqual(['A']);
            expect(single.getSubmitValues(null)).toEqual([]);
            expect(multi.getSubmitValues(['B', 'A'])).toEqual(['B', 'A']);
            expect(multi.getSubmitValues([])).toEqual([]);
        });

        it('options가 비어 있으면 emptyValue가 아닌 값을 그대로 반환한다', () => {
            const { getSubmitValues } = useInputOption(ref([]), ref(''), ref(''), ref(false), ref('none'));

            expect(getSubmitValues('A')).toEqual(['A']);
            expect(getSubmitValues('none')).toEqual([]);
        });
    });
});
