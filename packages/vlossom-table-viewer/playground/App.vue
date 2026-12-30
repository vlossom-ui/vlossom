<template>
    <vs-table-viewer :value />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { VsTableViewer } from '@/index';

export default defineComponent({
    components: { VsTableViewer },
    setup() {
        const value = [
            { key: 'US', count: 1 },
            { key: 'EN', count: 0 },
        ];

        return { value };
    },
});
</script>
