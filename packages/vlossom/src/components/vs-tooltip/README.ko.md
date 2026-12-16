> For English documentation, see [README.md](./README.md).

# VsTooltip

대상 요소에 연결되어 호버, 클릭, 키보드 상호작용을 지원하는 플로팅 툴팁 컴포넌트입니다.

**사용 가능 버전**: 2.0.0+

## 기능

- 두 가지 사용 방식: default slot으로 trigger를 감싸거나, CSS selector로 외부 요소에 연결
- 호버, 클릭 열기, 콘텐츠 호버 모드 지원
- 설정 가능한 배치 (top, bottom, left, right) 및 정렬 (start, center, end)
- Slot 모드에서 wrapper 태그 설정 가능 (기본 `span`)
- 색상 및 크기를 커스터마이징할 수 있는 화살표 인디케이터
- Escape 키로 툴팁 닫기 (설정 가능)
- 설정 가능한 표시/숨김 딜레이

## 기본 사용법

### Slot 모드 (기본)

`target`을 지정하지 않으면 default slot이 wrapper 엘리먼트로 감싸져 trigger 역할을 합니다.

```html live
<template>
    <vs-tooltip>
        <vs-button>마우스를 올려보세요</vs-button>
        <template #tooltip>툴팁입니다</template>
    </vs-tooltip>
</template>
```

### Target 모드

`target` prop에 CSS selector를 지정하면 외부 요소에 툴팁이 붙습니다.

```html live
<template>
    <vs-button id="my-btn">마우스를 올려보세요</vs-button>
    <vs-tooltip target="#my-btn">
        <template #tooltip>툴팁입니다</template>
    </vs-tooltip>
</template>
```

### 클릭 열기 툴팁

```html live
<template>
    <vs-tooltip clickable>
        <vs-button>클릭하세요</vs-button>
        <template #tooltip>클릭으로 열림</template>
    </vs-tooltip>
</template>
```

### 하단 배치

```html live
<template>
    <vs-tooltip placement="bottom" align="start">
        <vs-button>마우스를 올려보세요</vs-button>
        <template #tooltip>하단-시작 툴팁</template>
    </vs-tooltip>
</template>
```

### 콘텐츠 호버

```html live
<template>
    <vs-tooltip contents-hover>
        <vs-button>마우스를 올려보세요</vs-button>
        <template #tooltip>
            <a href="#">툴팁 내부의 링크를 클릭하세요</a>
        </template>
    </vs-tooltip>
</template>
```

### Wrapper 태그 변경

```html live
<template>
    <vs-tooltip tag="div">
        <div style="padding: 0.75rem 1rem; border: 1px dashed #9ca3af; border-radius: 0.375rem">Block-level trigger</div>
        <template #tooltip>div로 감싸짐</template>
    </vs-tooltip>
</template>
```

## Props

| Prop            | 타입                          | 기본값     | 필수 | 설명                                                                               |
| --------------- | ----------------------------- | ---------- | ---- | ---------------------------------------------------------------------------------- |
| `colorScheme`   | `string`                      |            |      | 컴포넌트 색상 스키마                                                               |
| `styleSet`      | `string \| VsTooltipStyleSet` |            |      | 컴포넌트 커스텀 스타일 세트                                                        |
| `target`        | `string`                      | `''`       |      | 트리거 요소의 CSS 선택자. 생략 시 default slot이 wrapper로 감싸져 trigger로 사용됨 |
| `tag`           | `string`                      | `'span'`   |      | default slot을 감싸는 wrapper 엘리먼트의 태그 (slot 모드 전용)                     |
| `align`         | `Alignment`                   | `'center'` |      | 대상에 대한 툴팁 정렬 (`start`, `center`, `end`)                                   |
| `clickable`     | `boolean`                     | `false`    |      | 열기 위해 대상 클릭 필요                                                           |
| `contentsHover` | `boolean`                     | `false`    |      | 콘텐츠에 마우스를 올리는 동안 툴팁 유지                                            |
| `disabled`      | `boolean`                     | `false`    |      | 툴팁 비활성화                                                                      |
| `enterDelay`    | `string \| number`            | `0`        |      | 툴팁 표시 전 딜레이 (ms)                                                           |
| `escClose`      | `boolean`                     | `true`     |      | Escape 키 누를 때 툴팁 닫기                                                        |
| `leaveDelay`    | `string \| number`            | `0`        |      | 툴팁 숨김 전 딜레이 (ms)                                                           |
| `margin`        | `string \| number`            | `10`       |      | 대상과 툴팁 사이의 간격 (px)                                                       |
| `noAnimation`   | `boolean`                     | `false`    |      | 열기/닫기 애니메이션 비활성화                                                      |
| `placement`     | `Placement`                   | `'top'`    |      | 툴팁 배치 (`top`, `bottom`, `left`, `right`)                                       |

## 타입

```typescript
interface VsTooltipStyleSet {
    $arrowColor?: string;
    $arrowSize?: string;

    $tooltip?: CSSProperties;
    $trigger?: CSSProperties; // slot 모드에서 wrapper 엘리먼트에 적용될 스타일
}
```

### StyleSet 예시

```html live
<template>
    <vs-tooltip
        :style-set="{
            $arrowColor: '#323232',
            $arrowSize: '0.5rem',
            $tooltip: {
                backgroundColor: '#323232',
                color: '#ffffff',
                borderRadius: '0.25rem',
                padding: '0.4rem 0.8rem',
            },
        }"
    >
        <vs-button>마우스를 올려보세요</vs-button>
        <template #tooltip>커스텀 툴팁</template>
    </vs-tooltip>
</template>
```

## 슬롯

| 슬롯      | 설명                                                                  |
| --------- | --------------------------------------------------------------------- |
| `default` | Trigger 내용 (target이 없을 때만 렌더링되며, `tag` 엘리먼트로 감싸짐) |
| `tooltip` | 플로팅 패널에 표시되는 툴팁 내용                                      |

## Accessibility

- 툴팁 요소에 `role="tooltip"`을 설정합니다.
- 툴팁이 보이는 동안 대상 요소에 툴팁의 `id`를 가리키는 `aria-describedby`를 설정하고, 툴팁이 사라지면 제거합니다.
- `escClose`가 `true`(기본값)일 때 Escape 키를 누르면 툴팁이 닫힙니다.
