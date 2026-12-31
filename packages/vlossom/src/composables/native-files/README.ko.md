> For English documentation, see [README.md](./README.md).

# useNativeFiles

**Available Version**: 2.5.0+

file input의 `files`를 값에 맞춥니다. 드롭하거나 삭제한 파일도 native form에 그대로 제출됩니다.

## Feature

- 값이 바뀌는 즉시 동기로 맞춥니다. 그래서 `useInput`의 `change` 안에서 읽는 `FormData`도 새 값과 같습니다
- 템플릿으로 바인딩할 수 없는 `files`를 `DataTransfer`로 대입합니다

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

| 인자 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `inputRef` | `Ref<HTMLInputElement \| null \| undefined>` | — | Yes | 대상 file input. |
| `files` | `Ref<File[]>` | — | Yes | 입력의 값. |

## Return Methods

| 메서드 | 파라미터 | 설명 |
| --- | --- | --- |
| `syncNativeFiles` | — | 값이 그대로여도 `files`를 맞춥니다. 대화상자를 취소하면 브라우저가 `files`를 비울 수 있어 `change` 핸들러에서 부릅니다. |

## Cautions

- `DataTransfer`가 없는 환경(jsdom 등)에서는 아무 일도 하지 않습니다.
