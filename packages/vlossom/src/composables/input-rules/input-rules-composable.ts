import { ref, type Ref, computed, watch } from 'vue';
import type { Rule, StateMessage } from '@/declaration';
import { logUtil } from '@/utils';

// 예외를 던지는 rule도 검증 실패로 표시해야 valid가 true로 남거나 validate()가 reject되지 않는다
function toRuleErrorText(error: unknown): string {
    logUtil.error('useInputRules', `rule threw an error: ${String(error)}`);
    return error instanceof Error && error.message ? error.message : String(error);
}

export function useInputRules<T>(
    inputValue: Ref<T>,
    rules: Ref<Rule<T>[]>,
    defaultRules: Ref<Rule<T>[]>,
    noDefaultRules: Ref<boolean>,
) {
    const computedRules = computed(() => {
        if (noDefaultRules.value) {
            return rules.value;
        }

        return [...defaultRules.value, ...rules.value];
    });

    const ruleMessages: Ref<StateMessage[]> = ref([]);
    let checkId = 0;
    let latestCheck: Promise<void> = Promise.resolve();
    function checkRules() {
        latestCheck = runRules();
        return latestCheck;
    }

    // resolves once the latest check (including any started while waiting) has finished
    async function waitRules(): Promise<void> {
        const check = latestCheck;
        await check;
        if (check !== latestCheck) {
            return waitRules();
        }
    }

    async function runRules() {
        const id = ++checkId;
        const syncMessages: StateMessage[] = [];
        const pendingRules: PromiseLike<string>[] = [];

        computedRules.value.forEach((rule) => {
            let result: ReturnType<Rule<T>>;
            try {
                result = rule(inputValue.value);
            } catch (error) {
                result = toRuleErrorText(error);
            }
            if (!result) {
                return;
            }
            if (typeof (result as PromiseLike<string>).then === 'function') {
                pendingRules.push(result as PromiseLike<string>);
            } else {
                syncMessages.push({ state: 'error', text: result as string });
            }
        });

        ruleMessages.value = syncMessages;
        if (pendingRules.length === 0) {
            return;
        }

        const settled = await Promise.allSettled(pendingRules);
        // drop results of outdated calls (value or rules changed while pending)
        if (id !== checkId) {
            return;
        }
        const asyncMessages: StateMessage[] = settled
            .map((result) => (result.status === 'fulfilled' ? result.value : toRuleErrorText(result.reason)))
            .filter(Boolean)
            .map((text) => ({ state: 'error', text }));
        ruleMessages.value = [...syncMessages, ...asyncMessages];
    }
    watch(computedRules, checkRules, { deep: true });

    return { ruleMessages, checkRules, waitRules };
}
