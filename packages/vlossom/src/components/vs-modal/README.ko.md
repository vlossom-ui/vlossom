# VsModal

Vlossom 모달 플러그인을 통해 오버레이 레이어에 콘텐츠를 렌더링하는 모달 다이얼로그 컴포넌트입니다.

> For English documentation, see [README.md](./README.md).

**Available Version**: 2.0.0+

## Feature

- `v-model` boolean으로 제어되는 모달 다이얼로그를 열고 닫습니다.
- 설정 가능한 컨테이너 요소(기본: `body`)로 콘텐츠를 텔레포트합니다.
- 딤드 오버레이 배경, 포커스 잠금, ESC 키 닫기, 딤 클릭 닫기, 브라우저 뒤로가기 닫기를 지원합니다.
- `scroll-lock`으로 페이지 스크롤 또는 CSS 선택자로 지정한 특정 스크롤 컨테이너를 잠글 수 있습니다.
- `draggable`을 지정하면 상단 중앙의 그립 핸들을 드래그해 모달을 옮길 수 있습니다.
- 사전 정의된 크기 키워드(`xs`, `sm`, `md`, `lg`, `xl`) 또는 커스텀 값으로 너비를 설정할 수 있으며, 높이는 명시하지 않으면 콘텐츠에 맞춰집니다.
- 라이프사이클 훅을 위한 `open` 및 `close` 이벤트를 발생시킵니다.
- 컴포넌트가 언마운트되거나 `KeepAlive` 안에서 비활성화되면 열려 있는 모달을 제거합니다. 다시 활성화될 때 `v-model`이 여전히 `true`이면 모달을 다시 엽니다.

## Basic Usage

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal v-model="isOpen">
        <div>
            <h2>모달 제목</h2>
            <p>모달 콘텐츠가 여기에 들어갑니다.</p>
            <vs-button @click="isOpen = false">닫기</vs-button>
        </div>
    </vs-modal>
</template>

<script setup>
import { ref } from 'vue';
const isOpen = ref(false);
</script>
```

### 딤드 오버레이 사용

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal v-model="isOpen" :dimmed="true" :dim-close="true">
        <div>외부를 클릭하면 닫힙니다.</div>
    </vs-modal>
</template>
```

### 사전 정의된 크기

크기 키워드나 단일 값은 너비만 설정합니다. 높이는 콘텐츠에 맞춰 늘어나며, 컨테이너를 넘으면 모달 내부에서 스크롤됩니다.

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal v-model="isOpen" size="lg">
        <div>큰 모달 콘텐츠.</div>
        <vs-button @click="isOpen = false">닫기</vs-button>
    </vs-modal>
</template>
```

### 커스텀 크기

객체를 사용하면 너비와 높이를 각각 설정할 수 있습니다. 두 값 모두 크기 키워드 또는 커스텀 값을 받습니다.

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal v-model="isOpen" :size="{ width: '600px', height: '400px' }">
        <div>커스텀 크기 모달.</div>
        <vs-button @click="isOpen = false">닫기</vs-button>
    </vs-modal>
</template>
```

### 포커스 잠금 및 ESC 닫기

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal v-model="isOpen" :focus-lock="true" :esc-close="true">
        <div>ESC를 눌러 닫으세요. 포커스가 내부에 고정됩니다.</div>
    </vs-modal>
</template>
```

### 드래그 이동

`draggable`을 지정하면 모달 상단 중앙에 그립 핸들이 표시됩니다. 마우스나 터치로 핸들을 드래그하면 컨테이너 안에서 모달을 옮길 수 있습니다.

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal v-model="isOpen" :draggable="true" size="sm">
        <div>상단 핸들을 드래그해 옮겨 보세요.</div>
        <vs-button @click="isOpen = false">닫기</vs-button>
    </vs-modal>
</template>
```

### Before Close Hook

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal v-model="isOpen" :before-close="confirmClose">
        <div>닫기를 시도해보세요.</div>
        <vs-button @click="isOpen = false">닫기</vs-button>
    </vs-modal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const isOpen = ref(false);

async function confirmClose() {
    return window.confirm('정말 닫으시겠습니까?');
}
</script>
```

### Scroll Lock

`scroll-lock`을 `true`로 설정하면 모달이 열려 있는 동안 페이지(`body`) 스크롤을 잠급니다:

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal v-model="isOpen" :scroll-lock="true">
        <div>모달이 열려 있는 동안 배경 페이지 스크롤이 잠깁니다.</div>
        <vs-button @click="isOpen = false">닫기</vs-button>
    </vs-modal>
</template>
```

