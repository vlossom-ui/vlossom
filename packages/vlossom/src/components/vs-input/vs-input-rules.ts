import { computed, type Ref } from 'vue';
import type { Rule } from '@/declaration';
import type { VsInputType, VsInputValueType } from './types';
import { useMessages, useTextRules } from '@/composables';

export function useVsInputRules(
    required: Ref<boolean>,
    max: Ref<number | string>,
    min: Ref<number | string>,
    type: Ref<VsInputType>,
    isEmpty: (v: VsInputValueType) => boolean,
    isFormatIncomplete: Ref<boolean>,
) {
    const { getMessage } = useMessages();
    const textRules = useTextRules(required, max, min, isEmpty);

    function maxCheck(v: VsInputValueType) {
        if (type.value !== 'number') {
            return textRules.maxCheck(v);
        }
        return !isEmpty(v) && typeof v === 'number' && v > Number(max.value)
            ? getMessage('VS_VALIDATION_MAX_VALUE', { value: max.value })
            : '';
    }

    function minCheck(v: VsInputValueType) {
        if (type.value !== 'number') {
            return textRules.minCheck(v);
        }
        return !isEmpty(v) && typeof v === 'number' && v < Number(min.value)
            ? getMessage('VS_VALIDATION_MIN_VALUE', { value: min.value })
            : '';
    }

    function formatCheck(v: VsInputValueType) {
        return !isEmpty(v) && isFormatIncomplete.value ? getMessage('VS_VALIDATION_FORMAT') : '';
    }

    const defaultRules = computed(() => {
        const arr: Rule<VsInputValueType>[] = [];
        if (required.value) {
            arr.push(textRules.requiredCheck);
        }
        arr.push(formatCheck);
        if (Number(max.value) < Number.MAX_SAFE_INTEGER) {
            arr.push(maxCheck);
        }
        if (Number(min.value) > Number.MIN_SAFE_INTEGER) {
            arr.push(minCheck);
        }
        return arr;
    });

    return {
        requiredCheck: textRules.requiredCheck,
        formatCheck,
        maxCheck,
        minCheck,
        defaultRules,
    };
}
