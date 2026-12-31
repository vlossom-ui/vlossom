> For English documentation, see [README.md](./README.md).

# VsSelectButton

옵션을 붙어 있는 버튼 그룹으로 보여 주는 폼 입력 컴포넌트입니다. 선택한 옵션은 배경과 글자 색이 달라집니다.

**Available Version**: 2.4.0+

## Feature

- 한 컴포넌트에서 단일 선택과 다중 선택(`multiple`)을 지원
- 선택한 옵션에 나타나는 선택 애니메이션
- 선택한 옵션을 다시 눌러 단일 선택을 해제하는 `allowEmpty`
- `optionDisabled`로 옵션별 비활성화
- `required`, `min`, `max`, 커스텀 규칙을 쓰는 내장 유효성 검사와 `VsForm` 지원

## Basic Usage

```html live
<template>
    <vs-select-button v-model="view" label="보기" :options="['일', '주', '월']" />
</template>

<script setup>
import { ref } from 'vue';
const view = ref('주');
</script>
```

### 다중 선택

`multiple`을 설정하면 옵션을 여러 개 선택합니다. `v-model` 값은 배열입니다. 클릭할 때마다 옵션 하나를 토글합니다.

```html live
<template>
    <vs-select-button v-model="styles" label="글자 스타일" :options="['굵게', '기울임', '밑줄']" multiple />
</template>

<script setup>
import { ref } from 'vue';
const styles = ref(['굵게']);
</script>
```

### 선택 해제 허용

단일 선택에서는 기본적으로 클릭으로 값을 해제하지 못합니다. `allowEmpty`를 설정하면 선택한 옵션을 다시 클릭할 때 값을 해제합니다.

```html live
<template>
    <vs-select-button v-model="filter" label="필터" :options="['열림', '닫힘']" allow-empty />
</template>

<script setup>
import { ref } from 'vue';
const filter = ref(null);
</script>
```

### 비활성화된 옵션

`optionDisabled`로 특정 옵션을 비활성화합니다. 키보드 이동은 비활성화된 옵션을 건너뜁니다.

```html live
<template>
    <vs-select-button
        v-model="plan"
        label="요금제"
        :options="plans"
        option-label="label"
        option-value="value"
        :option-disabled="(option) => option.soldOut"
    />
</template>

<script setup>
import { ref } from 'vue';
const plan = ref('basic');
const plans = [
    { label: '베이직', value: 'basic', soldOut: false },
    { label: '프로', value: 'pro', soldOut: true },
    { label: '팀', value: 'team', soldOut: false },
];
</script>
```

### Primary

`primary`를 설정하면 선택한 옵션을 primary 색으로 채웁니다.

```html live
<template>
    <vs-select-button v-model="size" label="사이즈" :options="['S', 'M', 'L', 'XL']" primary />
</template>

<script setup>
import { ref } from 'vue';
const size = ref('M');
</script>
```

### 세로 배치

`vertical`을 설정하면 옵션을 세로로 쌓습니다. 단일 선택에서는 네이티브 radio 그룹이 여전히 위쪽과 아래쪽 화살표 키로 선택을 옮깁니다.

```html live
<template>
    <vs-select-button v-model="sort" label="정렬" :options="['최신순', '오래된순', '인기순']" vertical />
</template>

<script setup>
import { ref } from 'vue';
const sort = ref('최신순');
</script>
```

### 전체 너비

`width`를 설정하면 정한 너비를 채웁니다. `responsive`를 설정하면 뷰포트가 768px보다 좁을 때 쓸 수 있는 너비를 채웁니다. 두 경우 모두 옵션이 너비를 같게 나눕니다.

```html live
<template>
    <vs-select-button v-model="period" label="기간" :options="['1D', '1W', '1M', '1Y']" width="100%" />
    <vs-select-button v-model="period" label="반응형" :options="['1D', '1W', '1M', '1Y']" responsive />
</template>

<script setup>
import { ref } from 'vue';
const period = ref('1W');
</script>
```

### 유효성 검사

`required`는 단일 선택과 다중 선택에서 동작합니다. `min`과 `max`는 다중 선택에서만 동작합니다.

```html live
<template>
    <vs-select-button v-model="delivery" label="배송" :options="['일반', '빠른 배송']" required />
    <vs-select-button
        v-model="toppings"
        label="토핑 (2~3개)"
        :options="['치즈', '올리브', '양파', '피망', '베이컨']"
        multiple
        :min="2"
        :max="3"
    />
</template>

<script setup>
import { ref } from 'vue';
const delivery = ref(null);
const toppings = ref([]);
</script>
```

### 오류 상태

