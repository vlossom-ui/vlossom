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

        <div
            :class="['vs-select-button', colorSchemeClass, sizeClass, classObj]"
            :aria-busy="loading || undefined"
        >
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
                        :style="{ width: getSkeletonWidth(n) }"
                        :color-scheme
                        :style-set="componentStyleSet.$skeleton"
                    />
                </template>
                <vs-button
                    v-else
                    v-for="(option, index) in options"
                    :key="getOptionValue(option)"
                    ref="buttonRefs"
                    type="button"
                    class="vs-select-button-item"
                    :class="{ 'vs-selected': isOptionSelected(option) }"
                    :role="multiple ? undefined : 'radio'"
                    :aria-checked="multiple ? undefined : isOptionSelected(option)"
                    :aria-pressed="multiple ? isOptionSelected(option) : undefined"
                    :aria-label="$slots['option'] ? getOptionLabel(option) : undefined"
                    :tabindex="multiple ? (isOptionEffectivelyDisabled(option, index) ? -1 : 0) : rovingTabIndex(index)"
                    :primary="isOptionSelected(option) && primary"
                    :style-set="getItemStyleSet(option)"
                    :disabled="isOptionEffectivelyDisabled(option, index)"
                    :color-scheme
                    :size
                    @click.prevent.stop="onOptionClick(option, index)"
                    @keydown="onKeydown($event, index)"
                    @focus="onOptionFocus(option, index, $event)"
                    @blur="onOptionBlur(option, $event)"
                >
                    <slot
                        name="option"
                        :option
                        :value="getOptionValue(option)"
                        :label="getOptionLabel(option)"
                        :selected="isOptionSelected(option)"
                    >
                        {{ getOptionLabel(option) }}
                    </slot>
                </vs-button>
            </div>
            <template v-if="name">
                <input
                    v-for="(value, index) in hiddenInputValues"
                    :key="`vs-select-button-hidden-${index}`"
                    type="hidden"
                    :name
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
import { computed, defineComponent, ref, toRefs, type PropType } from 'vue';
import { VsComponent, type Size } from '@/declaration';
import {
    getColorSchemeProps,
    getInputProps,
    getMinMaxProps,
    getOptionsProps,
    getResponsiveProps,
    getStyleSetProps,
} from '@/props';
import { useColorScheme, useInput, useInputOption, useSizeClass, useStateClass, useStyleSet } from '@/composables';
import { logUtil, stringUtil } from '@/utils';

import type { VsSelectButtonStyleSet } from './types';
import { useVsSelectButtonRules } from './vs-select-button-rules';
import { useVsSelectButtonSelection } from './vs-select-button-selection';
import { useVsSelectButtonNavigation } from './vs-select-button-navigation';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';
import VsButton from '@/components/vs-button/VsButton.vue';
import VsSkeleton from '@/components/vs-skeleton/VsSkeleton.vue';

const componentName = VsComponent.VsSelectButton;

