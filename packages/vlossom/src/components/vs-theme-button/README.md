> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsThemeButton

A toggle button that switches the application between light and dark themes.

**Available Version**: 2.0.0+

## Feature

- Toggles the global Vlossom theme between light and dark modes
- Animated sun/moon icon transition on theme change
- Delegates all button behavior to `VsToggle`
- Supports loading and disabled states
- `size` prop for preset sizes, `ghost` / `outline` for visual variants
- Further customization of icon size and color through `styleSet`

## Basic Usage

```html live
<template>
    <vs-theme-button />
</template>
```

### Size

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

### Disabled State

```html live
<template>
    <vs-theme-button disabled />
</template>
```

## Props

| Prop          | Type                              | Default | Required | Description                                |
| ------------- | --------------------------------- | ------- | -------- | ------------------------------------------ |
| `colorScheme` | `string`                          |         |          | Color scheme for the component             |
| `styleSet`    | `string \| VsThemeButtonStyleSet` |         |          | Custom style set for the component         |
| `disabled`    | `boolean`                         | `false` |          | Disables the button                        |
| `ghost`       | `boolean`                         | `false` |          | Applies ghost (transparent) style          |
| `loading`     | `boolean`                         | `false` |          | Shows loading indicator                    |
| `outline`     | `boolean`                         | `false` |          | Applies outline style                      |
| `size`        | `Size`                            | `'md'`  |          | Button size (`xs`, `sm`, `md`, `lg`, `xl`) |

## Types

```typescript
interface VsThemeButtonStyleSet extends VsToggleStyleSet {
    $iconSize?: string;
    $iconColor?: string;
}
```

> [!NOTE]
> Inherits all properties from [`VsToggleStyleSet`](../vs-toggle/README.md) (`$content`, `$loading`) and `CSSProperties`.

### StyleSet Example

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

## Events

| Event    | Payload   | Description                                                     |
| -------- | --------- | --------------------------------------------------------------- |
| `change` | `boolean` | Emitted when the theme changes. Payload is `true` for dark mode |

## Accessibility

- Sets an `aria-label` on the toggle button that states the action it performs: `Switch to light mode` when the current theme is dark, and `Switch to dark mode` when the current theme is light.
