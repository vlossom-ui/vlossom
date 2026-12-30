import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { computed, nextTick, ref } from 'vue';
import { useInputOption } from './../input-option-composable';
import { toggleOptionValue, useOptionNormalize } from './../option-normalize-composable';

function setup(initialValue: any, multiple = false) {
    const options = ref(['A', 'B', 'C']);
    const inputValue = ref(initialValue);
    const { sanitize } = useInputOption(options, ref(''), ref(''), ref(multiple));
    const { normalize, renormalizeOnOptionsChange } = useOptionNormalize('VsTest', options, ref(multiple), sanitize);
    const renormalize = vi.fn();
    renormalizeOnOptionsChange(
        computed(() => inputValue.value),
        renormalize,
    );
    return { options, normalize, renormalize };
}

describe('useOptionNormalize', () => {
    let warnSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('normalize', () => {
        it('options에 없는 값을 정리하며 Tried to set 경고를 낸다', () => {
            expect(setup(null).normalize('X')).toBeNull();
            expect(warnSpy).toHaveBeenLastCalledWith(expect.stringContaining('Tried to set "X"'));

            expect(setup([], true).normalize(['A', 'X'])).toEqual(['A']);
            expect(warnSpy).toHaveBeenLastCalledWith(expect.stringContaining('some values are not in options: ["X"]'));
        });

        it('정리할 값이 없으면 경고하지 않는다', () => {
            expect(setup(null).normalize('A')).toBe('A');
            expect(setup(null).normalize(null)).toBeNull();
            expect(warnSpy).not.toHaveBeenCalled();
        });
    });

    describe('renormalizeOnOptionsChange', () => {
        it('값이 새 options에 없으면 no longer in options 경고 후 정리된 값으로 재정규화를 부른다', async () => {
            // given
            const { options, renormalize } = setup('A');

            // when
            options.value = ['D'];
            await nextTick();

            // then
            expect(renormalize).toHaveBeenCalledExactlyOnceWith(null);
            expect(warnSpy).toHaveBeenCalledExactlyOnceWith(
                expect.stringContaining('Current value "A" is no longer in options'),
            );
        });

        it('multiple에서 새 options에 없는 값만 제거한다', async () => {
            // given
            const { options, renormalize } = setup(['A', 'B'], true);

            // when
            options.value = ['B', 'D'];
            await nextTick();

            // then
            expect(renormalize).toHaveBeenCalledExactlyOnceWith(['B']);
            expect(warnSpy).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('no longer in options: ["A"]'));
        });

        it('options가 비워지면 값을 그대로 두고 재정규화를 부른다', async () => {
            // given
            const { options, renormalize } = setup('A');

            // when
            options.value = [];
            await nextTick();

            // then
            expect(renormalize).toHaveBeenCalledExactlyOnceWith('A');
            expect(warnSpy).not.toHaveBeenCalled();
        });

        it('options의 내용이 같으면 재정규화하지 않는다', async () => {
            // given
            const { options, renormalize } = setup('A');

            // when
            options.value = ['A', 'B', 'C'];
            await nextTick();

            // then
            expect(renormalize).not.toHaveBeenCalled();
            expect(warnSpy).not.toHaveBeenCalled();
        });
    });
});

describe('toggleOptionValue', () => {
    it('선택은 중복 없이 뒤에 추가하고, 해제는 같은 값을 제거한다', () => {
        expect(toggleOptionValue([{ id: 1 }], { id: 2 }, true)).toEqual([{ id: 1 }, { id: 2 }]);
        expect(toggleOptionValue([{ id: 1 }], { id: 1 }, true)).toEqual([{ id: 1 }]);
        expect(toggleOptionValue([{ id: 1 }, { id: 2 }], { id: 1 }, false)).toEqual([{ id: 2 }]);
    });
});
