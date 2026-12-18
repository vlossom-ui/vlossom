> For English documentation, see [README.md](./README.md).

# useInputForm

**Available Version**: 2.0.0+

Vue의 provide/inject 메커니즘을 통해 개별 입력 컴포넌트를 가장 가까운 부모 `VsForm`에 연결하여 폼 수준의 유효성 검사, 비우기(clear), 되돌리기(reset), 상태 동기화를 활성화합니다.

## Feature

- `FORM_STORE_KEY`를 사용하여 부모 폼 스토어를 주입합니다. 폼이 없을 경우 기본 no-op 스토어로 폴백합니다
- 입력마다 항목 하나(`valid`, `changed`, `validate`, `clear`, `reset`)를 폼 스토어에 등록하여 `VsForm`이 입력의 ref를 직접 읽고 함수를 직접 호출하게 합니다
- 마운트/언마운트 및 id 변경 시 폼에 입력을 자동으로 등록하고 해제합니다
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

async function validate() { return valid.value; }
function clear() { /* 값을 비웁니다 */ }
function reset() { /* 초기값으로 되돌립니다 */ }

const { formDisabled, formReadonly } = useInputForm(id, valid, changed, validate, clear, reset);
</script>
```

## Args

| 인자       | 타입                     | 기본값 | 필수 | 설명                                                        |
| ---------- | ------------------------ | ------ | ---- | ----------------------------------------------------------- |
| `id`       | `Ref<string>`            | —      | Yes  | 폼에 등록하는 데 사용되는 입력의 고유 id를 담은 반응형 ref. |
| `valid`    | `Ref<boolean>`           | —      | Yes  | 입력의 반응형 유효성 상태.                                  |
| `changed`  | `Ref<boolean>`           | —      | Yes  | 사용자가 값을 변경했는지 나타내는 반응형 ref.               |
| `validate` | `() => Promise<boolean>` | —      | Yes  | 폼이 유효성 검사를 트리거할 때 호출되는 함수.               |
| `clear`    | `() => void`             | —      | Yes  | 폼이 비우기를 트리거할 때 호출되는 함수.                    |
| `reset`    | `() => void`             | —      | Yes  | 폼이 되돌리기를 트리거할 때 호출되는 함수.                  |

## Types

추가로 내보내는 타입이 없습니다.

## Return Refs

| RefType        | 타입           | 설명                                                  |
| -------------- | -------------- | ----------------------------------------------------- |
| `formDisabled` | `Ref<boolean>` | 부모 폼이 모든 입력을 비활성화할 때 `true`.           |
| `formReadonly` | `Ref<boolean>` | 부모 폼이 모든 입력을 읽기 전용으로 설정할 때 `true`. |

## Hooks

| Hook              | 설명                                                                |
| ----------------- | ------------------------------------------------------------------- |
| `onMounted`       | 현재 `id`로 입력의 항목을 폼 스토어에 등록합니다.                   |
| `onBeforeUnmount` | 폼 스토어에서 입력을 해제합니다.                                    |
| `watch`           | `id`를 감시하여 이전 id를 먼저 해제한 뒤 새 id로 항목을 등록합니다. |

## Cautions

- 이 컴포저블은 `useInput` 내부에서 사용하도록 의도되었습니다. 독립적으로 사용하려면 호환 가능한 폼 스토어가 제공되어야 합니다.
- `id`가 변경되면 이전 id는 폼에서 제거되고 새 id가 자동으로 등록됩니다.
- 다른 입력 컴포넌트 안에 렌더링되는 입력(`VsRadioSet`의 라디오, `VsSelect`의 검색창, `VsDatePicker`의 입력 등)은 따로 등록되지 않고 바깥 입력이 대표합니다. 다른 입력의 slot에 넣은 입력도 마찬가지입니다.
