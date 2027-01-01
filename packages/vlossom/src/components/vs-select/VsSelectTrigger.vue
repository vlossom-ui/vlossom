<template>
    <div
        ref="triggerRef"
        :class="['vs-select-trigger', stateBoxClasses, triggerClassObj]"
        :style="componentInlineStyle"
        :aria-busy="loading || undefined"
        :tabindex="disabled ? -1 : 0"
        @focus="$emit('focus', $event)"
        @blur="$emit('blur', $event)"
        @click="$emit('click')"
    >
        <div class="vs-select-value">
            <template v-if="isEmpty">
                <span class="vs-select-placeholder">{{ placeholder }}</span>
            </template>
            <template v-else-if="$slots.selection">
                <slot
                    name="selection"
                    :selectedOptions="selectedOptions.map(getSlotProps)"
                    :multiple
                    :disabled
                    :readonly
                    :deselect="deselectOption"
                    :clear="clearSelection"
                />
            </template>
            <template v-else-if="multiple">
                <template v-if="noChip">
                    <template v-if="$slots['selected-option']">
                        <div v-for="option in visibleOptions" :key="option.id" class="vs-select-selected-option">
                            <slot name="selected-option" v-bind="getSlotProps(option)" />
                        </div>
                    </template>
                    <span v-else>{{ visibleOptions.map(({ label }) => label).join(', ') }}</span>
                </template>
                <template v-else>
                    <vs-chip
                        v-for="option in visibleOptions"
                        :key="option.id"
                        size="xs"
                        :color-scheme
                        :closable="closableChips && !loading && !disabled && !readonly"
                        :style-set="$slots['selected-option'] ? slotChipStyleSet : chipStyleSet"
                        @close="$emit('deselect', option.id)"
                    >
                        <slot name="selected-option" v-bind="getSlotProps(option)">{{ option.label }}</slot>
                    </vs-chip>
                </template>
                <span v-if="visibleOptions.length < selectedOptions.length" class="vs-select-collapsed-count">
                    +{{ selectedOptions.length - visibleOptions.length }}
                </span>
            </template>
            <template v-else-if="selectedOptions[0]">
                <slot name="selected-option" v-bind="getSlotProps(selectedOptions[0])">
                    {{ selectedOptions[0].label }}
                </slot>
            </template>
        </div>
        <button
            v-if="renderClearButton"
            type="button"
            class="vs-select-clear-button"
            :aria-label="getMessage('VS_ARIA_SELECT_CLEAR')"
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
import { computed, defineComponent, toRefs, useTemplateRef } from 'vue';
import type { ComputedRef, PropType, TemplateRef } from 'vue';
import { VsComponent, type ColorScheme, type OptionItem, type UIState } from '@/declaration';
import { useStateClass, useStyleSet, useMessages } from '@/composables';
import type { VsChipStyleSet } from '@/components/vs-chip/types';
import type { VsSelectStyleSet } from './types';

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
        noChip: { type: Boolean, default: false },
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
    setup(props, { emit }) {
        const { getMessage } = useMessages();
        const { collapseChips, isEmpty, state, noClear, disabled, readonly, loading, selectedOptions, styleSet } =
            toRefs(props);

        const triggerRef: TemplateRef<HTMLElement> = useTemplateRef('triggerRef');

        const { stateBoxClasses } = useStateClass(state);

        const { componentInlineStyle, componentStyleSet } = useStyleSet<VsSelectStyleSet>(
            VsComponent.VsSelect,
            styleSet,
        );

        const chipStyleSet: ComputedRef<VsChipStyleSet> = computed(() => ({
            $height: 'var(--vs-select-chip-height)',
            ...componentStyleSet.value.$chip,
        }));

        // slot 내용은 높이를 알 수 없어 칩이 내용만큼 늘어나야 한다. slot이 없을 때는 기존 고정 높이를 유지한다
        const slotChipStyleSet: ComputedRef<VsChipStyleSet> = computed(() => ({
            height: 'auto',
            lineHeight: 1.25,
            ...chipStyleSet.value,
        }));

        const visibleOptions: ComputedRef<OptionItem[]> = computed(() =>
            collapseChips.value ? selectedOptions.value.slice(0, 1) : selectedOptions.value,
        );

        const renderClearButton = computed(
            () => !noClear.value && !readonly.value && !disabled.value && !loading.value && !isEmpty.value,
        );

        const triggerClassObj: ComputedRef<Record<string, boolean>> = computed(() => ({
            'vs-focusable': !disabled.value && !readonly.value,
            'vs-focus-within': !disabled.value && !readonly.value,
            'vs-loading-state': loading.value,
        }));

        function getSlotProps({ item, ...option }: OptionItem) {
            return { ...option, option: item, selected: true };
        }

        function deselectOption(optionId: string) {
            emit('deselect', optionId);
        }

        function clearSelection() {
            if (disabled.value || readonly.value || loading.value) {
                return;
            }
            emit('clear');
        }

        function focus() {
            if (disabled.value) {
                return;
            }
            triggerRef.value?.focus();
        }

        function blur() {
            triggerRef.value?.blur();
        }

        return {
            triggerRef,
            stateBoxClasses,
            visibleOptions,
            renderClearButton,
            getSlotProps,
            deselectOption,
            clearSelection,
            triggerClassObj,
            componentStyleSet,
            chipStyleSet,
            slotChipStyleSet,
            getMessage,
            componentInlineStyle,
            focus,
            blur,
        };
    },
});
</script>
