import { watch, type ComputedRef, type Ref } from 'vue';
import { logUtil, objectUtil } from '@/utils';
import type { SanitizedOptionValue } from './input-option-composable';

export function toggleOptionValue(values: any[], value: any, selected: boolean): any[] {
    const others = values.filter((v) => !objectUtil.isEqual(v, value));
    if (!selected) {
        return others;
    }
    return others.length === values.length ? [...values, value] : values;
}

export function useOptionNormalize(
    componentName: string,
    options: Ref<any[]>,
    multiple: Ref<boolean>,
    sanitize: (value: any) => SanitizedOptionValue,
) {
    function normalize(value: any): any {
        const { value: next, removed } = sanitize(value);
        if (removed.length > 0) {
            const attempted = JSON.stringify(value);
            const reason =
                multiple.value && Array.isArray(value)
                    ? `but some values are not in options: ${JSON.stringify(removed)}. Removed them.`
                    : `but it is not in options. Reset to ${JSON.stringify(next)}.`;
            logUtil.warning(componentName, `Tried to set ${attempted}, ${reason}`);
        }
        return next;
    }

    function renormalizeOnOptionsChange(inputValue: ComputedRef<any>, renormalize: (next: any) => void) {
        watch(options, (newOptions, oldOptions) => {
            // 빈 options는 아직 불러오는 중(또는 다시 불러오는 중)일 수 있어 정리를 미룬다
            if (newOptions.length === 0 || objectUtil.isEqual(newOptions, oldOptions)) {
                return;
            }
            const { value: next, removed } = sanitize(inputValue.value);
            if (removed.length > 0) {
                logUtil.warning(
                    'modelValue',
                    multiple.value
                        ? `Some selected values are no longer in options: ${JSON.stringify(removed)}. Removed them.`
                        : `Current value ${JSON.stringify(inputValue.value)} is no longer in options. ` +
                              `Reset to ${JSON.stringify(next)}.`,
                );
            }
            renormalize(next);
        });
    }

    return { normalize, renormalizeOnOptionsChange };
}
