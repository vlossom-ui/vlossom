import { onMounted, watch } from 'vue';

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

    onMounted(syncNativeFiles);
    watch(getFiles, syncNativeFiles, { flush: 'post' });

    return { syncNativeFiles };
}
