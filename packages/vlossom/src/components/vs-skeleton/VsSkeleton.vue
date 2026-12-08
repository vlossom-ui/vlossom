<template>
    <div :class="['vs-skeleton', colorSchemeClass]" :style="componentInlineStyle" aria-hidden="true">
        <div class="vs-skeleton-bg" :style="componentStyleSet.$background" />
        <div class="vs-skeleton-content" :style="componentStyleSet.$content">
            <slot />
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, toRefs } from 'vue';
import { VsComponent } from '@/declaration';
import { getColorSchemeProps, getStyleSetProps } from '@/props';
import { useColorScheme, useStyleSet } from '@/composables';
import type { VsSkeletonStyleSet } from './types';

const componentName = VsComponent.VsSkeleton;
export default defineComponent({
    name: componentName,
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsSkeletonStyleSet>(),
    },
    setup(props) {
        const { colorScheme, styleSet } = toRefs(props);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsSkeletonStyleSet>(componentName, styleSet);

        return {
            colorSchemeClass,
            componentStyleSet,
            componentInlineStyle,
        };
    },
});
</script>

<style src="./VsSkeleton.css" />
