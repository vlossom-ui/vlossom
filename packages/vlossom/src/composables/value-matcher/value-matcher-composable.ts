import { type ComputedRef, type Ref, computed } from 'vue';
import { logUtil, objectUtil } from '@/utils';

// 같은 v-model 배열을 공유하는 여러 입력이 checked로 마운트되면 부모 갱신 전에 연달아 값을 추가하므로,
// 부모 배열을 직접 바꾸지 않고 원래 배열별로 누적된 값을 이어받아 마지막 emit이 모든 값을 포함하게 한다
const pendingArrayValues = new WeakMap<any[], any[]>();

export function useValueMatcher(
    multiple: Ref<boolean>,
    inputValue: Ref<any>,
    trueValue: Ref<any>,
    falseValue: Ref<any>,
) {
    const isNotArrayValue = computed(() => !Array.isArray(inputValue.value));

    function getArrayValue() {
        return isNotArrayValue.value ? [] : inputValue.value;
    }

    function isValueEqual(a: any, b: any) {
        return objectUtil.isEqual(a, b);
    }

    function isValueExistAtArray(arrayValue: any[]) {
        return arrayValue.some((v: any) => isValueEqual(v, trueValue.value));
    }

    const isMatched: ComputedRef<boolean> = computed(() => {
        if (multiple.value) {
            if (isNotArrayValue.value) {
                return false;
            }
            return isValueExistAtArray(inputValue.value);
        }

        return isValueEqual(inputValue.value, trueValue.value);
    });

    function getInitialValue() {
        if (multiple.value) {
            return getArrayValue();
        }

        return isValueEqual(inputValue.value, trueValue.value) ? trueValue.value : falseValue.value;
    }

    function addTrueValue() {
        if (!multiple.value) {
            return;
        }

        if (isNotArrayValue.value) {
            logUtil.warning('vaalue-matcher', 'modelValue is not array');
            return;
        }

        const sourceArray: any[] = inputValue.value;
        const baseArray = pendingArrayValues.get(sourceArray) ?? sourceArray;
        if (isValueExistAtArray(baseArray)) {
            return;
        }
        const nextArray = [...baseArray, trueValue.value];
        pendingArrayValues.set(sourceArray, nextArray);
        inputValue.value = nextArray;
    }

    function getUpdatedValue(isTruthy: boolean) {
        if (multiple.value) {
            const arrayValue = getArrayValue();
            if (isTruthy) {
                if (isValueExistAtArray(arrayValue)) {
                    return arrayValue;
                }
                return [...arrayValue, trueValue.value];
            }
            return arrayValue.filter((v: any) => !isValueEqual(v, trueValue.value));
        }

        return isTruthy ? trueValue.value : falseValue.value;
    }

    function getClearedValue() {
        if (multiple.value) {
            return [];
        }

        return falseValue.value;
    }

    return {
        isMatched,
        getInitialValue,
        getUpdatedValue,
        getClearedValue,
        addTrueValue,
    };
}
