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
            ref="checkboxSetRef"
            :class="['vs-checkbox-set', colorSchemeClass, sizeClass, classObj]"
            :style="componentInlineStyle"
            :aria-busy="loading || undefined"
        >
            <vs-skeleton
                v-if="loading"
                class="vs-checkbox-set-skeleton"
                :color-scheme
                :style-set="componentStyleSet.$skeleton"
            />
            <template v-else>
                <vs-checkbox
                    v-for="(option, index) in options"
                    :key="optionKeys[index]"
                    ref="checkboxRefs"
                    class="vs-checkbox-item"
                    width="unset"
                    :model-value="inputValue"
                    :true-value="getOptionValue(option)"
                    :before-change="requestChange"
                    :style-set="checkboxStyleSet"
                    :check-label="getOptionLabel(option)"
                    :disabled="computedDisabled || isOptionDisabled(option, index)"
                    :readonly="computedReadonly"
                    :id="`${computedId}-${index}`"
                    :state="computedState"
                    multiple
                    no-label
                    no-messages
                    :color-scheme
                    :name
                    :size
                    @focus="onFocus(option, $event)"
                    @blur="onBlur(option, $event)"
                >
                    <template #check-label v-if="$slots['check-label']">
                        <slot
                            name="check-label"
                            :value="getOptionValue(option)"
                            :label="getOptionLabel(option)"
                            :option
                        />
                    </template>
                </vs-checkbox>
            </template>
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, ref, toRefs, type PropType, type TemplateRef, useTemplateRef } from 'vue';
import { VsComponent, type Size } from '@/declaration';
import {
    getColorSchemeProps,
    getOptionsProps,
    getInputProps,
    getResponsiveProps,
    getStyleSetProps,
    getMinMaxProps,
} from '@/props';
import { useColorScheme, useInput, useSizeClass, useStyleSet, useInputOption, useOptionRules } from '@/composables';
import { toggleOptionValue, useOptionNormalize } from '@/composables/input-option/option-normalize-composable';
import { useNativeChecked } from '@/composables/input/native-checked-composable';
import { objectUtil } from '@/utils';

import type { VsCheckboxSetStyleSet } from './types';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';
import VsCheckbox from '@/components/vs-checkbox/VsCheckbox.vue';
import VsSkeleton from '@/components/vs-skeleton/VsSkeleton.vue';

const componentName = VsComponent.VsCheckboxSet;

export default defineComponent({
    name: componentName,
    components: { VsInputWrapper, VsCheckbox, VsSkeleton },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsCheckboxSetStyleSet>(),
        ...getInputProps<any[], 'placeholder'>('placeholder'),
        ...getResponsiveProps(),
        ...getOptionsProps(),
        ...getMinMaxProps(componentName),
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue?: any) => boolean | Promise<boolean>>,
            default: null,
        },
        loading: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },
        vertical: { type: Boolean, default: false },
        // v-model
        modelValue: {
            type: Array as PropType<any[]>,
            default: () => [],
        },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'clear'],
    // expose: ['focus', 'blur', 'validate', 'clear', 'reset'],
    setup(props, { emit }) {
        const {
            beforeChange,
            colorScheme,
            styleSet,
            disabled,
            id,
            modelValue,
            messages,
            options,
            optionDisabled,
            optionLabel,
            optionValue,
            readonly,
            required,
            rules,
            size,
            state,
            max,
            min,
            noDefaultRules,
            vertical,
        } = toRefs(props);

        const checkboxRefs: TemplateRef<InstanceType<typeof VsCheckbox>[]> = ref([]);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { sizeClass } = useSizeClass(size);

        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsCheckboxSetStyleSet>(componentName, styleSet);

        const multiple = ref(true);

        const { getOptionLabel, getOptionValue, computedOptionKeys, isOptionValue, sanitize } = useInputOption(
            options,
            optionLabel,
            optionValue,
            multiple,
        );

        const { defaultRules } = useOptionRules(required, isOptionValue, multiple, max, min);

        const { normalize, renormalizeOnOptionsChange } = useOptionNormalize(
            componentName,
            options,
            multiple,
            sanitize,
        );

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
        } = useInput<any[]>(
            { emit },
            {
                modelValue,
                normalize: (value) => normalize(Array.isArray(value) ? value : []),
                emptyValue: () => [],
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

        const checkboxSetRef: TemplateRef<HTMLDivElement> = useTemplateRef('checkboxSetRef');

        // 자식의 checked는 다음 렌더에야 따라와서, Set의 change 안에서 읽는 FormData가 맞도록 여기서도 맞춘다
        useNativeChecked(
            () => Array.from(checkboxSetRef.value?.querySelectorAll<HTMLInputElement>('.vs-checkbox-input') ?? []),
            () =>
                options.value.map((option) =>
                    inputValue.value.some((v: any) => objectUtil.isEqual(v, getOptionValue(option))),
                ),
        );

        const classObj = computed(() => ({
            'vs-vertical': vertical.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
        }));

        const checkboxStyleSet = computed(() => {
            return componentStyleSet.value?.$checkbox || {};
        });

        function isOptionDisabled(option: any, index: number): boolean {
            return !!optionDisabled.value?.(option, index, options.value);
        }

        function requestChange(_from: any, _to: any, value: any) {
            const selected = !inputValue.value.some((v: any) => objectUtil.isEqual(v, value));
            setValue((current) => toggleOptionValue(current, value, selected), { optionValue: value });
            // 자식까지 commit하면 change에서 값을 되돌렸을 때 자식만 선택된 채 남아서, 자식은 내려준 값만 따르게 한다
            return false;
        }

        function onFocus(option: any, e: FocusEvent): void {
            emit('focus', option, e);
        }

        function onBlur(option: any, e: FocusEvent): void {
            emit('blur', option, e);
        }

        function focus(): void {
            const index = options.value.findIndex((option, i) => !isOptionDisabled(option, i));
            checkboxRefs.value?.[index]?.focus();
        }

        function blur(): void {
            checkboxRefs.value?.forEach((checkbox) => checkbox.blur());
        }

        return {
            checkboxRefs,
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
            checkboxStyleSet,
            shake,
            inputValue,
            getOptionLabel,
            getOptionValue,
            isOptionDisabled,
            optionKeys: computedOptionKeys,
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

<style src="./VsCheckboxSet.css" />
