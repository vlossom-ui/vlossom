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
        :required
        :no-messages
        :shake
        group-label
    >
        <template #label v-if="label || $slots['label']">
            <slot name="label" />
        </template>

        <div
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
            <vs-form-exclude v-else>
                <vs-checkbox
                    v-for="(option, index) in options"
                    :key="getOptionValue(option)"
                    ref="checkboxRefs"
                    class="vs-checkbox-item"
                    width="unset"
                    :model-value="inputValue"
                    :true-value="getOptionValue(option)"
                    :before-change
                    :style-set="checkboxStyleSet"
                    :check-label="getOptionLabel(option)"
                    :disabled="computedDisabled"
                    :readonly="computedReadonly"
                    :id="`${computedId}-${index}`"
                    :state="computedState"
                    multiple
                    no-label
                    no-messages
                    :color-scheme
                    :name
                    :size
                    @update:modelValue="onCheckboxUpdate"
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
            </vs-form-exclude>
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, ref, toRefs, type PropType, type TemplateRef } from 'vue';
import { VsComponent, type Size } from '@/declaration';
import {
    getColorSchemeProps,
    getOptionsProps,
    getInputProps,
    getResponsiveProps,
    getStyleSetProps,
    getMinMaxProps,
} from '@/props';
import { useColorScheme, useInput, useSizeClass, useStyleSet, useInputOption } from '@/composables';
import { logUtil, objectUtil } from '@/utils';

import type { VsCheckboxSetStyleSet } from './types';
import { useVsCheckboxSetRules } from './vs-checkbox-set-rules';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';
import VsCheckbox from '@/components/vs-checkbox/VsCheckbox.vue';
import VsSkeleton from '@/components/vs-skeleton/VsSkeleton.vue';
import VsFormExclude from '@/components/vs-form/VsFormExclude';

const componentName = VsComponent.VsCheckboxSet;

export default defineComponent({
    name: componentName,
    components: { VsInputWrapper, VsCheckbox, VsFormExclude, VsSkeleton },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsCheckboxSetStyleSet>(),
        ...getInputProps<any[], 'placeholder'>('placeholder'),
        ...getResponsiveProps(),
        ...getOptionsProps(),
        ...getMinMaxProps(componentName),
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue: any) => Promise<boolean> | null>,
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
            colorScheme,
            styleSet,
            disabled,
            id,
            modelValue,
            messages,
            options,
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

        const inputValue = ref<any[]>(modelValue.value || []);

        const { getOptionLabel, getOptionValue, isOptionValue } = useInputOption(
            inputValue,
            options,
            optionLabel,
            optionValue,
            ref(true),
        );

        const { requiredCheck, maxCheck, minCheck } = useVsCheckboxSetRules(required, max, min, isOptionValue);

        const defaultRules = computed(() => {
            const arr = [];
            if (required.value) {
                arr.push(requiredCheck);
            }
            if (Number(min.value) > 0) {
                arr.push(minCheck);
            }
            if (Number(max.value) < Number.MAX_SAFE_INTEGER) {
                arr.push(maxCheck);
            }
            return arr;
        });

        function sanitizeValue(value: any) {
            if (!Array.isArray(value)) {
                return [];
            }
            // options를 비동기로 불러오는 중일 수 있어 정리를 미루고, options가 들어오면 useInputOption이 정리한다
            if (options.value.length === 0) {
                return value;
            }
            const removed: any[] = [];
            const kept = value.filter((v: any) => {
                const found = isOptionValue(v);
                if (!found) {
                    removed.push(v);
                }
                return found;
            });
            if (removed.length > 0) {
                const attempted = JSON.stringify(value);
                const missing = JSON.stringify(removed);
                logUtil.warning(
                    'VsCheckboxSet',
                    `Tried to set ${attempted}, but some values are not in options: ${missing}. Removed them.`,
                );
            }
            return kept;
        }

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
                        inputValue.value = sanitizeValue(modelValue.value);
                    },
                    onChange: () => {
                        inputValue.value = sanitizeValue(inputValue.value);
                    },
                    onClear: () => {
                        inputValue.value = [];
                    },
                },
            },
        );

        const classObj = computed(() => ({
            'vs-vertical': vertical.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
        }));

        const checkboxStyleSet = computed(() => {
            return componentStyleSet.value?.$checkbox || {};
        });

        function onCheckboxUpdate(value: any[]) {
            if (objectUtil.isEqual(inputValue.value, value)) {
                return;
            }
            inputValue.value = value;
        }

        function onFocus(option: any, e: FocusEvent): void {
            emit('focus', option, e);
        }

        function onBlur(option: any, e: FocusEvent): void {
            emit('blur', option, e);
        }

        function focus(): void {
            checkboxRefs.value?.[0]?.focus();
        }

        function blur(): void {
            checkboxRefs.value?.[0]?.blur();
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
            onCheckboxUpdate,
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
