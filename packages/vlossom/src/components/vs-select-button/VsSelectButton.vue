<template>
    <vs-input-wrapper
        v-show="!hidden"
        :style-set="componentStyleSet.$wrapper"
        :id="computedId"
        :disabled="computedDisabled"
        :messages="computedMessages"
        :width
        :grid
        :label
        :required
        :no-messages
        :shake
        group-label
    >
        <template #label v-if="label || $slots['label']">
            <slot name="label" />
        </template>

        <div :class="['vs-select-button', colorSchemeClass, sizeClass, classObj]" :aria-busy="loading || undefined">
            <div
                ref="groupRef"
                :class="[
                    'vs-select-button-group',
                    stateBoxClasses,
                    {
                        'vs-select-button-filled': !!width && typeof width !== 'object',
                        'vs-select-button-responsive': responsive,
                    },
                ]"
                :style="componentInlineStyle"
                :role="loading ? undefined : multiple ? 'group' : 'radiogroup'"
            >
                <template v-if="loading">
                    <vs-skeleton
                        v-for="n in skeletonCount"
                        :key="`vs-select-button-skeleton-${n}`"
                        class="vs-select-button-item-skeleton"
                        :color-scheme
                        :style-set="componentStyleSet.$skeleton"
                    />
                </template>
                <label
                    v-else
                    v-for="(option, index) in options"
                    :key="getOptionValue(option)"
                    class="vs-select-button-item"
                    :class="{
                        'vs-selected': isOptionSelected(option),
                        'vs-primary': isOptionSelected(option) && primary,
                        'vs-disabled': isOptionEffectivelyDisabled(option, index),
                    }"
                    :style="getItemStyleSet(option)"
                >
                    <input
                        :type="multiple ? 'checkbox' : 'radio'"
                        class="vs-select-button-item-input"
                        form=""
                        :name="multiple ? undefined : groupName"
                        :checked="isOptionSelected(option)"
                        :disabled="isOptionEffectivelyDisabled(option, index)"
                        :tabindex="index === activeIndex ? 0 : -1"
                        :aria-label="$slots['option'] ? getOptionLabel(option) : undefined"
                        @click.prevent="onItemClick(option, index)"
                        @keydown="onItemKeydown($event, index)"
                        @focus="onOptionFocus(option, index, $event)"
                        @blur="onOptionBlur(option, $event)"
                    />
                    <span class="vs-select-button-item-content">
                        <slot
                            name="option"
                            :option
                            :value="getOptionValue(option)"
                            :label="getOptionLabel(option)"
                            :selected="isOptionSelected(option)"
                        >
                            {{ getOptionLabel(option) }}
                        </slot>
                    </span>
                </label>
            </div>
            <template v-if="name">
                <input
                    v-for="(value, index) in hiddenInputValues"
                    :key="`vs-select-button-hidden-${index}`"
                    type="hidden"
                    :name
                    :disabled="computedDisabled"
                    :value="convertToString(value)"
                />
            </template>
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, ref, toRefs, type PropType, type TemplateRef } from 'vue';
import { VsComponent, type Size } from '@/declaration';
import {
    getColorSchemeProps,
    getInputProps,
    getMinMaxProps,
    getOptionsProps,
    getResponsiveProps,
    getStyleSetProps,
} from '@/props';
import {
    useColorScheme,
    useInput,
    useInputOption,
    useOptionRules,
    useSizeClass,
    useStateClass,
    useStyleSet,
} from '@/composables';
import { toggleOptionValue, useOptionNormalize } from '@/composables/input-option/option-normalize-composable';
import { useNativeChecked } from '@/composables/input/native-checked-composable';
import { objectUtil, stringUtil } from '@/utils';

import type { VsSelectButtonStyleSet } from './types';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';
import VsSkeleton from '@/components/vs-skeleton/VsSkeleton.vue';

const componentName = VsComponent.VsSelectButton;

