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
        :no-label
        :required
        :no-messages
        :shake
        group-label
    >
        <template #label v-if="!noLabel && (label || $slots['label'])">
            <slot name="label" />
        </template>

        <div
            :class="['vs-radio-set', colorSchemeClass, sizeClass, classObj]"
            :style="componentInlineStyle"
            :aria-busy="loading || undefined"
        >
            <vs-skeleton
                v-if="loading"
                class="vs-radio-set-skeleton"
                :color-scheme
                :style-set="componentStyleSet.$skeleton"
            />
            <template v-else>
                <vs-radio
                    v-for="(option, index) in options"
                    :key="optionKeys[index]"
                    ref="radioRefs"
                    class="vs-radio-item"
                    width="unset"
                    :id="`${computedId}-${index}`"
                    :model-value="inputValue"
                    :empty-value
                    :radio-value="getOptionValue(option)"
                    :radio-label="getOptionLabel(option)"
                    :style-set="componentStyleSet.$radio"
                    :disabled="computedDisabled || isOptionDisabled(option, index)"
                    :readonly="computedReadonly"
                    :state="computedState"
                    :name="resolvedName"
                    no-label
                    no-messages
                    :before-change
                    :color-scheme
                    :required
                    :size
                    @update:modelValue="onRadioUpdate"
                    @focus="onFocus(option, $event)"
                    @blur="onBlur(option, $event)"
                >
                    <template #radio-label v-if="$slots['radio-label']">
                        <slot
                            name="radio-label"
                            :option
                            :value="getOptionValue(option)"
                            :label="getOptionLabel(option)"
                        />
                    </template>
                </vs-radio>
            </template>
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, ref, toRefs, type TemplateRef, useTemplateRef, type PropType } from 'vue';
import {
    useColorScheme,
    useLegacyInput,
    useInputOption,
    useOptionRules,
    useSizeClass,
    useStyleSet,
} from '@/composables';
import { getColorSchemeProps, getOptionsProps, getInputProps, getResponsiveProps, getStyleSetProps } from '@/props';
import { VsComponent, type Size } from '@/declaration';
import { logUtil, objectUtil } from '@/utils';
import type { VsRadioSetStyleSet } from './types';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';
import VsRadio from '@/components/vs-radio/VsRadio.vue';
import VsSkeleton from '@/components/vs-skeleton/VsSkeleton.vue';

const componentName = VsComponent.VsRadioSet;
export default defineComponent({
    name: componentName,
    components: { VsInputWrapper, VsRadio, VsSkeleton },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsRadioSetStyleSet>(),
        ...getInputProps<any, 'placeholder'>('placeholder'),
        ...getResponsiveProps(),
        ...getOptionsProps(),
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue?: any) => boolean | Promise<boolean>>,
            default: null,
        },
        emptyValue: { type: null, default: null },
        loading: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },
        vertical: { type: Boolean, default: false },
        // v-model
        modelValue: { type: null, default: null },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'clear'],
    // expose: ['focus', 'blur', 'validate', 'clear', 'reset'],
    setup(props, { emit }) {
        const {
            colorScheme,
            styleSet,
            disabled,
            emptyValue,
            grid,
            hidden,
            id,
            label,
            messages,
            modelValue,
            name,
            noMessages,
            noDefaultRules,
            options,
            optionDisabled,
            optionLabel,
            optionValue,
            readonly,
            required,
            rules,
            size,
            state,
            vertical,
            width,
        } = toRefs(props);

        const radioRefs: TemplateRef<InstanceType<typeof VsRadio>[]> = useTemplateRef('radioRefs');

        const inputValue = ref(modelValue.value);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { sizeClass } = useSizeClass(size);

        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsRadioSetStyleSet>(componentName, styleSet);

        const { getOptionLabel, getOptionValue, computedOptionKeys, isOptionValue } = useInputOption(
            inputValue,
            options,
            optionLabel,
            optionValue,
            ref(false),
            emptyValue,
        );

        function sanitizeValue(value: any) {
            if (isOptionValue(value)) {
                return value;
            }
            const isEmpty = value === null || value === undefined || objectUtil.isEqual(value, emptyValue.value);
            if (isEmpty) {
                return emptyValue.value;
            }
            // options를 비동기로 불러오는 중일 수 있어 정리를 미루고, options가 들어오면 useInputOption이 정리한다
            if (options.value.length === 0) {
                return value;
            }
            const attempted = JSON.stringify(value);
            const resetTo = JSON.stringify(emptyValue.value);
            logUtil.warning('VsRadioSet', `Tried to set ${attempted}, but it is not in options. Reset to ${resetTo}.`);
            return emptyValue.value;
        }

        const { defaultRules } = useOptionRules(required, isOptionValue);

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
        } = useLegacyInput(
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
                        inputValue.value = emptyValue.value;
                    },
                },
            },
        );

        const classObj = computed(() => ({
            'vs-vertical': vertical.value,
        }));

        const resolvedName = computed(() => name.value || computedId.value);

        function isOptionDisabled(option: any, index: number): boolean {
            return !!optionDisabled.value?.(option, index, options.value);
        }

        function onRadioUpdate(value: any) {
            if (objectUtil.isEqual(inputValue.value, value)) {
                return;
            }
            inputValue.value = value;
        }

        function onFocus(option: any, event: FocusEvent) {
            emit('focus', option, event);
        }

        function onBlur(option: any, event: FocusEvent) {
            emit('blur', option, event);
        }

        function focus() {
            const index = options.value.findIndex((option, i) => !isOptionDisabled(option, i));
            radioRefs.value?.[index]?.focus?.();
        }

        function blur() {
            radioRefs.value?.forEach((radio) => radio.blur?.());
        }

        return {
            hidden,
            label,
            width,
            grid,
            noMessages,
            colorScheme,
            options,
            required,
            radioRefs,
            colorSchemeClass,
            componentStyleSet,
            componentInlineStyle,
            classObj,
            sizeClass,
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            shake,
            inputValue,
            getOptionLabel,
            getOptionValue,
            isOptionDisabled,
            optionKeys: computedOptionKeys,
            resolvedName,
            onRadioUpdate,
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

<style src="./VsRadioSet.css" />
