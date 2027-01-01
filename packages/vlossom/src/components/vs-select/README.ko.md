> For English documentation, see [README.md](./README.md).

# VsSelect

검색, 그룹화, 유효성 검사를 지원하는 단일 및 다중 선택 드롭다운 컴포넌트입니다.

**사용 가능 버전**: 2.0.0+

## 기능

- 단일 및 다중 선택 모드 지원
- 대소문자 구분 및 정규식 옵션을 포함한 내장 검색 기능
- `groupBy` 함수를 통한 옵션 그룹화
- 다중 선택 모드의 전체 선택 체크박스
- 다중 선택 모드에서 선택 값을 닫기 버튼이 있는 칩으로 표시
- 내장 유효성 검사 지원 (필수값, 최소/최대 선택 수)
- 옵션이 100개를 초과하면 자동으로 가상 스크롤 적용 (`noVirtual`로 비활성화)
- 옵션, 선택된 옵션, 칩 스타일 커스터마이징 가능
- 커스텀 옵션 콘텐츠를 트리거의 선택된 옵션에도 동일하게 적용

## 기본 사용법

```html live
<template>
    <vs-select v-model="selected" :options="options" label="과일 선택" />
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(null);
const options = ['사과', '바나나', '체리'];
</script>
```

### 다중 선택

```html live
<template>
    <vs-select v-model="selected" :options="options" multiple label="과일 선택 (복수)" />
</template>
```

### 검색 기능 사용

```html live
<template>
    <vs-select v-model="selected" :options="options" :search="true" label="검색하여 선택" />
</template>
```

검색은 기본적으로 옵션 label을 대상으로 합니다. `search.extraKeys`를 지정하면 객체 옵션의 다른 필드도 함께 검색합니다. `option` 슬롯으로 label에 없는 값을 보여줄 때 유용합니다.

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        option-label="name"
        option-value="id"
        :search="{ extraKeys: ['email', 'profile.team'] }"
        label="이름, 이메일, 팀으로 검색"
    >
        <template #option="{ option }">{{ option.name }} ({{ option.email }} / {{ option.profile.team }})</template>
    </vs-select>
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(null);
const options = [
    { id: 1, name: 'Alice', email: 'alice@vlossom.com', profile: { team: 'Design' } },
    { id: 2, name: 'Bob', email: 'bob@vlossom.com', profile: { team: 'Platform' } },
];
</script>
```

키는 점 경로(`'profile.team'`)를 지원합니다. 키가 객체나 배열을 가리키면 내부의 모든 값이 검색 대상이 됩니다. label이나 지정한 키의 값 중 하나라도 일치하면 검색되므로, 정규식 `^`, `$`는 각 필드를 기준으로 동작합니다. 지정한 키만 검색하며, 원시값 옵션에서는 `extraKeys`를 무시합니다.

### Focus Placeholder

셀렉트가 포커스되거나 열려 있을 때 다른 placeholder를 표시합니다. 그 외에는 `placeholder`로 폴백합니다.

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        placeholder="과일 선택"
        focus-placeholder="아래 목록에서 선택하세요"
        label="과일 선택"
    />
</template>
```

