> For English documentation, see [README.md](./README.md).

# useNativeValue

**Available Version**: 2.5.0+

텍스트 입력 요소의 `value`를 값에 맞춥니다. 렌더 바인딩(`:value`)만으로 맞지 않는 경우를 보완합니다.

## Feature

- 값이 바뀌는 즉시 동기로 맞춥니다. 그래서 `useInput`의 `change` 안에서 읽는 `FormData`도 새 값과 같습니다
- 정규화 결과가 기존 값과 같아 렌더가 돌지 않을 때 남은 텍스트를 되돌립니다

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

| 인자 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `elementRef` | `Ref<HTMLInputElement \| HTMLTextAreaElement \| null \| undefined>` | — | Yes | 대상 요소. |
| `text` | `Ref<string>` | — | Yes | 요소에 표시할 텍스트. |

## Return Methods

| 메서드 | 파라미터 | 설명 |
| --- | --- | --- |
| `syncNativeValue` | `event: Event` | `setValue` 직후에 불러 요소의 텍스트를 값에 맞춥니다. 캐럿 위치를 유지하고, IME 조합 중에는 건너뜁니다. |
| `clearNativeValue` | — | 요소의 텍스트를 지웁니다. number 입력의 잘못된 텍스트처럼 값으로 읽히지 않는 텍스트도 지웁니다. |

## Cautions

- `:value` 바인딩을 대신하지 않습니다. 함께 사용하세요.
- focus 중인 요소는 값이 바뀌어도 즉시 쓰지 않습니다. 조합 중인 글자나 `1.` 같은 입력을 덮어쓰지 않기 위해서입니다.
- number 입력에는 `syncNativeValue`를 쓰지 마세요. `1.0`이 `1`로 바뀌어 `1.05`를 입력할 수 없습니다.
