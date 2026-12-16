> For English documentation, see [README.md](./README.md).

# VsDrawer

화면의 가장자리에서 슬라이드 인/아웃되는 패널 컴포넌트로, 선택적으로 딤드 배경 및 포커스 트래핑을 지원합니다.

**사용 가능 버전**: 2.0.0+

## 기능

- `left`, `right`, `top`, `bottom` 네 가지 방향 지원
- 클릭 시 닫기 기능을 포함한 선택적 딤드 배경
- 접근성 있는 키보드 탐색을 위한 포커스 트래핑
- `layout` prop을 통한 `VsLayout` 통합 opt-in — 설정 시 헤더/푸터 높이를 자동 오프셋하고, 컨테이너 패딩 계산에도 반영
- 부드러운 슬라이드 인/아웃 트랜지션 애니메이션
- `resizable`로 안쪽 변을 마우스로 드래그해 크기 조절 가능하며, `minSize` / `maxSize`로 범위 제한
- `v-model` 또는 `openDrawer` / `closeDrawer` 메서드로 제어 가능

## 기본 사용법

```html live
<template>
    <vs-button @click="open = true">드로어 열기</vs-button>
    <vs-drawer v-model="open" placement="left">
        <template #header>헤더</template>
        <p>드로어 내용이 여기에 들어갑니다.</p>
        <vs-button @click="open = false">닫기</vs-button>
        <template #footer>푸터</template>
    </vs-drawer>
</template>

<script setup>
import { ref } from 'vue';
const open = ref(false);
</script>
```

### 딤드 배경이 있는 오른쪽 드로어

```html live
<template>
    <vs-button @click="drawerOpen = true">오른쪽 드로어 열기</vs-button>
    <vs-drawer v-model="drawerOpen" placement="right" dimmed dim-close>
        <p>배경을 클릭하면 닫힙니다.</p>
    </vs-drawer>
</template>

<script setup>
import { ref } from 'vue';
const drawerOpen = ref(false);
</script>
```

### 고정 위치 및 사용자 정의 크기 드로어

```html live
<template>
    <vs-button @click="open = true">드로어 열기</vs-button>
    <vs-drawer v-model="open" placement="top" :size="'30%'" position="fixed">
        <p>30% 높이의 상단 드로어.</p>
        <vs-button @click="open = false">닫기</vs-button>
    </vs-drawer>
</template>
```

### 크기 조절 드로어

`resizable`을 설정하면 드로어의 안쪽 변(`left` 드로어는 오른쪽 변, `bottom` 드로어는 위쪽 변 등)을 드래그해 크기를 바꿀 수 있습니다. 크기는 `minSize`와 `maxSize` 사이로 제한되며, `maxSize`가 없으면 드로어 영역을 넘지 않습니다. 드래그한 크기를 픽셀 값으로 읽거나 유지하려면 `v-model:size`를 바인딩합니다.

```html live
<template>
    <vs-button @click="open = true">드로어 열기</vs-button>
    <vs-drawer v-model="open" v-model:size="size" resizable min-size="160px" max-size="60%">
        <p>현재 크기: {{ size }}</p>
    </vs-drawer>
</template>

<script setup>
import { ref } from 'vue';
const open = ref(false);
const size = ref('240px');
</script>
```

### VsLayout 내부에서 사용

`layout` prop을 설정하면 드로어가 레이아웃 스토어에 등록됩니다. `pushContainer`와 함께 사용하면 `VsContainer`를 옆으로 밀어 공간을 확보합니다 (overlay 대신). 레이아웃 너비와 관계없이 항상 밀어내며, 좁은 레이아웃에서 overlay로 표시하려면 `'responsive'`를 사용합니다. 다른 컴포넌트로 한 번 감싼 경우에도 동작합니다.

```html live
<template>
    <vs-layout>
        <vs-drawer v-model="open" layout push-container placement="left" size="240px">
            <p>사이드바</p>
        </vs-drawer>
        <vs-container layout>
            <vs-button @click="open = !open">사이드바 토글</vs-button>
            <p>콘텐츠</p>
        </vs-container>
    </vs-layout>
</template>
```

### 반응형 Push

`'responsive'`를 전달하면 상위 `VsLayout` 너비가 480px(`sm`) 이상일 때만 본문을 밀어내고, 그보다 좁으면 드로어가 본문 위에 overlay됩니다.

```html live
<template>
    <vs-layout>
        <vs-drawer v-model="open" layout push-container="responsive" placement="left" size="240px">
            <p>Sidebar</p>
        </vs-drawer>
        <vs-container layout>
            <vs-button @click="open = !open">Toggle Sidebar</vs-button>
            <p>Content</p>
        </vs-container>
    </vs-layout>
</template>
```

## Props

