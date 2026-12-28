import { effectScope, ref } from 'vue';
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

    it('바로 맞추고, 브라우저가 checked를 되돌려도 다음 task에서 다시 맞춘다', () => {
        const inputs = [document.createElement('input'), document.createElement('input')];
        inputs.forEach((input) => (input.type = 'checkbox'));
        const states = ref([true, false]);
        scope.run(() =>
            useNativeChecked(
                () => inputs,
                () => states.value,
            ),
        );
        expect(inputs.map((input) => input.checked)).toEqual([true, false]);

        states.value = [false, true];
        expect(inputs.map((input) => input.checked)).toEqual([false, true]);

        inputs[0].checked = true;
        inputs[1].checked = false;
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
