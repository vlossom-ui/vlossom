import { computed, type Ref } from 'vue';
import type { VsInputType, VsInputValueType } from './types';
import { useMessages } from '@/composables';

export function useVsInputRules<T extends VsInputValueType = VsInputValueType>(
    required: Ref<boolean>,
    max: Ref<number | string>,
    min: Ref<number | string>,
    type: Ref<VsInputType>,
    isEmpty: (v: T) => boolean,
) {
    const { optionMessages, formatMessage } = useMessages();

    function requiredCheck(v: T) {
        if (required.value && isEmpty(v)) {
            return optionMessages.value.VS_VALIDATION_REQUIRED;
        }

        return '';
    }

    // 빈 값 판정은 required rule에만 맡겨, required가 아닌 입력은 비워 둘 수 있게 한다
    function maxCheck(v: T) {
        if (isEmpty(v)) {
            return '';
        }
        const limit = Number(max.value);
        if (type.value === 'number' && typeof v === 'number' && v > limit) {
            return formatMessage(optionMessages.value.VS_VALIDATION_MAX_VALUE, { value: max.value });
        }

        if (type.value !== 'number' && typeof v === 'string' && v.length > limit) {
            return formatMessage(optionMessages.value.VS_VALIDATION_MAX_LENGTH, { value: max.value });
        }

        return '';
    }

    function minCheck(v: T) {
        if (isEmpty(v)) {
            return '';
        }
        const limit = Number(min.value);
        if (type.value === 'number' && typeof v === 'number' && v < limit) {
            return formatMessage(optionMessages.value.VS_VALIDATION_MIN_VALUE, { value: min.value });
        }

        if (type.value !== 'number' && typeof v === 'string' && v.length < limit) {
            return formatMessage(optionMessages.value.VS_VALIDATION_MIN_LENGTH, { value: min.value });
        }

        return '';
    }

    const defaultRules = computed(() => {
        const rules = [];
        if (required.value) {
            rules.push(requiredCheck);
        }
        if (Number(max.value) < Number.MAX_SAFE_INTEGER) {
            rules.push(maxCheck);
        }
        if (Number(min.value) > 0) {
            rules.push(minCheck);
        }
        return rules;
    });

    return {
        requiredCheck,
        maxCheck,
        minCheck,
        defaultRules,
    };
}
