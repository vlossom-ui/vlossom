import { onMounted, watch } from 'vue';
import { stringUtil } from '@/utils';

export function useNativeHiddenInputs(
    getContainer: () => HTMLElement | null | undefined,
    getName: () => string,
    getValues: () => unknown[],
    getDisabled: () => boolean,
) {
    // 값의 개수가 바뀌는 input은 렌더로 만들면 change 안에서 읽는 FormData에 늦어서 직접 만든다
    function syncHiddenInputs() {
        const name = getName();
        const inputs = (name ? getValues() : []).map((value) =>
            Object.assign(document.createElement('input'), {
                type: 'hidden',
                name,
                value: stringUtil.convertToString(value),
                disabled: getDisabled(),
            }),
        );
        getContainer()?.replaceChildren(...inputs);
    }

    watch([getName, getValues, getDisabled], syncHiddenInputs, { flush: 'sync' });
    onMounted(syncHiddenInputs);
}
