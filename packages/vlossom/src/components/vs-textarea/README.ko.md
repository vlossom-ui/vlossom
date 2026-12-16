> For English documentation, see [README.md](./README.md).

# VsTextarea

유효성 검사, 문자열 수정자, 최소/최대 길이 제약을 지원하는 다중 행 텍스트 입력 컴포넌트입니다.

**사용 가능 버전**: 2.0.0+

## 기능

- 완전한 유효성 검사 지원을 갖춘 다중 행 텍스트 입력
- `v-model.trim` 스타일의 수정자로 적용되는 문자열 수정자 (trim, lowercase, uppercase 등)
- 기본 규칙을 포함한 최소/최대 길이 유효성 검사
- textarea 박스 안쪽에 툴바를 배치할 수 있는 `header`, `footer` 슬롯
- 레이블, 메시지, 상태 표시를 위해 `VsInputWrapper`와 통합
- 자동완성 및 읽기 전용 모드

## 기본 사용법

```html live
<template>
    <vs-textarea v-model="text" label="설명" placeholder="설명을 입력하세요..." />
</template>

<script setup>
import { ref } from 'vue';
const text = ref('');
</script>
```

### 유효성 검사

```html live
<template>
    <vs-textarea
        v-model="text"
        label="소개"
        required
        :min="10"
        :max="200"
        :messages="[{ state: 'info', text: '10~200자를 입력하세요' }]"
    />
</template>
```

### 헤더 · 푸터

```html live
<template>
    <vs-textarea v-model="text" label="메시지" placeholder="무엇이든 작업하세요">
        <template #footer>
            <vs-button size="sm">첨부</vs-button>
            <vs-button size="sm" style="margin-left: auto">전송</vs-button>
        </template>
    </vs-textarea>
</template>
```

### 읽기 전용 모드

```html live
<template>
    <vs-textarea v-model="text" label="메모" readonly />
</template>
```

### 포커스 플레이스홀더

```html live
<template>
    <vs-textarea
        v-model="text"
        label="설명"
        placeholder="설명을 입력하세요..."
        focus-placeholder="여기에 내용을 입력하세요"
    />
</template>
```

## Props

