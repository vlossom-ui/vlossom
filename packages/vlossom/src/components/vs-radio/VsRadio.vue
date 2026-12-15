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
                    :aria-invalid
                    :aria-describedby
                    type="radio"
                    class="vs-radio-input"
                    :id="computedId"
                    :disabled="computedDisabled"
                    :aria-readonly="computedReadonly || undefined"
                    :value="convertToString(radioValue)"
                    :checked="isChecked"
                    :aria-required="required"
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
import {
    computed,
    defineComponent,
    ref,
    toRefs,
    watch,
    type TemplateRef,
    useTemplateRef,
    type PropType,
} from 'vue';
import { useColorScheme, useSizeClass, useStyleSet, useInput, useStateClass, useMessages } from '@/composables';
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
            type: Function as PropType<(from: any, to: any, optionValue: any) => Promise<boolean> | null>,
            default: null,
        },
        checked: { type: Boolean, default: false },
        emptyValue: { type: null, default: null },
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

        const inputValue = ref(checked.value ? radioValue.value : modelValue.value);

        const isChecked = computed(() => {
            return objectUtil.isEqual(inputValue.value, radioValue.value);
        });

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
                defaultRules: ref([requiredCheck]),
                noDefaultRules,
                state,
                callbacks: {
                    onMounted: () => {
                        if (checked.value) {
                            inputValue.value = radioValue.value;
                        }
                    },
                    onClear: () => {
                        inputValue.value = emptyValue.value;
                    },
                },
            },
        );

        const { stateBoxClasses } = useStateClass(computedState);

        const { sizeClass } = useSizeClass(size);

        const classObj = computed(() => ({
            'vs-disabled': computedDisabled.value,
            'vs-focus-visible': !computedDisabled.value && !computedReadonly.value,
            'vs-readonly': computedReadonly.value,
        }));

        async function onToggle(event: MouseEvent) {
            if (computedDisabled.value || computedReadonly.value || isChecked.value) {
                return;
            }

            const beforeChangeFn = beforeChange.value;

            if (beforeChangeFn) {
                const result = await beforeChangeFn(inputValue.value, radioValue.value, radioValue.value);
                if (!result) {
                    return;
                }
            }
            inputValue.value = radioValue.value;
            emit('change', event);
            emit('toggle', isChecked.value);
        }

        // click을 preventDefault해 beforeChange 거부 시 네이티브 checked가 먼저 바뀌지 않게 하고, 실제 상태는 값 기준으로 맞춘다
        // 브라우저는 click dispatch가 끝난 뒤 checked를 되돌리므로, 마이크로태스크(nextTick)가 아닌 다음 태스크에서 맞춰야 한다
        watch(
            isChecked,
            (value) => {
                setTimeout(() => {
                    if (radioRef.value) {
                        radioRef.value.checked = value;
                    }
                });
            },
            { immediate: true },
        );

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
