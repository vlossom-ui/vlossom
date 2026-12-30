import { watch } from 'vue';
import type { Ref } from 'vue';

export function useNativeFiles(
    inputRef: Readonly<Ref<HTMLInputElement | null | undefined>>,
    files: Readonly<Ref<File[]>>,
) {
    function syncNativeFiles() {
        const input = inputRef.value;
        // jsdom에는 DataTransfer가 없다
        if (!input || typeof DataTransfer === 'undefined') {
            return;
        }
        const current = Array.from(input.files ?? []);
        if (current.length === files.value.length && current.every((file, index) => file === files.value[index])) {
            return;
        }
        const transfer = new DataTransfer();
        files.value.forEach((file) => transfer.items.add(file));
        input.files = transfer.files;
    }

    // useInput이 값을 쓴 직후 동기로 emit하는 change 안에서도 FormData가 새 값과 맞아야 한다
    watch([inputRef, files], syncNativeFiles, { flush: 'sync', immediate: true });

    return { syncNativeFiles };
}
