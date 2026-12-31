import { toValue } from 'vue';
import type { MaybeRefOrGetter, Ref } from 'vue';
import { useNativeSync } from '@/composables/input/native-sync-composable';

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

    useNativeSync([checked], () => {
        // change 핸들러의 FormData가 새 값이도록 바로 맞추고,
        // 브라우저가 preventDefault된 click의 checked를 되돌리므로 다음 task에서 다시 맞춘다
        syncNativeChecked();
        setTimeout(syncNativeChecked);
    });
}
