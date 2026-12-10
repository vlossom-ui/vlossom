> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useMessages

**Available Version**: 2.1.0+

Reads the global message table (the `messages` option of `createVlossom`) and turns a message, which can be a string or a function, into a string.

## Feature

- Returns the reactive message table, so overridden messages are reflected immediately
- `getMessage` looks up a message by key and returns a string for both string messages and function messages that take `params`

## Basic Usage

```html
<template>
    <button :aria-label="getMessage('VS_ARIA_INPUT_CLEAR')">x</button>
    <span>{{ getMessage('VS_VALIDATION_MAX_LENGTH', { value: 10 }) }}</span>
</template>

<script setup>
import { useMessages } from '@/composables';

const { getMessage } = useMessages();
</script>
```

## Return Refs

| RefType          | Type                   | Description                       |
| ---------------- | ---------------------- | --------------------------------- |
| `optionMessages` | `Ref<VlossomMessages>` | The current global message table. |

## Return Methods

| Method       | Parameters                                                   | Description                                                                                                                                                                     |
| ------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getMessage` | `key: VlossomMessageKey, params?: VlossomMessageParams<key>` | Looks up the message for `key` and returns it as a string, calling it with `params` if it is a function. `params` is required only for keys whose default message takes params. |

## Cautions

- A message can be overridden with a function, so read it through `getMessage` instead of rendering `optionMessages` values directly.