### 커스텀 레이블이 있는 객체 옵션

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        option-label="name"
        option-value="id"
        label="사람 선택"
    />
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(null);
const options = [
    { id: 1, name: '앨리스' },
    { id: 2, name: '밥' },
];
</script>
```

### 커스텀 옵션과 선택된 옵션

`option` 슬롯 콘텐츠는 트리거에 표시되는 선택된 옵션에도 그대로 적용됩니다. 트리거에 다른 콘텐츠를 보여주려면 `selected-option` 슬롯을 사용하세요. `option` 슬롯보다 우선합니다. 두 슬롯 중 하나라도 사용하면 다중 모드의 칩 높이가 슬롯 콘텐츠에 맞춰 늘어납니다.

```html live
<template>
    <vs-select v-model="selected" :options="options" option-label="name" option-value="id" label="사람 선택">
        <template #option="{ label, option }">
            <span>{{ label }} ({{ option.email }})</span>
        </template>
        <template #selected-option="{ label }">
            <strong>{{ label }}</strong>
        </template>
    </vs-select>
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(1);
const options = [
    { id: 1, name: 'Alice', email: 'alice@example.com' },
    { id: 2, name: 'Bob', email: 'bob@example.com' },
];
</script>
```

### 기본 칩 없이 표시

다중 선택 모드에서는 선택된 옵션마다 기본 칩으로 감쌉니다. `option`이나 `selected-option` 슬롯에서 `vs-chip`을 직접 그리는 경우처럼 기본 칩이 필요 없으면 `noChip`을 사용하세요. 두 슬롯이 모두 없으면 레이블을 쉼표로 구분한 텍스트로 표시합니다. `collapseChips`는 `noChip`과 함께 사용할 수 있지만, `closableChips`는 닫을 기본 칩이 없으므로 효과가 없습니다.

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        option-label="name"
        option-value="id"
        multiple
        collapse-chips
        no-chip
        label="라벨 선택"
    >
        <template #option="{ label, option }">
            <vs-chip :color-scheme="option.color" size="xs" primary>{{ label }}</vs-chip>
        </template>
    </vs-select>
</template>

<script setup>
import { ref } from 'vue';
const selected = ref([1, 2]);
const options = [
    { id: 1, name: 'Bug', color: 'red' },
    { id: 2, name: 'Feature', color: 'blue' },
    { id: 3, name: 'Docs', color: 'green' },
];
</script>
```

### 커스텀 선택 영역

`selection` 슬롯을 사용하면 칩 없이 트리거의 선택된 값 영역 전체를 직접 그릴 수 있습니다. 트리거에서는 `selected-option`, `option` 슬롯보다 우선합니다. 선택된 값이 없으면 대신 placeholder가 표시됩니다.

```html live
<template>
    <vs-select v-model="selected" :options="options" multiple label="과일 선택">
        <template #selection="{ selectedOptions, clear }">
            <span>{{ selectedOptions.length }}개 선택됨</span>
            <button type="button" @click.stop="clear()">초기화</button>
        </template>
    </vs-select>
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(['Apple', 'Banana']);
const options = ['Apple', 'Banana', 'Cherry'];
</script>
```

### 빈 옵션

`options`가 비어 있거나 검색어에 일치하는 옵션이 없어서 표시할 옵션이 없으면 드롭다운에 기본 empty UI가 나타납니다. `empty` 슬롯으로 이 UI를 대체할 수 있습니다.

```html live
<template>
    <vs-select v-model="selected" :options="[]" label="과일 선택">
        <template #empty>
            <p>선택할 수 있는 과일이 없습니다.</p>
        </template>
    </vs-select>
</template>
```

### 변경 전 확인

`beforeChange`는 사용자 조작으로 값이 바뀌기 전에 호출됩니다. `false`(또는 `false`로 이행되는 promise)를 반환하면 변경이 취소됩니다.

```html
<template>
    <vs-select v-model="selected" :options="options" :before-change="confirmChange" />
</template>

<script setup>
import { ref } from 'vue';

const selected = ref('Apple');
const options = ['Apple', 'Banana', 'Orange'];

function confirmChange(from, to, optionValue) {
    return window.confirm(`${from} → ${to}`);
}
</script>
```

## Props

