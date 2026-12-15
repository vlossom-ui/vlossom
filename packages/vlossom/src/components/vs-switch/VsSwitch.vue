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
                    :value="String(trueValue)"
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
    watch,
    type CSSProperties,
    type PropType,
    type TemplateRef,
} from 'vue';
import { VsComponent, type Size } from '@/declaration';
import { objectUtil } from '@/utils';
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
            type: Function as PropType<(from: any, to: any) => Promise<boolean> | null>,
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

        const inputValue = ref(modelValue.value);

        const { sizeClass } = useSizeClass(size);

        const classObj = computed(() => ({
            'vs-checked': isChecked.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
            [sizeClass.value]: !!sizeClass.value,
        }));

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

        async function onChange() {
            if (computedDisabled.value || computedReadonly.value) {
                return;
            }

            const toValue = getUpdatedValue(!isChecked.value);

            const beforeChangeFn = beforeChange.value;
            if (beforeChangeFn) {
                const result = await beforeChangeFn(inputValue.value, toValue);
                if (!result) {
                    return;
                }
            }

            inputValue.value = toValue;
        }

        // click을 preventDefault해 beforeChange 거부 시 네이티브 checked가 먼저 바뀌지 않게 하고, 실제 상태는 값 기준으로 맞춘다
        // 브라우저는 click dispatch가 끝난 뒤 checked를 되돌리므로, 마이크로태스크(nextTick)가 아닌 다음 태스크에서 맞춰야 한다
        watch(
            isChecked,
            (value) => {
                setTimeout(() => {
                    if (switchRef.value) {
                        switchRef.value.checked = value;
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
