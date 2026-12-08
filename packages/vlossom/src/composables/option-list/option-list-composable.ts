import { computed, type Ref } from 'vue';
import { stringUtil } from '@/utils';
import { useOptionLabelValue } from '@/composables/option-label-value/option-label-value-composable';

export function useOptionList(
    options: Ref<any[]>,
    optionLabel: Ref<string>,
    optionValue: Ref<string>,
    disabled: Ref<boolean | ((option: any, index: number, options: any[]) => boolean)>,
) {
    const { getOptionLabel, getOptionValue, getOptionKey } = useOptionLabelValue(optionLabel, optionValue);

    function getOptionId(option: any): string {
        // 원시값은 WeakMap에서 구분할 수 없기 때문에 hash로 정규화한다
        const baseKey = getOptionKey(option);
        return stringUtil.hash(baseKey);
    }

    const computedOptions = computed(() => {
        return options.value.map((option, index) => {
            const label = getOptionLabel(option);
            const value = getOptionValue(option);

            return {
                id: getOptionId(option),
                item: option,
                label,
                value,
                index,
                disabled:
                    typeof disabled.value === 'function'
                        ? disabled.value(option, index, options.value)
                        : disabled.value,
            };
        });
    });

    return {
        computedOptions,
    };
}
