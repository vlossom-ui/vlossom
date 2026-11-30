<template>
    <div
        ref="triggerRef"
        :class="['vs-select-trigger', stateBoxClasses, triggerClassObj]"
        :style="componentInlineStyle"
        :aria-busy="loading || undefined"
        tabindex="0"
        @focus="$emit('focus', $event)"
        @blur="$emit('blur', $event)"
        @click="$emit('click')"
    >
        <div class="vs-select-value">
            <template v-if="isEmpty">
                <span class="vs-select-placeholder">{{ placeholder }}</span>
            </template>
            <template v-else-if="multiple">
                <template v-if="collapseChips && selectedOptions.length > 1">
                    <vs-chip
                        :color-scheme
                        :closable="closableChips && !loading && !disabled && !readonly"
                        :style-set="chipStyleSet"
                        size="xs"
                        @close="$emit('deselect', selectedOptions[0].id)"
                    >
                        {{ selectedOptions[0].label }}
                    </vs-chip>
                    <span class="vs-select-collapsed-count">+{{ selectedOptions.length - 1 }}</span>
                </template>
                <template v-else>
                    <vs-chip
                        v-for="option in selectedOptions"
                        :key="option.id"
                        :color-scheme
                        :closable="closableChips && !loading && !disabled && !readonly"
                        :style-set="chipStyleSet"
                        size="xs"
                        @close="$emit('deselect', option.id)"
                    >
                        {{ option.label }}
                    </vs-chip>
                </template>
            </template>
            <template v-else>
                {{ displayLabel }}
            </template>
        </div>
        <button
            v-if="renderClearButton"
            type="button"
            class="vs-select-clear-button"
            :aria-label="formatMessage(optionMessages.VS_ARIA_SELECT_CLEAR)"
            @click.stop="$emit('clear')"
        >
            <XIcon class="vs-select-clear-icon" />
        </button>
        <vs-loading v-if="loading" class="vs-select-loading" :color-scheme :style-set="componentStyleSet.$loading" />
        <div v-else :class="['vs-select-icon', { 'vs-select-icon-open': isOpen }]">
            <ChevronDownIcon color="gray" />
        </div>
    </div>
</template>

<script lang="ts">
import { computed, defineComponent, toRefs, useTemplateRef, type PropType, type TemplateRef } from 'vue';
import { VsComponent, type ColorScheme, type OptionItem, type UIState } from '@/declaration';
import { useStateClass, useStyleSet, useMessages } from '@/composables';
import type { VsSelectStyleSet } from './types';
import type { VsChipStyleSet } from '@/components/vs-chip/types';

import { ChevronDownIcon, XIcon } from '@lucide/vue';
import VsChip from '@/components/vs-chip/VsChip.vue';
import VsLoading from '@/components/vs-loading/VsLoading.vue';

export default defineComponent({
    name: 'VsSelectTrigger',
    components: { VsChip, VsLoading, ChevronDownIcon, XIcon },
    props: {
        styleSet: { type: Object as PropType<VsSelectStyleSet> },
        colorScheme: { type: String as PropType<ColorScheme> },
        collapseChips: { type: Boolean, default: false },
        closableChips: { type: Boolean, default: false },
        disabled: { type: Boolean, default: false },
        isEmpty: { type: Boolean, default: false },
        isOpen: { type: Boolean, default: false },
        loading: { type: Boolean, default: false },
        multiple: { type: Boolean, default: false },
        noClear: { type: Boolean, default: false },
        placeholder: { type: String, default: '' },
        readonly: { type: Boolean, default: false },
        selectedOptions: {
            type: Array as PropType<OptionItem[]>,
            default: () => [],
        },
        state: { type: String as PropType<UIState>, default: 'idle' },
    },
    emits: ['click', 'deselect', 'clear', 'focus', 'blur'],
    setup(props) {
        const { optionMessages, formatMessage } = useMessages();
        const { isEmpty, selectedOptions, state, noClear, disabled, readonly, loading, styleSet } = toRefs(props);

        const triggerRef: TemplateRef<HTMLElement> = useTemplateRef('triggerRef');

        const { stateBoxClasses } = useStateClass(state);

        const { componentInlineStyle, componentStyleSet } = useStyleSet<VsSelectStyleSet>(
            VsComponent.VsSelect,
            styleSet,
        );

        const chipStyleSet = computed<VsChipStyleSet>(() => ({
            $height: 'var(--vs-select-chip-height)',
            ...componentStyleSet.value.$chip,
        }));

        const renderClearButton = computed(
            () => !noClear.value && !readonly.value && !disabled.value && !loading.value && !isEmpty.value,
        );

        const triggerClassObj = computed(() => ({
            'vs-focusable': !disabled.value && !readonly.value,
            'vs-focus-within': !disabled.value && !readonly.value,
            'vs-loading-state': loading.value,
        }));

        const displayLabel = computed(() => {
            if (isEmpty.value) {
                return '';
            }

            return selectedOptions.value[0]?.label ?? '';
        });

        function focus() {
            triggerRef.value?.focus();
        }

        function blur() {
            triggerRef.value?.blur();
        }

        return {
            triggerRef,
            stateBoxClasses,
            renderClearButton,
            displayLabel,
            triggerClassObj,
            componentStyleSet,
            chipStyleSet,
            optionMessages,
            formatMessage,
            componentInlineStyle,
            focus,
            blur,
        };
    },
});
</script>
