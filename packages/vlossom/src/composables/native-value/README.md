> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useNativeValue

**Available Version**: 2.5.0+

Keeps the `value` of a text element equal to the input value. It covers the cases that a render binding (`:value`) cannot.

## Feature

- Syncs synchronously as soon as the value changes, so `FormData` read inside the `change` event of `useInput` already has the new value
- Restores leftover text when the normalized value equals the current value and no render happens

## Basic Usage

```html
<template>
    <input ref="inputRef" :value="text" @input="onInput" />
</template>

<script setup>
import { computed, useTemplateRef } from 'vue';
import { useNativeValue } from '@/composables';

// inputValue, setValue: useInput
const inputRef = useTemplateRef('inputRef');
const text = computed(() => String(inputValue.value ?? ''));
const { syncNativeValue } = useNativeValue(inputRef, text);

function onInput(event) {
    setValue(event.target.value);
    syncNativeValue(event);
}
</script>
```

## Args

| Arg | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `elementRef` | `Ref<HTMLInputElement \| HTMLTextAreaElement \| null \| undefined>` | — | Yes | The target element. |
| `text` | `Ref<string>` | — | Yes | The text the element should show. |

## Return Methods

| Method | Parameters | Description |
| --- | --- | --- |
| `syncNativeValue` | `event: Event` | Call right after `setValue` to match the text to the value. Keeps the caret position and skips during IME composition. |
| `clearNativeValue` | — | Clears the text, including text that is not readable as a value, such as invalid text in a number input. |

## Cautions

- It does not replace the `:value` binding. Use both.
- A focused element is not written when the value changes, so that text being composed or partial input such as `1.` is not overwritten.
- Do not use `syncNativeValue` for number inputs. `1.0` would become `1`, which makes `1.05` impossible to type.
