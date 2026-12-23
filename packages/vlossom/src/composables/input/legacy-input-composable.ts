import {
    computed,
    nextTick,
    onBeforeMount,
    onMounted,
    onBeforeUnmount,
    onUnmounted,
    ref,
    shallowRef,
    useId,
    watch,
} from 'vue';
import type { InputComponentParams } from '@/declaration';
import { useInputForm } from '@/composables/input-form/input-form-composable';
import { useInputMessages } from '@/composables/input-messages/input-messages-composable';
import { useInputRules } from '@/composables/input-rules/input-rules-composable';
import { objectUtil } from '@/utils';

export function useLegacyInput<T = unknown>(ctx: any, inputParams: InputComponentParams<T>) {
    const { emit } = ctx;
    const {
        inputValue,
        modelValue,
        id = ref(''),
        disabled = ref(false),
        readonly = ref(false),
        messages = ref([]),
        rules = ref([]),
        defaultRules = ref([]),
        noDefaultRules = ref(false),
        state = ref('idle'),
        callbacks = {},
    } = inputParams;

    const innerId = `vs-input-${useId()}`;
    const computedId = computed(() => id.value || innerId);

    const isInitialized = ref(false);

    const initialValue = shallowRef(inputValue.value);

    const { ruleMessages, checkRules, waitRules } = useInputRules<T>(inputValue, rules, defaultRules, noDefaultRules);

    const { computedMessages, checkMessages, showRuleMessages } = useInputMessages(inputValue, messages, ruleMessages);

    // File은 own key가 없어서 radash isEqual이 서로 다른 인스턴스끼리도 동등 판정함 → reference 비교.
    function isInputValueEqual(a: unknown, b: unknown): boolean {
        if (a instanceof File && b instanceof File) {
            return a === b;
        }
        if (Array.isArray(a) && Array.isArray(b) && a.some((v) => v instanceof File)) {
            if (a.length !== b.length) {
                return false;
            }
            return a.every((v, i) => v === b[i]);
        }
        return objectUtil.isEqual(a, b);
    }

    const changed = computed(() => isInitialized.value && !isInputValueEqual(inputValue.value, initialValue.value));

    watch(
        inputValue,
        (value, oldValue) => {
            if (isInputValueEqual(value, oldValue)) {
                return;
            }

            if (!isInputValueEqual(value, modelValue.value)) {
                emit('update:modelValue', value);
            }
            if (callbacks.onChange) {
                callbacks.onChange(value, oldValue);
            }

            checkMessages();
            checkRules();

            if (!isInitialized.value) {
                return;
            }
            showRuleMessages.value = true;
            emit('change', value);
        },
        { deep: true },
    );

    watch(
        modelValue,
        (value) => {
            if (isInputValueEqual(value, inputValue.value)) {
                return;
            }
            inputValue.value = value;
        },
        { deep: true },
    );

    const valid = computed(() => ruleMessages.value.length === 0);
    watch(valid, () => {
        emit('update:valid', valid.value);
    });

    onBeforeMount(() => {
        if (callbacks.onBeforeMount) {
            callbacks.onBeforeMount();
        }
    });

    onMounted(() => {
        if (callbacks.onMounted) {
            callbacks.onMounted();
        }

        checkMessages();
        checkRules();
        // valid는 true로 시작하므로 첫 검사도 통과하면 watch가 emit하지 않는다
        if (valid.value) {
            emit('update:valid', true);
        }

        nextTick(() => {
            initialValue.value = objectUtil.clone(inputValue.value);
            isInitialized.value = true;
        });
    });

    onBeforeUnmount(() => {
        if (callbacks.onBeforeUnmount) {
            callbacks.onBeforeUnmount();
        }
    });

    onUnmounted(() => {
        if (callbacks.onUnmounted) {
            callbacks.onUnmounted();
        }
    });

    const shake = ref(false);
    async function validate(): Promise<boolean> {
        showRuleMessages.value = true;
        await nextTick(); // flush pending value watchers so the latest rule check has started
        await waitRules();
        if (!valid.value) {
            shake.value = false;
            nextTick(() => {
                shake.value = true;
            });
        }
        return valid.value;
    }

    function clear() {
        const oldValue = inputValue.value;

        if (callbacks.onClear) {
            callbacks.onClear();
        }

        emit('clear', oldValue);

        nextTick(() => {
            showRuleMessages.value = false;
        });
    }

    function reset() {
        inputValue.value = objectUtil.clone(initialValue.value);

        nextTick(() => {
            showRuleMessages.value = false;
        });
    }

    const { formDisabled, formReadonly } = useInputForm({
        id: computedId,
        valid,
        changed,
        validate,
        clear,
        reset,
    });

    const computedDisabled = computed(() => disabled.value || formDisabled.value);

    const computedReadonly = computed(() => readonly.value || formReadonly.value);

    watch(changed, () => {
        emit('update:changed', changed.value);
    });

    const computedState = computed(() => (showRuleMessages.value && !valid.value ? 'error' : state.value));

    // VsInputWrapper가 렌더하는 메시지 영역(`${id}-messages`)을 실제 입력 요소와 연결해, 검증 에러를 보조기술이 읽게 한다
    const ariaInvalid = computed(() => computedState.value === 'error' || undefined);
    const ariaDescribedby = computed(() =>
        computedMessages.value.length > 0 ? `${computedId.value}-messages` : undefined,
    );

    return {
        ariaInvalid,
        ariaDescribedby,
        changed,
        valid,
        shake,
        computedMessages,
        showRuleMessages,
        validate,
        clear,
        reset,
        computedId,
        computedDisabled,
        computedReadonly,
        computedState,
    };
}
