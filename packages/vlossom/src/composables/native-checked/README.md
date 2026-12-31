> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useNativeChecked

**Available Version**: 2.5.0+

Keeps the `checked` state of checkboxes and radios equal to the value. Use it for toggle inputs that handle the value themselves with `click.prevent`.

## Feature

- Syncs synchronously as soon as the value changes, so `FormData` read inside the `change` event of `useInput` already has the new value
- Syncs once more in the next task, because the browser reverts `checked` after a click with `preventDefault`
- Supports a single element or several elements of an option list

## Basic Usage

```html
<template>
    <input ref="inputRef" type="checkbox" :checked="isChecked" @click.prevent="setValue(!isChecked)" />
</template>

<script setup>
import { computed, useTemplateRef } from 'vue';
import { useNativeChecked } from '@/composables';

// inputValue, setValue: useInput
const inputRef = useTemplateRef('inputRef');
const isChecked = computed(() => inputValue.value === true);
useNativeChecked(inputRef, isChecked);
</script>
```

## Args

| Arg | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `inputs` | `MaybeRefOrGetter<HTMLInputElement \| HTMLInputElement[] \| null \| undefined>` | — | Yes | The target element(s). Pass a getter for a list that changes between renders. |
| `checked` | `Ref<boolean \| boolean[]>` | — | Yes | The checked state of the element(s). |

## Cautions

- It does not replace the `:checked` binding. Use both.
- When passing several elements, `inputs` and `checked` must be in the same order.
