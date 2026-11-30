import type { Ref } from 'vue';
import type { VsInputType, VsInputValueType } from './types';
import { useMessages } from '@/composables';

export function useVsInputRules(
    required: Ref<boolean>,
    max: Ref<number | string>,
    min: Ref<number | string>,
    type: Ref<VsInputType>,
    isEmpty: (v: VsInputValueType) => boolean,
) {
    const { optionMessages, formatMessage } = useMessages();

    function requiredCheck(v: VsInputValueType) {
        if (required.value && isEmpty(v)) {
            return optionMessages.value.VS_VALIDATION_REQUIRED;
        }

        return '';
    }

    // 빈 값 판정은 required rule에만 맡겨, required가 아닌 입력은 비워 둘 수 있게 한다
    function maxCheck(v: VsInputValueType) {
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

    function minCheck(v: VsInputValueType) {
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

    return {
        requiredCheck,
        maxCheck,
        minCheck,
    };
}
