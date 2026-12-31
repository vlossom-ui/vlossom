import { computed, onBeforeUnmount, onMounted, ref, shallowRef, toValue, useId, watch } from 'vue';
import type { InputParams } from '@/declaration';
import { useInputForm } from '@/composables/input-form/input-form-composable';
import { logUtil, objectUtil } from '@/utils';
import { useStatusEmit } from './input-status-emit-composable';
import { useValidation } from './input-validation-composable';

type Emit = (event: any, ...args: any[]) => void;

// 부모가 v-model 배열을 in-place로 바꿔도 내부 값과 구분되도록 배열 컨테이너는 경계에서 공유하지 않는다
const detach = objectUtil.copyIfArray;

export function useInput<T = unknown>(ctx: { emit: Emit }, params: InputParams<T>) {
    const { emit } = ctx;
    const {
        modelValue,
        normalize = (value: T) => value,
        normalizeDeps = ref(),
        emptyValue,
        isEqual = objectUtil.isEqualWithFileRef,
        getInitialValue = () => modelValue.value,
        beforeChange = ref(null),
        onClear,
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
    const changed = computed(() => !isEqual(inputValue.value, initialValue));

    const { valid, computedMessages, showRuleMessages, shake, evaluate, validate } = useValidation(
        inputValue,
        messages,
        rules,
        defaultRules,
        noDefaultRules,
    );
    const emitStatus = useStatusEmit(emit, valid, changed);

    const { formDisabled, formReadonly } = useInputForm({
        id: computedId,
        valid,
        changed,
        disabled,
        readonly,
        validate,
        clear,
        reset,
    });
    const computedDisabled = computed(() => disabled.value || formDisabled.value);
    const computedReadonly = computed(() => readonly.value || formReadonly.value);

    const computedState = computed(() => (showRuleMessages.value && !valid.value ? 'error' : state.value));
    // VsInputWrapper가 렌더하는 메시지 영역(`${id}-messages`)을 실제 입력 요소와 연결해, 검증 에러를 보조기술이 읽게 한다
    const ariaInvalid = computed(() => computedState.value === 'error' || undefined);
    const ariaDescribedby = computed(() =>
        computedMessages.value.length > 0 ? `${computedId.value}-messages` : undefined,
    );

    // 같은 tick에 여러 번 commit하면 modelValue prop은 아직 갱신 전이라, 부모가 가진 값을 따로 추적한다
    let outerValue = modelValue.value;

    // --- 값 파이프라인: normalize → compare → write(+ native 동기화) → notify ---

    function commit(next: T): boolean {
        const value = normalize(next);
        if (isEqual(value, inputValue.value)) {
            return false;
        }
        // useNative*가 이 대입에 동기로 반응하므로, notify가 시작될 때 native 요소는 이미 새 값이다
        inputValue.value = detach(value);
        notify();
        return true;
    }

    function notify() {
        syncModelValue();
        updateStatus();
        emit('change', detach(inputValue.value));
    }

    function syncModelValue() {
        if (!isEqual(inputValue.value, outerValue)) {
            outerValue = detach(inputValue.value);
            emit('update:modelValue', outerValue);
        }
    }

    function updateStatus() {
        evaluate();
        emitStatus();
    }

    function commitAndShowMessages(next: T): boolean {
        const committed = commit(next);
        if (committed) {
            showRuleMessages.value = true;
        }
        return committed;
    }

    // --- 진입점: 사용자 조작 ---

    let unmounted = false;
    onBeforeUnmount(() => {
        unmounted = true;
    });

    function isBlocked() {
        return unmounted || computedDisabled.value || computedReadonly.value;
    }

    function guard(to: T, optionValue: unknown, proceed: () => boolean): boolean | Promise<boolean> {
        if (isBlocked()) {
            return false;
        }
        const allowed = beforeChange.value ? beforeChange.value(detach(inputValue.value), to, optionValue) : true;
        if (!objectUtil.isThenable(allowed)) {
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
        const resolveNext = () => (typeof next === 'function' ? (next as (current: T) => T)(inputValue.value) : next);

        const proposed = normalize(resolveNext());
        if (isEqual(proposed, inputValue.value)) {
            return false;
        }
        return guard(proposed, optionValue, () => commitAndShowMessages(resolveNext()));
    }

    function clearByUser(): boolean | Promise<boolean> {
        return guard(normalize(toValue(emptyValue)), undefined, () => {
            clear();
            return true;
        });
    }

    // --- 진입점: 메서드 호출과 VsForm ---

    function clear() {
        emit('clear', detach(inputValue.value));
        commit(toValue(emptyValue));
        onClear?.();
        showRuleMessages.value = false;
    }

    function reset() {
        commit(initialValue);
        showRuleMessages.value = false;
    }

    // --- 진입점: prop 변경 ---

    watch(
        modelValue,
        (value) => {
            outerValue = value;
            commitAndShowMessages(value);
            // 정규화 결과가 내부 값과 같으면 commit이 알리지 않아 부모에 정규화 전 값이 남는다
            syncModelValue();
        },
        { deep: 1 },
    );

    watch(normalizeDeps, (deps, oldDeps) => {
        // 템플릿에 인라인으로 쓴 options는 렌더마다 새 배열이라 내용으로 비교한다
        if (objectUtil.isEqual(deps, oldDeps)) {
            return;
        }
        if (!commitAndShowMessages(inputValue.value)) {
            // rule도 options처럼 normalize가 의존하는 값을 볼 수 있어서, 값이 그대로여도 결과가 달라질 수 있다
            updateStatus();
        }
    });

    onMounted(() => {
        // 초기값은 commit을 거치지 않으므로, 정규화로 modelValue와 달라진 경우에만 여기서 값 이벤트를 낸다.
        // rule이 DOM이나 부모의 mount 이후 상태를 볼 수 있어서 첫 평가를 setup으로 당기지 않는다.
        if (isEqual(inputValue.value, outerValue)) {
            updateStatus();
        } else {
            notify();
        }
    });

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
