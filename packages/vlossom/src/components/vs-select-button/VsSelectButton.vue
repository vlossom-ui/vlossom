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
            :class="['vs-select-button', colorSchemeClass, sizeClass, classObj]"
            :aria-busy="loading || undefined"
        >
            <div
                ref="groupRef"
                :class="[
                    'vs-select-button-group',
                    stateBoxClasses,
                    {
                        'vs-select-button-filled': !!width && typeof width !== 'object',
                        'vs-select-button-responsive': responsive,
                    },
                ]"
                :style="componentInlineStyle"
                :role="loading ? undefined : multiple ? 'group' : 'radiogroup'"
            >
                <template v-if="loading">
                    <vs-skeleton
                        v-for="n in skeletonCount"
                        :key="`vs-select-button-skeleton-${n}`"
                        class="vs-select-button-item-skeleton"
                        :style="{ width: getSkeletonWidth(n) }"
                        :color-scheme
                        :style-set="componentStyleSet.$skeleton"
                    />
                </template>
                <label
                    v-else
                    v-for="(option, index) in options"
                    :key="getOptionValue(option)"
                    class="vs-select-button-item"
                    :class="{
                        'vs-selected': isOptionSelected(option),
                        'vs-primary': isOptionSelected(option) && primary,
                    }"
                    :style="getItemStyleSet(option)"
                >
                    <input
                        ref="inputRefs"
                        :type="multiple ? 'checkbox' : 'radio'"
                        class="vs-select-button-item-input"
                        :name="multiple ? undefined : groupName"
                        :checked="isOptionSelected(option)"
                        :disabled="isOptionEffectivelyDisabled(option, index)"
                        :aria-label="$slots['option'] ? getOptionLabel(option) : undefined"
                        @click="onItemClick(option, index, $event)"
                        @change="onItemChange(option, index, $event)"
                        @focus="onOptionFocus(option, $event)"
                        @blur="onOptionBlur(option, $event)"
                    />
                    <span class="vs-select-button-item-content">
                        <slot
                            name="option"
                            :option
                            :value="getOptionValue(option)"
                            :label="getOptionLabel(option)"
                            :selected="isOptionSelected(option)"
                        >
                            {{ getOptionLabel(option) }}
                        </slot>
                    </span>
                </label>
            </div>
            <template v-if="name">
                <input
                    v-for="(value, index) in hiddenInputValues"
                    :key="`vs-select-button-hidden-${index}`"
                    type="hidden"
                    :name
                    :value="convertToString(value)"
                />
            </template>
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, ref, toRefs, watch, type PropType, type TemplateRef } from 'vue';
import { NOT_SELECTED, VsComponent, type Size } from '@/declaration';
import {
    getColorSchemeProps,
    getInputProps,
    getMinMaxProps,
    getOptionsProps,
    getResponsiveProps,
    getStyleSetProps,
} from '@/props';
import {
    useColorScheme,
    useIndexSelector,
    useInput,
    useInputOption,
    useSizeClass,
    useStateClass,
    useStyleSet,
} from '@/composables';
import { logUtil, objectUtil, stringUtil } from '@/utils';

import type { VsSelectButtonStyleSet } from './types';
import { useVsSelectButtonRules } from './vs-select-button-rules';

import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';
import VsSkeleton from '@/components/vs-skeleton/VsSkeleton.vue';

const componentName = VsComponent.VsSelectButton;