| Prop            | 타입                                     | 기본값       | 필수 | 설명                                                                                                                                                |
| --------------- | ---------------------------------------- | ------------ | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colorScheme`   | `string`                                 |              |      | 컴포넌트의 색상 스킴                                                                                                                                |
| `styleSet`      | `string \| VsDrawerStyleSet`             |              |      | 컴포넌트의 사용자 정의 스타일 셋                                                                                                                    |
| `callbacks`     | `OverlayCallbacks`                       | `{}`         |      | 오버레이 이벤트 콜백 함수                                                                                                                           |
| `dimClose`      | `boolean`                                | `false`      |      | 딤드 배경 클릭 시 드로어 닫기                                                                                                                       |
| `dimmed`        | `boolean`                                | `false`      |      | 드로어 뒤에 딤드 배경 표시                                                                                                                          |
| `escClose`      | `boolean`                                | `false`      |      | Escape 키 입력 시 드로어 닫기                                                                                                                       |
| `focusLock`     | `boolean`                                | `false`      |      | 드로어가 열려 있는 동안 포커스 가두기                                                                                                               |
| `hideScroll`    | `boolean`                                | `false`      |      | 드로어 내부 스크롤바 숨기기                                                                                                                         |
| `id`            | `string`                                 | `''`         |      | 드로어의 HTML id 속성                                                                                                                               |
| `position`      | `'absolute' \| 'fixed'`                  | `'absolute'` |      | 드로어 패널의 CSS position                                                                                                                          |
| `open`          | `boolean`                                | `false`      |      | 마운트 시 드로어 열기                                                                                                                               |
| `layout`        | `boolean`                                | `false`      |      | `VsLayout` 통합 opt-in. `VsLayout` 조상이 있어야 동작하며, 없으면 무시됩니다                                                                        |
| `pushContainer` | `PushContainer`                          | `false`      |      | `layout`과 함께 사용 시 드로어가 `VsContainer`를 옆으로 밀어 공간을 확보 (overlay 대신). `'responsive'`이면 `VsLayout` 너비 480px 이상에서만 밀어냄 |
| `placement`     | `'left' \| 'right' \| 'top' \| 'bottom'` | `'left'`     |      | 드로어가 슬라이드 인되는 가장자리 방향                                                                                                              |
| `size`          | `string \| number`                       |              |      | 드로어 패널의 너비(left/right) 또는 높이(top/bottom). 크기 토큰(`xs`, `sm`, `md`, `lg`, `xl`) 또는 CSS 값 허용                                      |
| `resizable`     | `boolean`                                | `false`      |      | 안쪽 변을 드래그해 드로어 크기 조절 허용                                                                                                            |
| `minSize`       | `string \| number`                       |              |      | 크기 조절 시 최소 크기. `size`와 같은 값 허용                                                                                                       |
| `maxSize`       | `string \| number`                       |              |      | 크기 조절 시 최대 크기. `size`와 같은 값 허용. 기본값은 드로어 영역 크기                                                                            |
| `modelValue`    | `boolean`                                | `false`      |      | 열기 상태를 제어하는 v-model 바인딩                                                                                                                 |

## 타입

```typescript
type PushContainer = boolean | 'responsive';

interface VsDrawerStyleSet extends CSSProperties {
    $size?: string;
    $dimmed?: VsDimmedStyleSet;
    $header?: CSSProperties;
    $content?: CSSProperties;
    $footer?: CSSProperties;
}
```

> [!NOTE]
> `$dimmed`는 [VsDimmedStyleSet](../vs-dimmed/README.md)을 사용합니다.

### StyleSet 예시

```html live
<template>
    <vs-button @click="open = true">드로어 열기</vs-button>
    <vs-drawer
        v-model="open"
        :style-set="{
            $size: '400px',
            backgroundColor: '#1a1a2e',
            $header: { padding: '1.5rem', borderBottom: '1px solid #eee' },
            $content: { padding: '1.5rem' },
            $footer: { padding: '1rem', borderTop: '1px solid #eee' },
        }"
    >
        <template #header>나의 헤더</template>
        <p>콘텐츠 영역</p>
        <vs-button @click="open = false">닫기</vs-button>
        <template #footer>나의 푸터</template>
    </vs-drawer>
</template>
```

## 이벤트

| 이벤트              | 페이로드  | 설명                                             |
| ------------------- | --------- | ------------------------------------------------ |
| `update:modelValue` | `boolean` | 열기 상태가 변경될 때 발생                       |
| `update:size`       | `number`  | 크기 조절 중 새 크기를 픽셀 값으로 전달하며 발생 |
| `open`              | -         | 드로어가 열릴 때 발생                            |
| `close`             | -         | 드로어가 닫힐 때 발생                            |
| `click-dimmed`      | -         | 딤드 배경이 클릭될 때 발생                       |

## 슬롯

| 슬롯      | 설명                 |
| --------- | -------------------- |
| `default` | 드로어의 메인 콘텐츠 |
| `header`  | 드로어의 헤더 영역   |
| `footer`  | 드로어의 푸터 영역   |

## 메서드

| 메서드        | 파라미터 | 설명                            |
| ------------- | -------- | ------------------------------- |
| `openDrawer`  | -        | 프로그래밍 방식으로 드로어 열기 |
| `closeDrawer` | -        | 프로그래밍 방식으로 드로어 닫기 |

## Accessibility

- 드로어가 배경을 막거나 포커스를 가둘 때(`dimmed` 또는 `focusLock` 설정 시) 드로어 콘텐츠에 `role="dialog"`를 적용합니다.
- `role="dialog"`와 함께 드로어 콘텐츠에 `aria-modal`을 적용합니다.
- `focusLock`이 설정되면 드로어가 열려 있는 동안 포커스를 가둡니다.
- `escClose`가 설정되면 Escape 키를 누를 때 드로어를 닫습니다.
- 크기 조절 핸들에 `role="separator"`를 적용합니다.
- 크기 조절 핸들에 조절 방향에 맞는 `aria-orientation`을 적용합니다.
- 크기 조절 핸들에 `aria-label`을 적용해 보조 기술에 동작 이름을 알립니다.
- 크기 조절 핸들에 `aria-valuenow`를 적용해 현재 크기를 알립니다.
- 크기 조절 핸들에서 화살표 키로 드로어 크기를 조절할 수 있습니다.
