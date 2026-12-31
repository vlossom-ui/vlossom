import type { Ref } from 'vue';
import { useNativeSync } from '@/composables/input/native-sync-composable';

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

    useNativeSync([inputRef, files], syncNativeFiles);

    return { syncNativeFiles };
}
