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
import {
    computed,
    defineComponent,
    nextTick,
    ref,
    toRefs,
    useTemplateRef,
    watch,
    type PropType,
    type TemplateRef,
} from 'vue';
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
            type: Function as PropType<(from: any, to: any, optionValue: any) => Promise<boolean> | null>,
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

        const inputValue = ref(modelValue.value);

        const {
            isMatched: isChecked,
            getInitialValue,
            getClearedValue,
            getUpdatedValue,
            addTrueValue,
        } = useValueMatcher(multiple, inputValue, trueValue, falseValue);

        function requiredCheck() {
            return required.value && !isChecked.value ? getMessage('VS_VALIDATION_REQUIRED') : '';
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
                        if (checked.value) {
                            if (multiple.value) {
                                // 초기 input value를 공유할 수 없기 때문에 getUpdatedValue를 사용하지 않음
                                addTrueValue();
                            } else {
                                inputValue.value = getUpdatedValue(true);
                            }
                        } else {
                            inputValue.value = getInitialValue();
                        }
                    },
                    onChange: () => {
                        if (inputValue.value === undefined || inputValue.value === null) {
                            inputValue.value = getClearedValue();
                        }
                    },
                    onClear: () => {
                        inputValue.value = getClearedValue();
                    },
                },
            },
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
            if (computedDisabled.value || computedReadonly.value) {
                return false;
            }

            const toValue = getUpdatedValue(!isChecked.value);

            const beforeChangeFn = beforeChange.value;
            if (beforeChangeFn) {
                const result = await beforeChangeFn(inputValue.value, toValue, trueValue.value);
                if (!result) {
                    return false;
                }
            }

            inputValue.value = toValue;
            return true;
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

        watch(
            isChecked,
            (value) => {
                nextTick(() => {
                    if (checkboxRef.value) {
                        checkboxRef.value.checked = value;
                    }
                });
            },
            { immediate: true },
        );

        // indeterminate는 attribute가 없어 DOM 프로퍼티로만 설정할 수 있고, 그래야 보조기술이 "mixed"로 읽는다
        watch(
            indeterminate,
            (value) => {
                nextTick(() => {
                    if (checkboxRef.value) {
                        checkboxRef.value.indeterminate = value;
                    }
                });
            },
            { immediate: true },
        );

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
