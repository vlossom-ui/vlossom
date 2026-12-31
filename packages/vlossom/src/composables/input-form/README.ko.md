> For English documentation, see [README.md](./README.md).

# useInputForm

**Available Version**: 2.0.0+

Vue의 provide/inject 메커니즘을 통해 개별 입력 컴포넌트를 가장 가까운 부모 `VsForm`에 연결하여 폼 수준의 유효성 검사, 비우기(clear), 되돌리기(reset), 상태 동기화를 활성화합니다.

## Feature

- 가장 가까운 `VsForm`이 제공하는 `FormContext`를 주입받습니다. 폼이 없으면 아무 일도 하지 않습니다
- 입력마다 field 객체 하나를 등록하여 `VsForm`이 입력의 ref를 직접 읽고 함수를 직접 호출하게 합니다
- setup에서 등록하고 언마운트 시 해제합니다
- 폼 주도의 `formDisabled` 및 `formReadonly` ref를 노출합니다

## Basic Usage

```html
<script setup>
import { ref, computed } from 'vue';
import { useInputForm } from '@/composables';

// 일반적으로 useInput 내부에서 사용됩니다
const id = computed(() => 'my-input-id');
const valid = ref(true);
const changed = ref(false);
const disabled = ref(false);
const readonly = ref(false);

async function validate() { return valid.value; }
function clear() { /* 값을 비웁니다 */ }
function reset() { /* 초기값으로 되돌립니다 */ }

const { formDisabled, formReadonly } = useInputForm({
    id,
    valid,
    changed,
    disabled,
    readonly,
    validate,
    clear,
    reset,
});
</script>
```

## Args

| 인자    | 타입        | 기본값 | 필수 | 설명                            |
| ------- | ----------- | ------ | ---- | ------------------------------- |
| `field` | `FormField` | —      | Yes  | 폼에서 이 입력을 나타내는 객체. |

### FormField

| 필드       | 타입                     | 설명                                               |
| ---------- | ------------------------ | -------------------------------------------------- |
| `id`       | `Ref<string>`            | 입력의 id. `VsForm`의 `error` 이벤트로 전달됩니다. |
| `valid`    | `Ref<boolean>`           | 입력의 반응형 유효성 상태.                         |
| `changed`  | `Ref<boolean>`           | 값이 초기값과 다른지 나타내는 반응형 ref.          |
| `disabled` | `Ref<boolean>` | 입력 자신의 disabled 상태. `true`이면 폼 검증에서 빠집니다. |
| `readonly` | `Ref<boolean>` | 입력 자신의 readonly 상태. `true`이면 폼 검증에서 빠집니다. |
| `validate` | `() => Promise<boolean>` | 폼이 유효성 검사를 트리거할 때 호출되는 함수.      |
| `clear`    | `() => void`             | 폼이 비우기를 트리거할 때 호출되는 함수.           |
| `reset`    | `() => void`             | 폼이 되돌리기를 트리거할 때 호출되는 함수.         |

## Types

```typescript
interface FormField {
    id: Ref<string>;
    valid: Ref<boolean>;
    changed: Ref<boolean>;
    disabled: Ref<boolean>;
    readonly: Ref<boolean>;
    validate: () => Promise<boolean>;
    clear: () => void;
    reset: () => void;
}

interface FormContext {
    disabled: Ref<boolean>;
    readonly: Ref<boolean>;
    register?: (field: FormField) => () => void;
}
```

## Return Refs

| RefType        | 타입           | 설명                                                  |
| -------------- | -------------- | ----------------------------------------------------- |
| `formDisabled` | `Ref<boolean>` | 부모 폼이 모든 입력을 비활성화할 때 `true`.           |
| `formReadonly` | `Ref<boolean>` | 부모 폼이 모든 입력을 읽기 전용으로 설정할 때 `true`. |

## Hooks

| Hook              | 설명                       |
| ----------------- | -------------------------- |
| `onBeforeUnmount` | 폼에서 field를 해제합니다. |

## Cautions

- 이 컴포저블은 `useInput` 내부에서 사용하도록 의도되었습니다. setup에서 컴포넌트당 한 번만 호출하세요.
- field는 `id`가 아니라 객체로 구분합니다. 같은 `id`를 가진 입력도 모두 등록되고, `id`가 바뀌어도 다시 등록하지 않고 반영됩니다.
- 다른 입력 컴포넌트 안에 렌더링되는 입력(`VsRadioSet`의 라디오, `VsSelect`의 검색창, `VsDatePicker`의 입력 등)은 따로 등록되지 않고 바깥 입력이 대표합니다. 다른 입력의 slot에 넣은 입력도 마찬가지입니다. 이 경우에도 폼의 `disabled`와 `readonly`는 따릅니다.