CSS 선택자 문자열을 전달하면 `body` 대신 특정 스크롤 컨테이너만 잠급니다. 페이지는 계속 스크롤되고 지정한 요소만 잠깁니다:

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <div id="scroll-area" style="height: 200px; overflow: auto">
        <p v-for="n in 20" :key="n">{{ n }}번째 줄</p>
    </div>

    <vs-modal v-model="isOpen" scroll-lock="#scroll-area">
        <div>#scroll-area만 잠기고 페이지는 계속 스크롤됩니다.</div>
        <vs-button @click="isOpen = false">닫기</vs-button>
    </vs-modal>
</template>

<script setup>
import { ref } from 'vue';
const isOpen = ref(false);
</script>
```

### 뒤로가기 닫기

`back-close`를 `true`로 설정하면 모달이 최상단에 있을 때 브라우저 뒤로가기로 모달을 닫을 수 있습니다.

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal v-model="isOpen" :dimmed="true" :back-close="true">
        <div>브라우저 뒤로가기를 눌러 모달을 닫아 보세요.</div>
        <vs-button @click="isOpen = false">닫기</vs-button>
    </vs-modal>
</template>
```

## Props

| Prop          | Type                                                                                                  | Default  | Required | Description                                                                                                       |
| ------------- | ----------------------------------------------------------------------------------------------------- | -------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `colorScheme` | `string`                                                                                              | -        | -        | 모달의 색상 스킴.                                                                                                 |
| `styleSet`    | `string \| VsModalNodeStyleSet`                                                                       | -        | -        | 모달 노드의 커스텀 스타일 셋.                                                                                     |
| `modelValue`  | `boolean`                                                                                             | `false`  | -        | 모달의 표시 여부를 제어합니다 (v-model).                                                                          |
| `beforeClose` | `() => Promise<boolean> \| boolean`                                                                   | -        | -        | 모달이 닫히기 전에 호출되는 훅. `false`를 반환하면 닫기를 취소합니다. `$vs.modal.clear()` 호출 시에는 무시됩니다. |
| `backClose`   | `boolean`                                                                                             | `false`  | -        | 최상단 모달일 때 브라우저 뒤로가기를 누르면 모달을 닫습니다.                                                   |
| `container`   | `string`                                                                                              | `'body'` | -        | 모달을 텔레포트할 요소의 CSS 선택자.                                                                              |
| `draggable`   | `boolean`                                                                                             | `false`  | -        | 상단 중앙에 그립 핸들을 표시하고, 핸들을 드래그하면 컨테이너 안에서 모달을 옮깁니다.                              |
| `escClose`    | `boolean`                                                                                             | `false`  | -        | ESC 키를 누르면 모달을 닫습니다.                                                                                  |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| string \| number \| { width?: SizeProp; height?: SizeProp }` | -        | -        | 키워드 또는 커스텀 값으로 모달 너비를 설정합니다. 높이는 객체로 지정하며, 생략하면 콘텐츠에 맞춰집니다.           |
| `callbacks`   | `OverlayCallbacks`                                                                                    | `{}`     | -        | 오버레이 콜백 핸들러.                                                                                             |
| `dimClose`    | `boolean`                                                                                             | `false`  | -        | 딤드 영역 클릭 시 모달을 닫습니다.                                                                                |
| `dimmed`      | `boolean`                                                                                             | `false`  | -        | 모달 뒤에 딤드 오버레이를 표시합니다.                                                                             |
| `focusLock`   | `boolean`                                                                                             | `false`  | -        | 모달이 열려 있는 동안 포커스를 내부에 고정합니다.                                                                 |
| `hideScroll`  | `boolean`                                                                                             | `false`  | -        | 모달 콘텐츠 영역의 스크롤바를 숨깁니다.                                                                           |
| `scrollLock`  | `boolean \| string`                                                                                   | `false`  | -        | 모달이 열려 있는 동안 스크롤을 잠급니다. CSS 선택자를 전달하면 `container` 대신 해당 요소를 잠급니다.             |
| `id`          | `string`                                                                                              | `''`     | -        | 모달 오버레이 인스턴스의 커스텀 ID.                                                                               |

## Types

```typescript
interface VsModalNodeStyleSet extends CSSProperties {
    $content?: CSSProperties;
    $dimmed?: VsDimmedStyleSet;
}
```

> [!NOTE]
> 루트 스타일 셋은 모달 박스(크기, 테두리, 배경, 모서리, 그림자)에 적용됩니다. `$content`는 그 안의 스크롤되는 콘텐츠 영역에 적용되며, 기본 padding은 이 영역이 가집니다.
> `$dimmed`는 `VsDimmedStyleSet`을 사용합니다. 자세한 내용은 [VsDimmed README](../vs-dimmed/README.md)를 참고하세요.

### StyleSet 사용 예시

```html live
<template>
    <vs-button @click="isOpen = true">모달 열기</vs-button>

    <vs-modal
        v-model="isOpen"
        :dimmed="true"
        :style-set="{
            borderRadius: '16px',
            backgroundColor: '#fff',
            color: '#1f2937',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            $content: {
                padding: '2rem',
            },
            $dimmed: {
                backgroundColor: 'rgba(0,0,0,0.6)',
            },
        }"
    >
        <div>스타일 적용 모달 콘텐츠.</div>
        <vs-button @click="isOpen = false">닫기</vs-button>
    </vs-modal>
