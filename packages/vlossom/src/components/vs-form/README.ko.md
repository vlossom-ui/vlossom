> For English documentation, see [README.md](./README.md).

# VsForm

모든 자식 입력 컴포넌트에 유효성 검사 상태를 관리하고 `disabled`/`readonly` 상태를 전파하는 폼 컨테이너 컴포넌트입니다.

**사용 가능 버전**: 2.0.0+

## 기능

- 모든 자식 `Vlossom` 폼 입력이 등록되는 폼 컨텍스트 제공
- 모든 자식 입력의 유효성 검사를 트리거하는 중앙화된 `validate()` 메서드
- 모든 자식 입력을 비우는 중앙화된 `clear()` 메서드
- 모든 자식 입력을 초기값으로 되돌리는 중앙화된 `reset()` 메서드
- `v-model:valid`, `v-model:changed`로 폼 수준의 `valid`, `changed` 상태 제공
- 모든 자식 폼 컴포넌트에 `disabled` 및 `readonly` 상태 전파
- 반응형 레이아웃을 위해 내부적으로 `VsGrid`를 사용하여 `<form>` 요소로 렌더링
- submit 시 모든 자식 입력을 검증하고 기본적으로 브라우저의 폼 제출을 막음. `native-submit`을 설정하면 검증을 통과했을 때 브라우저가 제출
- native `reset` 이벤트를 `reset()`에 연결

## 기본 사용법

```html live
<template>
    <vs-form ref="formRef" :row-gap="8" @error="onError">
        <vs-input v-model="name" label="이름" required :grid="{ sm: 12, md: 6 }" />
        <vs-input v-model="email" label="이메일" required :grid="{ sm: 12, md: 6 }" />
        <vs-responsive :grid="12">
            <vs-button @click="submit">제출</vs-button>
        </vs-responsive>
    </vs-form>
</template>

<script setup>
import { ref } from 'vue';
const formRef = ref(null);
const name = ref('');
const email = ref('');

async function submit() {
    const isValid = await formRef.value.validate();
    if (isValid) {
        console.log('폼이 유효합니다');
    }
}

function onError(invalidIds) {
    console.log('유효하지 않은 필드:', invalidIds);
}
</script>
```

### 비활성화된 폼

```html live
<template>
    <vs-form :disabled="isDisabled">
        <vs-input v-model="value" label="비활성화된 필드" />
    </vs-form>
</template>

<script setup>
import { ref } from 'vue';
const isDisabled = ref(true);
const value = ref('');
</script>
```

### 폼 상태, 제출, 되돌리기

제출하면 모든 자식 입력을 검증하고, 통과하면 `submit`이 발생합니다. `type="reset"` 버튼은 초기값으로 되돌립니다.

```html live
<template>
    <vs-form v-model:valid="valid" v-model:changed="changed" :row-gap="8" @submit="onSubmit">
        <vs-input v-model="name" label="이름" required />
        <div>
            <vs-button type="submit">제출</vs-button>
            <vs-button type="reset">되돌리기</vs-button>
        </div>
        <p>valid: {{ valid }}, changed: {{ changed }}</p>
    </vs-form>
</template>

<script setup>
import { ref } from 'vue';
const name = ref('');
const valid = ref(false);
const changed = ref(false);

function onSubmit() {
    console.log('제출:', name.value);
}
</script>
```

### 브라우저 기본 제출

`native-submit`을 설정하면 검증을 통과했을 때만 브라우저가 폼을 제출합니다.

```html
<template>
    <vs-form native-submit action="/articles" method="post">
        <vs-input v-model="title" name="title" label="제목" required />
        <vs-button type="submit" name="action" value="save">저장</vs-button>
        <vs-button type="submit" name="action" value="publish" formaction="/articles/publish">발행</vs-button>
    </vs-form>
</template>

<script setup>
import { ref } from 'vue';
const title = ref('');
</script>
```

### 그리드 레이아웃 사용

```html live
<template>
    <vs-form :grid-size="12" :column-gap="16" :row-gap="8">
        <vs-input v-model="firstName" label="이름" :grid="6" />
        <vs-input v-model="lastName" label="성" :grid="6" />
    </vs-form>
</template>
```

## Props

