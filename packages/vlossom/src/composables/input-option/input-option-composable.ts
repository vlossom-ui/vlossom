import { computed, ref, type ComputedRef, type Ref } from 'vue';
import { logUtil, objectUtil } from '@/utils';
import { useOptionLabelValue } from '@/composables/option-label-value/option-label-value-composable';

export function useInputOption(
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

    function normalize(value: any): any {
        if (value === null || value === undefined) {
            // 값이 null인 option을 emptyValue로 바꾸면 그 option을 선택할 수 없다
            return !multiple.value && isOptionValue(value) ? value : emptyValue.value;
        }

        const values = multiple.value && Array.isArray(value) ? value : [value];
        const kept = values.filter(isOptionValue);
        if (kept.length === 0 && objectUtil.isEqual(value, emptyValue.value)) {
            return emptyValue.value;
        }

        // options를 비동기로 불러오는 중일 수 있어 정리를 미룬다. options가 들어오면 다시 정규화한다
        if (options.value.length === 0) {
            return multiple.value ? values : value;
        }

        const removed = values.filter((v) => !isOptionValue(v));
        if (removed.length > 0) {
            logUtil.warning(
                'option',
                `Values not in options were removed: ${JSON.stringify(removed)}. ` +
                    'Check that the bound value exists in options.',
            );
        }
        if (kept.length === 0) {
            return emptyValue.value;
        }
        return multiple.value ? kept : value;
    }

    // options.push()처럼 배열을 그대로 두고 바꿔도 이전 내용과 비교되도록 복사해 둔다
    const normalizeDeps = computed(() => [[...options.value], optionValue.value, multiple.value, emptyValue.value]);

    function getSubmitValues(value: any): any[] {
        if (value === null || value === undefined) {
            return [];
        }
        const values = multiple.value && Array.isArray(value) ? value : [value];
        // options를 불러오는 중에도 값은 제출되어야 한다
        if (options.value.length === 0) {
            return objectUtil.isEqual(value, emptyValue.value) ? [] : values;
        }
        return values.filter(isOptionValue);
    }

    function toggleOptionValue(values: any[], value: any, selected: boolean): any[] {
        const others = values.filter((v) => !objectUtil.isEqual(v, value));
        if (!selected) {
            return others;
        }
        return others.length === values.length ? [...values, value] : values;
    }

    /**
     * 각 option의 렌더링 key 배열을 반환합니다.
     * 중복 기본 key는 `key#1`, `key#2`, ... 로 고유하게 만듭니다.
     * dev 환경에서는 중복 option 값에 대해 경고를 출력합니다.
     */
    const computedOptionKeys: ComputedRef<string[]> = computed(() => {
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

    return {
        getOptionLabel,
        getOptionValue,
        getOptionKey,
        computedOptionKeys,
        emptyValue,
        isOptionValue,
        normalize,
        normalizeDeps,
        getSubmitValues,
        toggleOptionValue,
    };
}
