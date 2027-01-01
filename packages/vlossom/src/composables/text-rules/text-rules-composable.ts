import { computed, type ComputedRef, type Ref } from 'vue';
import type { Rule } from '@/declaration';
import { useMessages } from '@/composables/messages/messages-composable';

export function useTextRules<T>(
    required: Ref<boolean>,
    max: Ref<number | string>,
    min: Ref<number | string>,
    isEmpty: (v: T) => boolean,
) {
    const { getMessage } = useMessages();

    function requiredCheck(v: T): string {
        return required.value && isEmpty(v) ? getMessage('VS_VALIDATION_REQUIRED') : '';
    }

    // 빈 값 판정은 required rule에만 맡겨, required가 아닌 입력은 비워 둘 수 있게 한다
    function maxCheck(v: T): string {
        return !isEmpty(v) && typeof v === 'string' && v.length > Number(max.value)
            ? getMessage('VS_VALIDATION_MAX_LENGTH', { value: max.value })
            : '';
    }

    function minCheck(v: T): string {
        return !isEmpty(v) && typeof v === 'string' && v.length < Number(min.value)
            ? getMessage('VS_VALIDATION_MIN_LENGTH', { value: min.value })
            : '';
    }

    const defaultRules: ComputedRef<Rule<T>[]> = computed(() => {
        const arr: Rule<T>[] = [];
        if (required.value) {
            arr.push(requiredCheck);
        }
        if (Number(max.value) < Number.MAX_SAFE_INTEGER) {
            arr.push(maxCheck);
        }
        if (Number(min.value) > 0) {
            arr.push(minCheck);
        }
        return arr;
    });

    return {
        requiredCheck,
        maxCheck,
        minCheck,
        defaultRules,
    };
}
