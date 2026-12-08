> For English documentation, see [README.md](./README.md).

# useMessages

**사용 가능 버전**: 2.1.0+

전역 메시지 테이블(`createVlossom`의 `messages` 옵션)을 읽고, 문자열 또는 함수인 메시지를 문자열로 만들어 줍니다.

## Feature

- 반응형 메시지 테이블을 반환하므로 오버라이드한 메시지가 바로 반영됩니다
- `formatMessage`는 문자열 메시지와 `params`를 받는 함수 메시지 모두 문자열로 반환합니다

## Basic Usage

```html
<template>
    <button :aria-label="formatMessage(optionMessages.VS_ARIA_INPUT_CLEAR)">x</button>
    <span>{{ formatMessage(optionMessages.VS_VALIDATION_MAX_LENGTH, { value: 10 }) }}</span>
</template>

<script setup>
import { useMessages } from '@/composables';

const { optionMessages, formatMessage } = useMessages();
</script>
```

## Return Refs

| RefType          | Type                   | Description              |
| ---------------- | ---------------------- | ------------------------ |
| `optionMessages` | `Ref<VlossomMessages>` | 현재 전역 메시지 테이블. |

## Return Methods

| Method          | Parameters                                         | Description                                                    |
| --------------- | -------------------------------------------------- | -------------------------------------------------------------- |
| `formatMessage` | `template: VlossomMessage, params?: MessageParams` | 문자열이면 그대로, 함수면 `params`로 호출한 결과를 반환합니다. |

## Cautions

- 메시지는 함수로 오버라이드될 수 있으므로, 렌더링 전에 `formatMessage`를 거칩니다.