| Prop               | Type                                                                | Default                   | Required | 설명                                                                                           |
| ------------------ | ------------------------------------------------------------------- | ------------------------- | -------- | ---------------------------------------------------------------------------------------------- |
| `colorScheme`      | `string`                                                            | -                         | -        | 컴포넌트의 색상 스킴                                                                           |
| `styleSet`         | `string \| VsSelectStyleSet`                                        | -                         | -        | 컴포넌트에 적용할 커스텀 스타일 세트                                                           |
| `disabled`         | `boolean`                                                           | `false`                   | -        | 셀렉트 비활성화                                                                                |
| `hidden`           | `boolean`                                                           | `false`                   | -        | 컴포넌트 숨김                                                                                  |
| `id`               | `string`                                                            | `''`                      | -        | HTML id 속성                                                                                   |
| `label`            | `string`                                                            | `''`                      | -        | 셀렉트 레이블 텍스트                                                                           |
| `noLabel`          | `boolean`                                                           | `false`                   | -        | 레이블 숨김                                                                                    |
| `noMessages`       | `boolean`                                                           | `false`                   | -        | 유효성 검사 메시지 숨김                                                                        |
| `required`         | `boolean`                                                           | `false`                   | -        | 필수 입력 필드로 지정                                                                          |
| `messages`         | `Message[]`                                                         | `[]`                      | -        | 유효성 검사 메시지                                                                             |
| `name`             | `string`                                                            | `''`                      | -        | 설정하면 선택된 값마다 이 name의 hidden input을 그려 native form 전송에 포함                   |
| `noDefaultRules`   | `boolean`                                                           | `false`                   | -        | 내장 유효성 검사 규칙 비활성화                                                                 |
| `placeholder`      | `string`                                                            | `''`                      | -        | 선택된 옵션이 없을 때 표시되는 placeholder                                                     |
| `focusPlaceholder` | `string`                                                            | `''`                      | -        | 셀렉트가 포커스되거나 열려 있을 때 표시되는 placeholder. 그 외에는 `placeholder`로 폴백합니다. |
| `readonly`         | `boolean`                                                           | `false`                   | -        | 셀렉트를 읽기 전용으로 설정                                                                    |
| `rules`            | `Rule[]`                                                            | `[]`                      | -        | 커스텀 유효성 검사 규칙                                                                        |
| `state`            | `'idle' \| 'info' \| 'success' \| 'warning' \| 'error'`             | `'idle'`                  | -        | 유효성 검사 상태                                                                               |
| `width`            | `string \| number \| Breakpoints`                                   | -                         | -        | 반응형 너비                                                                                    |
| `grid`             | `string \| number \| Breakpoints`                                   | -                         | -        | 그리드 컬럼 스팬                                                                               |
| `options`          | `any[]`                                                             | `[]`                      | -        | 옵션 값 또는 객체의 배열                                                                       |
| `optionDisabled`   | `((option: any, index: number, options: any[]) => boolean) \| null` | `null`                    | -        | 각 옵션의 비활성화 여부를 반환하는 함수                                                        |
| `optionLabel`      | `string`                                                            | `''`                      | -        | 옵션이 객체일 때 레이블에 사용할 키 이름                                                       |
| `optionValue`      | `string`                                                            | `''`                      | -        | 옵션이 객체일 때 값에 사용할 키 이름                                                           |
| `groupBy`          | `(option: any, index: number) => string \| null`                    | `null`                    | -        | 옵션을 그룹화하는 함수                                                                         |
| `groupOrder`       | `string[]`                                                          | `[]`                      | -        | 그룹 순서                                                                                      |
| `min`              | `number \| string`                                                  | `0`                       | -        | 최소 선택 수 (다중 선택 모드)                                                                  |
| `max`              | `number \| string`                                                  | `Number.MAX_SAFE_INTEGER` | -        | 최대 선택 수 (다중 선택 모드)                                                                  |
| `search`           | `boolean \| SearchOptions`                                          | `false`                   | -        | 내장 검색 기능 활성화                                                                          |
| `beforeChange`     | `(from, to, optionValue?) => boolean \| Promise<boolean>`           | `null`                    | -        | 사용자 조작으로 값이 바뀌기 전 호출되는 훅. falsy를 반환하면 취소                              |
| `closableChips`    | `boolean`                                                           | `false`                   | -        | 선택된 칩에 닫기 버튼 표시 (disabled/readonly일 때는 숨김)                                     |
| `collapseChips`    | `boolean`                                                           | `false`                   | -        | 선택된 칩을 개수 표시로 접기                                                                   |
| `emptyValue`       | `any`                                                               | -                         | -        | 선택이 없을 때 사용하는 값. 기본값은 `null` (다중 선택은 `[]`)                                 |
| `loading`          | `boolean`                                                           | `false`                   | -        | 트리거에 로딩 표시를 보여 주고 옵션 목록이 열리지 않게 함                                      |
| `multiple`         | `boolean`                                                           | `false`                   | -        | 다중 선택 모드 활성화                                                                          |
| `noChip`           | `boolean`                                                           | `false`                   | -        | 선택된 옵션을 기본 칩 없이 표시 (다중 선택 모드). `closableChips`는 효과 없음                  |
| `noClear`          | `boolean`                                                           | `false`                   | -        | 초기화 버튼 숨김                                                                               |
| `noVirtual`        | `boolean`                                                           | `false`                   | -        | 옵션 목록의 자동 가상 스크롤 비활성화                                                          |
| `selectAll`        | `boolean`                                                           | `false`                   | -        | 전체 선택 체크박스 표시 (다중 선택 모드)                                                       |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                              | `'md'`                    | -        | 트리거 높이 · 패딩 · 폰트 · 모서리 반경 및 옵션 드롭다운(패딩 · 폰트 · 모서리 반경) 제어       |
| `modelValue`       | `any`                                                               | `null`                    | -        | 선택된 값 (v-model)                                                                            |
| `changed`          | `boolean`                                                           | `false`                   | -        | 읽기 전용 `v-model:changed` (출력 전용). 외부에서 설정한 값은 무시됩니다.                      |
| `valid`            | `boolean`                                                           | `false`                   | -        | 읽기 전용 `v-model:valid` (출력 전용). 외부에서 설정한 값은 무시됩니다.                        |

