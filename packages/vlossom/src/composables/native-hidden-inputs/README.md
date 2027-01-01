> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useNativeHiddenInputs

**Available Version**: 2.5.0+

Creates one hidden input per value for native form submission. Use it for inputs whose visible native elements cannot hold the value (`VsSelect`, `VsSelectButton`).

## Feature

- Syncs synchronously as soon as the value changes, so `FormData` read inside the `change` event of `useInput` already has the new value
- Creates no hidden input when `name` is empty
- Submits object values as JSON strings

## Basic Usage

```html
<template>
    <span ref="containerRef" hidden></span>
</template>

<script setup>
import { computed, useTemplateRef } from 'vue';
import { useNativeHiddenInputs } from '@/composables';

// name: toRefs(props) / inputValue, computedDisabled: useInput
const containerRef = useTemplateRef('containerRef');
const submitValues = computed(() => (inputValue.value === null ? [] : [inputValue.value]));
useNativeHiddenInputs(containerRef, name, submitValues, computedDisabled);
</script>
```

## Args

| Arg | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `containerRef` | `Ref<HTMLElement \| null \| undefined>` | — | Yes | A dedicated element that holds the hidden inputs. |
| `name` | `Ref<string>` | — | Yes | The name to submit. |
| `submitValues` | `Ref<unknown[]>` | — | Yes | The values to submit. |
| `disabled` | `Ref<boolean>` | — | Yes | When `true`, the values are not submitted. |

## Cautions

- It replaces all children of the container. Pass an empty, dedicated element.
- If a visible native element can hold the value, give it the `name` and do not use this composable. Using both submits the value twice.
- Hidden inputs are not part of the SSR output.
