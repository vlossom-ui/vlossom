> For English documentation, see [README.md](./README.md).

# useInputOption

**Available Version**: 2.0.0+

선택 기반 입력을 위한 옵션 계산을 제공합니다. 레이블/값/키를 추출하고, 선택된 값을 현재 옵션에 맞게 정리한 결과를 계산합니다. 입력값을 직접 바꾸지 않습니다.

## Feature

- `normalize`로 값을 현재 옵션에 맞게 정리하고, 제거한 값이 있으면 경고합니다
- `multiple` 플래그를 통해 단일 값 및 다중 값 선택을 지원합니다
- 레이블/값 추출을 `useOptionLabelValue`에 위임합니다
- 값은 깊은 동등 비교로 비교합니다

## Basic Usage

```html
<script setup>
import { ref } from 'vue';
import { useInputOption } from '@/composables';

const options = ref([{ label: '사과', value: 'apple' }, { label: '바나나', value: 'banana' }]);
const optionLabel = ref('label');
const optionValue = ref('value');

const { getOptionLabel, getOptionValue, normalize } = useInputOption(options, optionLabel, optionValue);

normalize('apple'); // 'apple'
normalize('cherry'); // null (옵션에 없어 경고를 출력)
</script>
```

## Args

| 인자          | 타입           | 기본값        | 필수 | 설명                                                                             |
| ------------- | -------------- | ------------- | ---- | -------------------------------------------------------------------------------- |
| `options`     | `Ref<any[]>`   | —             | Yes  | 사용 가능한 옵션의 전체 목록.                                                    |
| `optionLabel` | `Ref<string>`  | —             | Yes  | 옵션 객체에서 표시 레이블을 추출하는 키 경로.                                    |
| `optionValue` | `Ref<string>`  | —             | Yes  | 옵션 객체에서 값을 추출하는 키 경로.                                             |
| `multiple`    | `Ref<boolean>` | `ref(false)`  | No   | `true`이면 값을 배열로 다룹니다.                                          |
| `emptyValue`  | `Ref<any>`     | `null` / `[]` | No   | 선택된 값이 옵션에 남지 않을 때의 값. `multiple`이 `true`면 기본값은 `[]` |

## Return Refs

| Ref                  | 타입                    | 설명                                                                          |
| -------------------- | ----------------------- | ----------------------------------------------------------------------------- |
| `computedOptionKeys` | `ComputedRef<string[]>` | 각 옵션의 고유한 렌더링 키. 중복된 옵션 값이 있으면 개발 환경에서 경고합니다. |
| `emptyValue` | `Ref<any>` | 넘긴 `emptyValue` 또는 `multiple`에 맞는 기본값. |
| `normalizeDeps` | `ComputedRef<unknown[]>` | `normalize`가 의존하는 값의 복사본. `useInput`의 `normalizeDeps`로 넘깁니다. `options.push()` 같은 in-place 변경도 감지합니다. |

## Return Methods

| 메서드                  | 파라미터        | 설명                                                                    |
| ----------------------- | --------------- | ----------------------------------------------------------------------- |
| `getOptionLabel`        | `option: any`   | 주어진 옵션의 표시 레이블 문자열을 반환합니다.                          |
| `getOptionValue`        | `option: any`   | `optionValue` 키 경로를 사용하여 주어진 옵션의 값을 반환합니다.         |
| `isOptionValue`         | `value: any`    | 값이 현재 옵션에 있는지 반환합니다.                                     |
| `normalize`             | `value: any`    | `value`를 현재 옵션에 맞게 정리해 반환합니다. 제거한 값이 있으면 경고합니다. |
| `getSubmitValues` | `value: any` | native form에 제출할 값을 배열로 반환합니다. 빈 값은 제외합니다. |
| `toggleOptionValue`     | `values: any[], value: any, selected: boolean` | `value`를 중복 없이 추가하거나 제거한 새 배열을 반환합니다. |

## Cautions

- 옵션이 바뀌어도 값을 자동으로 정리하지 않습니다. `useInput`에 `normalize`와 `normalizeDeps`를 넘기면 옵션이 바뀔 때마다 다시 정규화합니다.
- `null`, `undefined`, `emptyValue`는 경고 없이 `emptyValue`로 정리됩니다.
- `multiple`이 `true`이면 옵션에 있는 값만 유지되고, 남는 값이 없으면 `emptyValue`가 됩니다.
- `options`가 비어 있으면 아직 불러오는 중일 수 있으므로 값을 제거하지 않습니다.
