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
            ref="radioSetRef"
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
                    :before-change="requestChange"
                    :color-scheme
                    :required
                    :size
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
import { useColorScheme, useInput, useInputOption, useOptionRules, useSizeClass, useStyleSet } from '@/composables';
import { getColorSchemeProps, getOptionsProps, getInputProps, getResponsiveProps, getStyleSetProps } from '@/props';
import { VsComponent, type Size } from '@/declaration';
import { useOptionNormalize } from '@/composables/input-option/option-normalize-composable';
import { useNativeChecked } from '@/composables/input/native-checked-composable';
import { objectUtil } from '@/utils';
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
            beforeChange,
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

        const multiple = ref(false);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { sizeClass } = useSizeClass(size);

        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsRadioSetStyleSet>(componentName, styleSet);

        const { getOptionLabel, getOptionValue, computedOptionKeys, isOptionValue, sanitize } = useInputOption(
            options,
            optionLabel,
            optionValue,
            multiple,
            emptyValue,
        );

        const { normalize, renormalizeOnOptionsChange } = useOptionNormalize(
            componentName,
            options,
            multiple,
            sanitize,
        );

        const { defaultRules } = useOptionRules(required, isOptionValue);

        const {
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            inputValue,
            shake,
            setValue,
            renormalize,
            validate,
            clear,
            reset,
        } = useInput(
            { emit },
            {
                modelValue,
                normalize,
                emptyValue,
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

        renormalizeOnOptionsChange(inputValue, renormalize);

        const radioSetRef: TemplateRef<HTMLDivElement> = useTemplateRef('radioSetRef');

        // 자식의 checked는 다음 렌더에야 따라와서, Set의 change 안에서 읽는 FormData가 맞도록 여기서도 맞춘다
        useNativeChecked(
            () => Array.from(radioSetRef.value?.querySelectorAll<HTMLInputElement>('.vs-radio-input') ?? []),
            () => options.value.map((option) => objectUtil.isEqual(inputValue.value, getOptionValue(option))),
        );

        const classObj = computed(() => ({
            'vs-vertical': vertical.value,
        }));

        const resolvedName = computed(() => name.value || computedId.value);

        function isOptionDisabled(option: any, index: number): boolean {
            return !!optionDisabled.value?.(option, index, options.value);
        }

        function requestChange(_from: any, _to: any, value: any) {
            setValue(value, { optionValue: value });
            // 자식까지 commit하면 change에서 값을 되돌렸을 때 자식만 선택된 채 남아서, 자식은 내려준 값만 따르게 한다
            return false;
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
            requestChange,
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
