import type { Ref } from 'vue';
import { objectUtil } from '@/utils';

export function useValueMatcher(multiple: Ref<boolean>, trueValue: Ref<any>, falseValue: Ref<any>) {
    function isTrueValue(value: any): boolean {
        return objectUtil.isEqual(value, trueValue.value);
    }

    function isMatched(value: any): boolean {
        if (multiple.value) {
            return Array.isArray(value) && value.some(isTrueValue);
        }

        return isTrueValue(value);
    }

    function getNormalizedValue(value: any) {
        if (multiple.value) {
            return Array.isArray(value) ? value : [];
        }

        return isTrueValue(value) ? trueValue.value : falseValue.value;
    }

    function getUpdatedValue(value: any, isTruthy: boolean) {
        if (!multiple.value) {
            return isTruthy ? trueValue.value : falseValue.value;
        }

        const arrayValue = Array.isArray(value) ? value : [];
        if (isTruthy) {
            return isMatched(arrayValue) ? arrayValue : [...arrayValue, trueValue.value];
        }
        return arrayValue.filter((v: any) => !isTrueValue(v));
    }

    function getClearedValue() {
        return multiple.value ? [] : falseValue.value;
    }

    return {
        isMatched,
        getNormalizedValue,
        getUpdatedValue,
        getClearedValue,
    };
}
