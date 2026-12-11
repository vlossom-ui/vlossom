import { computed, type Ref } from 'vue';
import type { Rule } from '@/declaration';
import { useMessages } from '@/composables/messages/messages-composable';

export function useTextRules<T>(
    required: Ref<boolean>,
    max: Ref<number | string>,
    min: Ref<number | string>,
    isEmpty: (v: T) => boolean,
) {
    const { getMessage } = useMessages();

    // emptyValue에 상관없이 빈 값은 길이 0인 문자열로 센다
    function getText(v: T): unknown {
        return isEmpty(v) ? '' : v;
    }

    function requiredCheck(v: T): string {
        return required.value && isEmpty(v) ? getMessage('VS_VALIDATION_REQUIRED') : '';
    }

    function maxCheck(v: T): string {
        const text = getText(v);
        const limit = Number(max.value);
        return typeof text === 'string' && text.length > limit
            ? getMessage('VS_VALIDATION_MAX_LENGTH', { value: max.value })
            : '';
    }

    function minCheck(v: T): string {
        const text = getText(v);
        const limit = Number(min.value);
        return typeof text === 'string' && text.length < limit
            ? getMessage('VS_VALIDATION_MIN_LENGTH', { value: min.value })
            : '';
    }

    const defaultRules = computed(() => {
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
