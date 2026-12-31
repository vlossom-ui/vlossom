> For English documentation, see [README.md](./README.md).

# useInput

**Available Version**: 2.0.0+

폼 입력 컴포넌트를 위한 중앙 컴포저블입니다. 입력 값을 소유하고, 모든 값 변경을 하나의 commit 파이프라인으로 처리하며, 유효성 검사 규칙, 메시지, 폼 통합, 비활성화/읽기 전용 상태를 함께 다룹니다.

## Feature

- `inputValue`를 소유하고 읽기 전용으로 내보냅니다. 값은 진입점(`setValue`, `clearByUser`, `clear`, `reset`)이나 `modelValue` prop으로만 바뀝니다
- 모든 변경은 하나의 파이프라인을 거칩니다: normalize → compare → write → native sync → notify (`update:modelValue` → rules/messages → `update:valid`/`update:changed` → `change`)
- `v-model` 바인딩 여부와 무관하게 동작하며, 내부 값이 기준입니다
- `beforeChange`는 사용자의 직접 조작에만 실행하고, async guard가 없으면 전부 동기로 처리합니다
- `v-model` 배열의 in-place 변경(`push`, `splice`, 인덱스 교체)을 지원하며, 배열 컨테이너를 부모와 공유하지 않습니다
- `useInputRules`, `useInputMessages`, `useInputForm`을 통합합니다
- 규칙 메시지를 표시하고 실패 시 흔들기 애니메이션을 트리거하는 `validate()` 메서드를 노출합니다

## Basic Usage

```html
<template>
    <vs-input-wrapper :id="computedId" :messages="computedMessages" :shake>
        <input
            :id="computedId"
            :value="inputValue"
            :disabled="computedDisabled"
            :readonly="computedReadonly"
            :aria-invalid
            :aria-describedby
            @input="setValue($event.target.value)"
        />
    </vs-input-wrapper>
</template>

<script setup>
import { toRefs } from 'vue';
import { useInput } from '@/composables';

const props = defineProps({
    modelValue: { type: String, default: '' },
    disabled: Boolean,
    readonly: Boolean,
    rules: { type: Array, default: () => [] },
    messages: { type: Array, default: () => [] },
    id: { type: String, default: '' },
    state: { type: String, default: 'idle' },
});

const emit = defineEmits(['update:modelValue', 'update:valid', 'update:changed', 'change', 'clear']);
const { modelValue, disabled, readonly, rules, messages, id, state } = toRefs(props);

const {
    inputValue,
    setValue,
    computedId,
    computedDisabled,
    computedReadonly,
    computedMessages,
    ariaInvalid,
    ariaDescribedby,
    shake,
    validate,
    clear,
    reset,
} = useInput(
    { emit },
    {
        modelValue,
        normalize: (value) => (value === null || value === undefined ? '' : String(value)),
        emptyValue: '',
        disabled,
        readonly,
        rules,
        messages,
        id,
        state,
    },
);

defineExpose({ validate, clear, reset });
</script>
```

## Args

| Arg      | 타입                 | 기본값 | 필수 | 설명                                                |
| -------- | -------------------- | ------ | ---- | --------------------------------------------------- |
| `ctx`    | `{ emit: Function }` | —      | Yes  | `emit` 함수를 제공하는 컴포넌트 컨텍스트.           |
| `params` | `InputParams<T>`     | —      | Yes  | 입력이 값을 다루는 방식을 설명하는 객체 (Types 참고). |

## Types

```typescript
interface InputParams<T> {
    modelValue: Ref<T>;
    normalize?: (value: T) => T;
    normalizeDeps?: Ref<unknown>;
    emptyValue: MaybeRefOrGetter<T>;
    isEqual?: (a: T, b: T) => boolean;
    getInitialValue?: () => T;
    beforeChange?: Ref<((from: T, to: T, optionValue?: any) => unknown) | null | undefined>;
    onClear?: () => void;
    id?: Ref<string>;
    disabled?: Ref<boolean>;
    readonly?: Ref<boolean>;
    messages?: Ref<Message<T>[]>;
    rules?: Ref<Rule<T>[]>;
    defaultRules?: Ref<Rule<T>[]>;
    noDefaultRules?: Ref<boolean>;
    state?: Ref<UIState>;
}
```

