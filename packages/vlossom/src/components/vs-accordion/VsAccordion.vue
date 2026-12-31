<template>
    <vs-responsive
        :class="['vs-accordion', colorSchemeClass, classObj, { 'vs-accordion-open': isOpen }]"
        :width
        :grid
        :style="{ ...styleSetVariables, ...componentInlineStyle }"
    >
        <div
            role="button"
            :id="titleId"
            :class="['vs-accordion-title', { 'vs-focus-visible': !disabled }]"
            :style="componentStyleSet.$title"
            :tabindex="disabled ? -1 : 0"
            :aria-expanded="isOpen"
            :aria-controls="contentId"
            :aria-disabled="disabled || undefined"
            @click.stop="toggle"
            @keydown.enter.self.prevent.stop="toggle"
            @keydown.space.self.prevent.stop="toggle"
        >
            <slot name="title" />
        </div>
        <vs-expandable
            role="region"
            :id="contentId"
            :aria-labelledby="titleId"
            :open="isOpen"
            :size
            :style-set="componentStyleSet.$content"
        >
            <slot />
        </vs-expandable>
    </vs-responsive>
</template>

<script lang="ts">
import { computed, defineComponent, ref, toRefs, useId, watch, type ComputedRef, type PropType } from 'vue';
import { getColorSchemeProps, getResponsiveProps, getStyleSetProps } from '@/props';
import { VsComponent, type Size } from '@/declaration';
import { useColorScheme, useSizeClass, useStyleSet } from '@/composables';
import type { VsAccordionStyleSet } from './types';

import VsResponsive from '@/components/vs-responsive/VsResponsive.vue';
import VsExpandable from '@/components/vs-expandable/VsExpandable.vue';

const componentName = VsComponent.VsAccordion;
export default defineComponent({
    name: componentName,
    components: { VsResponsive, VsExpandable },
    props: {
        ...getColorSchemeProps(),
        ...getResponsiveProps(),
        ...getStyleSetProps<VsAccordionStyleSet>(),
        disabled: { type: Boolean, default: false },
        open: { type: Boolean, default: false },
        primary: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },

        // v-model
        modelValue: { type: Boolean, default: false },
    },
    emits: ['update:modelValue', 'toggle'],
    // expose: ['toggle'],
    setup(props, { emit }) {
        const { colorScheme, styleSet, open, modelValue, disabled, primary, size } = toRefs(props);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsAccordionStyleSet>(
            componentName,
            styleSet,
        );

        const isOpen = ref(open.value || modelValue.value);
        const baseId = useId();
        const titleId = `${baseId}-title`;
        const contentId = `${baseId}-content`;

        const { sizeClass } = useSizeClass(size);

        const classObj: ComputedRef<Record<string, boolean>> = computed(() => ({
            'vs-disabled': disabled.value,
            'vs-primary': primary.value,
            [sizeClass.value]: !!sizeClass.value,
        }));

        function toggle() {
            if (disabled.value) {
                return;
            }
            isOpen.value = !isOpen.value;
        }

        watch(modelValue, (o) => {
            isOpen.value = o;
        });

        watch(isOpen, (o) => {
            emit('update:modelValue', o);
            emit('toggle', o);
        });

        return {
            colorSchemeClass,
            styleSetVariables,
            componentStyleSet,
            componentInlineStyle,
            isOpen,
            classObj,
            toggle,
            titleId,
            contentId,
        };
    },
});
</script>

<style src="./VsAccordion.css" />
