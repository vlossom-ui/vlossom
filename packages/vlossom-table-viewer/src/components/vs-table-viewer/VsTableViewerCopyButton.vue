<template>
    <vs-tooltip :color-scheme :placement :enter-delay="300">
        <button type="button" class="vs-tv-copy" :aria-label="tooltip" @click="copy">
            <Check v-if="isCopied" aria-hidden="true" />
            <Copy v-else aria-hidden="true" />
        </button>
        <template #tooltip>{{ tooltip }}</template>
    </vs-tooltip>
</template>

<script lang="ts">
import { computed, defineComponent, onBeforeUnmount, ref, toRefs, type PropType } from 'vue';
import { Check, Copy } from '@lucide/vue';
import { clipboardUtil, getColorSchemeProps, VsTooltip, type Placement } from 'vlossom';
import { toText } from '@/utils/text-util';

const COPIED_DURATION = 1500;

export default defineComponent({
    name: 'VsTableViewerCopyButton',
    components: { Check, Copy, VsTooltip },
    props: {
        ...getColorSchemeProps(),
        label: { type: String, default: 'Copy' },
        placement: { type: String as PropType<Placement>, default: 'top' },
        value: { required: true },
    },
    setup(props) {
        const { label, value } = toRefs(props);

        const isCopied = ref(false);
        const tooltip = computed(() => (isCopied.value ? 'Copied' : label.value));
        let timer: ReturnType<typeof setTimeout> | undefined;

        async function copy() {
            if (!(await clipboardUtil.copy(toText(value.value, 2)))) {
                return;
            }
            isCopied.value = true;
            clearTimeout(timer);
            timer = setTimeout(() => {
                isCopied.value = false;
            }, COPIED_DURATION);
        }

        onBeforeUnmount(() => clearTimeout(timer));

        return { isCopied, tooltip, copy };
    },
});
</script>
