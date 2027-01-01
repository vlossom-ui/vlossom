import type { Ref } from 'vue';
import { useNativeSync } from '@/composables/input/native-sync-composable';
import { stringUtil } from '@/utils';

export function useNativeHiddenInputs(
    containerRef: Readonly<Ref<HTMLElement | null | undefined>>,
    name: Readonly<Ref<string>>,
    submitValues: Readonly<Ref<unknown[]>>,
    disabled: Readonly<Ref<boolean>>,
) {
    // 값의 개수가 바뀌는 input은 렌더로 만들면 change 안에서 읽는 FormData에 늦어서 직접 만든다
    function syncHiddenInputs() {
        const inputs = (name.value ? submitValues.value : []).map((value) =>
            Object.assign(document.createElement('input'), {
                type: 'hidden',
                name: name.value,
                value: stringUtil.convertToString(value),
                disabled: disabled.value,
            }),
        );
        containerRef.value?.replaceChildren(...inputs);
    }

    useNativeSync([containerRef, name, submitValues, disabled], syncHiddenInputs);
}
