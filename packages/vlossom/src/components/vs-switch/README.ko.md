> For English documentation, see [README.md](./README.md).

# VsSwitch

단일 및 다중 값 바인딩과 레이블 커스터마이징을 지원하는 토글 스위치 컴포넌트입니다.

**사용 가능 버전**: 2.0.0+

## 기능

- v-model을 통한 단일 및 다중(`multiple`) 토글 값 바인딩 지원
- props 또는 네임드 슬롯을 통한 ON/OFF 레이블 커스터마이징
- 레이블, 메시지, 유효성 검사를 위해 `VsInputWrapper`와 통합
- 비동기 토글 전환 가로채기를 위한 `beforeChange` 훅 제공

## 기본 사용법

```html live
<template>
    <vs-switch v-model="isOn" label="기능 활성화" />
</template>

<script setup>
import { ref } from 'vue';
const isOn = ref(false);
</script>
```

### 커스텀 레이블

```html live
<template>
    <vs-switch v-model="isOn" true-label="YES" false-label="NO" />
</template>
```

### beforeChange 훅 사용

```html live
<template>
    <vs-switch v-model="isOn" :before-change="confirmChange" />
</template>

<script setup>
import { ref } from 'vue';
const isOn = ref(false);
async function confirmChange(from, to) {
    return confirm(`Switch from ${from} to ${to}?`);
}
</script>
```

### 다중 모드

```html live
<template>
    <vs-switch v-model="selected" :true-value="'apple'" multiple />
</template>
```

## Props

| Prop             | 타입                                                                     | 기본값   | 필수 | 설명                                                                      |
| ---------------- | ------------------------------------------------------------------------ | -------- | ---- | ------------------------------------------------------------------------- |
| `colorScheme`    | `string`                                                                 |          |      | 컴포넌트 색상 스키마                                                      |
| `styleSet`       | `string \| VsSwitchStyleSet`                                             |          |      | 컴포넌트 커스텀 스타일 세트                                               |
| `beforeChange`   | `(from: any, to: any, optionValue?: any) => boolean \| Promise<boolean>` | `null`   |      | 값 변경 전 호출되는 훅. `false`나 `Promise<false>`를 반환하면 취소        |
| `checked`        | `boolean`                                                                | `false`  |      | 초기 체크 상태                                                            |
| `disabled`       | `boolean`                                                                | `false`  |      | 스위치 비활성화                                                           |
| `falseLabel`     | `string`                                                                 | `'OFF'`  |      | 스위치가 OFF일 때 표시되는 레이블                                         |
| `falseValue`     | `any`                                                                    | `false`  |      | 스위치가 OFF일 때 사용되는 값                                             |
| `grid`           | `string \| number \| Breakpoints`                                        |          |      | 그리드 열 스팬                                                            |
| `hidden`         | `boolean`                                                                | `false`  |      | 컴포넌트 숨김                                                             |
| `id`             | `string`                                                                 | `''`     |      | HTML `id` 속성                                                            |
| `label`          | `string`                                                                 | `''`     |      | 스위치 위에 표시되는 레이블 텍스트                                        |
| `messages`       | `Message[]`                                                              | `[]`     |      | 유효성 검사 메시지                                                        |
| `modelValue`     | `any`                                                                    | `false`  |      | v-model 값                                                                |
| `multiple`       | `boolean`                                                                | `false`  |      | 다중 값 바인딩 모드 활성화                                                |
| `name`           | `string`                                                                 | `''`     |      | HTML `name` 속성                                                          |
| `noDefaultRules` | `boolean`                                                                | `false`  |      | 기본 유효성 검사 규칙 비활성화                                            |
| `noMessages`     | `boolean`                                                                | `false`  |      | 메시지 영역 숨김                                                          |
| `readonly`       | `boolean`                                                                | `false`  |      | 읽기 전용 모드                                                            |
| `required`       | `boolean`                                                                | `false`  |      | 필수 입력 필드로 표시                                                     |
| `rules`          | `Rule[]`                                                                 | `[]`     |      | 커스텀 유효성 검사 규칙                                                   |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                                   | `'md'`   |      | 스위치 높이 · 핸들 크기 · 폰트 제어                                       |
| `state`          | `UIState`                                                                | `'idle'` |      | UI 상태 (`idle`, `success`, `warning`, `error`)                           |
| `trueLabel`      | `string`                                                                 | `'ON'`   |      | 스위치가 ON일 때 표시되는 레이블                                          |
| `trueValue`      | `any`                                                                    | `true`   |      | 스위치가 ON일 때 사용되는 값                                              |
| `width`          | `string \| number \| Breakpoints`                                        |          |      | 컴포넌트 너비                                                             |
| `changed`        | `boolean`                                                                | `false`  |      | 읽기 전용 `v-model:changed` (출력 전용). 외부에서 설정한 값은 무시됩니다. |
| `valid`          | `boolean`                                                                | `false`  |      | 읽기 전용 `v-model:valid` (출력 전용). 외부에서 설정한 값은 무시됩니다.   |