| 파라미터          | 설명                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `normalize`       | 들어온 값을 컴포넌트가 저장하는 형태로 바꿉니다. 멱등이어야 하고 경고 로그 외의 부작용이 없어야 합니다. 한 번의 변경에서 여러 번 실행될 수 있습니다. 생략하면 값을 그대로 씁니다. |
| `normalizeDeps`   | options처럼 `normalize`가 의존하는 ref입니다. 배열의 in-place 변경도 감지하려면 `computed(() => [...options.value])`처럼 복사본을 넘깁니다. 내용이 바뀌면 `beforeChange` 없이 현재 값을 다시 정규화하고, 값이 바뀌면 규칙 메시지를 표시합니다. 값이 그대로면 규칙만 다시 평가합니다. |
| `emptyValue`      | `clear()`가 commit하는 값입니다. 배열 값은 getter(`() => []`)로 넘깁니다.                                                                         |
| `isEqual`         | 파이프라인이 쓰는 비교 함수입니다. 기본은 깊은 비교이며 `File` 인스턴스는 참조로 비교합니다.                                                      |
| `getInitialValue` | `modelValue` 외의 prop이 초기값에 관여할 때 초기값을 계산합니다. 기본은 `modelValue`입니다.                                                       |
| `beforeChange`    | 사용자 조작을 commit하기 전에 `beforeChange(from, to, optionValue)`로 호출되는 guard입니다. falsy 결과(또는 그렇게 resolve되는 Promise)는 변경을 취소합니다. |
| `onClear`         | 비울 때마다(`VsForm` 포함) 호출됩니다. 네이티브 텍스트나 검색어처럼 `inputValue`에 없는 것을 정리하는 용도로만 씁니다.                                       |

## Return Refs

| RefType            | 타입                               | 설명                                                                                                          |
| ------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `inputValue`       | `ComputedRef<T>`                   | 현재 값(읽기 전용). native 요소는 이 값에 바인딩합니다.                                                       |
| `changed`          | `ComputedRef<boolean>`             | 현재 값이 정규화된 초기값과 다르면(dirty) `true`입니다. 초기값으로 되돌리면 다시 `false`가 됩니다.            |
| `valid`            | `ComputedRef<boolean>`             | 활성 규칙 메시지가 없으면 `true`.                                                                             |
| `shake`            | `Ref<boolean>`                     | `validate()` 실패 시마다 토글됩니다 — 흔들기 CSS 클래스에 바인딩하세요.                                       |
| `computedMessages` | `ComputedRef<StateMessage[]>`      | 표시할 정적 및 규칙 메시지의 통합 목록.                                                                       |
| `showRuleMessages` | `Ref<boolean>`                     | 현재 규칙 메시지가 표시되는지 여부.                                                                           |
| `computedId`       | `ComputedRef<string>`              | 요소 id (prop 값 또는 자동 생성).                                                                             |
| `computedDisabled` | `ComputedRef<boolean>`             | prop 또는 부모 폼이 입력을 비활성화할 때 `true`.                                                              |
| `computedReadonly` | `ComputedRef<boolean>`             | prop 또는 부모 폼이 읽기 전용으로 설정할 때 `true`.                                                           |
| `computedState`    | `ComputedRef<UIState>`             | 규칙 메시지가 표시되고 유효하지 않으면 `'error'`; 그 외에는 prop 상태.                                        |
| `ariaInvalid`      | `ComputedRef<true \| undefined>`   | `computedState`가 `'error'`인 동안 `true`.                                                                    |
| `ariaDescribedby`  | `ComputedRef<string \| undefined>` | 메시지가 있는 동안 `VsInputWrapper`가 렌더하는 메시지 영역의 id.                                              |

## Return Methods

