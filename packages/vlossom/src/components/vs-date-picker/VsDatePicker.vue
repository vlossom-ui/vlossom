<template>
    <vs-input-wrapper
        v-show="!hidden"
        :style-set="componentStyleSet.$wrapper"
        :id="computedId"
        :disabled="computedDisabled"
        :messages="computedMessages"
        :width
        :grid
        :hidden
        :label
        :no-label
        :no-messages
        :required
        :shake
    >
        <template #label v-if="!noLabel && (!!label || !!$slots.label)">
            <slot name="label" />
        </template>

        <vs-input
            ref="dateInputRef"
            class="vs-date-picker"
            :model-value="inputText"
            :style-set="componentStyleSet.$input"
            :placeholder="computedPlaceholder"
            :disabled="computedDisabled"
            :readonly="computedReadonly"
            :state="computedState"
            :color-scheme
            :type="deceiveType"
            :no-clear
            :name
            :required
            :size
            no-label
            no-messages
            no-default-rules
            @update:model-value="onDateInput"
            @focus="onFocus"
            @blur="onBlur"
            @click.prevent.stop="onClick"
            @keydown.enter.stop="open"
            @keydown.space.prevent.stop="open"
        >
            <template #prepend>
                <slot v-if="$slots['prepend']" name="prepend" />
                <component v-else class="vs-date-picker-icon" :is="computedIcon" />
            </template>
            <template v-if="$slots['append']" #append>
                <slot name="append" />
            </template>
        </vs-input>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, nextTick, ref, toRefs, useTemplateRef, watch } from 'vue';
import type { Component, ComputedRef, PropType, TemplateRef } from 'vue';
import { VsComponent, type Size } from '@/declaration';
import { logUtil } from '@/utils';
import { useStyleSet, useInput, useNativeValue } from '@/composables';
import type { VsInputRef, VsInputType } from '@/components';
import { getInputProps, getResponsiveProps, getColorSchemeProps, getStyleSetProps } from '@/props';
import { FORMAT_PATTERNS, TYPE_TO_FORMAT } from './constants';
import { type VsDatePickerStyleSet, type VsDatePickerType, type VsDatePickerValueType } from './types';
import { useVsDatePickerRules } from './vs-date-picker-rules';

import { CalendarIcon, ClockIcon } from '@lucide/vue';
import VsInput from '@/components/vs-input/VsInput.vue';
import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';

const componentName = VsComponent.VsDatePicker;

function isValidFormat(value: string, type: VsDatePickerType): boolean {
    return !value || FORMAT_PATTERNS[type].test(value);
}

