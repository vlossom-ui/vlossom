# VsInput

유효성 검사, 지우기 버튼, prepend/append 슬롯, 폼 통합을 갖춘 기능이 풍부한 텍스트 입력 컴포넌트입니다.

> For English documentation, see [README.md](./README.md).

**Available Version**: 2.0.0+

## Feature

- `text`, `email`, `number`, `password`, `search`, `tel`, `url` 등 다양한 입력 타입을 지원합니다.
- 호버/포커스 시 나타나는 내장 지우기 버튼을 제공합니다.
- 커스텀 규칙 및 내장 `required`, `min`, `max`, `format` 검사를 포함한 폼 유효성 검사를 지원합니다.
- 형식에 맞는 문자만 입력받고 구분 문자를 자동으로 삽입하는 입력 형식(`format`)을 지원합니다.
- 아이콘 또는 추가 콘텐츠를 위한 prepend 및 append 슬롯 영역을 제공합니다.
- `width` 및 `grid` props를 통한 반응형 레이아웃을 지원합니다.

## Basic Usage

```html live
<template>
    <vs-input v-model="text" label="이름" placeholder="이름을 입력하세요" />
</template>

<script setup>
import { ref } from 'vue';
const text = ref('');
</script>
```

### 입력 타입

```html live
<template>
    <vs-input v-model="email" type="email" label="이메일" />
    <vs-input v-model="password" type="password" label="비밀번호" />
    <vs-input v-model="count" type="number" label="수량" :min="0" :max="100" />
</template>
```

### Prepend 및 Append 사용

```html live
<template>
    <vs-input v-model="value" label="검색">
        <template #prepend>
            <span>🔍</span>
        </template>
        <template #append>
            <span>이동</span>
        </template>
    </vs-input>
</template>
```

### 유효성 검사

```html live
<template>
    <vs-input
        v-model="value"
        label="필수 입력 필드"
        :required="true"
        :rules="[v => !!v || '필수 입력 항목입니다']"
    />
</template>
```

### 비활성화 및 읽기 전용

```html live
<template>
    <vs-input v-model="value" label="비활성화" :disabled="true" />
    <vs-input v-model="value" label="읽기 전용" :readonly="true" />
</template>
```

### 포커스 플레이스홀더

```html live
<template>
    <vs-input v-model="value" placeholder="검색" focus-placeholder="키워드를 입력하세요..." />
</template>
```

### Format

`format`으로 정해진 형식에 맞는 문자만 입력받습니다. 구분 문자는 자동으로 삽입됩니다. 형식만 지정할 때는 문자열을, 옵션도 함께 지정할 때는 `pattern`을 담은 객체를 넘깁니다. 문법과 동작은 [useInputFormat](../../composables/input-format/README.ko.md)을 참고하세요.

```html live
<template>
    <vs-input v-model="phone" label="휴대폰 번호" format="999-9999-9999" />
    <vs-input v-model="birthday" label="생년월일 (raw)" :format="{ pattern: '9999/99/99', slotChar: 'yyyy/mm/dd', autoClear: false, raw: true }" />
</template>

<script setup>
import { ref } from 'vue';
const phone = ref('');
const birthday = ref('');
</script>
```

> [!NOTE]
> `type`이 `number`나 `email`이면 `format`은 무시됩니다.
>
> 값이 있는데 형식의 필수 자리를 다 채우지 못하면 `VS_VALIDATION_FORMAT` 메시지로 검증에 실패합니다. `noDefaultRules`로 끌 수 있습니다.

## Props

