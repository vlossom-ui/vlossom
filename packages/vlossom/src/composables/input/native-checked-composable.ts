import { toValue, watch } from 'vue';
import type { MaybeRefOrGetter, Ref } from 'vue';

type CheckableInput = HTMLInputElement | null | undefined;

export function useNativeChecked(
    // 옵션 목록의 input은 렌더마다 달라질 수 있어서, 맞추는 시점에 다시 찾도록 getter도 받는다
    inputs: MaybeRefOrGetter<CheckableInput | CheckableInput[]>,
    checked: Readonly<Ref<boolean | boolean[]>>,
) {
    function syncNativeChecked() {
        const elements = [toValue(inputs)].flat();
        [checked.value].flat().forEach((isChecked, index) => {
            const element = elements[index];
            if (element) {
                element.checked = isChecked;
            }
        });
    }

    watch(
        checked,
        () => {
            // useInput이 값을 쓴 직후 동기로 emit하는 change 안에서도 FormData가 새 값과 맞아야 한다
            syncNativeChecked();
            // 브라우저는 preventDefault된 click의 checked를 dispatch가 끝난 뒤 되돌린다.
            // 렌더나 microtask에서 맞춘 값은 덮어써지므로 다음 task에서 다시 맞춘다
            setTimeout(syncNativeChecked);
        },
        { flush: 'sync', immediate: true },
    );
}
