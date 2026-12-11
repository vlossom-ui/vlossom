# VsImage

이미지를 표시하는 컴포넌트로, 지연 로딩, 대체 이미지, 로딩 중 스켈레톤 플레이스홀더를 지원합니다.

> For English documentation, see [README.md](./README.md).

**Available Version**: 2.0.0+

## Feature

- `src`, `alt`, `fallback` props를 통해 이미지를 표시합니다.
- 이미지 로딩 중 스켈레톤 플레이스홀더를 보여줍니다.
- Intersection Observer API를 통한 지연 로딩을 지원합니다.
- 로드 오류 시 `fallback` 이미지로 자동 전환됩니다.
- `fallback` prop 또는 `fallback` slot으로 커스텀 fallback UI를 표시할 수 있습니다. 둘 다 제공되면 prop이 우선합니다.
- `fallback` prop과 slot이 모두 없을 경우 no image icon을 표시합니다.
- 이미지 로드 실패 시 `error` 이벤트를 발생시킵니다.
- `src`가 비어 있으면(`''`, `null`, `undefined`) 이미지 없음으로 처리합니다. `fallback` 이미지가 있으면 표시하고, 없으면 no image UI를 표시하며 `error` 이벤트는 발생시키지 않습니다.

## Basic Usage

```html live
<template>
    <vs-image src="https://example.com/image.png" alt="예시 이미지" width="120px" height="120px" />
</template>
```

### 지연 로딩

요소가 뷰포트에서 200px 이내로 가까워질 때까지 이미지 로딩을 지연합니다.

```html live
<template>
    <vs-image src="https://example.com/image.png" alt="지연 로딩 이미지" width="120px" height="120px" :lazy="true" />
</template>
```

### 대체 이미지

기본 소스 로드 실패 시 표시할 대체 이미지 URL을 prop 또는 slot으로 제공합니다. 둘 다 사용할 경우 prop이 우선합니다.

**prop 사용 예시**

```html live
<template>
    <vs-image
        src="https://example.com/broken.png"
        fallback="https://example.com/fallback.png"
        alt="대체 이미지 포함"
        width="120px"
        height="120px"
    />
</template>
```

**slot 사용 예시**

```html live
<template>
    <vs-image src="https://example.com/broken.png" alt="커스텀 대체 UI">
        <template #fallback>
            <div>이미지를 불러올 수 없습니다.</div>
        </template>
    </vs-image>
</template>
```

### 스켈레톤 비활성화

로딩 중 스켈레톤 플레이스홀더를 비활성화합니다.

```html live
<template>
    <vs-image src="https://example.com/image.png" alt="스켈레톤 없음" width="120px" height="120px" :no-skeleton="true" />
</template>
```

## Props

| Prop         | Type                        | Default | Required | Description                                                                                |
| ------------ | --------------------------- | ------- | -------- | ------------------------------------------------------------------------------------------ |
| `styleSet`   | `string \| VsImageStyleSet` | -       | -        | 컴포넌트의 커스텀 스타일 셋.                                                               |
| `alt`        | `string`                    | `''`    | -        | 이미지 요소의 alt 텍스트.                                                                  |
| `fallback`   | `string`                    | `''`    | -        | 기본 src 실패 시 표시할 대체 이미지 URL. 생략되었거나 실패하면 no image icon을 표시합니다. |
| `lazy`       | `boolean`                   | `false` | -        | Intersection Observer를 사용한 지연 로딩 활성화.                                           |
| `noSkeleton` | `boolean`                   | `false` | -        | 로딩 중 스켈레톤 플레이스홀더 비활성화.                                                    |
| `src`        | `string`                    | `''`    | `true`   | 이미지의 소스 URL.                                                                         |
| `width`      | `string \| number`          | -       | -        | 이미지 컴포넌트의 너비.                                                                    |
| `height`     | `string \| number`          | -       | -        | 이미지 컴포넌트의 높이.                                                                    |

## Types

```typescript
interface VsImageStyleSet extends CSSProperties {
    $image?: CSSProperties;
    $skeleton?: VsSkeletonStyleSet;
}
```

> [!NOTE]
> `$image`는 내부 `<img>` 요소에 적용되는 스타일입니다.
> `$skeleton`은 `VsSkeletonStyleSet`을 사용합니다. 자세한 내용은 [VsSkeleton README](../vs-skeleton/README.md)를 참고하세요.

### StyleSet 사용 예시

```html live
<template>
    <vs-image
        src="https://example.com/image.png"
        alt="스타일 적용 이미지"
        width="200px"
        height="200px"
        :style-set="{
            borderRadius: '8px',
            $image: { objectFit: 'cover', borderRadius: '8px' },
            $skeleton: { borderRadius: '8px' },
        }"
    />
</template>
```

## Events

| 이벤트  | 페이로드 | 설명                            |
| ------- | -------- | ------------------------------- |
| `error` | -        | 이미지 로드 실패 시 발생합니다. |

## Slots

| 슬롯       | 설명                                                   |
| ---------- | ------------------------------------------------------ |
| `skeleton` | 스켈레톤 상태에서 표시할 커스텀 콘텐츠.                |
| `fallback` | `fallback` prop이 없을 때 사용하는 커스텀 fallback UI. |
