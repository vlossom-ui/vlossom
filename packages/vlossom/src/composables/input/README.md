> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useInput

**Available Version**: 2.0.0+

Central composable for form input components. It owns the input value and runs every value change through a single commit pipeline, together with validation rules, messages, form integration, and disabled/readonly states.

## Feature

- Owns `inputValue` and exposes it read-only; the only way to change it is through the entry points (`setValue`, `clearByUser`, `renormalize`, `clear`, `reset`) or the `modelValue` prop
- Every change goes through one pipeline: normalize → compare → write → notify (`update:modelValue` → rules/messages → `update:valid`/`update:changed` → `change`)
- Works with or without a `v-model` binding; the internal value is the source of truth
- Runs `beforeChange` only for direct user operations and stays fully synchronous when there is no async guard
- Supports in-place changes of a `v-model` array (`push`, `splice`, index assignment) without sharing the array container with the parent
- Integrates `useInputRules`, `useInputMessages`, and `useInputForm`
- Exposes a `validate()` method that shows rule messages and triggers a shake animation on failure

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

| Arg      | Type                 | Default | Required | Description                                                    |
| -------- | -------------------- | ------- | -------- | -------------------------------------------------------------- |
| `ctx`    | `{ emit: Function }` | —       | Yes      | Component context providing the `emit` function.               |
| `params` | `InputParams<T>`     | —       | Yes      | Object describing how the input handles its value (see Types). |

## Types

```typescript
interface InputParams<T> {
    modelValue: Ref<T>;
    normalize?: (value: T) => T;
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

| Param             | Description                                                                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `normalize`       | Converts any incoming value into the form the component stores. Must be idempotent and free of side effects other than warning logs; it can run several times per change. Defaults to returning the value as is. |
| `emptyValue`      | The value `clear()` commits. Pass a getter (`() => []`) for array values.                                                                                                 |
| `isEqual`         | Comparison used by the pipeline. Defaults to a deep comparison that compares `File` instances by reference.                                                               |
| `getInitialValue` | Computes the initial value when a prop other than `modelValue` takes part in it. Defaults to `modelValue`.                                                                |
| `beforeChange`    | Guard called as `beforeChange(from, to, optionValue)` before a user operation is committed. A falsy result (or a promise resolving to one) cancels the change.            |
| `onClear`         | Called on every clear, including by `VsForm`. Only for cleaning up what is not part of `inputValue`, such as leftover native text or a search keyword.                    |

## Return Refs

| RefType            | Type                               | Description                                                                                                                              |
| ------------------ | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `inputValue`       | `ComputedRef<T>`                   | The current value (read-only). Bind native elements to it.                                                                               |
| `changed`          | `ComputedRef<boolean>`             | `true` when the current value differs from the normalized initial value (dirty). Reverting to the initial value sets it back to `false`. |
| `valid`            | `ComputedRef<boolean>`             | `true` when there are no active rule messages.                                                                                           |
| `shake`            | `Ref<boolean>`                     | Toggled each time `validate()` fails — bind to a shake CSS class.                                                                        |
| `computedMessages` | `ComputedRef<StateMessage[]>`      | Combined list of static and rule messages to display.                                                                                    |
| `showRuleMessages` | `Ref<boolean>`                     | Whether rule messages are currently visible.                                                                                             |
| `computedId`       | `ComputedRef<string>`              | The element id (prop value or auto-generated).                                                                                           |
| `computedDisabled` | `ComputedRef<boolean>`             | `true` when the prop or the parent form disables the input.                                                                              |
| `computedReadonly` | `ComputedRef<boolean>`             | `true` when the prop or the parent form sets readonly.                                                                                   |
| `computedState`    | `ComputedRef<UIState>`             | `'error'` when rule messages are visible and invalid; otherwise the prop state.                                                          |
| `ariaInvalid`      | `ComputedRef<true \| undefined>`   | `true` while `computedState` is `'error'`.                                                                                               |
| `ariaDescribedby`  | `ComputedRef<string \| undefined>` | Id of the message area rendered by `VsInputWrapper` while there are messages.                                                            |

## Return Methods

| Method        | Parameters                                                   | Description                                                                                                                                                                                                                                                                                               |
| ------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setValue`    | `next: T \| ((current: T) => T), options?: { optionValue? }` | Entry point for direct user operations. Runs `beforeChange`, commits the value, then shows rule messages. Does nothing when the normalized value equals the current value or when the input is disabled/readonly. Returns whether the value was committed; a `Promise` only when `beforeChange` is async. |
| `clearByUser` | —                                                            | Entry point for a user clearing the value (e.g. a clear button). Runs `beforeChange` and calls `clear()` when it passes.                                                                                                                                                                                  |
| `renormalize` | `next?: T`                                                   | Entry point for when something `normalize` depends on changes, such as options. Commits the current value (or `next`) again and shows rule messages if the value changed. If the value stays the same, only the rules are evaluated again. Does not run `beforeChange`.                                                                                                    |
| `clear`       | —                                                            | Emits `clear` with the previous value, commits `emptyValue`, and hides rule messages. Does not run `beforeChange`.                                                                                                                                                                                        |
| `reset`       | —                                                            | Commits the initial value and hides rule messages, so `changed` becomes `false`. Does not run `beforeChange`.                                                                                                                                                                                             |
| `validate`    | —                                                            | Shows rule messages, waits for pending async rules, and toggles `shake` if invalid. Returns `Promise<boolean>` resolving to `true` if valid.                                                                                                                                                              |

## Hooks

| Hook              | Description                                                                                                                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onMounted`       | Runs the first rules/messages evaluation and emits `update:valid` once. Emits `update:modelValue` and `change` when the normalized initial value differs from `modelValue`.                                             |
| `onBeforeUnmount` | Marks the input as unmounted so that changes still waiting for an async `beforeChange` are dropped.                                                                                                                     |
| `watch`           | Watches `modelValue` (one level deep) and commits external changes, then shows rule messages. If normalization leaves the parent with a different value, emits `update:modelValue` even when `inputValue` is unchanged. |

## Cautions

- `inputValue` is read-only. Change the value only through `setValue`, `clearByUser`, `renormalize`, `clear`, `reset`, or the `modelValue` prop.
- The initial value is normalized synchronously in setup. It does not show rule messages and leaves `changed` as `false`.
- `beforeChange` runs only for `setValue` and `clearByUser`. `clear()`, `reset()`, `renormalize()`, and external `modelValue` changes skip it.
- When `beforeChange` is async, an updater passed to `setValue` is applied to the value at the time the guard resolves. The change is dropped if the input was unmounted, disabled, or set readonly in the meantime.
- Array values are shallow-copied when received, when emitted (including `clear`), and when passed to `beforeChange` as the current value. Elements keep their references, and changes inside an element (`model[0].name = 'x'`) are not detected.
- When the value changes several times in the same tick, the events are emitted that many times.
- `defaultRules` are prepended to `rules` unless `noDefaultRules` is `true`.
- When an external value normalizes to the current value, only `update:modelValue` is emitted with the normalized value, without `change`.
