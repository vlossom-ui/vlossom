<template>
    <vs-tooltip :color-scheme placement="left">
        <vs-table-viewer-copy-button ref="copyButton" :value :label />
        <template #tooltip>{{ copyButtonRef?.isCopied ? 'Copied' : label }}</template>
    </vs-tooltip>
</template>

<script lang="ts">
import { defineComponent, useTemplateRef } from 'vue';
import { getColorSchemeProps, VsTooltip } from 'vlossom';
import VsTableViewerCopyButton from './VsTableViewerCopyButton.vue';

export default defineComponent({
    name: 'VsTableViewerRowCopyButton',
    components: { VsTableViewerCopyButton, VsTooltip },
    props: {
        ...getColorSchemeProps(),
        value: { required: true },
    },
    setup() {
        const copyButtonRef = useTemplateRef<InstanceType<typeof VsTableViewerCopyButton>>('copyButton');

        return { copyButtonRef, label: 'Copy row' };
    },
});
</script>