## 타입

```typescript
interface VsSwitchStyleSet extends CSSProperties {
    $handleColor?: string;
    $handleSize?: string;
    $switchButton?: CSSProperties & {
        $active?: CSSProperties;
    };
    $wrapper?: VsInputWrapperStyleSet;
}
```

> [!NOTE]
> `$wrapper`는 [`VsInputWrapperStyleSet`](../vs-input-wrapper/README.ko.md)을 사용합니다. `$switchButton.$active`는 스위치가 ON 상태일 때 적용됩니다.

### StyleSet 예시

```html live
<template>
    <vs-switch
        v-model="isOn"
        :style-set="{
            $handleColor: '#ffffff',
            $handleSize: '1.4rem',
            $switchButton: {
                borderRadius: '0.25rem',
                $active: { backgroundColor: '#4caf50' },
            },
            minHeight: '2.5rem',
        }"
    />
</template>
```

## 이벤트

| 이벤트              | 페이로드     | 설명                                        |
| ------------------- | ------------ | ------------------------------------------- |
| `update:modelValue` | `any`        | 스위치 값이 변경될 때 발생                  |
| `update:changed`    | `boolean`    | changed 상태 업데이트 시 발생               |
| `update:valid`      | `boolean`    | valid 상태 업데이트 시 발생                 |
| `change`            | `any`        | 값 변경 시 발생                             |
| `focus`             | `FocusEvent` | 포커스 시 발생                              |
| `blur`              | `FocusEvent` | 포커스 해제 시 발생                         |
| `clear`             | `any`        | 값이 초기화될 때 초기화 직전 값과 함께 발생 |

## 슬롯

| 슬롯          | 설명                                   |
| ------------- | -------------------------------------- |
| `label`       | 커스텀 레이블 내용                     |
| `true-label`  | 스위치가 ON일 때 표시되는 커스텀 내용  |
| `false-label` | 스위치가 OFF일 때 표시되는 커스텀 내용 |
| `messages`    | 커스텀 메시지 내용                     |

## 메서드

| 메서드     | 매개변수 | 설명                                                                                             |
| ---------- | -------- | ------------------------------------------------------------------------------------------------ |
| `focus`    |          | 스위치 입력에 포커스                                                                             |
| `blur`     |          | 스위치 입력의 포커스 해제                                                                        |
| `validate` |          | 유효성 검사를 실행하고, 대기 중인 비동기 규칙이 끝난 뒤 결과를 `Promise<boolean>`으로 반환합니다 |
| `clear`    |          | 값 비우기                                                                                        |
| `reset`    |          | 값을 초기값으로 되돌리기                                                                         |

## Accessibility

- 스위치 입력은 `role="switch"`를 가집니다.
- 스위치 입력은 유효성 검사 상태에 따라 `aria-invalid`와 `aria-describedby`를 설정합니다.
- `readonly`가 true이면 스위치 입력은 `aria-readonly`를 설정합니다.
- 스위치 입력은 `required` prop 값에 맞춰 `aria-required`를 설정합니다.

## Cautions

- `multiple`일 때 `checked`는 바인딩된 배열을 직접 바꾸지 않고 `trueValue`를 추가한 새 배열을 emit합니다. 여러 입력이 같은 `v-model`을 공유하면 `checked` 대신 바인딩된 배열에 초기값을 넣으세요. `checked`를 쓰면 마지막 입력의 값만 남습니다.
