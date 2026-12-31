import { computed, type ComputedRef, ref, type Ref, watch } from 'vue';
import type { Message, StateMessage } from '@/declaration';
import { createEvaluator, toErrorText } from '@/composables/input/input-evaluator';
import { logUtil } from '@/utils';

export function useInputMessages<T>(
    inputValue: Ref<T>,
    messages: Ref<Message<T>[]>,
    ruleMessages: Ref<StateMessage[]>,
) {
    const innerMessages: Ref<StateMessage[]> = ref([]);
    const showRuleMessages = ref(false);

    const { run } = createEvaluator<StateMessage>(
        (results) => {
            innerMessages.value = results;
        },
        (error) => {
            logUtil.error('useInputMessages', `message threw an error: ${String(error)}`);
            return { state: 'error', text: toErrorText(error) };
        },
    );

    function checkMessages() {
        return run(
            messages.value.map(
                (message) => () => (typeof message === 'function' ? message(inputValue.value) : message),
            ),
        );
    }

    watch(messages, checkMessages, { deep: true });

    const computedMessages: ComputedRef<StateMessage[]> = computed(() => {
        if (showRuleMessages.value) {
            return [...innerMessages.value, ...ruleMessages.value];
        }

        return innerMessages.value;
    });

    return { showRuleMessages, computedMessages, checkMessages };
}
