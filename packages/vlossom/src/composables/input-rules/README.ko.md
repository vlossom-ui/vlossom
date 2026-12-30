> For English documentation, see [README.md](./README.md).

# useInputRules

**Available Version**: 2.0.0+

현재 입력값에 대해 동기 및 비동기 유효성 검사 규칙 배열을 평가하고, 오류 메시지를 반응형 목록에 수집합니다.

## Feature

- `defaultRules`와 `rules`를 결합하며, `noDefaultRules`가 `true`가 아닌 한 `defaultRules`가 앞에 추가됩니다
- 오류 메시지를 반환하고 통과하면 빈 문자열을 반환하는 동기 규칙을 지원합니다
- `Promise<string>`을 반환하는 비동기 규칙을 지원하며, 가장 마지막 검사 결과만 반영되어 이전 검사의 늦은 결과는 무시됩니다
- 계산된 규칙 목록이 변경될 때마다 유효성 검사를 자동으로 재실행합니다

## Basic Usage

```html
<script setup>
import { ref } from 'vue';
import { useInputRules } from '@/composables';

const inputValue = ref('');
const rules = ref([
    (val) => (val.length >= 3 ? '' : '최소 3자 이상 입력해야 합니다'),
    async (val) => {
        const taken = await checkIfUsernameTaken(val);
        return taken ? '이미 사용 중인 사용자 이름입니다' : '';
    },
]);
const defaultRules = ref([]);
const noDefaultRules = ref(false);

const { ruleMessages, checkRules, waitRules } = useInputRules(inputValue, rules, defaultRules, noDefaultRules);
</script>
```

## Args

| 인자             | 타입             | 기본값 | 필수 | 설명                                                         |
| ---------------- | ---------------- | ------ | ---- | ------------------------------------------------------------ |
| `inputValue`     | `Ref<T>`         | —      | Yes  | 각 규칙 함수에 전달되는 현재 입력값.                         |
| `rules`          | `Ref<Rule<T>[]>` | —      | Yes  | 사용자가 제공한 유효성 검사 규칙.                            |
| `defaultRules`   | `Ref<Rule<T>[]>` | —      | Yes  | 컴포넌트에서 제공하는 내장 규칙 (예: required, 타입 검사).   |
| `noDefaultRules` | `Ref<boolean>`   | —      | Yes  | `true`일 때 `rules`만 적용되고, `defaultRules`는 무시됩니다. |

## Types

```typescript
type Rule<T> = ((value: T) => string) | ((value: T) => PromiseLike<string>);

interface StateMessage {
    state: 'error';
    text: string;
}
```

## Return Refs

| RefType        | 타입                  | 설명                                        |
| -------------- | --------------------- | ------------------------------------------- |
| `ruleMessages` | `Ref<StateMessage[]>` | 실패한 규칙에 의해 생성된 오류 메시지 목록. |

## Return Methods

| 메서드       | 파라미터 | 설명                                                                                                                |
| ------------ | -------- | ------------------------------------------------------------------------------------------------------------------- |
| `checkRules` | —        | `inputValue`에 대해 모든 계산된 규칙을 실행하고 동기적으로 또는 비동기 해결 후 `ruleMessages`를 업데이트합니다.     |
| `waitRules`  | —        | 가장 마지막 `checkRules` 호출(기다리는 중 새로 시작된 호출 포함)이 끝나면 resolve되는 `Promise<void>`를 반환합니다. |

## Hooks

| Hook    | 설명                                                                    |
| ------- | ----------------------------------------------------------------------- |
| `watch` | `computedRules`를 깊이 감시하고 변경 시 `checkRules`를 다시 실행합니다. |

## Cautions

- 규칙은 오류일 때 비어있지 않은 문자열을, 통과했을 때 빈 문자열을 반환해야 합니다. truthy 값은 모두 오류로 처리되므로 통과할 때 `true`를 반환하지 않습니다(`v => !!v || '메시지'`).
- 동기 규칙의 결과는 즉시 반영되고, 비동기 규칙의 결과는 모든 비동기 규칙이 끝난 뒤 추가됩니다.
- 예외를 던지거나 reject된 Promise를 반환하는 규칙은 실패로 처리됩니다. 에러 메시지(없으면 사유를 문자열로 바꾼 값)가 오류 메시지로 표시되고 콘솔에도 기록됩니다.