## Types

```typescript
interface VsSelectStyleSet extends CSSProperties {
    $wrapper?: VsInputWrapperStyleSet;
    $chip?: VsChipStyleSet;
    $loading?: VsLoadingStyleSet;
    $selectAllCheckbox?: VsCheckboxStyleSet;
    $options?: VsGroupedListStyleSet;
    $option?: CSSProperties & {
        $focused?: CSSProperties;
        $selected?: CSSProperties;
    };
}

interface SearchOptions {
    useRegex?: boolean;
    useCaseSensitive?: boolean;
    placeholder?: string;
    extraKeys?: string[];
}
```

> [!NOTE]
> `$wrapper`는 [VsInputWrapperStyleSet](../vs-input-wrapper/README.md#types), `$chip`은 [VsChipStyleSet](../vs-chip/README.md#types), `$selectAllCheckbox`는 [VsCheckboxStyleSet](../vs-checkbox/README.md#types), `$options`는 [VsGroupedListStyleSet](../vs-grouped-list/README.md#types)을 사용합니다. `$option.$focused`는 키보드로 포커스된 옵션에 적용되고, `$option.$selected`는 선택된 옵션에 적용됩니다. `$loading`은 [VsLoadingStyleSet](../vs-loading/README.md#types)을 사용합니다.

### StyleSet 사용 예시

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        :style-set="{
            $option: {
                padding: '0.5rem 1rem',
                $focused: { backgroundColor: '#eef2ff' },
                $selected: { backgroundColor: '#ede9fe', fontWeight: 'bold' },
            },
        }"
    />