| Prop               | 타입                                   | 기본값   | 필수 | 설명                                                                                                |
| ------------------ | -------------------------------------- | -------- | ---- | --------------------------------------------------------------------------------------------------- |
| `colorScheme`      | `string`                               |          |      | 컴포넌트 색상 스키마                                                                                |
| `styleSet`         | `string \| VsTextareaStyleSet`         |          |      | 컴포넌트 커스텀 스타일 세트                                                                         |
| `autocomplete`     | `boolean`                              | `false`  |      | 브라우저 자동완성 활성화                                                                            |
| `changed`          | `boolean`                              | `false`  |      | 읽기 전용 `v-model:changed` (출력 전용). 외부에서 설정한 값은 무시됩니다.                           |
| `disabled`         | `boolean`                              | `false`  |      | textarea 비활성화                                                                                   |
| `emptyValue`       | `string \| null`                       | `''`     |      | textarea가 비었을 때 사용하는 값                                                                    |
| `grid`             | `string \| number \| Breakpoints`      |          |      | 그리드 열 스팬                                                                                      |
| `hidden`           | `boolean`                              | `false`  |      | 컴포넌트 숨김                                                                                       |
| `id`               | `string`                               | `''`     |      | HTML `id` 속성                                                                                      |
| `label`            | `string`                               | `''`     |      | 레이블 텍스트                                                                                       |
| `max`              | `number \| string`                     |          |      | 최대 글자 수. 값이 비어 있으면 검사하지 않음                                                        |
| `messages`         | `Message[]`                            | `[]`     |      | 유효성 검사 메시지                                                                                  |
| `min`              | `number \| string`                     |          |      | 최소 글자 수. 값이 비어 있으면 검사하지 않음                                                        |
| `modelValue`       | `string \| null`                       | `''`     |      | v-model 값                                                                                          |
| `modelModifiers`   | `StringModifiers`                      | `{}`     |      | 문자열 수정자 플래그                                                                                |
| `name`             | `string`                               | `''`     |      | HTML `name` 속성                                                                                    |
| `noDefaultRules`   | `boolean`                              | `false`  |      | 내장 min/max/required 규칙 비활성화                                                                 |
| `noLabel`          | `boolean`                              | `false`  |      | 레이블 영역 숨김                                                                                    |
| `noMessages`       | `boolean`                              | `false`  |      | 메시지 영역 숨김                                                                                    |
| `placeholder`      | `string`                               | `''`     |      | 플레이스홀더 텍스트                                                                                 |
| `focusPlaceholder` | `string`                               | `''`     |      | textarea가 포커스된 동안 표시되는 플레이스홀더입니다. 포커스가 해제되면 `placeholder`로 대체됩니다. |
| `readonly`         | `boolean`                              | `false`  |      | 읽기 전용 모드                                                                                      |
| `required`         | `boolean`                              | `false`  |      | 필수 입력 필드로 표시                                                                               |
| `rules`            | `Rule[]`                               | `[]`     |      | 커스텀 유효성 검사 규칙                                                                             |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`   |      | 폰트 크기 및 패딩                                                                                   |
| `state`            | `UIState`                              | `'idle'` |      | UI 상태 (`idle`, `success`, `warning`, `error`)                                                     |
| `valid`            | `boolean`                              | `false`  |      | 읽기 전용 `v-model:valid` (출력 전용). 외부에서 설정한 값은 무시됩니다.                             |
| `width`            | `string \| number \| Breakpoints`      |          |      | 컴포넌트 너비                                                                                       |

## 타입

```typescript
interface VsTextareaStyleSet extends CSSProperties {
    $header?: CSSProperties;
    $footer?: CSSProperties;
    $textarea?: CSSProperties;
    $wrapper?: VsInputWrapperStyleSet;
}
```

> [!NOTE]
> 최상위 CSS 속성은 header, textarea, footer를 감싸는 바깥 박스에 적용됩니다.

> [!NOTE]
> `$wrapper`는 [`VsInputWrapperStyleSet`](../vs-input-wrapper/README.ko.md)을 사용합니다.

### StyleSet 예시

```html live
<template>
    <vs-textarea
        v-model="text"
        label="설명"
        :style-set="{
            borderRadius: '1rem',
            $textarea: {
                minHeight: '6rem',
                fontFamily: 'monospace',
                fontSize: '0.875rem',
            },
            $footer: { justifyContent: 'flex-end' },
        }"
    />
</template>
```

## 이벤트

| 이벤트              | 페이로드         | 설명                                        |
| ------------------- | ---------------- | ------------------------------------------- |
| `update:modelValue` | `string \| null` | 값 변경 시 발생                             |
| `update:changed`    | `boolean`        | changed 상태 업데이트 시 발생               |
| `update:valid`      | `boolean`        | valid 상태 업데이트 시 발생                 |
| `change`            | `string`         | 값 변경 시 발생                             |
| `focus`             | `FocusEvent`     | 포커스 시 발생                              |
| `blur`              | `FocusEvent`     | 포커스 해제 시 발생                         |
| `clear`             | `string`         | 값이 초기화될 때 초기화 직전 값과 함께 발생 |

## 슬롯

| 슬롯       | 설명                                       |
| ---------- | ------------------------------------------ |
| `label`    | 커스텀 레이블 내용                         |
| `header`   | 박스 안쪽, textarea 위에 표시되는 콘텐츠   |
| `footer`   | 박스 안쪽, textarea 아래에 표시되는 콘텐츠 |
| `messages` | 커스텀 메시지 내용                         |

## 메서드

| 메서드     | 매개변수 | 설명                                                                                             |
| ---------- | -------- | ------------------------------------------------------------------------------------------------ |
| `focus`    |          | textarea에 포커스                                                                                |
| `blur`     |          | textarea의 포커스 해제                                                                           |
| `validate` |          | 유효성 검사를 실행하고, 대기 중인 비동기 규칙이 끝난 뒤 결과를 `Promise<boolean>`으로 반환합니다 |
| `clear`    |          | 값 비우기                                                                                        |
| `reset`    |          | 값을 초기값으로 되돌리기                                                                         |
| `select`   |          | textarea의 모든 텍스트 선택                                                                      |

## Accessibility

- textarea 요소에 `aria-invalid`를 설정해 현재 유효성 검사 상태를 알립니다.
- textarea 요소에 `aria-describedby`를 설정해 유효성 검사 메시지와 연결합니다.
- `required` prop이 `true`일 때 textarea 요소에 `aria-required`를 설정합니다.
