> For English documentation, see [README.md](./README.md).

# useNativeHiddenInputs

**Available Version**: 2.5.0+

값마다 hidden input 하나를 만들어 native form에 제출합니다. 화면에 보이는 native 요소가 값을 담을 수 없는 입력(`VsSelect`, `VsSelectButton`)에 사용합니다.

## Feature

- 값이 바뀌는 즉시 동기로 맞춥니다. 그래서 `useInput`의 `change` 안에서 읽는 `FormData`도 새 값과 같습니다
- `name`이 비어 있으면 hidden input을 만들지 않습니다
- 객체 값은 JSON 문자열로 제출합니다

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

| 인자 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `containerRef` | `Ref<HTMLElement \| null \| undefined>` | — | Yes | hidden input을 담을 전용 요소. |
| `name` | `Ref<string>` | — | Yes | 제출할 이름. |
| `submitValues` | `Ref<unknown[]>` | — | Yes | 제출할 값 목록. |
| `disabled` | `Ref<boolean>` | — | Yes | `true`이면 제출에서 빠집니다. |

## Cautions

- 컨테이너의 자식을 모두 교체합니다. 비어 있는 전용 요소를 넘기세요.
- 보이는 native 요소가 값을 담을 수 있으면 그 요소에 `name`을 붙이고 이 컴포저블은 쓰지 않습니다. 함께 쓰면 값이 두 번 제출됩니다.
- SSR 결과에는 hidden input이 포함되지 않습니다.