export default defineComponent({
    name: componentName,
    components: { VsInputWrapper, VsButton, VsSkeleton },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsSelectButtonStyleSet>(),
        ...getInputProps<any, 'placeholder' | 'focusPlaceholder'>('placeholder', 'focusPlaceholder'),
        ...getResponsiveProps(),
        ...getOptionsProps(),
        ...getMinMaxProps(componentName),
        allowEmpty: { type: Boolean, default: false },
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue: any) => Promise<boolean> | null>,
            default: null,
        },
        loading: { type: Boolean, default: false },
        multiple: { type: Boolean, default: false },
        optionsDisabled: {
            type: [Boolean, Function] as PropType<boolean | ((option: any, index: number, options: any[]) => boolean)>,
            default: false,
        },
        primary: { type: Boolean, default: false },
        responsive: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },
        vertical: { type: Boolean, default: false },
        // v-model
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
            optionsDisabled,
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

        const inputValue = ref<any>(
            multiple.value ? (Array.isArray(modelValue.value) ? modelValue.value : []) : (modelValue.value ?? null),
        );

        const { getOptionLabel, getOptionValue, isOptionValue } = useInputOption(
            inputValue,
            options,
            optionLabel,
            optionValue,
            multiple,
        );

        const { requiredCheck, maxCheck, minCheck } = useVsSelectButtonRules(
            multiple,
            required,
            max,
            min,
            isOptionValue,
        );

        const defaultRules = computed(() => {
            const arr = [];
            if (required.value) {
                arr.push(requiredCheck);
            }
            if (multiple.value && Number(min.value) > 0) {
                arr.push(minCheck);
            }
            if (multiple.value && Number(max.value) < Number.MAX_SAFE_INTEGER) {
                arr.push(maxCheck);
            }
            return arr;
        });

        function sanitizeValue(value: any): any {
            // options를 비동기로 불러오는 중일 수 있어 정리를 미루고, options가 들어오면 useInputOption이 정리한다
            if (options.value.length === 0) {
                return value;
            }

            if (multiple.value) {
                if (!Array.isArray(value)) {
                    return [];
                }
                const removed: any[] = [];
                const kept = value.filter((v: any) => {
                    const found = isOptionValue(v);
                    if (!found) {
                        removed.push(v);
                    }
                    return found;
                });
                if (removed.length > 0) {
                    const attempted = JSON.stringify(value);
                    const missing = JSON.stringify(removed);
                    logUtil.warning(
                        componentName,
                        `Tried to set ${attempted}, but some values are not in options: ${missing}. Removed them.`,
                    );
                }
                return kept;
            }

            if (value === null || value === undefined || isOptionValue(value)) {
                return value;
            }

            logUtil.warning(
                componentName,
                `Tried to set ${JSON.stringify(value)}, but it is not in options. Reset to null.`,
            );
            return null;
        }

        const {
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            shake,
            validate,
            clear,
            reset,
        } = useInput(
            { emit },
            {
                inputValue,
                modelValue,
                id,
                disabled,
                readonly,
                messages,
                rules,
                defaultRules,
                noDefaultRules,
                state,
                callbacks: {
                    onMounted: () => {
                        inputValue.value = sanitizeValue(modelValue.value);
                    },
                    onChange: () => {
                        inputValue.value = sanitizeValue(inputValue.value);
                    },
                    onClear: () => {
                        inputValue.value = multiple.value ? [] : null;
                    },
                },
            },
        );

        function isOptionDisabled(option: any, index: number): boolean {
            if (typeof optionsDisabled.value === 'function') {
                return optionsDisabled.value(option, index, options.value);
            }
            return !!optionsDisabled.value;
        }

        function isOptionEffectivelyDisabled(option: any, index: number): boolean {
            return computedDisabled.value || isOptionDisabled(option, index);
        }

        const { isOptionSelected, getItemStyleSet, selectSingle, onOptionClick, hiddenInputValues } =
            useVsSelectButtonSelection(
                { emit },
                {
                    inputValue,
                    multiple,
                    allowEmpty,
                    beforeChange,
                    computedReadonly,
                    isOptionEffectivelyDisabled,
                    getOptionValue,
                    componentStyleSet,
                },
            );

        const { groupRef, buttonRefs, rovingTabIndex, onKeydown, onOptionFocus, onOptionBlur, focus, blur } =
            useVsSelectButtonNavigation(
                { emit },
                {
                    options,
                    multiple,
                    vertical,
                    inputValue,
                    computedReadonly,
                    computedDisabled,
                    isOptionEffectivelyDisabled,
                    getOptionValue,
                    selectSingle,
                },
            );

        const classObj = computed(() => ({
            'vs-vertical': vertical.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
        }));

        const { stateBoxClasses } = useStateClass(computedState);

        const skeletonCount = computed(() => options.value.length || 3);

        // 실제 옵션처럼 폭을 조금씩 다르게 줘서 로딩 중에도 버튼 그룹 모양을 유지한다
        const skeletonWidths = ['3.5rem', '5rem', '4rem'];
        function getSkeletonWidth(n: number): string {
            return skeletonWidths[(n - 1) % skeletonWidths.length];
        }

        return {
            groupRef,
            buttonRefs,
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
            rovingTabIndex,
            onOptionClick,
            onKeydown,
            onOptionFocus,
            onOptionBlur,
            hiddenInputValues,
            skeletonCount,
            getSkeletonWidth,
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
