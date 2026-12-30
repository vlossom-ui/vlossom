import { watch } from 'vue';

export function useNativeChecked(
    getInputs: () => (HTMLInputElement | null | undefined)[],
    getCheckedStates: () => boolean[],
) {
    function syncNativeChecked() {
        const inputs = getInputs();
        getCheckedStates().forEach((checked, index) => {
            const input = inputs[index];
            if (input) {
                input.checked = checked;
            }
        });
    }

    watch(
        getCheckedStates,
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
