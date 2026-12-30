<template>
    <div :class="['vs-table-viewer', colorSchemeClass]" :style="{ ...styleSetVariables, ...componentInlineStyle }">
        <vs-table-viewer-node :value />
    </div>
</template>

<script lang="ts">
import { computed, defineComponent, provide, toRefs, type PropType } from 'vue';
import { getColorSchemeProps, getStyleSetProps, useColorScheme, useStyleSet } from 'vlossom';

import { createOptionResolver } from '@/utils/option-util';
import { TABLE_VIEWER_CONTEXT } from './constants';
import type { VsTableViewerOption, VsTableViewerStyleSet } from './types';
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
    setup(props) {
        const { colorScheme, styleSet, nestedShowMore, openDepth, options, showMore } = toRefs(props);

        const { colorSchemeClass, computedColorScheme } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsTableViewerStyleSet>(
            componentName,
            styleSet,
        );

        const resolveOption = computed(() => createOptionResolver(options.value));
        provide(
            TABLE_VIEWER_CONTEXT,
            computed(() => ({
                colorScheme: computedColorScheme.value,
                resolveOption: resolveOption.value,
                openDepth: openDepth.value,
                showMore: showMore.value,
                nestedShowMore: nestedShowMore.value,
                styleSet: componentStyleSet.value,
            })),
        );

        return { colorSchemeClass, styleSetVariables, componentInlineStyle };
    },
});
</script>

<style src="./VsTableViewer.css" />
