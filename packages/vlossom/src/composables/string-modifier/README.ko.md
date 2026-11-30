> For English documentation, see [README.md](./README.md).

# useStringModifier

**Available Version**: 2.0.0+

반응형 문자열 변환 수정자(`capitalize`, `lower`, `upper`)를 문자열 값에 적용합니다.

## Feature

- `capitalize`를 적용하여 문자열의 첫 번째 문자를 대문자로 만듭니다
- `lower`를 적용하여 전체 문자열을 소문자로 변환합니다
- `upper`를 적용하여 전체 문자열을 대문자로 변환합니다
- 활성 수정자가 없을 때 원래 문자열을 변경 없이 반환합니다
- 수정자는 `lower` → `upper` → `capitalize` 순서로 이전 결과에 이어서 적용됩니다 (예: `lower` + `capitalize`는 `HELLO`를 `Hello`로 바꿉니다)

## Basic Usage

```html
<template>
    <input v-model="inputValue" @input="onInput" />
</template>

<script setup>
import { ref } from 'vue';
import { useStringModifier } from '@/composables';

const modifiers = ref({ upper: true });
const { modifyStringValue } = useStringModifier(modifiers);

const inputValue = ref('');
function onInput(e) {
    inputValue.value = modifyStringValue(e.target.value);
}
</script>
```

## Args

| 인자        | 타입                   | 기본값 | 필수 | 설명                                             |
| ----------- | ---------------------- | ------ | ---- | ------------------------------------------------ |
| `modifiers` | `Ref<StringModifiers>` | —      | Yes  | 선택적 boolean 수정자 플래그가 있는 반응형 객체. |

## Types

```typescript
interface StringModifiers {
    capitalize?: boolean;
    lower?: boolean;
    upper?: boolean;
}
```

## Return Methods

| 메서드              | 파라미터        | 설명                                               |
| ------------------- | --------------- | -------------------------------------------------- |
| `modifyStringValue` | `value: string` | 활성 수정자를 기반으로 변환된 문자열을 반환합니다. |

## Cautions

- 여러 수정자가 동시에 활성화되면 `lower` → `upper` → `capitalize` 순서로 각각 이전 결과에 적용됩니다. `lower`와 `upper`를 함께 켜면 대문자가 됩니다.