</template>
```

## Events

| Event               | Payload      | 설명                                             |
| ------------------- | ------------ | ------------------------------------------------ |
| `update:modelValue` | `any`        | 선택 값이 변경될 때 발생                         |
| `update:changed`    | `boolean`    | changed 상태가 업데이트될 때 발생                |
| `update:valid`      | `boolean`    | 유효성 검사 상태가 업데이트될 때 발생            |
| `change`            | `any`        | 선택 값이 변경될 때 발생                         |
| `focus`             | `FocusEvent` | 트리거가 포커스를 받을 때 발생                   |
| `blur`              | `FocusEvent` | 트리거가 포커스를 잃을 때 발생                   |
| `click-option`      | `OptionItem` | 옵션이 클릭될 때 발생                            |
| `open`              | -            | 드롭다운이 열릴 때 발생                          |
| `close`             | -            | 드롭다운이 닫힐 때 발생                          |
| `clear`             | `any`        | 선택 값이 초기화될 때 초기화 직전 값과 함께 발생 |

## Slots

| Slot              | 설명                                                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`           | 커스텀 레이블 콘텐츠                                                                                                                                                                                                |
| `options-header`  | 옵션 목록 위의 커스텀 콘텐츠                                                                                                                                                                                        |
| `options-footer`  | 옵션 목록 아래의 커스텀 콘텐츠                                                                                                                                                                                      |
| `group`           | 커스텀 그룹 헤더; 그룹 슬롯 props 수신                                                                                                                                                                              |
| `option`          | 커스텀 옵션 콘텐츠; `{ id, option, label, value, index, disabled, group, groupIndex, groupedIndex, selected }` 수신. `selected-option`이 없으면 트리거의 선택된 옵션에도 사용                                       |
| `selected-option` | 트리거에 표시되는 선택된 옵션별 커스텀 콘텐츠(다중 모드에서는 각 칩 안, `noChip`이면 칩 없이); `{ id, option, label, value, index, disabled, selected }` 수신. `option`보다 우선                                    |
| `selection`       | 칩 없이 트리거의 선택된 값 영역 전체를 그리는 커스텀 콘텐츠; `{ selectedOptions, multiple, disabled, readonly, deselect, clear }` 수신. 선택된 값이 있을 때만 표시. 트리거에서 `selected-option`, `option`보다 우선 |
| `empty`           | 표시할 옵션이 없을 때 보여줄 커스텀 콘텐츠                                                                                                                                                                          |
| `messages`        | 커스텀 유효성 검사 메시지                                                                                                                                                                                           |

## Methods

| Method         | Parameters | 설명                                                                                             |
| -------------- | ---------- | ------------------------------------------------------------------------------------------------ |
| `focus`        | -          | 셀렉트 트리거에 포커스. 비활성화 상태에서는 동작하지 않음                                        |
| `blur`         | -          | 셀렉트 트리거 포커스 해제                                                                        |
| `openOptions`  | -          | 옵션 드롭다운 열기                                                                               |
| `closeOptions` | -          | 옵션 드롭다운 닫기                                                                               |
| `validate`     | -          | 유효성 검사를 실행하고, 대기 중인 비동기 규칙이 끝난 뒤 결과를 `Promise<boolean>`으로 반환합니다 |
| `clear`        | -          | 선택 값 비우기                                                                                   |
| `reset`        | -          | 선택 값을 초기값으로 되돌리기                                                                    |

## Accessibility

