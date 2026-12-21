import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, toValue, useId, watch } from 'vue';
import type { InputParams } from '@/declaration';
import { useInputForm } from '@/composables/input-form/input-form-composable';
import { useInputMessages } from '@/composables/input-messages/input-messages-composable';
import { useInputRules } from '@/composables/input-rules/input-rules-composable';
import { logUtil, objectUtil } from '@/utils';
import { isThenable } from './input-evaluator';

// File은 own key가 없어서 radash isEqual이 서로 다른 인스턴스끼리도 동등 판정함 → reference 비교.
export function isInputValueEqual(a: unknown, b: unknown): boolean {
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

// 부모가 v-model 배열을 in-place로 바꿔도 내부 값과 구분되도록 배열 컨테이너는 경계에서 공유하지 않는다
function detach<T>(value: T): T {
    return Array.isArray(value) ? ([...value] as T) : value;
}

export function useInput<T = unknown>(ctx: { emit: (event: any, ...args: any[]) => void }, params: InputParams<T>) {
    const { emit } = ctx;
    const {
        modelValue,
        normalize,
        emptyValue,
        isEqual = isInputValueEqual,
        getInitialValue = () => modelValue.value,
        beforeChange = ref(null),
        id = ref(''),
        disabled = ref(false),
        readonly = ref(false),
        messages = ref([]),
        rules = ref([]),
        defaultRules = ref([]),
        noDefaultRules = ref(false),
        state = ref('idle'),
    } = params;

    const innerId = `vs-input-${useId()}`;
    const computedId = computed(() => id.value || innerId);

    const initialValue = detach(normalize(getInitialValue()));
    const inputValue = shallowRef(detach(initialValue));

    const { ruleMessages, checkRules, waitRules } = useInputRules<T>(inputValue, rules, defaultRules, noDefaultRules);

    const { computedMessages, checkMessages, showRuleMessages } = useInputMessages(inputValue, messages, ruleMessages);

    const changed = computed(() => !isEqual(inputValue.value, initialValue));

    const valid = computed(() => ruleMessages.value.length === 0);

    let emittedValid: boolean | undefined;
    let emittedChanged = false;
    function emitStatus() {
        if (valid.value !== emittedValid) {
            emittedValid = valid.value;
            emit('update:valid', emittedValid);
        }
        if (changed.value !== emittedChanged) {
            emittedChanged = changed.value;
            emit('update:changed', emittedChanged);
        }
    }
    // async rule 결과나 rules prop 변경은 commit 밖에서 valid를 바꾼다
    watch([valid, changed], emitStatus);

    function evaluate() {
        checkMessages();
        checkRules();
    }

    // 같은 tick에 여러 번 commit하면 modelValue prop은 아직 갱신 전이라, 부모가 가진 값을 따로 추적한다
    let outerValue = modelValue.value;

    function notify() {
        const value = detach(inputValue.value);
        if (!isEqual(value, outerValue)) {
            outerValue = value;
            emit('update:modelValue', value);
        }
        evaluate();
        emitStatus();
        emit('change', value);
    }

    function commit(next: T): boolean {
        const value = normalize(next);
        if (isEqual(value, inputValue.value)) {
            return false;
        }
        inputValue.value = detach(value);
        notify();
        return true;
    }

    watch(
        modelValue,
        (value) => {
            outerValue = value;
            if (commit(value)) {
                showRuleMessages.value = true;
            }
        },
        { deep: 1 },
    );

    onMounted(() => {
        // 초기값은 commit을 거치지 않으므로, 정규화로 modelValue와 달라진 경우에만 여기서 값 이벤트를 낸다.
        // rule이 DOM이나 부모의 mount 이후 상태를 볼 수 있어서 첫 평가를 setup으로 당기지 않는다.
        if (isEqual(inputValue.value, outerValue)) {
            evaluate();
            emitStatus();
            return;
        }
        notify();
    });

    let unmounted = false;
    onBeforeUnmount(() => {
        unmounted = true;
    });

    const shake = ref(false);
    async function validate(): Promise<boolean> {
        showRuleMessages.value = true;
        await nextTick(); // 직전에 바뀐 modelValue나 rules의 watcher가 돌아야 최신 값으로 검사가 시작된다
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
        emit('clear', inputValue.value);
        commit(toValue(emptyValue));
        showRuleMessages.value = false;
    }

    function reset() {
        commit(initialValue);
        showRuleMessages.value = false;
    }

    const { formDisabled, formReadonly } = useInputForm(computedId, valid, changed, validate, clear, reset);

    const computedDisabled = computed(() => disabled.value || formDisabled.value);

    const computedReadonly = computed(() => readonly.value || formReadonly.value);

    function isBlocked() {
        return unmounted || computedDisabled.value || computedReadonly.value;
    }

    function guard(to: T, optionValue: unknown, proceed: () => boolean): boolean | Promise<boolean> {
        if (isBlocked()) {
            return false;
        }
        const allowed = beforeChange.value ? beforeChange.value(inputValue.value, to, optionValue) : true;
        if (!isThenable(allowed)) {
            return !!allowed && proceed();
        }
        return Promise.resolve(allowed).then(
            (result) => !!result && !isBlocked() && proceed(),
            (error) => {
                logUtil.error('useInput', `beforeChange rejected: ${String(error)}`);
                return false;
            },
        );
    }

    function setValue(
        next: T | ((current: T) => T),
        { optionValue }: { optionValue?: unknown } = {},
    ): boolean | Promise<boolean> {
        // async guard를 기다리는 동안 값이 바뀔 수 있어서 updater는 호출할 때마다 최신 값에 다시 적용한다
        const propose = () =>
            normalize(typeof next === 'function' ? (next as (current: T) => T)(inputValue.value) : next);

        const proposed = propose();
        if (isEqual(proposed, inputValue.value)) {
            return false;
        }
        return guard(proposed, optionValue, () => {
            const committed = commit(propose());
            if (committed) {
                showRuleMessages.value = true;
            }
            return committed;
        });
    }

    function clearByUser(): boolean | Promise<boolean> {
        return guard(normalize(toValue(emptyValue)), undefined, () => {
            clear();
            return true;
        });
    }

    const computedState = computed(() => (showRuleMessages.value && !valid.value ? 'error' : state.value));

    // VsInputWrapper가 렌더하는 메시지 영역(`${id}-messages`)을 실제 입력 요소와 연결해, 검증 에러를 보조기술이 읽게 한다
    const ariaInvalid = computed(() => computedState.value === 'error' || undefined);
    const ariaDescribedby = computed(() =>
        computedMessages.value.length > 0 ? `${computedId.value}-messages` : undefined,
    );

    return {
        ariaInvalid,
        ariaDescribedby,
        inputValue: computed(() => inputValue.value),
        changed,
        valid,
        shake,
        computedMessages,
        showRuleMessages,
        setValue,
        clearByUser,
        validate,
        clear,
        reset,
        computedId,
        computedDisabled,
        computedReadonly,
        computedState,
    };
}