| Prop           | 타입               | 기본값  | 필수 | 설명                                                                      |
| -------------- | ------------------ | ------- | ---- | ------------------------------------------------------------------------- |
| `gridSize`     | `number \| string` |         |      | 그리드 열 수 (기본값: 12)                                                 |
| `columnGap`    | `number \| string` |         |      | 그리드 열 사이의 간격                                                     |
| `rowGap`       | `number \| string` |         |      | 그리드 행 사이의 간격                                                     |
| `changed`      | `boolean`          | `false` |      | 읽기 전용 `v-model:changed` (출력 전용). 외부에서 설정한 값은 무시됩니다. |
| `disabled`     | `boolean`          | `false` |      | 모든 자식 폼 입력 비활성화                                                |
| `nativeSubmit` | `boolean`          | `false` |      | 검증을 통과하면 브라우저 기본 폼 제출(Enter 또는 submit 버튼)을 진행      |
| `readonly`     | `boolean`          | `false` |      | 모든 자식 폼 입력을 읽기 전용으로 만들기                                  |
| `valid`        | `boolean`          | `false` |      | 읽기 전용 `v-model:valid` (출력 전용). 외부에서 설정한 값은 무시됩니다.   |

## 타입

VsForm은 `StyleSet` 인터페이스가 없습니다.

### StyleSet 예시

VsForm은 `styleSet` prop을 사용하지 않습니다. 레이아웃 제어에는 `VsGrid` props(`gridSize`, `columnGap`, `rowGap`)를 사용하세요.

## 이벤트

| 이벤트           | 페이로드      | 설명                                                                                                       |
| ---------------- | ------------- | ---------------------------------------------------------------------------------------------------------- |
| `update:changed` | `boolean`     | 폼의 changed 상태 업데이트 시 발생                                                                         |
| `update:valid`   | `boolean`     | mount 시 한 번, 이후 폼의 valid 상태 업데이트 시 발생                                                      |
| `error`          | `string[]`    | `validate()`나 submit에서 유효하지 않은 필드가 있을 때 발생. 페이로드에는 유효하지 않은 필드의 id가 포함됨 |
| `submit`         | `SubmitEvent` | submit(Enter 또는 submit 버튼)이 검증을 통과했을 때 발생                                                   |

## 슬롯

| 슬롯      | 설명                                            |
| --------- | ----------------------------------------------- |
| `default` | 폼 콘텐츠 — Vlossom 입력 컴포넌트를 여기에 배치 |

## 메서드

| 메서드     | 파라미터 | 설명                                                                                                                                            |
| ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `validate` | -        | 모든 자식 입력의 유효성 검사를 트리거하고 대기 중인 비동기 규칙이 끝날 때까지 기다립니다. 폼이 유효한지 여부를 나타내는 `Promise<boolean>` 반환 |
| `clear`    | -        | 모든 자식 입력을 비움                                                                                                                           |
| `reset`    | -        | 모든 자식 입력을 초기화 시점의 값으로 되돌림 (`changed`가 `false`가 됨). 모두 되돌리면 완료되는 `Promise<void>` 반환                            |

## Cautions

- `disabled`나 `readonly`인 입력은 native form처럼 검증에서 빠집니다. `valid`, `validate()`, `error`에 영향을 주지 않습니다. 폼 자체가 `disabled`나 `readonly`이면 모든 입력이 빠집니다.
- `native-submit`이면 검증이 끝날 때까지 브라우저 제출을 미뤘다가, submit 버튼의 `name`, `value`, `formaction`을 유지한 채 이어서 제출합니다. `submit`은 브라우저가 제출하기 직전에 발생하므로 페이로드의 `preventDefault()`를 호출하면 제출이 취소됩니다.
- 검증에 실패했거나 `validate()`를 직접 호출한 경우에는 `submit`이 발생하지 않습니다.
- 검증이 진행 중일 때 발생한 submit은 무시됩니다.
- native `reset` 이벤트를 막고 `reset()`으로 대체하므로, 폼 안에 직접 넣은 HTML 입력 요소는 초기화되지 않습니다.
- `reset()`은 마운트된 순서대로 입력을 하나씩 되돌립니다. 국가 → 도시처럼 `options`가 다른 입력의 값에 따라 바뀌는 입력은 의존하는 입력보다 뒤에 두세요. 앞에 두면 초기값이 현재 `options`에 없어서 제거될 수 있습니다.
- 다른 입력 컴포넌트 안에 렌더링되는 입력(`VsRadioSet`의 라디오, `VsSelect`의 검색창, `VsDatePicker`의 입력 등)은 따로 등록되지 않고 바깥 입력이 대표합니다. 다른 입력의 slot에 넣은 입력도 마찬가지입니다.
