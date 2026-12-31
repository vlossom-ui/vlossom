import { computed, ref, type ComputedRef, type Ref } from 'vue';
import type { Rule } from '@/declaration';
import { useMessages } from '@/composables/messages/messages-composable';

export function useOptionRules(
    required: Ref<boolean>,
    isOptionValue: (value: any) => boolean,
    multiple: Ref<boolean> = ref(false),
    max: Ref<number | string> = ref(Number.MAX_SAFE_INTEGER),
    min: Ref<number | string> = ref(0),
) {
    const { getMessage } = useMessages();

    // 선택이 없으면 값이 배열이 아닌 null 등일 수 있고,
    // options를 불러오는 중에는 정리되지 않은 값이 남아 있을 수 있어 options에 있는 값만 센다
    function countSelected(value: any): number {
        if (multiple.value) {
            return Array.isArray(value) ? value.filter((v) => isOptionValue(v)).length : 0;
        }
        return isOptionValue(value) ? 1 : 0;
    }

    function requiredCheck(value: any): string {
        return required.value && countSelected(value) === 0 ? getMessage('VS_VALIDATION_REQUIRED') : '';
    }

    function maxCheck(value: any): string {
        if (!multiple.value) {
            return '';
        }
        const limit = Number(max.value);
        return countSelected(value) > limit ? getMessage('VS_VALIDATION_MAX_ITEMS', { value: max.value }) : '';
    }

    function minCheck(value: any): string {
        if (!multiple.value) {
            return '';
        }
        const limit = Number(min.value);
        return countSelected(value) < limit ? getMessage('VS_VALIDATION_MIN_ITEMS', { value: min.value }) : '';
    }

    const defaultRules: ComputedRef<Rule[]> = computed(() => {
        const arr: Rule<any>[] = [];
        if (required.value) {
            arr.push(requiredCheck);
        }
        if (multiple.value && Number(max.value) < Number.MAX_SAFE_INTEGER) {
            arr.push(maxCheck);
        }
        if (multiple.value && Number(min.value) > 0) {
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
