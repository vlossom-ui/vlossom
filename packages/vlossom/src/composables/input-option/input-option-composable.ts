import { computed, watch, ref, type Ref } from 'vue';
import { logUtil, objectUtil } from '@/utils';
import { useOptionLabelValue } from '@/composables/option-label-value/option-label-value-composable';

export function useInputOption(
    inputValue: Ref<any>,
    options: Ref<any[]>,
    optionLabel: Ref<string>,
    optionValue: Ref<string>,
    multiple = ref(false),
    emptyValue: Ref<any> = computed(() => (multiple.value ? [] : null)),
) {
    const { getOptionLabel, getOptionValue, getOptionKey } = useOptionLabelValue(optionLabel, optionValue);

    function isOptionValue(value: any) {
        return options.value.some((option) => objectUtil.isEqual(getOptionValue(option), value));
    }

    function partitionOptionValues(values: any[]) {
        const kept: any[] = [];
        const removed: any[] = [];
        values.forEach((value) => (isOptionValue(value) ? kept : removed).push(value));
        return { kept, removed };
    }

    /**
     * 각 option의 렌더링 key 배열을 반환합니다.
     * 중복 기본 key는 `key#1`, `key#2`, ... 로 고유하게 만듭니다.
     * dev 환경에서는 중복 option 값에 대해 경고를 출력합니다.
     */
    const computedOptionKeys = computed<string[]>(() => {
        const baseKeys = options.value.map((option) => getOptionKey(option));
        const counts = new Map<string, number>();
        const keys: string[] = [];

        for (const base of baseKeys) {
            const count = counts.get(base) ?? 0;
            keys.push(count === 0 ? base : `${base}#${count}`);
            counts.set(base, count + 1);
        }

        if (import.meta.env.DEV) {
            const valueCounts = new Map<string, number>();
            for (const option of options.value) {
                const valKey = getOptionKey(option);
                valueCounts.set(valKey, (valueCounts.get(valKey) ?? 0) + 1);
            }
            for (const [key, count] of valueCounts) {
                if (count > 1) {
                    logUtil.warning(
                        'option',
                        `Duplicate option value detected (key: "${key}", count: ${count}). ` +
                            'This may cause unexpected v-model behavior.',
                    );
                }
            }
        }

        return keys;
    });

    watch(options, (newOptions, oldOptions) => {
        // 빈 options는 아직 불러오는 중(또는 다시 불러오는 중)일 수 있어 정리를 미룬다
        if (objectUtil.isEqual(newOptions, oldOptions) || newOptions.length === 0) {
            return;
        }

        if (multiple.value && Array.isArray(inputValue.value)) {
            const { kept: keptValues, removed: removedValues } = partitionOptionValues(inputValue.value);
            if (removedValues.length > 0) {
                logUtil.warning(
                    'modelValue',
                    `Some selected values are no longer in options: ${JSON.stringify(removedValues)}. Removed them.`,
                );
            }
            inputValue.value = keptValues.length > 0 ? keptValues : emptyValue.value;
        } else if (!isOptionValue(inputValue.value)) {
            const isEmpty =
                inputValue.value === null ||
                inputValue.value === undefined ||
                objectUtil.isEqual(inputValue.value, emptyValue.value);
            if (!isEmpty) {
                const current = JSON.stringify(inputValue.value);
                const resetTo = JSON.stringify(emptyValue.value);
                logUtil.warning('modelValue', `Current value ${current} is no longer in options. Reset to ${resetTo}.`);
            }
            inputValue.value = emptyValue.value;
        }
    });

    return {
        getOptionLabel,
        getOptionValue,
        getOptionKey,
        computedOptionKeys,
        isOptionValue,
        partitionOptionValues,
    };
}