| Prop               | Type                                                                        | Default  | Required | Description                                                                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------- | -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colorScheme`      | `string`                                                                    | -        | -        | 컴포넌트의 색상 스킴.                                                                                                                                                                   |
| `styleSet`         | `string \| VsInputStyleSet`                                                 | -        | -        | 컴포넌트의 커스텀 스타일 셋.                                                                                                                                                            |
| `modelValue`       | `string \| number \| null`                                                  | `null`   | -        | 바인딩 값 (v-model).                                                                                                                                                                    |
| `type`             | `'email' \| 'number' \| 'password' \| 'search' \| 'tel' \| 'text' \| 'url'` | `'text'` | -        | HTML 입력 타입.                                                                                                                                                                         |
| `label`            | `string`                                                                    | `''`     | -        | 입력 위에 표시되는 라벨 텍스트.                                                                                                                                                         |
| `placeholder`      | `string`                                                                    | `''`     | -        | 입력의 플레이스홀더 텍스트.                                                                                                                                                             |
| `focusPlaceholder` | `string`                                                                    | `''`     | -        | 입력에 포커스된 동안 표시되는 플레이스홀더. 포커스가 아닐 때는 `placeholder`로 대체됩니다.                                                                                              |
| `disabled`         | `boolean`                                                                   | `false`  | -        | 입력을 비활성화합니다.                                                                                                                                                                  |
| `readonly`         | `boolean`                                                                   | `false`  | -        | 입력을 읽기 전용으로 설정합니다.                                                                                                                                                        |
| `required`         | `boolean`                                                                   | `false`  | -        | 필드를 필수로 표시합니다 (유효성 검사 추가).                                                                                                                                            |
| `noClear`          | `boolean`                                                                   | `false`  | -        | 지우기 버튼을 숨깁니다.                                                                                                                                                                 |
| `autocomplete`     | `boolean`                                                                   | `false`  | -        | 브라우저 자동완성을 활성화합니다.                                                                                                                                                       |
| `emptyValue`       | `string \| number \| null`                                                  | -        | -        | 입력이 비었을 때 사용하는 값. 기본값은 `''` (`number`는 `null`).                                                                                                                        |
| `format`           | `VsInputFormat`                                                             | `''`     | -        | 입력 형식 (`9`: 숫자, `a`: 영문자, `*`: 영문자 또는 숫자, `?`: 이후는 선택 입력). 옵션은 `{ pattern, slotChar, autoClear, raw }`로 지정합니다. `number`, `email` 타입에서는 무시됩니다. |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                                      | `'md'`   | -        | 입력 영역 높이 · 패딩 · 폰트 · 모서리 반경 제어.                                                                                                                                        |
| `noLabel`          | `boolean`                                                                   | `false`  | -        | 라벨 영역을 숨깁니다.                                                                                                                                                                   |
| `noMessages`       | `boolean`                                                                   | `false`  | -        | 메시지 영역을 숨깁니다.                                                                                                                                                                 |
| `hidden`           | `boolean`                                                                   | `false`  | -        | 전체 컴포넌트를 숨깁니다.                                                                                                                                                               |
| `id`               | `string`                                                                    | `''`     | -        | 입력 요소의 `id` 속성.                                                                                                                                                                  |
| `name`             | `string`                                                                    | `''`     | -        | 입력 요소의 `name` 속성.                                                                                                                                                                |
| `messages`         | `Message[]`                                                                 | `[]`     | -        | 입력 아래에 표시할 외부 메시지 (상태 + 텍스트).                                                                                                                                         |
| `rules`            | `Rule[]`                                                                    | `[]`     | -        | 변경 시 적용되는 유효성 검사 규칙.                                                                                                                                                      |
| `noDefaultRules`   | `boolean`                                                                   | `false`  | -        | 내장 required/min/max/format 규칙을 비활성화합니다.                                                                                                                                     |
| `state`            | `UIState`                                                                   | `'idle'` | -        | 외부 유효성 상태 (`idle`, `info`, `success`, `warning`, `error`).                                                                                                                       |
| `min`              | `string \| number`                                                          | -        | -        | 최솟값 (number 타입) 또는 최소 길이 (text 타입). 값이 비어 있으면 검사하지 않음.                                                                                                        |
| `max`              | `string \| number`                                                          | -        | -        | 최댓값 (number 타입) 또는 최대 길이 (text 타입). 값이 비어 있으면 검사하지 않음.                                                                                                        |
| `width`            | `string \| number \| Breakpoints`                                           | -        | -        | 컴포넌트 너비.                                                                                                                                                                          |
| `grid`             | `string \| number \| Breakpoints`                                           | -        | -        | 레이아웃의 그리드 열 span.                                                                                                                                                              |
| `changed`          | `boolean`                                                                   | `false`  | -        | 읽기 전용 `v-model:changed` 바인딩 (출력 전용). 외부에서 설정한 값은 무시됩니다.                                                                                                        |
| `valid`            | `boolean`                                                                   | `false`  | -        | 읽기 전용 `v-model:valid` 바인딩 (출력 전용). 외부에서 설정한 값은 무시됩니다.                                                                                                          |

## Types

```typescript
type VsInputFormat = string | VsInputFormatOptions;

