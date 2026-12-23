> For English documentation, see [README.md](./README.md).

# useValueMatcher

**Available Version**: 2.0.0+

설정 가능한 `trueValue`와 `falseValue`로 단일 값 및 다중 값(배열) 모드를 모두 지원하는 체크박스 및 스위치 컴포넌트의 토글 스타일 값 매칭을 관리합니다.

## Feature

- 단일 및 다중(배열) 모드 모두에서 입력값이 `trueValue`와 일치하는지 결정합니다
- 현재 모드와 일관되게 값을 가져오고, 업데이트하고, 초기화하는 헬퍼를 제공합니다
- `objectUtil.isEqual`을 통해 깊은 동등 비교를 지원합니다

## Basic Usage

```html
<template>
    <input
        type="checkbox"
        :checked="isMatched(inputValue)"
        @change="toggle"
    />
</template>

<script setup>
import { ref } from 'vue';
import { useValueMatcher } from '@/composables';

const multiple = ref(false);
const inputValue = ref(false);
const trueValue = ref(true);
const falseValue = ref(false);

const { isMatched, getUpdatedValue, getClearedValue } = useValueMatcher(multiple, trueValue, falseValue);

function toggle(e) {
    inputValue.value = getUpdatedValue(inputValue.value, e.target.checked);
}
</script>
```

## Args

| 인자         | 타입           | 기본값 | 필수 | 설명                                                            |
| ------------ | -------------- | ------ | ---- | --------------------------------------------------------------- |
| `multiple`   | `Ref<boolean>` | —      | Yes  | `true`일 때 값은 배열로 처리되고 `trueValue`가 추가/제거됩니다. |
| `trueValue`  | `Ref<any>`     | —      | Yes  | "선택됨" / "켜짐" 상태를 나타내는 값.                           |
| `falseValue` | `Ref<any>`     | —      | Yes  | "선택 안 됨" / "꺼짐" 상태를 나타내는 값.                       |

## Types

추가로 내보내는 타입이 없습니다.

## Return Methods

| 메서드               | 파라미터                        | 설명                                                                                                               |
| -------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `isMatched`          | `value: any`                    | `value`가 `trueValue`와 같거나(단일) 포함하면(다중) `true`를 반환합니다.                                           |
| `getNormalizedValue` | `value: any`                    | 모드에 맞는 값을 반환합니다: 배열이 아니면 빈 배열(다중), `trueValue`가 아니면 `falseValue`(단일).                 |
| `getUpdatedValue`    | `value: any, isTruthy: boolean` | `value`에서 이어질 다음 값을 반환합니다: `trueValue`를 추가/제거한 배열(다중) 또는 `trueValue`/`falseValue`(단일). |
| `getClearedValue`    | —                               | 비운 값을 반환합니다: 빈 배열(다중) 또는 `falseValue`(단일).                                                       |

## Cautions

- 값을 직접 바꾸지 않고 계산만 합니다. 반환된 값은 호출하는 쪽에서 반영해야 합니다. 다중 모드에서 배열이 아닌 값은 빈 배열로 취급합니다.
- 모든 비교에 깊은 동등 비교(`objectUtil.isEqual`)가 사용되므로, 객체 타입의 `trueValue` / `falseValue`도 지원됩니다.
