<template>
    <vs-bar
        :tag
        :class="['vs-header', classObj]"
        :color-scheme="computedColorScheme"
        :style-set="componentStyleSet"
        :position
    >
        <slot />
    </vs-bar>
</template>

<script lang="ts">
import { computed, defineComponent, toRefs, type ComputedRef, inject, onBeforeUnmount, watchEffect } from 'vue';
import { useColorScheme, useLayoutChild, useStyleSet } from '@/composables';
import { VsComponent, LAYOUT_STORE_KEY, type BarLayout } from '@/declaration';
import { getColorSchemeProps, getLayoutProps, getPositionProps, getStyleSetProps } from '@/props';
import { objectUtil } from '@/utils';
import { LayoutStore } from '@/stores';
import type { VsHeaderStyleSet } from './types';

import VsBar from '@/components/vs-bar/VsBar.vue';

const componentName = VsComponent.VsHeader;
export default defineComponent({
    name: componentName,
    components: { VsBar },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsHeaderStyleSet>(),
        ...getPositionProps(),
        ...getLayoutProps(),
        height: { type: String },
        primary: { type: Boolean, default: false },
        tag: { type: String, default: 'header' },
    },
    setup(props) {
        const { colorScheme, styleSet, primary, position, height, layout } = toRefs(props);

        const { computedColorScheme } = useColorScheme(componentName, colorScheme);

        const isPositioned = computed(() => position.value && ['absolute', 'fixed', 'sticky'].includes(position.value));

        const baseStyleSet: ComputedRef<VsHeaderStyleSet> = computed(() => ({
            height: '3rem',
            zIndex: 'var(--vs-bar-z-index)',
            top: 0,
            left: 0,
        }));
        const additionalStyleSet: ComputedRef<Partial<VsHeaderStyleSet>> = computed(() => {
            return objectUtil.shake({
                height: height.value || undefined,
                position: position.value || undefined,
                ...(isPositioned.value ? {} : { top: 0, left: 0 }),
            });
        });
        const { componentStyleSet } = useStyleSet<VsHeaderStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
            additionalStyleSet,
        );

        const classObj: ComputedRef<Record<string, boolean>> = computed(() => ({
            'vs-primary': primary.value,
        }));

        const { isLayoutChild } = useLayoutChild(layout);

        const layoutStore = inject(LAYOUT_STORE_KEY, LayoutStore.getDefaultLayoutStore());
        watchEffect(() => {
            if (!isLayoutChild.value) {
                return;
            }
            const headerLayout: BarLayout = {
                position: position.value || 'relative',
                height: (componentStyleSet.value.height as string) || '3rem',
            };
            layoutStore.setHeader(headerLayout);
        });

        onBeforeUnmount(() => {
            if (isLayoutChild.value) {
                layoutStore.resetHeader();
            }
        });

        return { computedColorScheme, componentStyleSet, classObj, isLayoutChild, position };
    },
});
</script>
