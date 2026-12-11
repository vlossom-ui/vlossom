> For English documentation, see [README.md](./README.md).

# useOptionRules

**사용 가능 버전**: 2.4.0+

`options`에서 값을 고르는 인풋에 필요한 유효성 검사 규칙(필수, 다중 선택의 최대/최소 개수)을 반환합니다.

## Feature

- `requiredCheck` — required가 true이고 `options`에 있는 값이 하나도 선택되지 않았을 때 실패
- `maxCheck` / `minCheck` — 다중 선택 개수가 `max`를 초과하거나 `min` 미만일 때 실패, 단일 선택에서는 항상 통과
- `options`에 있는 값만 세므로 options를 불러오는 중 남아 있는 값은 세지 않음
- `defaultRules` — 위 규칙 중 실제로 설정된 것만 required, max, min 순서로 담음

## Basic Usage

```html
<script setup>
import { ref } from 'vue';
import { useInputOption, useOptionRules } from '@/composables';

const inputValue = ref([]);
const options = ref(['A', 'B', 'C']);
const required = ref(true);
const multiple = ref(true);
const max = ref(2);
const min = ref(1);

const { isOptionValue } = useInputOption(inputValue, options, ref(''), ref(''), multiple);
const { defaultRules } = useOptionRules(required, isOptionValue, multiple, max, min);
</script>
```

## Args

| 인자            | 타입                      | 기본값                         | 필수 | 설명                                |
| --------------- | ------------------------- | ------------------------------ | ---- | ----------------------------------- |
| `required`      | `Ref<boolean>`            | —                              | Yes  | 하나 이상 선택해야 하는지 여부      |
| `isOptionValue` | `(value: any) => boolean` | —                              | Yes  | 값이 `options`에 있는지 반환        |
| `multiple`      | `Ref<boolean>`            | `ref(false)`                   | No   | 값이 여러 선택을 담은 배열인지 여부 |
| `max`           | `Ref<number \| string>`   | `ref(Number.MAX_SAFE_INTEGER)` | No   | 다중 선택의 최대 개수               |
| `min`           | `Ref<number \| string>`   | `ref(0)`                       | No   | 다중 선택의 최소 개수               |

## Types

추가로 export하는 타입이 없습니다.

## Return Refs

| RefType        | 타입                       | 설명                                                                                                         |
| -------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `defaultRules` | `ComputedRef<Rule<any>[]>` | `useInput`에 넘길 규칙. required이면 `requiredCheck`, 다중 선택이고 제한이 있으면 `maxCheck`/`minCheck` 포함 |

## Return Methods

| 메서드          | 파라미터     | 설명                                                           |
| --------------- | ------------ | -------------------------------------------------------------- |
| `requiredCheck` | `value: any` | required가 true이고 선택된 option 값이 없으면 에러 메시지 반환 |
| `maxCheck`      | `value: any` | 다중 선택 개수가 `max`를 초과하면 에러 메시지 반환             |
| `minCheck`      | `value: any` | 다중 선택 개수가 `min` 미만이면 에러 메시지 반환               |
