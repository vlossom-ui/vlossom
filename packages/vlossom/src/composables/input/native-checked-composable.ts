import { watch } from 'vue';

export function useNativeChecked(
    getInputs: () => (HTMLInputElement | null | undefined)[],
    getCheckedStates: () => boolean[],
) {
    watch(
        getCheckedStates,
        () => {
            // 브라우저는 preventDefault된 click의 checked를 dispatch가 끝난 뒤 되돌린다.
            // 렌더나 microtask에서 맞춘 값은 덮어써지므로 다음 task에서 맞춘다
            setTimeout(() => {
                const inputs = getInputs();
                getCheckedStates().forEach((checked, index) => {
                    const input = inputs[index];
                    if (input) {
                        input.checked = checked;
                    }
                });
            });
        },
        { immediate: true },
    );
}
