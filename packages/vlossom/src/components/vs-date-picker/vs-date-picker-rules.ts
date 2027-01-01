import { computed, type ComputedRef, type Ref } from 'vue';
import type { Rule } from '@/declaration';
import { useMessages } from '@/composables';

export function useVsDatePickerRules(
    required: Ref<boolean>,
    min: Ref<string | undefined>,
    max: Ref<string | undefined>,
) {
    const { getMessage } = useMessages();
    function requiredCheck(v: string): string {
        if (required.value && !v) {
            return getMessage('VS_VALIDATION_REQUIRED');
        }
        return '';
    }

    function minCheck(v: string): string {
        if (!v || !min.value) {
            return '';
        }
        return v >= min.value ? '' : getMessage('VS_VALIDATION_DATE_MIN', { value: min.value });
    }

    function maxCheck(v: string): string {
        if (!v || !max.value) {
            return '';
        }
        return v <= max.value ? '' : getMessage('VS_VALIDATION_DATE_MAX', { value: max.value });
    }

    const defaultRules: ComputedRef<Rule<string>[]> = computed(() => {
        const arr: Rule<string>[] = [];
        if (required.value) {
            arr.push(requiredCheck);
        }
        if (max.value) {
            arr.push(maxCheck);
        }
        if (min.value) {
            arr.push(minCheck);
        }
        return arr;
    });

    return {
        requiredCheck,
        minCheck,
        maxCheck,
        defaultRules,
    };
}
