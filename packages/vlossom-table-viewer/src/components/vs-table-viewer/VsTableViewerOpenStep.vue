<template>
    <vs-tooltip v-for="{ label, icon, disabled, step } in buttons" :key="label" :color-scheme :enter-delay="300">
        <!-- disabled로 막으면 마지막 단계에서 버튼이 포커스를 잃는다 -->
        <button type="button" class="vs-tv-open-step" :aria-label="label" :aria-disabled="disabled" @click="step">
            <component :is="icon" aria-hidden="true" />
        </button>
        <template #tooltip>{{ label }}</template>
    </vs-tooltip>
</template>

<script lang="ts">
import { computed, defineComponent, inject, toRefs, type PropType } from 'vue';
import { ListChevronsDownUp, ListChevronsUpDown } from '@lucide/vue';
import { getColorSchemeProps, VsTooltip } from 'vlossom';
import { TABLE_VIEWER_CONTEXT } from './constants';

export default defineComponent({
    name: 'VsTableViewerOpenStep',
    components: { VsTooltip },
    props: {
        ...getColorSchemeProps(),
        path: { type: Array as PropType<string[]>, required: true },
    },
    setup(props) {
        const { path } = toRefs(props);

        const context = inject(TABLE_VIEWER_CONTEXT)!;

        // 접힌 표의 안쪽은 그리지 않으므로 화면에 있는 표만 들어 있다
        const tables = computed(() =>
            [...context.value.tables].filter((table) =>
                path.value.every((segment, index) => table.path.value[index] === segment),
            ),
        );
        const closedTables = computed(() => tables.value.filter(({ isOpen }) => !isOpen.value));
        const openNestedTables = computed(() =>
            tables.value.filter((table) => table.isOpen.value && table.path.value.length > path.value.length),
        );

        function setOpenLevel(level: number) {
            tables.value.forEach(({ openLevel }) => {
                openLevel.value = level;
            });
        }

        function expand() {
            const targets = closedTables.value;
            if (targets.length === 0) {
                return;
            }
            const minDepth = targets.reduce((min, { depth }) => Math.min(min, depth.value), Infinity);
            setOpenLevel(minDepth + 1);
            targets.forEach(({ depth, isOpen }) => {
                if (depth.value === minDepth) {
                    isOpen.value = true;
                }
            });
        }

        function collapse() {
            const targets = openNestedTables.value;
            if (targets.length === 0) {
                return;
            }
            const maxDepth = targets.reduce((max, { depth }) => Math.max(max, depth.value), 0);
            setOpenLevel(maxDepth);
            targets.forEach(({ depth, isOpen }) => {
                if (depth.value === maxDepth) {
                    isOpen.value = false;
                }
            });
        }

        const buttons = computed(() => [
            {
                label: 'Expand one level',
                icon: ListChevronsUpDown,
                disabled: closedTables.value.length === 0,
                step: expand,
            },
            {
                label: 'Collapse one level',
                icon: ListChevronsDownUp,
                disabled: openNestedTables.value.length === 0,
                step: collapse,
            },
        ]);

        return { buttons };
    },
});
</script>
