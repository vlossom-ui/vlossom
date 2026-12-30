<template>
    <div :class="['vs-table-viewer', colorSchemeClass]" :style="{ ...styleSetVariables, ...componentInlineStyle }">
        <vs-table-viewer-node :value />
    </div>
</template>

<script lang="ts">
import { defineComponent, toRefs } from 'vue';
import { getColorSchemeProps, getStyleSetProps, useColorScheme, useStyleSet } from 'vlossom';

import type { VsTableViewerStyleSet } from './types';
import VsTableViewerNode from './VsTableViewerNode.vue';

const componentName = 'VsTableViewer';

export default defineComponent({
    name: componentName,
    components: { VsTableViewerNode },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsTableViewerStyleSet>(),
        value: { required: true },
    },
    setup(props) {
        const { colorScheme, styleSet } = toRefs(props);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { styleSetVariables, componentInlineStyle } = useStyleSet<VsTableViewerStyleSet>(componentName, styleSet);

        return { colorSchemeClass, styleSetVariables, componentInlineStyle };
    },
});
</script>

<style src="./VsTableViewer.css" />
