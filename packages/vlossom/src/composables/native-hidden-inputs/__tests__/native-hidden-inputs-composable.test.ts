import { effectScope, ref, type Ref } from 'vue';
import { describe, expect, it } from 'vitest';
import { useNativeHiddenInputs } from './../native-hidden-inputs-composable';

describe('useNativeHiddenInputs', () => {
    it('값, name, disabled가 바뀌는 즉시 값마다 hidden input 하나를 만든다', () => {
        const form = document.createElement('form');
        const name = ref('f');
        const values: Ref<unknown[]> = ref(['a', { id: 1 }]);
        const disabled = ref(false);
        effectScope().run(() => useNativeHiddenInputs(ref(form), name, values, disabled));
        const entries = () => [...new FormData(form).entries()];
        expect(entries()).toEqual([
            ['f', 'a'],
            ['f', '{"id":1}'],
        ]);

        values.value = ['b'];
        expect(entries()).toEqual([['f', 'b']]);

        disabled.value = true;
        expect(entries()).toEqual([]);

        name.value = '';
        expect(form.children).toHaveLength(0);
    });
});
