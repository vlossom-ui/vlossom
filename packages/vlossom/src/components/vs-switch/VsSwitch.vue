<template>
    <vs-input-wrapper
        v-show="!hidden"
        :style-set="componentStyleSet.$wrapper"
        :width
        :grid
        :id="computedId"
        :label
        :no-label
        :required
        :disabled="computedDisabled"
        :messages="computedMessages"
        :no-messages
        :shake
    >
        <template #label v-if="!noLabel && (label || $slots['label'])">
            <slot name="label" />
        </template>

        <div
            :class="['vs-switch', colorSchemeClass, classObj]"
            :style="{ ...styleSetVariables, ...componentInlineStyle }"
        >
            <label class="vs-switch-wrap" :for="computedId">
                <input
                    ref="switchRef"
                    :aria-invalid
                    :aria-describedby
                    type="checkbox"
                    role="switch"
                    class="vs-switch-input"
                    :id="computedId"
                    :disabled="computedDisabled"
                    :aria-readonly="computedReadonly || undefined"
                    :name
                    :value="convertToString(trueValue)"
                    :checked="isChecked"
                    :aria-required="required"
                    @focus.stop="onFocus"
                    @blur.stop="onBlur"
                    @click.prevent.stop="onChange"
                />

                <div :class="['vs-switch-button', stateBoxClasses]" :style="getSwitchButtonStyle()">
                    <span class="vs-status-label" data-value="true">
                        <slot name="true-label"> {{ trueLabel }} </slot>
                    </span>

                    <span class="vs-status-label" data-value="false">
                        <slot name="false-label"> {{ falseLabel }} </slot>
                    </span>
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
    ref,
    toRefs,
    useTemplateRef,
    type CSSProperties,
    type PropType,
    type TemplateRef,
} from 'vue';
import { VsComponent, type Size } from '@/declaration';
import { objectUtil, stringUtil } from '@/utils';
import { getColorSchemeProps, getInputProps, getResponsiveProps, getStyleSetProps } from '@/props';
import {
    useColorScheme,
    useInput,
    useSizeClass,
    useStateClass,
    useStyleSet,
    useValueMatcher,
    useMessages,
} from '@/composables';
import { useNativeChecked } from '@/composables/input/native-checked-composable';
import type { VsSwitchStyleSet } from './types';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';

const componentName = VsComponent.VsSwitch;

export default defineComponent({
    name: componentName,
    components: { VsInputWrapper },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsSwitchStyleSet>(),
        ...getInputProps<any, 'placeholder'>('placeholder'),
        ...getResponsiveProps(),
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue?: any) => boolean | Promise<boolean>>,
            default: null,
        },
        checked: { type: Boolean, default: false },
        multiple: { type: Boolean, default: false },
        falseLabel: { type: String, default: '' },
        falseValue: { type: null, default: false },
        size: { type: String as PropType<Size>, default: 'md' },
        trueLabel: { type: String, default: '' },
        trueValue: { type: null, default: true },
        // v-model
        modelValue: { type: null, default: false },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'clear'],
    // expose: ['focus', 'blur', 'validate', 'clear', 'reset'],
    setup(props, { emit }) {
        const { getMessage } = useMessages();
        const {
            beforeChange,
            checked,
            colorScheme,
            disabled,
            falseValue,
            id,
            messages,
            modelValue,
            multiple,
            noDefaultRules,
            readonly,
            required,
            rules,
            size,
            state,
            styleSet,
            trueValue,
        } = toRefs(props);

        const switchRef: TemplateRef<HTMLInputElement> = useTemplateRef('switchRef');

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsSwitchStyleSet>(
            componentName,
            styleSet,
        );

        const { sizeClass } = useSizeClass(size);

        const classObj = computed(() => ({
            'vs-checked': isChecked.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
            [sizeClass.value]: !!sizeClass.value,
        }));

        const { isMatched, getNormalizedValue, getUpdatedValue, getClearedValue } = useValueMatcher(
            multiple,
            trueValue,
            falseValue,
        );

        function requiredCheck(value: any) {
            return required.value && !isMatched(value) ? getMessage('VS_VALIDATION_REQUIRED') : '';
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
                normalize: getNormalizedValue,
                emptyValue: getClearedValue,
                getInitialValue: () =>
                    checked.value ? getUpdatedValue(modelValue.value, true) : getNormalizedValue(modelValue.value),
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

        const isChecked = computed(() => isMatched(inputValue.value));

        useNativeChecked(
            () => [switchRef.value],
            () => [isChecked.value],
        );

        const { stateBoxClasses } = useStateClass(computedState);

        function onChange() {
            const nextChecked = !isChecked.value;
            setValue((current: any) => getUpdatedValue(current, nextChecked), { optionValue: trueValue.value });
        }

        function onFocus(e: FocusEvent) {
            emit('focus', e);
        }

        function onBlur(e: FocusEvent) {
            emit('blur', e);
        }

        function focus() {
            switchRef.value?.focus();
        }

        function blur() {
            switchRef.value?.blur();
        }

        function getSwitchButtonStyle(): CSSProperties {
            const { $active = {}, ...base } = componentStyleSet.value.$switchButton ?? {};
            return objectUtil.assign(base, isChecked.value ? $active : {});
        }

        return {
            ariaInvalid,
            ariaDescribedby,
            switchRef,
            colorSchemeClass,
            styleSetVariables,
            componentInlineStyle,
            classObj,
            stateBoxClasses,
            computedId,
            computedDisabled,
            computedReadonly,
            computedMessages,
            computedState,
            componentStyleSet,
            convertToString: stringUtil.convertToString,
            inputValue,
            isChecked,
            shake,
            getSwitchButtonStyle,
            onChange,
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

<style src="./VsSwitch.css" />
