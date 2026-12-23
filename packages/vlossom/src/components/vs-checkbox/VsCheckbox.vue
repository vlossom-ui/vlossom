<template>
    <vs-input-wrapper
        v-show="!hidden"
        :id="checkLabel ? '' : computedId"
        :disabled="computedDisabled"
        :messages="computedMessages"
        :style-set="componentStyleSet.$wrapper"
        :grid
        :label
        :no-label
        :no-messages
        :required
        :shake
        :width
    >
        <template #label v-if="!noLabel && (label || $slots['label'])">
            <slot name="label" />
        </template>

        <div
            :class="['vs-checkbox', colorSchemeClass, sizeClass, classObj]"
            :style="{ ...styleSetVariables, ...componentInlineStyle }"
        >
            <label class="vs-checkbox-wrap" :for="computedId">
                <input
                    ref="checkboxRef"
                    :aria-invalid
                    :aria-describedby
                    type="checkbox"
                    :class="['vs-checkbox-input', stateBoxClasses]"
                    :style="componentStyleSet.$checkbox"
                    :id="computedId"
                    :disabled="computedDisabled"
                    :aria-readonly="computedReadonly || undefined"
                    :value="convertToString(trueValue)"
                    :checked="isChecked"
                    :indeterminate
                    :aria-required="required"
                    :name
                    @click.prevent.stop="onToggle"
                    @focus.stop="onFocus"
                    @blur.stop="onBlur"
                />
                <div
                    v-if="checkLabel || $slots['check-label']"
                    class="vs-checkbox-label"
                    :style="componentStyleSet.$checkboxLabel"
                >
                    <slot name="check-label">{{ checkLabel }}</slot>
                </div>
            </label>
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, toRefs, useTemplateRef, type PropType, type TemplateRef } from 'vue';
import { VsComponent, type Size } from '@/declaration';
import { getColorSchemeProps, getInputProps, getResponsiveProps, getStyleSetProps } from '@/props';
import {
    useColorScheme,
    useInput,
    useSizeClass,
    useStyleSet,
    useStateClass,
    useValueMatcher,
    useMessages,
} from '@/composables';
import { useNativeChecked } from '@/composables/input/native-checked-composable';
import { stringUtil } from '@/utils';
import type { VsCheckboxStyleSet } from './types';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';

const componentName = VsComponent.VsCheckbox;
export default defineComponent({
    name: componentName,
    components: { VsInputWrapper },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsCheckboxStyleSet>(),
        ...getInputProps<any, 'placeholder'>('placeholder'),
        ...getResponsiveProps(),
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue?: any) => boolean | Promise<boolean>>,
            default: null,
        },
        checked: { type: Boolean, default: false },
        checkLabel: { type: String, default: '' },
        indeterminate: { type: Boolean, default: false },
        multiple: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },
        trueValue: { type: null, default: true },
        falseValue: { type: null, default: false },

        // v-model
        modelValue: { type: null, default: false },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'toggle', 'clear'],
    // expose: ['clear', 'reset', 'validate', 'focus', 'blur', 'toggle'],
    setup(props, { emit }) {
        const { getMessage } = useMessages();
        const {
            beforeChange,
            checked,
            colorScheme,
            styleSet,
            id,
            disabled,
            readonly,
            modelValue,
            messages,
            required,
            rules,
            size,
            state,
            trueValue,
            falseValue,
            multiple,
            noDefaultRules,
            indeterminate,
        } = toRefs(props);

        const checkboxRef: TemplateRef<HTMLInputElement> = useTemplateRef('checkboxRef');

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsCheckboxStyleSet>(
            componentName,
            styleSet,
        );

        const { isMatched, getNormalizedValue, getUpdatedValue, getClearedValue } = useValueMatcher(
            multiple,
            trueValue,
            falseValue,
        );

        function requiredCheck(value: any) {
            return required.value && !isMatched(value) ? getMessage('VS_VALIDATION_REQUIRED') : '';
        }

        const defaultRules = computed(() => (required.value ? [requiredCheck] : []));

        const {
            ariaInvalid,
            ariaDescribedby,
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            inputValue,
            shake,
            setValue,
            validate,
            clear,
            reset,
        } = useInput(
            { emit },
            {
                modelValue,
                normalize: (value) => (value === undefined || value === null ? getClearedValue() : value),
                emptyValue: getClearedValue,
                getInitialValue: () =>
                    checked.value ? getUpdatedValue(modelValue.value, true) : getNormalizedValue(modelValue.value),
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

        const isChecked = computed(() => isMatched(inputValue.value));

        useNativeChecked(
            () => [checkboxRef.value],
            () => [isChecked.value],
        );

        const { stateBoxClasses } = useStateClass(computedState);

        const { sizeClass } = useSizeClass(size);

        const classObj = computed(() => ({
            'vs-checked': isChecked.value,
            'vs-disabled': computedDisabled.value,
            'vs-focus-visible': !computedDisabled.value && !computedReadonly.value,
            'vs-indeterminate': indeterminate.value,
            'vs-readonly': computedReadonly.value,
        }));

        async function toggle(): Promise<boolean> {
            const nextChecked = !isChecked.value;
            return setValue((current: any) => getUpdatedValue(current, nextChecked), { optionValue: trueValue.value });
        }

        async function onToggle(e: MouseEvent) {
            const toggled = await toggle();
            if (toggled) {
                emit('toggle', isChecked.value, e);
            }
        }

        function onFocus(e: FocusEvent) {
            emit('focus', e);
        }

        function onBlur(e: FocusEvent) {
            emit('blur', e);
        }

        function focus() {
            checkboxRef.value?.focus();
        }

        function blur() {
            checkboxRef.value?.blur();
        }

        return {
            ariaInvalid,
            ariaDescribedby,
            checkboxRef,
            colorSchemeClass,
            componentStyleSet,
            styleSetVariables,
            componentInlineStyle,
            classObj,
            sizeClass,
            stateBoxClasses,
            computedId,
            computedDisabled,
            computedReadonly,
            computedMessages,
            computedState,
            convertToString: stringUtil.convertToString,
            inputValue,
            isChecked,
            shake,
            toggle,
            onToggle,
            onFocus,
            onBlur,
            validate,
            clear,
            reset,
            focus,
            blur,
        };
    },
});
</script>

<style src="./VsCheckbox.css" />
