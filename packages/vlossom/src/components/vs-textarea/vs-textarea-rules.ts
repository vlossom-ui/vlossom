import type { Ref } from 'vue';
import type { VsTextareaValueType } from './types';
import { useMessages } from '@/composables';

export function useVsTextareaRules(
    required: Ref<boolean>,
    max: Ref<number | string>,
    min: Ref<number | string>,
    isEmpty: (v: VsTextareaValueType) => boolean,
) {
    const { optionMessages, formatMessage } = useMessages();
    function requiredCheck(v: VsTextareaValueType) {
        if (required.value && isEmpty(v)) {
            return optionMessages.value.VS_VALIDATION_REQUIRED;
        }

        return '';
    }

    // 빈 값 판정은 required rule에만 맡겨, required가 아닌 입력은 비워 둘 수 있게 한다
    function maxCheck(v: VsTextareaValueType) {
        if (isEmpty(v)) {
            return '';
        }
        const limit = Number(max.value);
        if (typeof v === 'string' && v.length > limit) {
            return formatMessage(optionMessages.value.VS_VALIDATION_MAX_LENGTH, { value: max.value });
        }

        return '';
    }

    function minCheck(v: VsTextareaValueType) {
        if (isEmpty(v)) {
            return '';
        }
        const limit = Number(min.value);
        if (typeof v === 'string' && v.length < limit) {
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
