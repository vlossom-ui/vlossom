import { computed, type Ref } from 'vue';
import { objectUtil } from '@/utils';
import type { OptionItem } from '@/declaration';

export function useSelectValue({
    inputValue,
    computedOptions,
    filteredOptions,
    multiple,
    isOptionValue,
    toggleOptionValue,
}: {
    inputValue: Readonly<Ref<any>>;
    computedOptions: Ref<OptionItem[]>;
    filteredOptions: Ref<OptionItem[]>;
    multiple: Ref<boolean>;
    isOptionValue: (value: any) => boolean;
    toggleOptionValue: (values: any[], value: any, selected: boolean) => any[];
}) {
    const selectedOptions = computed(() => {
        const value = inputValue.value;
        if (value === undefined || value === null) {
            return [];
        }
        const values: any[] = multiple.value && Array.isArray(value) ? value : [value];
        return values
            .map((v) => computedOptions.value.find((option) => objectUtil.isEqual(option.value, v)))
            .filter((option): option is OptionItem => option !== undefined);
    });

    const selectedOptionIds = computed(() => selectedOptions.value.map((option) => option.id));

    const selectedValues = computed(() => selectedOptions.value.map((option) => option.value));

    const isEmpty = computed(() => selectedOptions.value.length === 0);

    const availableOptions = computed(() => filteredOptions.value.filter((option) => !option.disabled));

    const isSelectedAll = computed(
        () =>
            multiple.value &&
            availableOptions.value.length > 0 &&
            availableOptions.value.every((option) => isSelected(option.id)),
    );

    function isSelected(optionId: string) {
        return selectedOptionIds.value.includes(optionId);
    }

    // emptyValue가 배열이 아니거나 options에 없는 값일 수 있어, 다음 값에 섞이지 않게 options에 있는 값만 이어받는다
    function toOptionValues(current: any): any[] {
        return Array.isArray(current) ? current.filter(isOptionValue) : [];
    }

    function getSelectedValue(current: any, optionId: string): any {
        const option = availableOptions.value.find(({ id }) => id === optionId);
        if (!option) {
            return current;
        }
        return multiple.value ? toggleOptionValue(toOptionValues(current), option.value, true) : option.value;
    }

    function getDeselectedValue(current: any, optionId: string): any {
        const option = computedOptions.value.find(({ id }) => id === optionId);
        if (!option) {
            return current;
        }
        if (multiple.value) {
            return toggleOptionValue(toOptionValues(current), option.value, false);
        }
        return objectUtil.isEqual(current, option.value) ? null : current;
    }

    function getAllSelectedValue(current: any): any[] {
        return availableOptions.value.reduce(
            (values, option) => toggleOptionValue(values, option.value, true),
            toOptionValues(current),
        );
    }

    function getAllDeselectedValue(current: any): any[] {
        return availableOptions.value.reduce(
            (values, option) => toggleOptionValue(values, option.value, false),
            toOptionValues(current),
        );
    }

    return {
        isSelectedAll,
        isEmpty,
        selectedOptions,
        selectedValues,
        isSelected,
        getSelectedValue,
        getDeselectedValue,
        getAllSelectedValue,
        getAllDeselectedValue,
    };
}
