> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useNativeFiles

**Available Version**: 2.5.0+

Keeps the `files` of a file input equal to the value, so dropped or removed files are reflected in native form submission.

## Feature

- Syncs synchronously as soon as the value changes, so `FormData` read inside the `change` event of `useInput` already has the new value
- Assigns `files`, which cannot be bound in a template, through `DataTransfer`

## Basic Usage

```html
<template>
    <input ref="inputRef" type="file" multiple @change="onChange" />
</template>

<script setup>
import { useTemplateRef } from 'vue';
import { useNativeFiles } from '@/composables';

// inputValue, setValue: useInput
const inputRef = useTemplateRef('inputRef');
const { syncNativeFiles } = useNativeFiles(inputRef, inputValue);

function onChange(event) {
    const files = Array.from(event.target.files);
    if (files.length > 0) {
        setValue(files);
    }
    syncNativeFiles();
}
</script>
```

## Args

| Arg | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `inputRef` | `Ref<HTMLInputElement \| null \| undefined>` | — | Yes | The target file input. |
| `files` | `Ref<File[]>` | — | Yes | The input value. |

## Return Methods

| Method | Parameters | Description |
| --- | --- | --- |
| `syncNativeFiles` | — | Syncs `files` even when the value did not change. Call it in the `change` handler, because the browser may empty `files` when the dialog is canceled. |

## Cautions

- Does nothing where `DataTransfer` is unavailable, such as jsdom.
