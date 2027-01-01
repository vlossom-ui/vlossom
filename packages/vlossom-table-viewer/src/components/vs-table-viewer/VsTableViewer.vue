<template>
    <div :class="['vs-table-viewer', colorSchemeClass]" :style="{ ...styleSetVariables, ...componentInlineStyle }">
        <vs-table-viewer-node :value />
    </div>
</template>

<script lang="ts">
import {
    computed,
    defineComponent,
    onBeforeUpdate,
    provide,
    ref,
    shallowReactive,
    shallowRef,
    toRefs,
    type PropType,
    type SlotsType,
} from 'vue';
import { getColorSchemeProps, getStyleSetProps, useColorScheme, useStyleSet } from 'vlossom';

import { createOptionResolver } from '@/utils/option-util';
import { TABLE_VIEWER_CONTEXT } from './constants';
import type {
    TableState,
    VsTableViewerOption,
    VsTableViewerPathArgs,
    VsTableViewerSlots,
    VsTableViewerStyleSet,
} from './types';
import VsTableViewerNode from './VsTableViewerNode.vue';

const componentName = 'VsTableViewer';

export default defineComponent({
    name: componentName,
    components: { VsTableViewerNode },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsTableViewerStyleSet>(),
        nestedShowMore: { type: Number, default: 10 },
        openDepth: { type: Number, default: 5 },
        options: { type: Array as PropType<VsTableViewerOption[]>, default: () => [] },
        showMore: { type: Number, default: 300 },
        value: { required: true },
    },
    slots: Object as SlotsType<{ toolbar: VsTableViewerPathArgs; actions: VsTableViewerPathArgs }>,
    setup(props, { slots }) {
        const { colorScheme, styleSet, nestedShowMore, openDepth, options, showMore } = toRefs(props);

        const { colorSchemeClass, computedColorScheme } = useColorScheme(componentName, colorScheme);

        const baseStyleSet = ref<VsTableViewerStyleSet>({ $search: { width: '15rem' } });
        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsTableViewerStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
        );

        // slots는 반응형이 아니라서, 조건에 따라 slot이 바뀌면 중첩 표까지 알려 줘야 한다
        const toolbar = shallowRef<VsTableViewerSlots['toolbar']>(slots.toolbar);
        const actions = shallowRef<VsTableViewerSlots['actions']>(slots.actions);
        onBeforeUpdate(() => {
            toolbar.value = slots.toolbar;
            actions.value = slots.actions;
        });

        const tables = shallowReactive(new Set<TableState>());

        const resolveOption = computed(() => createOptionResolver(options.value));
        provide(
            TABLE_VIEWER_CONTEXT,
            computed(() => ({
                colorScheme: computedColorScheme.value,
                resolveOption: resolveOption.value,
                openDepth: openDepth.value,
                showMore: showMore.value,
                nestedShowMore: nestedShowMore.value,
                slots: { toolbar: toolbar.value, actions: actions.value },
                tables,
                styleSet: componentStyleSet.value,
            })),
        );

        return { colorSchemeClass, styleSetVariables, componentInlineStyle };
    },
});
</script>

<style src="./VsTableViewer.css" />