| 메서드        | 파라미터                                                    | 설명                                                                                                                                                                                                                                              |
| ------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setValue`    | `next: T \| ((current: T) => T), options?: { optionValue? }` | 사용자의 직접 조작용 진입점입니다. `beforeChange`를 실행하고 값을 commit한 뒤 규칙 메시지를 표시합니다. 정규화한 값이 현재 값과 같거나 입력이 비활성화/읽기 전용이면 아무것도 하지 않습니다. commit 여부를 반환하며, `beforeChange`가 async일 때만 `Promise`입니다. |
| `clearByUser` | —                                                           | 사용자가 값을 비울 때(예: clear 버튼) 쓰는 진입점입니다. `beforeChange`를 실행하고 통과하면 `clear()`를 호출합니다.                                                                                                                              |
| `clear`       | —                                                           | 이전 값과 함께 `clear`를 emit하고, `emptyValue`를 commit한 뒤 규칙 메시지를 숨깁니다. `beforeChange`를 거치지 않습니다.                                                                                                                         |
| `reset`       | —                                                           | 초기값을 commit하고 규칙 메시지를 숨깁니다. 초기값이 여전히 유효하면 `changed`는 `false`가 됩니다. `beforeChange`를 거치지 않습니다.                                                                                                                                        |
| `validate`    | —                                                           | 규칙 메시지를 표시하고 대기 중인 비동기 규칙을 기다린 뒤, 유효하지 않으면 `shake`를 토글합니다. 유효하면 `true`로 resolve되는 `Promise<boolean>`을 반환합니다.                                                                                 |

## Hooks

| Hook              | 설명                                                                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `onMounted`       | rules/messages를 처음 평가하고 `update:valid`를 한 번 emit합니다. 정규화된 초기값이 `modelValue`와 다르면 `update:modelValue`와 `change`를 emit합니다. |
| `onBeforeUnmount` | 입력을 unmount된 것으로 표시해, async `beforeChange`를 기다리던 변경을 버립니다.                                                             |
| `watch`           | `normalizeDeps`가 바뀌면 다시 정규화합니다. `modelValue`를 한 단계 깊이로 감시해 외부 변경을 commit하고 규칙 메시지를 표시합니다. 정규화한 값이 부모의 값과 다르면 `inputValue`가 그대로여도 `update:modelValue`를 emit합니다.                                                        |

## Cautions

- `inputValue`는 읽기 전용입니다. 값은 `setValue`, `clearByUser`, `clear`, `reset`이나 `modelValue` prop으로만 바꿉니다.
- 초기값은 setup에서 동기로 정규화합니다. 이때 규칙 메시지를 표시하지 않고 `changed`는 `false`로 둡니다.
- `beforeChange`는 `setValue`와 `clearByUser`에서만 실행됩니다. `clear()`, `reset()`, `normalizeDeps` 변경, 외부 `modelValue` 변경은 거치지 않습니다.
- `beforeChange`가 async이면 `setValue`에 넘긴 updater는 guard가 끝난 시점의 값에 적용됩니다. 그 사이 입력이 unmount되었거나 비활성화/읽기 전용이 되면 변경을 버립니다.
- 배열 값은 받을 때, emit할 때(`clear` 포함), `beforeChange`에 현재 값으로 넘길 때 얕은 복사합니다. 원소는 참조를 유지하며, 원소 내부 변경(`model[0].name = 'x'`)은 감지하지 않습니다.
- 같은 tick에 값이 여러 번 바뀌면 그 횟수만큼 이벤트를 emit합니다.
- `noDefaultRules`가 `true`가 아닌 한 `defaultRules`는 `rules` 앞에 추가됩니다.
- native 동기화는 `useNativeValue`, `useNativeChecked`, `useNativeFiles`, `useNativeHiddenInputs`가 맡습니다. `inputValue`에서 파생된 ref를 넘기면 값을 쓰는 즉시, 이벤트보다 먼저 native 요소를 맞춥니다.
- `normalizeDeps`가 바뀌어 값이 정리되면 `changed`는 `true`가 됩니다. 초기값이 더 이상 유효하지 않으면 `reset()` 후에도 `true`입니다.
- 외부 값이 정규화하면 현재 값과 같아지는 경우, `change` 없이 정규화된 값만 `update:modelValue`로 돌려줍니다.
