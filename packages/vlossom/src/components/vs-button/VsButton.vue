<template>
    <button
        ref="buttonRef"
        :type
        :class="['vs-button', colorSchemeClass, classObj]"
        :style="{ ...styleSetVariables, ...componentInlineStyle }"
        :disabled
        :tabindex="computedTabindex"
    >
        <div v-if="loading" class="vs-button-loading">
            <vs-loading :color-scheme :style-set="componentStyleSet.$loading" />
        </div>
        <div class="vs-button-content" :style="componentStyleSet.$content">
            <slot />
        </div>
    </button>
</template>

<script lang="ts">
import { computed, defineComponent, toRefs, useTemplateRef, watch, type ComputedRef, type TemplateRef } from 'vue';
import { VsComponent } from '@/declaration';
import { useColorScheme, useSizeClass, useStyleSet } from '@/composables';
import { getButtonProps, getColorSchemeProps, getStyleSetProps } from '@/props';
import type { VsButtonStyleSet } from './types';

import VsLoading from '@/components/vs-loading/VsLoading.vue';

const componentName = VsComponent.VsButton;
export default defineComponent({
    name: componentName,
    components: { VsLoading },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsButtonStyleSet>(),
        ...getButtonProps(),
    },
    setup(props) {
        const { colorScheme, styleSet, circle, disabled, ghost, loading, outline, primary, responsive, size } =
            toRefs(props);

        const buttonRef: TemplateRef<HTMLButtonElement> = useTemplateRef('buttonRef');

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const baseStyleSet: ComputedRef<VsButtonStyleSet> = computed(() => {
            return {
                $loading: {
                    $barColor: primary.value ? 'var(--vs-cs-text-primary)' : undefined,
                    width: '30%',
                    height: '60%',
                },
            };
        });
        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsButtonStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
        );

        const { sizeClass } = useSizeClass(size);

        const classObj: ComputedRef<Record<string, boolean>> = computed(() => ({
            'vs-focus-visible': !disabled.value && !loading.value,
            'vs-circle': circle.value,
            'vs-disabled': disabled.value,
            'vs-ghost': ghost.value,
            'vs-loading-state': loading.value,
            'vs-outline': outline.value,
            'vs-primary': primary.value,
            'vs-button-responsive': responsive.value,
            [sizeClass.value]: !!sizeClass.value,
        }));

        const computedTabindex = computed(() => (disabled.value || loading.value ? -1 : 0));

        watch(loading, () => {
            // focus 상태일 때 loading이 true가 되어도 focus가 유지되는 버그 해결
            if (buttonRef.value && loading.value) {
                buttonRef.value.blur();
            }
        });

        return {
            colorSchemeClass,
            styleSetVariables,
            componentInlineStyle,
            classObj,
            computedTabindex,
            buttonRef,
            componentStyleSet,
        };
    },
});
</script>

<style src="./VsButton.css" />