export default defineComponent({
    name: componentName,
    components: { CalendarIcon, ClockIcon, VsInput, VsInputWrapper },
    props: {
        ...getInputProps<VsDatePickerValueType>(),
        ...getResponsiveProps(),
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsDatePickerStyleSet>(),
        min: {
            type: String,
            validator: (value: string, props: any) => {
                if (!value) {
                    return true;
                }
                if (isValidFormat(value, props.type)) {
                    return true;
                }
                logUtil.propWarning(
                    componentName,
                    'min',
                    `Invalid format for type "${props.type}".` +
                        ` Expected format: ${TYPE_TO_FORMAT[props.type as VsDatePickerType]}.`,
                );
                return false;
            },
        },
        max: {
            type: String,
            validator: (value: string, props: any) => {
                if (!value) {
                    return true;
                }
                if (isValidFormat(value, props.type)) {
                    return true;
                }
                logUtil.propWarning(
                    componentName,
                    'max',
                    `Invalid format for type "${props.type}".` +
                        ` Expected format: ${TYPE_TO_FORMAT[props.type as VsDatePickerType]}.`,
                );
                return false;
            },
        },
        type: { type: String as PropType<VsDatePickerType>, default: 'date' },
        noClear: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },

        // v-model
        modelValue: {
            type: String as PropType<VsDatePickerValueType>,
            default: '',
            validator: (value: string, props: any) => {
                if (!value) {
                    return true;
                }
                if (isValidFormat(value, props.type)) {
                    return true;
                }
                logUtil.propWarning(
                    componentName,
                    'modelValue',
                    `Invalid format for type "${props.type}".` +
                        ` Expected format: ${TYPE_TO_FORMAT[props.type as VsDatePickerType]}.`,
                );
                return false;
            },
        },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'clear', 'invalid'],
    setup(props, { emit }) {
        const {
            styleSet,
            type,
            modelValue,
            required,
            min,
            max,
            id,
            disabled,
            readonly,
            messages,
            placeholder,
            rules,
            noDefaultRules,
            state,
        } = toRefs(props);

        const dateInputRef: TemplateRef<VsInputRef> = useTemplateRef('dateInputRef');

        const pickerOpen = ref(false); // 네이티브 picker는 열기/닫기 API가 없어 상태를 직접 추적

        const { componentStyleSet } = useStyleSet<VsDatePickerStyleSet>(componentName, styleSet);

        const { defaultRules } = useVsDatePickerRules(required, min, max);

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
            validate,
            clear,
            reset,
        } = useInput<VsDatePickerValueType>(
            { emit },
            {
                modelValue,
                normalize: (value) => value ?? '',
                emptyValue: '',
                onClear: restoreInputText,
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

        const computedPlaceholder = computed(() => {
            return placeholder.value || TYPE_TO_FORMAT[type.value];
        });

        const displayValue: ComputedRef<string> = computed(() => {
            if (!isValidFormat(inputValue.value, type.value)) {
                return '';
            }
            return inputValue.value;
        });

        // 형식이 맞지 않는 텍스트는 값이 되지 않으므로, 내부 VsInput에 남은 텍스트를 따로 들고 있다가 값에 맞춰 되돌린다
        const inputText = ref(displayValue.value);

        const nativeInputRef = computed(() => dateInputRef.value?.inputRef);

        const computedIcon: ComputedRef<Component> = computed(() => {
            if (type.value === 'time') {
                return ClockIcon;
            }
            return CalendarIcon;
        });

        /**
         * input type 'date/time'는 custom placeholder 설정 값을 무시하고 native placeholder를 노출한다.
         * input type 'text'로 우회하여 custom placeholder가 노출되도록 강제한다.
         */
        const deceiveType: ComputedRef<VsInputType> = computed(() => {
            if (!pickerOpen.value && !displayValue.value) {
                return 'text';
            }
            return type.value as unknown as VsInputType;
        });

        function restoreInputText(): void {
            inputText.value = displayValue.value;
        }

        function onDateInput(value: string | number | null): void {
            pickerOpen.value = false;

            const raw = value?.toString() ?? '';
            inputText.value = raw;
            if (!raw) {
                if (inputValue.value && !isValidFormat(inputValue.value, type.value)) {
                    return;
                }
                clearByUser();
                return;
            }

            if (!isValidFormat(raw, type.value)) {
                emit('invalid', { input: raw });
                return;
            }

            setValue(raw);
        }

        function focus(): void {
            dateInputRef.value?.inputRef?.focus();
        }

        function blur(): void {
            dateInputRef.value?.inputRef?.blur();
        }

        function onFocus(e: FocusEvent): void {
            emit('focus', e);
        }

        function onBlur(e: FocusEvent): void {
            pickerOpen.value = false;
            restoreInputText();
            emit('blur', e);
        }

        async function onClick(): Promise<void> {
            if (pickerOpen.value) {
                pickerOpen.value = false;
                return;
            }
            await openPicker();
        }

        async function openPicker(): Promise<void> {
            if (computedDisabled.value || computedReadonly.value) {
                return;
            }

            pickerOpen.value = true;

            await nextTick(); // pickerOpen에 따라 input type이 text에서 날짜 타입으로 렌더된 뒤에야 picker를 열 수 있다

            if (typeof dateInputRef.value?.inputRef?.showPicker !== 'function') {
                pickerOpen.value = false;
                return;
            }
            dateInputRef.value?.inputRef?.showPicker();
        }

        watch(displayValue, restoreInputText, { flush: 'sync' });

        useNativeValue(nativeInputRef, displayValue);

        watch(
            modelValue,
            (v) => {
                if (v && !isValidFormat(v, type.value)) {
                    emit('invalid', { input: v });
                }
            },
            { immediate: true },
        );

        return {
            inputText,
            // Refs
            dateInputRef,

            // Computed
            deceiveType,
            componentStyleSet,
            displayValue,
            computedPlaceholder,
            computedMessages,
            computedDisabled,
            computedReadonly,
            computedState,
            computedIcon,
            shake,
            computedId,

            // Methods
            onDateInput,
            onClick,
            onFocus,
            onBlur,
            focus,
            blur,
            clear,
            reset,
            validate,
            open: openPicker,
        };
    },
});
</script>

<style lang="css" src="./VsDatePicker.css" />
