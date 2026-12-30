import { computed, nextTick, ref } from 'vue';
import type { Ref } from 'vue';
import type { Message, Rule } from '@/declaration';
import { useInputMessages } from '@/composables/input-messages/input-messages-composable';
import { useInputRules } from '@/composables/input-rules/input-rules-composable';

export function useValidation<T>(
    inputValue: Ref<T>,
    messages: Ref<Message<T>[]>,
    rules: Ref<Rule<T>[]>,
    defaultRules: Ref<Rule<T>[]>,
    noDefaultRules: Ref<boolean>,
) {
    const { ruleMessages, checkRules, waitRules } = useInputRules<T>(inputValue, rules, defaultRules, noDefaultRules);
    const { computedMessages, checkMessages, showRuleMessages } = useInputMessages(inputValue, messages, ruleMessages);
    const valid = computed(() => ruleMessages.value.length === 0);

    function evaluate() {
        checkMessages();
        checkRules();
    }

    const shake = ref(false);
    async function validate(): Promise<boolean> {
        showRuleMessages.value = true;
        await nextTick(); // 직전에 바뀐 modelValue나 rules의 watcher가 돌아야 최신 값으로 검사가 시작된다
        await waitRules();
        if (!valid.value) {
            shake.value = false;
            // 연속으로 실패해도 false가 한 번 렌더돼야 애니메이션이 다시 시작한다
            nextTick(() => {
                shake.value = true;
            });
        }
        return valid.value;
    }

    return { valid, computedMessages, showRuleMessages, shake, evaluate, validate };
}