export default defineComponent({
    name: componentName,
    components: { VsInputWrapper, VsSkeleton },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsSelectButtonStyleSet>(),
        ...getInputProps<any, 'placeholder' | 'focusPlaceholder'>('placeholder', 'focusPlaceholder'),
        ...getResponsiveProps(),
        ...getOptionsProps(),
        ...getMinMaxProps(componentName),
        allowEmpty: { type: Boolean, default: false },
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue?: any) => boolean | Promise<boolean>>,
            default: null,
        },
        loading: { type: Boolean, default: false },
        multiple: { type: Boolean, default: false },
        primary: { type: Boolean, default: false },
        responsive: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },
        vertical: { type: Boolean, default: false },
        modelValue: { type: null, default: null },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'clear'],
    // expose: ['focus', 'blur', 'validate', 'clear', 'reset'],
    setup(props, { emit }) {
        const {
            allowEmpty,
            beforeChange,
            colorScheme,
            disabled,
            id,
            max,
            messages,
            min,
            modelValue,
            multiple,
            noDefaultRules,
            options,
            optionLabel,
            optionValue,
            optionDisabled,
            readonly,
            required,
            rules,
            size,
            state,
            styleSet,
            vertical,
        } = toRefs(props);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);
        const { sizeClass } = useSizeClass(size);
        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsSelectButtonStyleSet>(
            componentName,
            styleSet,
        );

        const { getOptionLabel, getOptionValue, isOptionValue, sanitize } = useInputOption(
            options,
            optionLabel,
            optionValue,
            multiple,
        );

        const { defaultRules } = useOptionRules(required, isOptionValue, multiple, max, min);

        const { normalize, renormalizeOnOptionsChange } = useOptionNormalize(
            componentName,
            options,
            multiple,
            sanitize,
        );

        const {
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            inputValue,
            shake,
            setValue,
            clearByUser,
            renormalize,
            validate,
            clear,
            reset,
        } = useInput(
            { emit },
            {
                modelValue,
                normalize: (value) => normalize(multiple.value && !Array.isArray(value) ? [] : value),
                emptyValue: () => (multiple.value ? [] : null),
                beforeChange,
                id,
                disabled,
                readonly,
                messages,
                rules,
                defaultRules,
                noDefaultRules,
                state,
            },
        );

        renormalizeOnOptionsChange(inputValue, renormalize);

        function isOptionDisabled(option: any, index: number): boolean {
            return !!optionDisabled.value?.(option, index, options.value);
        }

        function isOptionEffectivelyDisabled(option: any, index: number): boolean {
            if (computedDisabled.value || isOptionDisabled(option, index)) {
                return true;
            }
            if (
                multiple.value &&
                Number(max.value) < Number.MAX_SAFE_INTEGER &&
                Array.isArray(inputValue.value) &&
                inputValue.value.length >= Number(max.value) &&
                !isOptionSelected(option)
            ) {
                return true;
            }
            return false;
        }

        function isOptionSelected(option: any): boolean {
            const value = getOptionValue(option);
            if (multiple.value) {
                return (
                    Array.isArray(inputValue.value) && inputValue.value.some((v: any) => objectUtil.isEqual(v, value))
                );
            }
            return objectUtil.isEqual(inputValue.value, value);
        }

        function getItemStyleSet(option: any) {
            const { $selected, ...base } = componentStyleSet.value.$item ?? {};
            if (isOptionSelected(option) && $selected) {
                return objectUtil.assign(base, $selected);
            }
            return base;
        }

        function getOptionInputs(): HTMLInputElement[] {
            return Array.from(groupRef.value?.querySelectorAll<HTMLInputElement>('.vs-select-button-item-input') ?? []);
        }

        function selectSingleOption(option: any) {
            const value = getOptionValue(option);
            setValue(value, { optionValue: value });
        }

        function toggleMultipleOption(option: any) {
            const value = getOptionValue(option);
            const selected = !isOptionSelected(option);
            setValue((current: any) => toggleOptionValue(current, value, selected), { optionValue: value });
        }

        function onItemClick(option: any, index: number) {
            if (isOptionEffectivelyDisabled(option, index)) {
                return;
            }
            if (multiple.value) {
                toggleMultipleOption(option);
            } else if (!isOptionSelected(option)) {
                selectSingleOption(option);
            } else if (allowEmpty.value) {
                clearByUser();
            }
        }

        const hiddenInputValues = computed(() => {
            if (multiple.value) {
                return Array.isArray(inputValue.value) ? inputValue.value : [];
            }
            return inputValue.value === null || inputValue.value === undefined ? [] : [inputValue.value];
        });

        const groupRef: TemplateRef<HTMLDivElement> = ref(null);

        useNativeChecked(getOptionInputs, () => options.value.map(isOptionSelected));

        const groupName = computed(() => `${computedId.value}-group`);

        const lastFocusedIndex = ref<number | null>(null);

        const defaultFocusIndex = computed<number>(() => {
            const selectedIdx = multiple.value
                ? options.value.findIndex(isOptionSelected)
                : options.value.findIndex((option) => objectUtil.isEqual(getOptionValue(option), inputValue.value));
            return selectedIdx !== -1 && !isOptionEffectivelyDisabled(options.value[selectedIdx], selectedIdx)
                ? selectedIdx
                : options.value.findIndex((option, i) => !isOptionEffectivelyDisabled(option, i));
        });

        const activeIndex = computed<number>(() => lastFocusedIndex.value ?? defaultFocusIndex.value);

        function getEnabledIndices(): number[] {
            return options.value.reduce<number[]>((acc, option, i) => {
                if (!isOptionEffectivelyDisabled(option, i)) {
                    acc.push(i);
                }
                return acc;
            }, []);
        }

        function moveFocusTo(index: number): void {
            lastFocusedIndex.value = index;
            getOptionInputs()[index]?.focus();
            if (!multiple.value) {
                selectSingleOption(options.value[index]);
            }
        }

        function onItemKeydown(event: KeyboardEvent, index: number): void {
            const { key } = event;
            const isArrowKey = key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown';
            if (!isArrowKey && key !== 'Home' && key !== 'End') {
                return;
            }
            event.preventDefault();

            const enabled = getEnabledIndices();
            if (enabled.length === 0) {
                return;
            }

            if (key === 'Home') {
                moveFocusTo(enabled[0]);
                return;
            }
            if (key === 'End') {
                moveFocusTo(enabled[enabled.length - 1]);
                return;
            }

            const prevKey = vertical.value ? 'ArrowUp' : 'ArrowLeft';
            const nextKey = vertical.value ? 'ArrowDown' : 'ArrowRight';
            if (key !== prevKey && key !== nextKey) {
                return;
            }

            const pos = enabled.indexOf(index);
            const delta = key === nextKey ? 1 : -1;
            moveFocusTo(enabled[(pos + delta + enabled.length) % enabled.length]);
        }

        function onOptionFocus(option: any, index: number, e: FocusEvent): void {
            lastFocusedIndex.value = index;
            emit('focus', option, e);
        }

        function onOptionBlur(option: any, e: FocusEvent): void {
            emit('blur', option, e);
        }

        function focus(): void {
            if (activeIndex.value === -1) {
                return;
            }
            moveFocusTo(activeIndex.value);
        }

        function blur(): void {
            const el = groupRef.value?.querySelector<HTMLElement>(':focus');
            el?.blur();
        }

        const classObj = computed(() => ({
            'vs-vertical': vertical.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
        }));

        const { stateBoxClasses } = useStateClass(computedState);

        const skeletonCount = computed(() => options.value.length || 3);

        return {
            groupRef,
            colorSchemeClass,
            sizeClass,
            componentStyleSet,
            componentInlineStyle,
            classObj,
            stateBoxClasses,
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            shake,
            inputValue,
            getOptionLabel,
            getOptionValue,
            isOptionSelected,
            isOptionEffectivelyDisabled,
            getItemStyleSet,
            groupName,
            activeIndex,
            onItemClick,
            onItemKeydown,
            onOptionFocus,
            onOptionBlur,
            hiddenInputValues,
            skeletonCount,
            validate,
            clear,
            reset,
            focus,
            blur,
            convertToString: stringUtil.convertToString,
        };
    },
});
</script>

<style src="./VsSelectButton.css" />