- 트리거는 `role="combobox"`를 가집니다.
- 트리거는 `aria-haspopup="listbox"`를 가집니다.
- 트리거는 드롭다운이 열려 있는지에 따라 `aria-expanded`를 설정합니다.
- 트리거는 옵션 목록을 가리키는 `aria-controls`를 설정합니다.
- 트리거는 키보드로 포커스된 옵션을 가리키는 `aria-activedescendant`를 설정합니다.
- 레이블이 표시되어 있으면 트리거는 그 레이블을 가리키는 `aria-labelledby`를 설정합니다.
- 셀렉트가 비활성화되어 있으면 트리거는 `aria-disabled`를 설정합니다.
- 트리거는 유효성 검사 상태에 따라 `aria-invalid`와 `aria-describedby`를 설정합니다.
- `loading`이 true인 동안 트리거는 `aria-busy`를 설정합니다.
- 초기화 버튼은 `aria-label`을 가집니다.
- 옵션 팝업은 `role="listbox"`를 가집니다.
- `multiple`이 true이면 옵션 팝업은 `aria-multiselectable`을 설정합니다.
- 각 옵션은 `role="option"`을 가집니다.
- 각 옵션은 선택 여부에 따라 `aria-selected`를 설정합니다.
- 비활성화된 옵션은 `aria-disabled`를 설정합니다.
- 화살표 위/아래 키는 옵션 사이의 키보드 포커스를 옮기며, 드롭다운이 닫혀 있으면 엽니다.
- Home과 End 키는 키보드 포커스를 첫 번째와 마지막 옵션으로 옮깁니다.
- Enter와 Space 키는 키보드로 포커스된 옵션을 선택하거나, 드롭다운이 닫혀 있으면 엽니다.
- Tab 키는 열려 있는 드롭다운을 닫습니다.
- Escape 키는 열려 있는 드롭다운을 닫습니다.

## Cautions

- `modelValue`에 `options`에 없는 값을 설정하면 (마운트 시 또는 프로그래매틱하게) 해당 값은 `emptyValue`로 초기화되거나 (단일 선택) 유효하지 않은 항목이 제거되며 (다중 선택, 남는 항목이 없으면 `emptyValue`) 콘솔 경고가 출력됩니다.
- `options`가 변경되어 현재 `modelValue`가 더 이상 존재하지 않으면, 단일 선택 모드에서는 `emptyValue`로 초기화되고 다중 선택 모드에서는 없어진 항목이 제거되며 (남는 항목이 없으면 `emptyValue`) 콘솔 경고가 출력됩니다.
- `options`가 비어 있는 동안에는 값을 정리하지 않으므로, 비동기로 불러오는 options보다 먼저 설정된 값이 유지됩니다. `options`가 들어오면 위 규칙대로 없는 값이 정리됩니다. 불러오는 동안 사용자가 조작하지 못하게 하려면 `loading`(또는 `disabled`)을 사용하세요. `loading`은 표시와 조작에만 영향을 주며, 값을 정리하는 시점은 바꾸지 않습니다.
    - 비어 있는 `options`와 아직 불러오는 중인 `options`는 구분되지 않습니다. `options`가 계속 비어 있으면 값도 그대로 유지됩니다.
    - 그동안 검증은 선택된 옵션이 없는 것으로 판단하므로 `required`와 `min`은 실패합니다.
- `emptyValue`와 같은 값의 옵션이 있으면 그 값은 해당 옵션을 선택합니다. `required`는 옵션이 선택되어 있으면 `''`나 `0` 같은 값이어도 통과합니다.
- 트리거 안 어디를 클릭해도 옵션 목록이 열리고 닫히며, `selection`과 `selected-option` 슬롯 안의 클릭도 마찬가지입니다. 이 슬롯 안의 상호작용 요소에는 `@click.stop`을 사용하세요.
- `selection` 슬롯의 `selectedOptions` 항목은 `selected-option` 슬롯 props와 같은 모양입니다. `disabled`와 `readonly`는 `vs-form`에서 내려온 상태까지 반영된 값이므로, 닫기 버튼 같은 조작 요소를 숨길 때 사용하세요. `deselect(id)`와 `clear()`는 disabled, readonly, loading 상태에서는 아무 동작도 하지 않습니다. `noClear`는 clear 버튼만 숨기므로 `clear()`는 그대로 동작합니다.
- `beforeChange`는 옵션 선택/해제, 칩 닫기, 전체 선택, clear 버튼(`selection` 슬롯의 `deselect`와 `clear` 포함)에서 실행됩니다. `optionValue`는 옵션 하나를 선택하거나 해제할 때는 그 옵션의 값이고, 전체 선택과 clear에서는 `undefined`입니다. `clear()`/`reset()` 메서드와 외부 `modelValue` 변경은 거치지 않습니다.
