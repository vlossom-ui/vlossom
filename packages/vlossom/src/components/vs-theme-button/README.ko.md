> For English documentation, see [README.md](./README.md).

# VsThemeButton

애플리케이션을 라이트와 다크 테마 사이에서 전환하는 토글 버튼 컴포넌트입니다.

**사용 가능 버전**: 2.0.0+

## 기능

- 라이트와 다크 모드 사이에서 전역 Vlossom 테마 전환
- 테마 변경 시 해/달 아이콘의 애니메이션 전환
- `VsToggle`에 모든 버튼 동작 위임
- 로딩 및 비활성화 상태 지원
- `size` prop으로 사전 정의된 크기, `ghost` / `outline`으로 시각 변형 지원
- `styleSet`을 통한 아이콘 크기 및 색상 추가 커스터마이징

## 기본 사용법

```html live
<template>
    <vs-theme-button />
</template>
```

### 크기

```html live
<template>
    <vs-theme-button size="lg" />
</template>
```

### Ghost / Outline

```html live
<template>
    <vs-theme-button ghost />
    <vs-theme-button outline color-scheme="blue" />
</template>
```

### 비활성화 상태

```html live
<template>
    <vs-theme-button disabled />
</template>
```

## Props

| Prop          | 타입                              | 기본값  | 필수 | 설명                                     |
| ------------- | --------------------------------- | ------- | ---- | ---------------------------------------- |
| `colorScheme` | `string`                          |         |      | 컴포넌트 색상 스키마                     |
| `styleSet`    | `string \| VsThemeButtonStyleSet` |         |      | 컴포넌트 커스텀 스타일 세트              |
| `disabled`    | `boolean`                         | `false` |      | 버튼 비활성화                            |
| `ghost`       | `boolean`                         | `false` |      | 고스트(투명) 스타일 적용                 |
| `loading`     | `boolean`                         | `false` |      | 로딩 인디케이터 표시                     |
| `outline`     | `boolean`                         | `false` |      | 아웃라인 스타일 적용                     |
| `size`        | `Size`                            | `'md'`  |      | 버튼 크기 (`xs`, `sm`, `md`, `lg`, `xl`) |

## 타입

```typescript
interface VsThemeButtonStyleSet extends VsToggleStyleSet {
    $iconSize?: string;
    $iconColor?: string;
}
```

> [!NOTE]
> [`VsToggleStyleSet`](../vs-toggle/README.ko.md)의 모든 속성(`$content`, `$loading`)과 `CSSProperties`를 상속합니다.

### StyleSet 예시

```html live
<template>
    <vs-theme-button
        :style-set="{
            $iconSize: '1.25rem',
            $iconColor: '#ff9800',
            width: '2.5rem', height: '2.5rem',
        }"
    />
</template>
```

## 이벤트

| 이벤트   | 페이로드  | 설명                                       |
| -------- | --------- | ------------------------------------------ |
| `change` | `boolean` | 테마 변경 시 발생. 다크 모드인 경우 `true` |

## Accessibility

- 토글 버튼에 수행할 동작을 알려주는 `aria-label`을 설정합니다. 현재 테마가 다크면 `Switch to light mode`를, 라이트면 `Switch to dark mode`를 표시합니다.
