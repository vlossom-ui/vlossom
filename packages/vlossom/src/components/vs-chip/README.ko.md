> For English documentation, see [README.md](./README.md).

# VsChip

선택적 아이콘과 닫기 버튼을 갖춘 태그, 라벨, 또는 상태 표시를 위한 소형 컴포넌트입니다.

**Available Version**: 2.0.0+

## Feature

- `closable` prop으로 닫기 버튼 활성화 및 `close` 이벤트 발생
- 시각적 지시자를 위한 선행 아이콘 슬롯
- 다양한 시각적 변형: `primary`, `outline`
- 5가지 크기 옵션: `xs`, `sm`, `md`, `lg`, `xl`
- CSSProperties를 통한 아이콘 및 닫기 버튼 개별 스타일 제어

## Basic Usage

```html live
<template>
    <vs-chip>라벨</vs-chip>
</template>
```

### 닫기 가능한 Chip

```html live
<template>
    <vs-chip closable @close="removeChip">제거 가능</vs-chip>
</template>
```

### 아이콘과 함께 사용

```html live
<template>
    <vs-chip>
        <template #icon>★</template>
        추천
    </vs-chip>
</template>
```

### Primary와 Outline

```html live
<template>
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
        <vs-chip primary>Primary</vs-chip>
        <vs-chip outline>Outline</vs-chip>
    </div>
</template>
```

### 크기

```html live
<template>
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
        <vs-chip size="xs">XS</vs-chip>
        <vs-chip size="sm">SM</vs-chip>
        <vs-chip size="md">MD</vs-chip>
        <vs-chip size="lg">LG</vs-chip>
        <vs-chip size="xl">XL</vs-chip>
    </div>
</template>
```

## Props

| Prop          | Type                                   | Default | Required | Description            |
| ------------- | -------------------------------------- | ------- | -------- | ---------------------- |
| `colorScheme` | `ColorScheme`                          |         |          | 컴포넌트 색상 테마     |
| `styleSet`    | `string \| VsChipStyleSet`             |         |          | 커스텀 스타일 세트     |
| `closable`    | `boolean`                              | `false` |          | 닫기 버튼 표시         |
| `outline`     | `boolean`                              | `false` |          | 외곽선 스타일 적용     |
| `primary`     | `boolean`                              | `false` |          | Primary 색상 테마 적용 |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`  |          | Chip 크기              |

## Types

```typescript
interface VsChipStyleSet extends CSSProperties {
    $height?: string;
    $icon?: CSSProperties;
    $closeButton?: CSSProperties;
}
```

### StyleSet 사용 예시

```html live
<template>
    <vs-chip
        closable
        :style-set="{
            $height: '2rem',
            borderRadius: '0.25rem',
            backgroundColor: '#e8f5e9',
            color: '#2e7d32',
            $icon: {
                backgroundColor: '#ffffff',
                color: '#2e7d32',
            },
            $closeButton: {
                backgroundColor: '#ffffff',
                color: '#2e7d32',
                opacity: '0.7',
            },
        }"
    >
        <template #icon>✓</template>
        활성
    </vs-chip>
</template>
```

## Events

| Event   | Payload | Description                |
| ------- | ------- | -------------------------- |
| `close` | —       | 닫기 버튼이 클릭될 때 발생 |

## Slots

| Slot      | Description                    |
| --------- | ------------------------------ |
| `default` | Chip 라벨 콘텐츠               |
| `icon`    | 라벨 앞에 표시되는 선행 아이콘 |

## Accessibility

- 닫기 버튼에 `aria-label`을 적용해 보조 기술에 닫기 동작의 이름을 알립니다.
- 닫기 버튼에 `tabindex="-1"`을 적용해 탭 순서에서 제외합니다.
