> For English documentation, see [README.md](./README.md).

# useTextRules

**사용 가능 버전**: 2.4.0+

텍스트 인풋에 필요한 유효성 검사 규칙(필수, 최대/최소 글자 수)을 반환합니다.

## Feature

- `requiredCheck` — required가 true이고 값이 비어 있을 때 실패
- `maxCheck` / `minCheck` — 글자 수가 `max`를 초과하거나 `min` 미만일 때 실패
- `isEmpty`로 판단한 빈 값은 `maxCheck` / `minCheck`가 검사하지 않음 (빈 값은 `requiredCheck`만 판단)
- `defaultRules` — 위 규칙 중 실제로 설정된 것만 required, max, min 순서로 담음

## Basic Usage

```html
<script setup>
import { ref } from 'vue';
import { useTextRules } from '@/composables';

const required = ref(true);
const max = ref(100);
const min = ref(10);

const { defaultRules } = useTextRules(required, max, min, (v) => v === null || v === '');
</script>
```

## Args

| 인자       | 타입                    | 기본값 | 필수 | 설명                  |
| ---------- | ----------------------- | ------ | ---- | --------------------- |
| `required` | `Ref<boolean>`          | —      | Yes  | 값 필수 여부          |
| `max`      | `Ref<number \| string>` | —      | Yes  | 최대 글자 수          |
| `min`      | `Ref<number \| string>` | —      | Yes  | 최소 글자 수          |
| `isEmpty`  | `(v: T) => boolean`     | —      | Yes  | 값이 비어 있는지 반환 |

## Types

추가로 export하는 타입이 없습니다.

## Return Refs

| RefType        | 타입                     | 설명                                                                                                                |
| -------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `defaultRules` | `ComputedRef<Rule<T>[]>` | `useInput`에 넘길 규칙. required이면 `requiredCheck`, `max`가 있으면 `maxCheck`, `min`이 0보다 크면 `minCheck` 포함 |

## Return Methods

| 메서드          | 파라미터 | 설명                                                   |
| --------------- | -------- | ------------------------------------------------------ |
| `requiredCheck` | `v: T`   | required가 true이고 `v`가 비어 있으면 에러 메시지 반환 |
| `maxCheck`      | `v: T`   | 글자 수가 `max`를 초과하면 에러 메시지 반환            |
| `minCheck`      | `v: T`   | 글자 수가 `min` 미만이면 에러 메시지 반환              |