export default defineComponent({
    name: componentName,
    components: { VsInputWrapper, VsSkeleton },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsSelectButtonStyleSet>(),
        ...getInputProps<any, 'placeholder' | 'focusPlaceholder'>('placeholder', 'focusPlaceholder'),
        ...getResponsiveProps(),
        ...getOptionsProps(),
        ...getMinMaxProps(componentName),
        allowEmpty: { type: Boolean, default: false },
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue: any) => Promise<boolean> | null>,
            default: null,
        },
        loading: { type: Boolean, default: false },
        multiple: { type: Boolean, default: false },
        optionsDisabled: {
            type: [Boolean, Function] as PropType<boolean | ((option: any, index: number, options: any[]) => boolean)>,
            default: false,
        },
        primary: { type: Boolean, default: false },
        responsive: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },
        vertical: { type: Boolean, default: false },
        // v-model
        modelValue: { type: null, default: null },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'clear'],
    // expose: ['focus', 'blur', 'validate', 'clear', 'reset'],
    setup(props, { emit }) {
        const {
            allowEmpty,
            beforeChange,
            colorScheme,
            disabled,
            id,
            max,
            messages,
            min,
            modelValue,
            multiple,
            noDefaultRules,
            options,
            optionLabel,
            optionValue,
            optionsDisabled,
            readonly,
            required,
            rules,
            size,
            state,
            styleSet,
            vertical,
        } = toRefs(props);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);
        const { sizeClass } = useSizeClass(size);
        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsSelectButtonStyleSet>(
            componentName,
            styleSet,
        );

        const inputValue = ref<any>(
            multiple.value ? (Array.isArray(modelValue.value) ? modelValue.value : []) : (modelValue.value ?? null),
        );

        const { getOptionLabel, getOptionValue, isOptionValue } = useInputOption(
            inputValue,
            options,
            optionLabel,
            optionValue,
            multiple,
        );

        const { requiredCheck, maxCheck, minCheck } = useVsSelectButtonRules(
            multiple,
            required,
            max,
            min,
            isOptionValue,
        );

        const defaultRules = computed(() => {
            const arr = [];
            if (required.value) {
                arr.push(requiredCheck);
            }
            if (multiple.value && Number(min.value) > 0) {
                arr.push(minCheck);
            }
            if (multiple.value && Number(max.value) < Number.MAX_SAFE_INTEGER) {
                arr.push(maxCheck);
            }
            return arr;
        });

        function sanitizeValue(value: any): any {
            // options를 비동기로 불러오는 중일 수 있어 정리를 미루고, options가 들어오면 useInputOption이 정리한다
            if (options.value.length === 0) {
                return value;
            }

            if (multiple.value) {
                if (!Array.isArray(value)) {
                    return [];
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
                        componentName,
                        `Tried to set ${attempted}, but some values are not in options: ${missing}. Removed them.`,
                    );
                }
                return kept;
            }

            if (value === null || value === undefined || isOptionValue(value)) {
                return value;
            }

            logUtil.warning(
                componentName,
                `Tried to set ${JSON.stringify(value)}, but it is not in options. Reset to null.`,
            );
            return null;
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
                        inputValue.value = multiple.value ? [] : null;
                    },
                },
            },
        );

        function isOptionDisabled(option: any, index: number): boolean {
            if (typeof optionsDisabled.value === 'function') {
                return optionsDisabled.value(option, index, options.value);
            }
            return !!optionsDisabled.value;
        }

        function isOptionEffectivelyDisabled(option: any, index: number): boolean {
            return computedDisabled.value || isOptionDisabled(option, index);
        }

        function isOptionSelected(option: any): boolean {
            const value = getOptionValue(option);
            if (multiple.value) {
                return (
                    Array.isArray(inputValue.value) &&
                    inputValue.value.some((v: any) => objectUtil.isEqual(v, value))
                );
            }
            return objectUtil.isEqual(inputValue.value, value);
        }

        function getItemStyleSet(option: any) {
            const { $selected, ...base } = componentStyleSet.value.$item ?? {};
            if (isOptionSelected(option) && $selected) {
                return objectUtil.assign(base, $selected);
            }
            return base;
        }

        function restorePreviousChecked() {
            const idx = options.value.findIndex((option) =>
                objectUtil.isEqual(getOptionValue(option), inputValue.value),
            );
            const el = idx === -1 ? undefined : inputRefs.value?.[idx];
            if (el) {
                el.checked = true;
            }
        }

        // 네이티브 radio는 재클릭으로 해제되지 않아 allowEmpty는 change가 아닌 click에서 따로 처리한다
        async function onSingleClick(option: any, index: number, event: Event) {
            if (computedReadonly.value || isOptionEffectivelyDisabled(option, index)) {
                return;
            }
            if (!allowEmpty.value || !isOptionSelected(option)) {
                return;
            }
            const target = event.target as HTMLInputElement;
            const prev = inputValue.value;
            const beforeChangeFn = beforeChange.value;
            if (beforeChangeFn) {
                const ok = await beforeChangeFn(prev, null, getOptionValue(option));
                if (!ok) {
                    return;
                }
            }
            inputValue.value = null;
            target.checked = false;
            emit('clear', prev);
        }

        // readonly/beforeChange 거부 시 네이티브가 이미 바꿔놓은 checked를 직접 되돌린다
        async function onSingleChange(option: any, index: number, event: Event) {
            const target = event.target as HTMLInputElement;
            if (computedReadonly.value) {
                target.checked = false;
                restorePreviousChecked();
                return;
            }
            const optionVal = getOptionValue(option);
            const beforeChangeFn = beforeChange.value;
            if (beforeChangeFn) {
                const ok = await beforeChangeFn(inputValue.value, optionVal, optionVal);
                if (!ok) {
                    target.checked = false;
                    restorePreviousChecked();
                    return;
                }
            }
            inputValue.value = optionVal;
        }

        async function onMultipleChange(option: any, index: number, event: Event) {
            const target = event.target as HTMLInputElement;
            if (computedReadonly.value) {
                target.checked = isOptionSelected(option);
                return;
            }
            const optionVal = getOptionValue(option);
            const current = Array.isArray(inputValue.value) ? inputValue.value : [];
            const exists = current.some((v: any) => objectUtil.isEqual(v, optionVal));
            const next = exists
                ? current.filter((v: any) => !objectUtil.isEqual(v, optionVal))
                : [...current, optionVal];
            const beforeChangeFn = beforeChange.value;
            if (beforeChangeFn) {
                const ok = await beforeChangeFn(inputValue.value, next, optionVal);
                if (!ok) {
                    target.checked = exists;
                    return;
                }
            }
            inputValue.value = next;
        }

        function onItemClick(option: any, index: number, event: Event) {
            if (multiple.value) {
                return;
            }
            onSingleClick(option, index, event);
        }

        function onItemChange(option: any, index: number, event: Event) {
            if (isOptionEffectivelyDisabled(option, index)) {
                return;
            }
            if (multiple.value) {
                onMultipleChange(option, index, event);
            } else {
                onSingleChange(option, index, event);
            }
        }

        const hiddenInputValues = computed(() => {
            if (multiple.value) {
                return Array.isArray(inputValue.value) ? inputValue.value : [];
            }
            return inputValue.value === null || inputValue.value === undefined ? [] : [inputValue.value];
        });

        const groupRef: TemplateRef<HTMLDivElement> = ref(null);
        const inputRefs: TemplateRef<HTMLInputElement[]> = ref([]);

        const { selectedIndex, syncIndex, findActiveIndexForwardFrom } = useIndexSelector(
            options,
            computed(() => isOptionEffectivelyDisabled),
        );

        // focus()가 선택값 없을 때 첫 활성 옵션을 찾는 데만 selectedIndex를 쓴다. 이동/선택은 네이티브 radio 그룹에 맡긴다
        function syncSelectedIndex() {
            if (multiple.value) {
                return;
            }
            const idx = options.value.findIndex((option) =>
                objectUtil.isEqual(getOptionValue(option), inputValue.value),
            );
            syncIndex(idx);
        }

        watch([inputValue, options, multiple], syncSelectedIndex, { immediate: true });

        const groupName = computed(() => `${computedId.value}-group`);

        function onOptionFocus(option: any, e: FocusEvent): void {
            emit('focus', option, e);
        }

        function onOptionBlur(option: any, e: FocusEvent): void {
            emit('blur', option, e);
        }

        function focus(): void {
            const idx = multiple.value ? options.value.findIndex(isOptionSelected) : selectedIndex.value;
            const targetIdx = idx === NOT_SELECTED || idx === -1 ? findActiveIndexForwardFrom(0) : idx;
            if (targetIdx === NOT_SELECTED) {
                return;
            }
            inputRefs.value?.[targetIdx]?.focus();
        }

        function blur(): void {
            const el = groupRef.value?.querySelector<HTMLElement>(':focus');
            el?.blur();
        }

        const classObj = computed(() => ({
            'vs-vertical': vertical.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
        }));

        const { stateBoxClasses } = useStateClass(computedState);

        const skeletonCount = computed(() => options.value.length || 3);

        // 실제 옵션처럼 폭을 조금씩 다르게 줘서 로딩 중에도 버튼 그룹 모양을 유지한다
        const skeletonWidths = ['3.5rem', '5rem', '4rem'];
        function getSkeletonWidth(n: number): string {
            return skeletonWidths[(n - 1) % skeletonWidths.length];
        }

        return {
            groupRef,
            inputRefs,
            colorSchemeClass,
            sizeClass,
            componentStyleSet,
            componentInlineStyle,
            classObj,
            stateBoxClasses,
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            shake,
            inputValue,
            getOptionLabel,
            getOptionValue,
            isOptionSelected,
            isOptionEffectivelyDisabled,
            getItemStyleSet,
            groupName,
            onItemClick,
            onItemChange,
            onOptionFocus,
            onOptionBlur,
            hiddenInputValues,
            skeletonCount,
            getSkeletonWidth,
            validate,
            clear,
            reset,
            focus,
            blur,
            convertToString: stringUtil.convertToString,
        };
    },
});
</script>

<style src="./VsSelectButton.css" />
