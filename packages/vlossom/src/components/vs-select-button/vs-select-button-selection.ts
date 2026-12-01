import { computed, type Ref } from 'vue';
import { objectUtil } from '@/utils';
import type { VsSelectButtonStyleSet } from './types';

export function useVsSelectButtonSelection(
    ctx: { emit: any },
    params: {
        inputValue: Ref<any>;
        multiple: Ref<boolean>;
        allowEmpty: Ref<boolean>;
        beforeChange: Ref<((from: any, to: any, optionValue: any) => Promise<boolean> | null) | null>;
        computedReadonly: Ref<boolean>;
        isOptionEffectivelyDisabled: (option: any, index: number) => boolean;
        getOptionValue: (option: any) => any;
        componentStyleSet: Ref<VsSelectButtonStyleSet>;
    },
) {
    const { emit } = ctx;
    const {
        inputValue,
        multiple,
        allowEmpty,
        beforeChange,
        computedReadonly,
        isOptionEffectivelyDisabled,
        getOptionValue,
        componentStyleSet,
    } = params;

    function isOptionSelected(option: any): boolean {
        const value = getOptionValue(option);
        if (multiple.value) {
            return (
                Array.isArray(inputValue.value) && inputValue.value.some((v: any) => objectUtil.isEqual(v, value))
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

    async function selectSingle(option: any, index: number) {
        if (computedReadonly.value || isOptionEffectivelyDisabled(option, index)) {
            return;
        }
        const optionVal = getOptionValue(option);
        const isCurrentlySelected = objectUtil.isEqual(inputValue.value, optionVal);
        if (isCurrentlySelected && !allowEmpty.value) {
            return;
        }
        const next = isCurrentlySelected && allowEmpty.value ? null : optionVal;
        const beforeChangeFn = beforeChange.value;
        if (beforeChangeFn) {
            const ok = await beforeChangeFn(inputValue.value, next, optionVal);
            if (!ok) {
                return;
            }
        }
        const prev = inputValue.value;
        inputValue.value = next;
        if (next === null) {
            emit('clear', prev);
        }
    }

    async function toggleMultiple(option: any, index: number) {
        if (computedReadonly.value || isOptionEffectivelyDisabled(option, index)) {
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
                return;
            }
        }
        inputValue.value = next;
    }

    function onOptionClick(option: any, index: number) {
        if (isOptionEffectivelyDisabled(option, index)) {
            return;
        }
        if (multiple.value) {
            toggleMultiple(option, index);
        } else {
            selectSingle(option, index);
        }
    }

    const hiddenInputValues = computed(() => {
        if (multiple.value) {
            return Array.isArray(inputValue.value) ? inputValue.value : [];
        }
        return inputValue.value === null || inputValue.value === undefined ? [] : [inputValue.value];
    });

    return {
        isOptionSelected,
        getItemStyleSet,
        selectSingle,
        toggleMultiple,
        onOptionClick,
        hiddenInputValues,
    };
}