</template>
```

## Events

| 이벤트              | 페이로드  | 설명                                   |
| ------------------- | --------- | -------------------------------------- |
| `update:modelValue` | `boolean` | 모달 열림 상태가 변경될 때 발생합니다. |
| `open`              | -         | 모달이 열릴 때 발생합니다.             |
| `close`             | -         | 모달이 닫힐 때 발생합니다.             |

## Slots

| 슬롯      | 설명                                    |
| --------- | --------------------------------------- |
| `default` | 모달 다이얼로그 내부에 렌더링할 콘텐츠. |

## Accessibility

- 모달 다이얼로그 요소에 `role="dialog"`와 `aria-modal="true"`를 설정합니다.
- `VS_ARIA_MODAL_LABEL` 메시지로 다이얼로그에 `aria-label`을 설정합니다.
- 딤드 배경은 `aria-hidden`으로 보조 기술에서 숨깁니다.
- 드래그 핸들은 `aria-hidden`으로 보조 기술에서 숨깁니다.
- `focusLock`이 `true`이면 Tab과 Shift+Tab에서 포커스가 첫 번째와 마지막 포커스 가능 요소 사이를 순환하도록 하여 키보드 포커스를 모달 안에 가둡니다.
- `escClose`가 `true`이면 사용자가 Escape 키를 누를 때 모달을 닫습니다.

## Caution

`VsModal`은 Vue 애플리케이션에 Vlossom 플러그인이 설치되어 있어야 합니다. 모달 콘텐츠는 `$vs.modal.open()`을 통해 마운트되고 `container` 요소로 텔레포트됩니다.

padding은 루트 스타일 셋 대신 `$content`로 지정하세요. 기본 padding은 콘텐츠 영역에 있으므로, 루트에 `padding`을 주면 그 바깥에 여백이 더해지고 스크롤바가 모달 가장자리에서 떨어집니다.

`draggable`을 지정하면 핸들이 콘텐츠 영역 위에 별도의 줄로 놓이고, 콘텐츠 영역의 상단 padding은 기본적으로 제거됩니다. 핸들은 마우스와 터치 전용이며 포커스를 받지 않습니다. 드래그로 옮긴 위치는 모달을 열 때마다 초기화됩니다.

`size`가 지정된 모달은 query container이므로, 내부의 [브레이크포인트](../vs-responsive/README.md#breakpoints)는 모달 너비를 따릅니다. `size`가 없거나 너비가 `auto`, `fit-content`처럼 콘텐츠 기준인 모달은 콘텐츠에 맞춰 크기가 정해지므로 query container가 아닙니다.

`backClose`는 `history.pushState`를 사용해 브라우저 뒤로가기(`popstate`)로 모달을 닫습니다. 모달이 닫힐 때 라이브러리도 history를 정리하며 `popstate`를 발생시킵니다. Vue Router는 이 내부 이동을 무시하지만, 사용자의 뒤로가기는 같은 URL의 이동으로 받습니다. 그래서 뒤로가기로 닫으면 라우터 가드가 한 번 더 실행될 수 있습니다. VitePress처럼 `popstate`를 직접 처리하는 다른 라우터는 버튼으로 닫을 때도 반응할 수 있습니다. 라우터가 스크롤을 초기화하면(예: Vue Router의 `scrollBehavior`가 항상 `{ top: 0 }`을 반환하는 경우) 페이지 스크롤이 이동할 수 있습니다. 이를 방지하려면 Vue Router의 `scrollBehavior`에서 `if (to.fullPath === from.fullPath) return false;`처럼 같은 경로 이동 시 스크롤을 건드리지 않도록 설정하세요.

`backClose` 모달을 닫고 페이지를 이동하려면 `await $vs.modal.closeWithId(id)`나 Alert, Confirm, Prompt의 Promise가 완료된 뒤 이동하세요. 이 Promise들은 history 정리가 끝난 뒤 완료됩니다. 모달이 열린 채로, 또는 `v-model`을 `false`로 바꾼 직후에 이동하면 이전 페이지의 history에 entry가 하나 남아, 그 페이지로 돌아갔을 때 뒤로가기를 한 번 더 눌러야 할 수 있습니다.

라우터 가드 안에서 여는 Confirm에는 `backClose`를 켜지 마세요. 브라우저 뒤로가기로 시작된 이동은 가드가 실행될 때 이미 URL이 바뀌어 있어, 이동을 취소해도 원래 history로 돌아갈 수 없습니다.
