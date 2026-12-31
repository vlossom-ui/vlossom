<template>
    <vs-input-wrapper
        v-show="!hidden"
        :style-set="componentStyleSet.$wrapper"
        :id="radioLabel ? '' : computedId"
        :disabled="computedDisabled"
        :messages="computedMessages"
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

        <div :class="['vs-radio', colorSchemeClass, sizeClass, classObj, stateBoxClasses]" :style="styleSetVariables">
            <label class="vs-radio-wrap" :for="computedId">
                <input
                    ref="radioRef"
                    type="radio"
                    class="vs-radio-input"
                    :aria-invalid
                    :aria-describedby
                    :id="computedId"
                    :disabled="computedDisabled"
                    :aria-readonly="computedReadonly || undefined"
                    :value="convertToString(radioValue)"
                    :checked="isChecked"
                    :aria-required="required"
                    :form
                    :name
                    @click.prevent.stop="onToggle"
                    @focus.stop="onFocus"
                    @blur.stop="onBlur"
                />

                <span v-if="radioLabel || $slots['radio-label']" class="vs-radio-label">
                    <slot name="radio-label">{{ radioLabel }}</slot>
                </span>
            </label>
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, ref, toRefs, useTemplateRef } from 'vue';
import type { ComputedRef, PropType, TemplateRef } from 'vue';
import {
    useColorScheme,
    useSizeClass,
    useStyleSet,
    useInput,
    useNativeChecked,
    useStateClass,
    useMessages,
} from '@/composables';
import { getColorSchemeProps, getInputProps, getResponsiveProps, getStyleSetProps } from '@/props';
import { VsComponent, type Size } from '@/declaration';
import { stringUtil, objectUtil } from '@/utils';
import type { VsRadioStyleSet } from './types';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';

const componentName = VsComponent.VsRadio;
export default defineComponent({
    name: componentName,
    components: { VsInputWrapper },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsRadioStyleSet>(),
        ...getInputProps<any, 'placeholder'>('placeholder'),
        ...getResponsiveProps(),
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue?: any) => boolean | Promise<boolean>>,
            default: null,
        },
        checked: { type: Boolean, default: false },
        emptyValue: { type: null, default: null },
        // VsRadioSet 내부용: 자동으로 만든 name이 제출되지 않게 ''를 넘긴다. 공개 API가 아니라서 README에 적지 않는다
        form: { type: String, default: undefined },
        radioLabel: { type: String, default: '' },
        radioValue: { type: null, required: true },
        size: { type: String as PropType<Size>, default: 'md' },
        // v-model
        modelValue: { type: null, default: null },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'toggle', 'focus', 'blur', 'clear'],
    // expose: ['clear', 'reset', 'validate', 'focus', 'blur'],
    setup(props, { emit }) {
        const { getMessage } = useMessages();
        const {
            beforeChange,
            checked,
            colorScheme,
            emptyValue,
            id,
            disabled,
            readonly,
            messages,
            modelValue,
            radioValue,
            required,
            rules,
            size,
            state,
            styleSet,
            noDefaultRules,
        } = toRefs(props);

        const radioRef: TemplateRef<HTMLInputElement> = useTemplateRef('radioRef');

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, styleSetVariables } = useStyleSet<VsRadioStyleSet>(componentName, styleSet);

        function requiredCheck(value: any) {
            if (!required.value) {
                return '';
            }

            const isEmpty = value === null || value === undefined || objectUtil.isEqual(value, emptyValue.value);
            return isEmpty ? getMessage('VS_VALIDATION_REQUIRED') : '';
        }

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
                emptyValue,
                getInitialValue: () => (checked.value ? radioValue.value : modelValue.value),
                beforeChange,
                id,
                disabled,
                readonly,
                messages,
                rules,
                defaultRules: ref([requiredCheck]),
                noDefaultRules,
                state,
            },
        );

        const isChecked = computed(() => objectUtil.isEqual(inputValue.value, radioValue.value));

        useNativeChecked(radioRef, isChecked);

        const { stateBoxClasses } = useStateClass(computedState);

        const { sizeClass } = useSizeClass(size);

        const classObj: ComputedRef<Record<string, boolean>> = computed(() => ({
            'vs-disabled': computedDisabled.value,
            'vs-focus-visible': !computedDisabled.value && !computedReadonly.value,
            'vs-readonly': computedReadonly.value,
        }));

        async function onToggle() {
            const selected = await setValue(() => radioValue.value, { optionValue: radioValue.value });
            if (selected) {
                emit('toggle', isChecked.value);
            }
        }

        function onFocus(e: FocusEvent) {
            emit('focus', e);
        }

        function onBlur(e: FocusEvent) {
            emit('blur', e);
        }

        function focus() {
            radioRef.value?.focus();
        }

        function blur() {
            radioRef.value?.blur();
        }

        return {
            ariaInvalid,
            ariaDescribedby,
            computedId,
            radioRef,
            isChecked,
            colorSchemeClass,
            computedState,
            componentStyleSet,
            styleSetVariables,
            classObj,
            sizeClass,
            stateBoxClasses,
            computedDisabled,
            computedReadonly,
            inputValue,
            computedMessages,
            shake,
            validate,
            clear,
            reset,
            onToggle,
            onFocus,
            onBlur,
            focus,
            blur,
            convertToString: stringUtil.convertToString,
        };
    },
});
</script>

<style src="./VsRadio.css" />
