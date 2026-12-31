<template>
    <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        :class="['vs-toast', colorSchemeClass, { 'vs-toast-primary': primary }]"
        :style="componentInlineStyle"
        @mouseenter="onMouseEnter"
        @mouseleave="onMouseLeave"
    >
        <slot />
        <vs-button
            class="vs-toast-close"
            :color-scheme="computedColorScheme"
            :primary
            :style-set="componentStyleSet.$closeButton"
            :aria-label="getMessage('VS_ARIA_TOAST_CLOSE')"
            ghost
            @click="$emit('close')"
        >
            <XIcon class="vs-toast-close-icon" />
        </vs-button>
    </div>
</template>

<script lang="ts">
import { computed, defineComponent, onBeforeUnmount, onMounted, ref, toRefs, type ComputedRef } from 'vue';
import { VsComponent } from '@/declaration';
import { useColorScheme, useMessages, useStyleSet } from '@/composables';
import { getColorSchemeProps, getStyleSetProps } from '@/props';
import type { VsToastStyleSet } from './types';

import { XIcon } from '@lucide/vue';
import VsButton from '@/components/vs-button/VsButton.vue';

const componentName = VsComponent.VsToast;
export default defineComponent({
    name: componentName,
    components: { VsButton, XIcon },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsToastStyleSet>(),
        autoClose: { type: Boolean, default: true },
        primary: { type: Boolean, default: true },
        timeout: { type: Number, default: 5000 },
    },
    emits: ['close'],
    setup(props, { emit }) {
        const { colorScheme, styleSet, autoClose, timeout } = toRefs(props);

        const { computedColorScheme, colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const holdToClose = ref(false);

        const baseStyleSet: ComputedRef<VsToastStyleSet> = computed(() => {
            return {
                $closeButton: {
                    $content: {
                        padding: '0',
                    },
                },
            };
        });

        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsToastStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
        );

        const { getMessage } = useMessages();
        let timer: any = null;

        function onMouseEnter() {
            if (autoClose.value) {
                holdToClose.value = true;
            }
        }

        function onMouseLeave() {
            if (holdToClose.value && timer === null) {
                emitClose();
            }
            holdToClose.value = false;
        }

        function emitClose() {
            emit('close');
            holdToClose.value = false;
        }

        onMounted(() => {
            if (autoClose.value && timeout.value) {
                timer = setTimeout(() => {
                    if (!holdToClose.value) {
                        emitClose();
                    }
                    clearTimeout(timer);
                    timer = null;
                }, timeout.value);
            }
        });

        onBeforeUnmount(() => {
            clearTimeout(timer);
            timer = null;
        });

        return {
            getMessage,
            computedColorScheme,
            colorSchemeClass,
            componentStyleSet,
            componentInlineStyle,
            onMouseEnter,
            onMouseLeave,
            holdToClose,
        };
    },
});
</script>

<style src="./VsToast.css" />
