<template>
    <div :class="['vs-message', 'vs-cs-default', stateClasses]" :style="componentInlineStyle" :role="ariaRole">
        <component class="vs-message-icon" aria-hidden="true" :is="icon" />
        <span class="vs-message-text">{{ text }}</span>
    </div>
</template>

<script lang="ts">
import { computed, defineComponent, toRefs, type Component, type ComputedRef, type PropType } from 'vue';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, MessageSquareIcon, TriangleAlertIcon } from '@lucide/vue';
import { VsComponent, type UIState } from '@/declaration';
import { getStyleSetProps } from '@/props';
import { useStateClass, useStyleSet } from '@/composables';
import type { VsMessageStyleSet } from './types';

const componentName = VsComponent.VsMessage;
export default defineComponent({
    name: componentName,
    props: {
        ...getStyleSetProps<VsMessageStyleSet>(),
        state: {
            type: String as PropType<UIState>,
            default: 'idle',
        },
        text: { type: String, default: '' },
    },
    setup(props) {
        const { state, styleSet } = toRefs(props);

        const { stateClasses } = useStateClass(state);

        const { componentInlineStyle } = useStyleSet<VsMessageStyleSet>(componentName, styleSet);

        const icon: ComputedRef<Component> = computed(() => {
            const iconMap: Record<UIState, Component> = {
                idle: MessageSquareIcon,
                info: InfoIcon,
                success: CircleCheckIcon,
                warning: TriangleAlertIcon,
                error: CircleAlertIcon,
            };

            return iconMap[state.value];
        });

        const ariaRole = computed(() => (state.value === 'error' || state.value === 'warning' ? 'alert' : 'status'));

        return { stateClasses, icon, ariaRole, componentInlineStyle };
    },
});
</script>

<style src="./VsMessage.css" />
