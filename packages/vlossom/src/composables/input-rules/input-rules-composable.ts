import { ref, computed, watch, type ComputedRef, type Ref } from 'vue';
import type { Rule, StateMessage } from '@/declaration';
import { createEvaluator, toErrorText } from '@/composables/input/input-evaluator';
import { logUtil } from '@/utils';

export function useInputRules<T>(
    inputValue: Ref<T>,
    rules: Ref<Rule<T>[]>,
    defaultRules: Ref<Rule<T>[]>,
    noDefaultRules: Ref<boolean>,
) {
    const computedRules: ComputedRef<Rule<T>[]> = computed(() => {
        if (noDefaultRules.value) {
            return rules.value;
        }

        return [...defaultRules.value, ...rules.value];
    });

    const ruleMessages: Ref<StateMessage[]> = ref([]);

    const { run, wait: waitRules } = createEvaluator<string>(
        (texts) => {
            ruleMessages.value = texts.filter(Boolean).map((text) => ({ state: 'error', text }));
        },
        // 예외를 던지는 rule도 검증 실패로 표시해야 valid가 true로 남거나 validate()가 reject되지 않는다
        (error) => {
            logUtil.error('useInputRules', `rule threw an error: ${String(error)}`);
            return toErrorText(error);
        },
    );

    function checkRules() {
        return run(computedRules.value.map((rule) => () => rule(inputValue.value)));
    }

    watch(computedRules, checkRules, { deep: true });

    return { ruleMessages, checkRules, waitRules };
}
