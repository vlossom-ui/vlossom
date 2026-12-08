import type { Ref } from 'vue';
import { logUtil, objectUtil, stringUtil } from '@/utils';

export function useOptionLabelValue(optionLabel: Ref<string>, optionValue: Ref<string>) {
    const optionKeyMap = new WeakMap<object, string>();

    function getOptionLabel(option: any): string {
        if (objectUtil.isObject(option)) {
            if (optionLabel.value) {
                const label = objectUtil.get(option, optionLabel.value);

                if (label === undefined || label === null) {
                    logUtil.error(
                        'option-label',
                        `${optionLabel.value} is not found in option: ${JSON.stringify(option)}`,
                    );

                    return JSON.stringify(option);
                }

                if (typeof label === 'string') {
                    return label;
                }

                return JSON.stringify(label);
            }
            return JSON.stringify(option);
        }

        return option + '';
    }

    function getOptionValue(option: any) {
        if (objectUtil.isObject(option) && optionValue.value) {
            const value = objectUtil.get(option, optionValue.value);

            if (value === undefined) {
                logUtil.error('option-value', `${optionValue.value} is not found in option: ${JSON.stringify(option)}`);

                return option;
            }

            return value;
        }

        return option;
    }

    /**
     * 옵션의 안정적인 기본 키를 반환합니다.
     * - 원시값: `${typeof option}:${String(option)}` (타입 충돌 방지)
     * - 객체 + 원시 optionValue: 추출된 값으로 같은 규칙 적용
     * - 객체 (optionValue 없거나 비원시): WeakMap 기반 ID (참조가 안정적)
     */
    function getOptionKey(option: any): string {
        if (objectUtil.isObject(option)) {
            if (optionValue.value) {
                const val = objectUtil.get(option, optionValue.value);
                if (val !== undefined && !objectUtil.isObject(val)) {
                    return `${typeof val}:${String(val)}`;
                }
            }
            let id = optionKeyMap.get(option);
            if (!id) {
                id = stringUtil.createID();
                optionKeyMap.set(option, id);
            }
            return id;
        }
        return `${typeof option}:${String(option)}`;
    }

    return {
        getOptionLabel,
        getOptionValue,
        getOptionKey,
    };
}
