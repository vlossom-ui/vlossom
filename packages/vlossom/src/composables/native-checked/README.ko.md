> For English documentation, see [README.md](./README.md).

# useNativeChecked

**Available Version**: 2.5.0+

checkbox와 radio의 `checked`를 값에 맞춥니다. `click.prevent`로 값을 직접 다루는 토글 입력에 사용합니다.

## Feature

- 값이 바뀌는 즉시 동기로 맞춥니다. 그래서 `useInput`의 `change` 안에서 읽는 `FormData`도 새 값과 같습니다
- 브라우저가 `preventDefault`된 클릭의 `checked`를 되돌리므로 다음 task에서 한 번 더 맞춥니다
- 요소 하나 또는 옵션 목록의 요소 여러 개를 지원합니다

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

| 인자 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `inputs` | `MaybeRefOrGetter<HTMLInputElement \| HTMLInputElement[] \| null \| undefined>` | — | Yes | 대상 요소. 렌더마다 달라지는 목록은 getter로 넘깁니다. |
| `checked` | `Ref<boolean \| boolean[]>` | — | Yes | 요소의 선택 상태. |

## Cautions

- `:checked` 바인딩을 대신하지 않습니다. 함께 사용하세요.
- 여러 요소를 넘길 때는 `inputs`와 `checked`의 순서가 같아야 합니다.
