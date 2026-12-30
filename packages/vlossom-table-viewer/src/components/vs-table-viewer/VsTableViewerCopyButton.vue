<template>
    <button type="button" class="vs-table-viewer-copy" :aria-label="isCopied ? 'Copied' : 'Copy'" @click="copy">
        <Check v-if="isCopied" aria-hidden="true" />
        <Copy v-else aria-hidden="true" />
    </button>
</template>

<script lang="ts">
import { defineComponent, onBeforeUnmount, ref } from 'vue';
import { Check, Copy } from '@lucide/vue';
import { clipboardUtil } from 'vlossom';
import { toText } from '@/utils/text-util';

const COPIED_DURATION = 1500;

export default defineComponent({
    name: 'VsTableViewerCopyButton',
    components: { Check, Copy },
    props: {
        value: { required: true },
    },
    setup(props) {
        const isCopied = ref(false);
        let timer: ReturnType<typeof setTimeout> | undefined;

        async function copy() {
            if (!(await clipboardUtil.copy(toText(props.value, 2)))) {
                return;
            }
            isCopied.value = true;
            clearTimeout(timer);
            timer = setTimeout(() => {
                isCopied.value = false;
            }, COPIED_DURATION);
        }

        onBeforeUnmount(() => clearTimeout(timer));

        return { isCopied, copy };
    },
});
</script>