`state`를 설정하면 그룹 테두리에 상태 색을 표시합니다. 유효성 검사 규칙이 실패해도 그룹 테두리에 오류 색을 표시합니다.

```html live
<template>
    <vs-select-button v-model="answer" label="답변" :options="['예', '아니요']" state="error" />
</template>

<script setup>
import { ref } from 'vue';
const answer = ref(null);
</script>
```

### 커스텀 옵션 콘텐츠

`option` slot으로 각 옵션의 콘텐츠를 바꿉니다. `option` slot을 쓰면 각 옵션은 옵션 label을 `aria-label`로 받습니다. 그래서 아이콘만 보여 주는 옵션도 접근 가능한 이름을 가집니다.

```html live
<template>
    <vs-select-button
        v-model="align"
        label="텍스트 정렬"
        :options="aligns"
        option-label="label"
        option-value="value"
    >
        <template #option="{ option }">
            <span aria-hidden="true">{{ option.icon }}</span>
        </template>
    </vs-select-button>
</template>

<script setup>
import { ref } from 'vue';
const align = ref('left');
const aligns = [
    { label: '왼쪽 정렬', value: 'left', icon: '⇤' },
    { label: '가운데 정렬', value: 'center', icon: '↔' },
    { label: '오른쪽 정렬', value: 'right', icon: '⇥' },
];
</script>
```

## Props

| Prop             | Type                                                                | Default                   | Required | Description                                                                               |
| ---------------- | ------------------------------------------------------------------- | ------------------------- | -------- | ----------------------------------------------------------------------------------------- |
| `colorScheme`    | `ColorScheme`                                                       |                           |          | 컴포넌트 색상 테마                                                                        |
| `styleSet`       | `string \| VsSelectButtonStyleSet`                                  |                           |          | 커스텀 스타일 설정                                                                        |
| `width`          | `string \| number \| Breakpoints`                                   |                           |          | 컴포넌트 너비. 설정하면 옵션이 너비를 같게 나눔                                           |
| `grid`           | `string \| number \| Breakpoints`                                   |                           |          | 그리드 컬럼 span                                                                          |
| `allowEmpty`     | `boolean`                                                           | `false`                   |          | 단일 선택에서 선택한 옵션을 클릭하면 값을 해제                                            |
| `beforeChange`   | `(from, to, optionValue?) => boolean \| Promise<boolean>`           | `null`                    |          | 사용자 조작으로 값이 바뀌기 전에 호출되는 훅. falsy를 반환하면 취소                       |
| `disabled`       | `boolean`                                                           | `false`                   |          | 모든 옵션을 비활성화                                                                      |
| `hidden`         | `boolean`                                                           | `false`                   |          | 컴포넌트를 숨김                                                                           |
| `id`             | `string`                                                            | `''`                      |          | HTML id 속성                                                                              |
| `label`          | `string`                                                            | `''`                      |          | 필드 라벨                                                                                 |
| `loading`        | `boolean`                                                           | `false`                   |          | 옵션 대신 옵션 개수만큼 skeleton pill을 표시                                              |
| `max`            | `number \| string`                                                  | `Number.MAX_SAFE_INTEGER` |          | 선택할 수 있는 최대 옵션 수. 다중 선택에서만 동작. 도달하면 선택되지 않은 옵션을 비활성화 |
| `messages`       | `Message[]`                                                         | `[]`                      |          | 유효성 검사 메시지                                                                        |
| `min`            | `number \| string`                                                  | `0`                       |          | 선택해야 하는 최소 옵션 수. 다중 선택에서만 동작                                          |
| `modelValue`     | `any`                                                               | `null`                    |          | v-model 값. 단일 선택에서는 옵션 값 하나, `multiple`에서는 옵션 값의 배열                 |
| `multiple`       | `boolean`                                                           | `false`                   |          | 다중 선택을 켬                                                                            |
| `name`           | `string`                                                            | `''`                      |          | 설정하면 선택한 값마다 이 name의 hidden input을 그려 native form 전송에 포함              |
| `noDefaultRules` | `boolean`                                                           | `false`                   |          | 기본 유효성 검사 규칙을 끔                                                                |
| `noLabel`        | `boolean`                                                           | `false`                   |          | 라벨을 숨김                                                                               |
| `noMessages`     | `boolean`                                                           | `false`                   |          | 유효성 검사 메시지를 숨김                                                                 |
| `options`        | `any[]`                                                             | `[]`                      |          | 버튼으로 표시할 옵션 배열                                                                 |
| `optionDisabled` | `((option: any, index: number, options: any[]) => boolean) \| null` | `null`                    |          | 각 옵션의 비활성화 여부를 반환하는 함수                                                   |
| `optionLabel`    | `string`                                                            | `''`                      |          | 객체 옵션에서 라벨로 쓸 키                                                                |
| `optionValue`    | `string`                                                            | `''`                      |          | 객체 옵션에서 값으로 쓸 키                                                                |
| `primary`        | `boolean`                                                           | `false`                   |          | 선택한 옵션을 primary 색으로 채움                                                         |
| `readonly`       | `boolean`                                                           | `false`                   |          | 값 변경을 막음. 옵션은 보통 모양을 유지                                                   |
| `required`       | `boolean`                                                           | `false`                   |          | 필수 입력으로 표시                                                                        |
| `responsive`     | `boolean`                                                           | `false`                   |          | 뷰포트가 768px보다 좁으면 쓸 수 있는 너비를 채움                                          |
| `rules`          | `Rule[]`                                                            | `[]`                      |          | 커스텀 유효성 검사 규칙                                                                   |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                              | `'md'`                    |          | 옵션의 높이, 패딩, 폰트 크기                                                              |
| `state`          | `UIState`                                                           | `'idle'`                  |          | 유효성 검사 상태. 그룹 테두리가 상태 색을 표시                                            |
| `vertical`       | `boolean`                                                           | `false`                   |          | 옵션을 세로로 쌓음                                                                        |
| `changed`        | `boolean`                                                           | `false`                   |          | 읽기 전용 `v-model:changed` (출력 전용). 외부에서 설정한 값은 무시됩니다.                 |
| `valid`          | `boolean`                                                           | `false`                   |          | 읽기 전용 `v-model:valid` (출력 전용). 외부에서 설정한 값은 무시됩니다.                   |

