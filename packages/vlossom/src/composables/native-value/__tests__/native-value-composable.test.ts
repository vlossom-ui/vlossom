import { effectScope, ref } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { useNativeValue } from './../native-value-composable';

describe('useNativeValue', () => {
    const input = document.createElement('input');

    afterEach(() => {
        input.remove();
    });

    function setup() {
        document.body.appendChild(input);
        const text = ref('a');
        const native = effectScope().run(() => useNativeValue(ref(input), text))!;
        return { text, ...native };
    }

    it('값이 바뀌는 즉시 value를 맞추고, focus 중에는 건드리지 않는다', () => {
        const { text } = setup();
        text.value = 'b';
        expect(input.value).toBe('b');

        input.focus();
        text.value = 'c';
        expect(input.value).toBe('b');
    });

    it('syncNativeValue는 값과 다른 텍스트를 되돌리고, 조합 중에는 건너뛴다', () => {
        const { syncNativeValue } = setup();
        input.value = 'typed';

        syncNativeValue(new InputEvent('input', { isComposing: true }));
        expect(input.value).toBe('typed');

        syncNativeValue(new InputEvent('input'));
        expect(input.value).toBe('a');
    });
});