interface VsInputFormatOptions {
    pattern: string;
    slotChar?: string; // 기본값 '_'
    autoClear?: boolean; // 기본값 true
    raw?: boolean; // 기본값 false
}

interface VsInputStyleSet extends CSSProperties {
    $prepend?: CSSProperties;
    $append?: CSSProperties;
    $input?: CSSProperties;
    $wrapper?: VsInputWrapperStyleSet;
}
```

> [!NOTE]
> `$wrapper`는 `VsInputWrapperStyleSet`을 사용합니다. 자세한 내용은 [VsInputWrapper README](../vs-input-wrapper/README.md)를 참고하세요.

### StyleSet 사용 예시

```html live
<template>
    <vs-input
        v-model="value"
        label="스타일 적용 입력"
        :style-set="{
            borderRadius: '20px', height: '3rem',
            $input: { fontSize: '1rem' },
            $prepend: { backgroundColor: '#eee', color: '#1f2937', padding: '0 0.5rem' },
            $append: { backgroundColor: '#eee', color: '#1f2937', padding: '0 0.5rem' },
            $wrapper: { $label: { color: '#2563eb' } },
        }"
    >
        <template #prepend>
            <span>🔍</span>
        </template>
        <template #append>
            <span>이동</span>
        </template>
    </vs-input>
</template>
```

## Events

| 이벤트              | 페이로드                   | 설명                                               |
| ------------------- | -------------------------- | -------------------------------------------------- |
| `update:modelValue` | `string \| number \| null` | 입력 값이 변경될 때 발생합니다.                    |
| `update:changed`    | `boolean`                  | 변경 상태가 업데이트될 때 발생합니다.              |
| `update:valid`      | `boolean`                  | 유효성 상태가 업데이트될 때 발생합니다.            |
| `change`            | -                          | 값이 확정된 후 발생합니다.                         |
| `focus`             | `FocusEvent`               | 입력이 포커스를 받을 때 발생합니다.                |
| `blur`              | `FocusEvent`               | 입력이 포커스를 잃을 때 발생합니다.                |
| `clear`             | `string \| number \| null` | 값이 초기화될 때 초기화 직전 값과 함께 발생합니다. |

## Slots

| 슬롯       | 설명                                     |
| ---------- | ---------------------------------------- |
| `label`    | 기본 라벨을 대체하는 커스텀 라벨 콘텐츠. |
| `prepend`  | 입력 박스 왼쪽에 표시되는 콘텐츠.        |
| `append`   | 입력 박스 오른쪽에 표시되는 콘텐츠.      |
| `messages` | 입력 아래의 커스텀 메시지 콘텐츠.        |

## Methods

| 메서드     | 파라미터 | 설명                                                                                             |
| ---------- | -------- | ------------------------------------------------------------------------------------------------ |
| `focus`    | -        | 입력 요소에 포커스를 줍니다.                                                                     |
| `blur`     | -        | 입력 요소의 포커스를 해제합니다.                                                                 |
| `validate` | -        | 유효성 검사를 실행하고, 대기 중인 비동기 규칙이 끝난 뒤 결과를 `Promise<boolean>`으로 반환합니다 |
| `clear`    | -        | 입력 값을 비웁니다.                                                                              |
| `reset`    | -        | 입력 값을 초기값으로 되돌립니다.                                                                 |
| `select`   | -        | 입력 요소의 모든 텍스트를 선택합니다.                                                            |

## Accessibility

- input에 현재 유효성 검사 상태를 반영하는 `aria-invalid`와 `aria-describedby`를 설정합니다.
- 필드가 필수일 때 input에 `aria-required`를 설정합니다.
- 클리어 버튼에 동작을 설명하는 `aria-label`을 지정합니다.
- 입력값이 있을 때까지 클리어 버튼을 탭 순서에서 제외합니다.