## Types

```typescript
interface VsSelectButtonStyleSet extends CSSProperties {
    $item?: CSSProperties & {
        $selected?: CSSProperties;
    };
    $skeleton?: VsSkeletonStyleSet;
    $wrapper?: VsInputWrapperStyleSet;
}
```

> [!NOTE]
> 루트 속성은 옵션을 담는 그룹에 적용됩니다. `$item`은 각 옵션(네이티브 input을 감싸는 `label`)에 적용됩니다. `$item.$selected`는 선택한 옵션에 적용됩니다. `$skeleton`은 [VsSkeletonStyleSet](../vs-skeleton/README.md#types)을 사용합니다. `$wrapper`는 `VsInputWrapperStyleSet`을 사용합니다. 자세한 내용은 [VsInputWrapper 문서](../vs-input-wrapper/README.md)를 참고하세요.

### StyleSet 사용 예시

이 예시는 StyleSet으로 선택한 옵션을 떠 있는 pill처럼 보여 줍니다.

```html live
<template>
    <vs-select-button
        v-model="theme"
        label="테마"
        :options="['라이트', '다크', '시스템']"
        :style-set="{
            padding: '3px',
            backgroundColor: '#f1f5f9',
            $item: {
                borderRadius: '0.375rem',
                $selected: {
                    backgroundColor: '#ffffff',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.12)',
                    color: '#0f172a',
                },
            },
        }"
    />
</template>

<script setup>
import { ref } from 'vue';
const theme = ref('시스템');
</script>
```

## Events

| Event               | Payload           | Description                                            |
| ------------------- | ----------------- | ------------------------------------------------------ |
| `update:modelValue` | `any`             | 값이 변경될 때 발생                                    |
| `update:changed`    | `boolean`         | 변경 상태가 업데이트될 때 발생                         |
| `update:valid`      | `boolean`         | 유효성 검사 상태가 업데이트될 때 발생                  |
| `change`            | `any`             | 값 변경 시 발생                                        |
| `focus`             | `any, FocusEvent` | 옵션이 포커스를 받을 때 발생. 페이로드는 옵션과 이벤트 |
| `blur`              | `any, FocusEvent` | 옵션이 포커스를 잃을 때 발생. 페이로드는 옵션과 이벤트 |
| `clear`             | `any`             | 값이 초기화될 때 초기화 직전 값과 함께 발생            |

## Slots

| Slot       | Description                                                                                |
| ---------- | ------------------------------------------------------------------------------------------ |
| `label`    | 커스텀 라벨 콘텐츠                                                                         |
| `option`   | 커스텀 옵션 콘텐츠. `{ option: any, value: any, label: string, selected: boolean }`를 받음 |
| `messages` | 커스텀 유효성 검사 메시지 콘텐츠                                                           |

## Methods

| Method     | Parameters | Description                                                                                      |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------ |
| `clear`    | —          | 값을 비웁니다. 단일 선택에서는 `null`, 다중 선택에서는 `[]`이 됩니다                             |
| `reset`    | —          | 값을 초기값으로 되돌립니다                                                                       |
| `validate` | —          | 유효성 검사를 실행하고, 대기 중인 비동기 규칙이 끝난 뒤 결과를 `Promise<boolean>`으로 반환합니다 |
| `focus`    | —          | 선택한 옵션에 포커스를 줍니다. 선택한 옵션이 없으면 첫 번째 활성 옵션에 포커스를 줍니다          |
| `blur`     | —          | 포커스를 가진 옵션의 포커스를 제거합니다                                                         |

## Accessibility

- 각 옵션은 네이티브 `<input type="radio">`(단일 선택) 또는 `<input type="checkbox">`(`multiple`)로 렌더링되어, 브라우저가 네이티브 role과 checked 상태를 그대로 노출합니다.
- `option` 슬롯을 사용하면 각 옵션은 옵션 레이블을 값으로 하는 `aria-label`을 받습니다.
- 그룹은 단일 선택에서 `role="radiogroup"`, 다중 선택에서 `role="group"`을 가지며, `loading` 동안에는 role을 생략합니다.
- `loading`인 동안 래퍼는 `aria-busy`를 설정합니다.
- 그룹은 roving `tabindex`를 사용하여 하나의 옵션(선택된 옵션, 또는 없으면 첫 번째 활성 옵션)만 Tab 정지점이 됩니다.
- 화살표 왼쪽/오른쪽 키(세로 배치이면 위/아래 키)는 옵션 사이의 포커스를 옮기며, 순환하고 비활성화된 옵션은 건너뜁니다.
- Home과 End 키는 포커스를 첫 번째와 마지막 활성 옵션으로 옮깁니다.
- Space 키는 포커스를 가진 옵션을 선택합니다.

## Caution

- 각 옵션은 `label` 안에 시각적으로 숨긴 네이티브 `<input type="radio">`(단일 선택) 또는 `<input type="checkbox">`(`multiple`)입니다. 브라우저가 네이티브 `radio`/`checkbox` role과 checked 상태를 그대로 노출하므로 별도의 `role`이나 `aria-checked`/`aria-pressed`를 쓰지 않습니다.
- 단일 선택은 내부적으로 생성한 고유한 `name`으로 옵션을 묶어 네이티브 폼 semantics를 맞춥니다. 이 내부 name은 `name` prop과 별개이며, `name` prop은 폼 전송용 hidden input의 이름에만 쓰입니다.
- 단일 선택과 다중 선택은 같은 키보드 동작을 씁니다. 그룹은 Tab 정지점을 하나만 두고, 선택한 옵션(없으면 첫 번째 활성 옵션)에서 시작합니다. 화살표 왼쪽/오른쪽은 옵션 사이의 포커스를 옮기고(`vertical`이면 위/아래), 마지막 옵션에서 처음으로, 처음에서 마지막으로 순환하며, 비활성화된 옵션은 건너뜁니다. Home/End는 포커스를 첫/마지막 활성 옵션으로 옮깁니다. 단일 선택에서는 이 키로 이동하면 그 옵션이 바로 선택됩니다. 다중 선택에서는 포커스만 옮기고, Space 키가 포커스를 가진 옵션을 켜고 끕니다. `focus()` 메서드는 값을 바꾸지 않습니다.
- `readonly`는 클릭과 키보드로 값을 바꾸지 못하게 합니다. 네이티브 input은 radio/checkbox의 readonly를 지원하지 않으므로, 컴포넌트가 네이티브 클릭을 막고 checked 상태를 값과 같게 유지합니다. 옵션은 계속 포커스를 받을 수 있습니다.
- 옵션이 너비 안에 들어가지 않으면 그룹이 가로로 스크롤됩니다. 옵션은 줄바꿈하지 않습니다.
- 다중 선택에서는 클릭할 때마다 옵션 하나를 토글하므로 `allowEmpty`가 효과가 없습니다.
- `allowEmpty`가 없는 단일 선택에서는 클릭으로 값을 해제하지 못합니다. `clear()`와 `VsForm`의 clear는 값을 `null`로 설정합니다.
- `modelValue`에 `options`에 없는 값이 있으면 컴포넌트가 그 값을 제거하고 콘솔 경고를 출력합니다. 단일 선택에서는 값이 `null`이 됩니다. `options`가 변경될 때도 같은 정리가 일어납니다.
- `options`가 비어 있는 동안에는 컴포넌트가 값을 `options`와 비교하지 않습니다. 그래서 options를 비동기로 불러오기 전에 설정한 값이 유지됩니다. options를 불러오는 동안에는 `loading`(또는 `disabled`)을 사용하세요. 그동안 검증은 선택된 옵션이 없는 것으로 판단하므로 `required`와 `min`은 실패합니다.
