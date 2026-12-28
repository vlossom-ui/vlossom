import { watch } from 'vue';

export function useNativeFiles(getInput: () => HTMLInputElement | null | undefined, getFiles: () => File[]) {
    function syncNativeFiles() {
        const input = getInput();
        // jsdom에는 DataTransfer가 없다
        if (!input || typeof DataTransfer === 'undefined') {
            return;
        }
        const files = getFiles();
        const current = Array.from(input.files ?? []);
        if (current.length === files.length && current.every((file, index) => file === files[index])) {
            return;
        }
        const transfer = new DataTransfer();
        files.forEach((file) => transfer.items.add(file));
        input.files = transfer.files;
    }

    // useInput이 값을 쓴 직후 동기로 emit하는 change 안에서도 FormData가 새 값과 맞아야 한다
    watch([getInput, getFiles], syncNativeFiles, { flush: 'sync', immediate: true });

    return { syncNativeFiles };
}
