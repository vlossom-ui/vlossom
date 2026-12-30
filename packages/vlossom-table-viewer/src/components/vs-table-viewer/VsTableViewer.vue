<template>
    <div :class="['vs-table-viewer', colorSchemeClass]" :style="{ ...styleSetVariables, ...componentInlineStyle }">
        {{ value }}
    </div>
</template>

<script lang="ts">
import { defineComponent, toRefs } from 'vue';
import { getColorSchemeProps, getStyleSetProps, useColorScheme, useStyleSet } from 'vlossom';

import type { VsTableViewerStyleSet } from './types';

const componentName = 'VsTableViewer';

// TODO: 빌드와 배포 구성을 확인하기 위한 더미 컴포넌트. Vlossom 2 기준으로 구현해서 교체한다
export default defineComponent({
    name: componentName,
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
