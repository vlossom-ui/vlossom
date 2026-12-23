import { effectScope, nextTick, ref } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNativeChecked } from '../native-checked-composable';

describe('useNativeChecked', () => {
    const scope = effectScope();

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('다음 task에서 checked를 최신 상태로 맞춘다', async () => {
        const inputs = [document.createElement('input'), document.createElement('input')];
        inputs.forEach((input) => (input.type = 'checkbox'));
        const states = ref([true, false]);
        scope.run(() =>
            useNativeChecked(
                () => inputs,
                () => states.value,
            ),
        );
        vi.runAllTimers();
        expect(inputs.map((input) => input.checked)).toEqual([true, false]);

        states.value = [false, true];
        await nextTick();
        expect(inputs.map((input) => input.checked)).toEqual([true, false]);

        vi.runAllTimers();
        expect(inputs.map((input) => input.checked)).toEqual([false, true]);
    });

    it('아직 없는 요소는 건너뛴다', () => {
        scope.run(() =>
            useNativeChecked(
                () => [null],
                () => [true],
            ),
        );
        expect(() => vi.runAllTimers()).not.toThrow();
    });
});
