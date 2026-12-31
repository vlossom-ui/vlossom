<template>
    <vs-responsive class="vs-input-wrapper" v-shake="shake" :width :grid :style="componentInlineStyle">
        <component :is="groupLabel ? 'fieldset' : 'div'">
            <component
                v-if="!noLabel && (!!label || !!$slots.label)"
                class="vs-label"
                :is="groupLabel ? 'legend' : 'label'"
                :id="id ? `${id}-label` : undefined"
                :for="labelFor"
                :class="{ 'vs-disabled': disabled }"
                :style="componentStyleSet.$label"
            >
                <slot name="label">
                    <span>{{ label }}</span>
                </slot>
                <i v-if="required" class="vs-required-star vs-cs-red">*</i>
            </component>

            <slot />
        </component>

        <div
            v-if="!noMessages && messages.length > 0"
            :id="id ? `${id}-messages` : undefined"
            :class="['vs-messages', { 'vs-disabled': disabled }]"
            :style="componentStyleSet.$messages"
        >
            <slot name="messages">
                <vs-message
                    v-for="({ state, text }, index) in messages"
                    :key="`${text}-${index}`"
                    class="vs-input-wrapper-message"
                    :state
                    :text
                    :style-set="componentStyleSet.$message"
                />
            </slot>
        </div>
    </vs-responsive>
</template>

<script lang="ts">
import { computed, defineComponent, toRefs, type PropType } from 'vue';
import { VsComponent, type StateMessage, type UIState } from '@/declaration';
import { getInputWrapperProps, getResponsiveProps, getStyleSetProps } from '@/props';
import { useStyleSet } from '@/composables';
import { shake } from '@/directives';
import type { VsInputWrapperStyleSet } from './types';

import VsResponsive from '@/components/vs-responsive/VsResponsive.vue';
import VsMessage from '@/components/vs-message/VsMessage.vue';

const componentName = VsComponent.VsInputWrapper;
export default defineComponent({
    name: componentName,
    components: { VsResponsive, VsMessage },
    directives: { shake },
    props: {
        ...getResponsiveProps(),
        ...getInputWrapperProps(),
        ...getStyleSetProps<VsInputWrapperStyleSet>(),
        groupLabel: { type: Boolean, default: false },
        messages: {
            type: Array as PropType<StateMessage<UIState>[]>,
            default: () => [],
        },
        shake: { type: Boolean, default: false },
    },
    setup(props) {
        const { groupLabel, id, styleSet } = toRefs(props);

        const { componentStyleSet, componentInlineStyle } = useStyleSet(
            componentName,
            styleSet,
            computed(() => ({
                $message: { fontSize: '0.8rem' },
            })),
        );

        const labelFor = computed(() => (!groupLabel.value && id.value ? id.value : undefined));

        return { componentStyleSet, componentInlineStyle, labelFor };
    },
});
</script>

<style src="./VsInputWrapper.css" />
