<template>
    <vs-input-wrapper
        v-show="!hidden"
        :style-set="componentStyleSet.$wrapper"
        :width
        :grid
        :disabled="computedDisabled"
        :hidden
        :id="computedId"
        :label
        :no-label
        :no-messages
        :required
        :messages="computedMessages"
        :shake
    >
        <template #label v-if="!noLabel && (!!label || !!$slots.label)">
            <slot name="label" />
        </template>

        <div :class="['vs-textarea', colorSchemeClass, classObj, stateBoxClasses]" :style="componentInlineStyle">
            <div v-if="$slots['header']" class="vs-textarea-header" :style="componentStyleSet.$header">
                <slot name="header" />
            </div>

            <textarea
                ref="textareaRef"
                v-bind="inputAriaAttrs"
                :style="componentStyleSet.$textarea"
                :id="computedId"
                :disabled="computedDisabled"
                :readonly="computedReadonly"
                :name
                :placeholder="computedPlaceholder"
                :value="isEmpty ? '' : inputValue"
                :aria-required="required"
                :autocomplete="autocomplete ? 'on' : 'off'"
                @input.stop="updateValue"
                @focus.stop="onFocus"
                @blur.stop="onBlur"
                @change.stop
            />

            <div v-if="$slots['footer']" class="vs-textarea-footer" :style="componentStyleSet.$footer">
                <slot name="footer" />
            </div>
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, ref, toRefs, useTemplateRef, type TemplateRef, type PropType, type Ref } from 'vue';
import { VsComponent, type Size, type StringModifiers } from '@/declaration';
import { getColorSchemeProps, getInputProps, getMinMaxProps, getResponsiveProps, getStyleSetProps } from '@/props';
import { useColorScheme, useInput, useSizeClass, useStateClass, useStyleSet, useStringModifier } from '@/composables';

import type { VsTextareaStyleSet, VsTextareaValueType } from './types';
import { useVsTextareaRules } from './vs-textarea-rules';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';

const componentName = VsComponent.VsTextarea;

export default defineComponent({
    name: componentName,
    components: { VsInputWrapper },
    props: {
        ...getInputProps<VsTextareaValueType>(),
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsTextareaStyleSet>(),
        ...getResponsiveProps(),
        ...getMinMaxProps(componentName),
        autocomplete: { type: Boolean, default: false },
        emptyValue: { type: String as PropType<VsTextareaValueType>, default: '' },
        size: { type: String as PropType<Size>, default: 'md' },
        // v-model
        modelValue: { type: String as PropType<VsTextareaValueType>, default: '' },
        modelModifiers: {
            type: Object as PropType<StringModifiers>,
            default: () => ({}),
        },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'clear'],
    // expose: ['focus', 'blur', 'validate', 'clear', 'reset', 'select'],
    setup(props, { emit }) {
        const {
            colorScheme,
            disabled,
            emptyValue,
            id,
            messages,
            modelValue,
            noDefaultRules,
            readonly,
            required,
            rules,
            max,
            min,
            size,
            state,
            styleSet,
            modelModifiers,
            placeholder,
            focusPlaceholder,
        } = toRefs(props);

        const textareaRef: TemplateRef<HTMLTextAreaElement> = useTemplateRef('textareaRef');
        const inputValue: Ref<VsTextareaValueType> = ref(modelValue.value);
        const isFocused: Ref<boolean> = ref(false);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsTextareaStyleSet>(componentName, styleSet);

        const { modifyStringValue } = useStringModifier(modelModifiers);
        function isEmptyValue(v: VsTextareaValueType | undefined) {
            return v === undefined || v === null || v === '' || v === emptyValue.value;
        }

        const isEmpty = computed(() => isEmptyValue(inputValue.value));

        const { requiredCheck, maxCheck, minCheck } = useVsTextareaRules(required, max, min, isEmptyValue);

        const defaultRules = computed(() => {
            const arr = [];
            if (required.value) {
                arr.push(requiredCheck);
            }
            if (Number(max.value) < Number.MAX_SAFE_INTEGER) {
                arr.push(maxCheck);
            }
            if (Number(min.value) > 0) {
                arr.push(minCheck);
            }
            return arr;
        });

        function convertValue(v: VsTextareaValueType | undefined): VsTextareaValueType {
            if (isEmptyValue(v)) {
                return emptyValue.value;
            }

            return modifyStringValue(String(v));
        }

        const {
            inputAriaAttrs,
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
                        inputValue.value = convertValue(modelValue.value);
                    },
                    onChange: () => {
                        inputValue.value = convertValue(inputValue.value);
                    },
                    onClear: () => {
                        inputValue.value = emptyValue.value;
                    },
                },
            },
        );

        const { sizeClass } = useSizeClass(size);

        const classObj = computed(() => ({
            'vs-focus-visible': !computedDisabled.value && !computedReadonly.value,
            'vs-focus-within': !computedDisabled.value && !computedReadonly.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
            [sizeClass.value]: !!sizeClass.value,
        }));

        const computedPlaceholder = computed(() => {
            if (isFocused.value && focusPlaceholder.value) {
                return focusPlaceholder.value;
            }
            return placeholder.value ?? '';
        });

        const { stateBoxClasses } = useStateClass(computedState);

        function updateValue(event: Event) {
            const target = event.target as HTMLTextAreaElement;
            const value = target.value || '';
            inputValue.value = convertValue(value);
        }

        function onFocus(e: FocusEvent) {
            isFocused.value = true;
            emit('focus', e);
        }

        function onBlur(e: FocusEvent) {
            isFocused.value = false;
            emit('blur', e);
        }

        function focus() {
            textareaRef.value?.focus();
        }

        function blur() {
            textareaRef.value?.blur();
        }

        function select() {
            textareaRef.value?.select();
        }

        return {
            inputAriaAttrs,
            // Refs
            textareaRef,

            // Computed
            classObj,
            colorSchemeClass,
            componentStyleSet,
            componentInlineStyle,
            stateBoxClasses,
            computedId,
            computedDisabled,
            computedReadonly,
            computedMessages,
            computedState,
            computedPlaceholder,
            inputValue,
            isEmpty,
            shake,

            // Methods
            updateValue,
            onFocus,
            onBlur,
            clear,
            reset,
            validate,
            focus,
            blur,
            select,
        };
    },
});
</script>

<style src="./VsTextarea.css" />
