> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsButton

A versatile button component supporting multiple visual variants and a built-in loading state.

**Available Version**: 2.0.0+

## Feature

- Multiple style variants: `primary`, `outline`, `ghost`, `circle`
- Built-in loading state with an inline `VsLoading` spinner
- Five size options: `xs`, `sm`, `md` (default), `lg`, `xl`
- Responsive mode that stretches the button to fill its container

## Basic Usage

```html live
<template>
    <vs-button @click="handleClick">Click Me</vs-button>
</template>
```

### Primary

```html live
<template>
    <vs-button primary>Primary Button</vs-button>
</template>
```

### Loading State

```html live
<template>
    <vs-button :loading="isLoading" @click="submit">Submit</vs-button>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const isLoading = ref(false);

async function submit() {
    isLoading.value = true;
    await doSomething();
    isLoading.value = false;
}
</script>
```

### Outline and Ghost

```html live
<template>
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
        <vs-button outline>Outline</vs-button>
        <vs-button ghost>Ghost</vs-button>
    </div>
</template>
```

### Sizes

```html live
<template>
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
        <vs-button size="xs">XS</vs-button>
        <vs-button size="sm">SM</vs-button>
        <vs-button>MD (default)</vs-button>
        <vs-button size="lg">LG</vs-button>
        <vs-button size="xl">XL</vs-button>
    </div>
</template>
```

## Props

| Prop          | Type                                   | Default    | Required | Description                                      |
| ------------- | -------------------------------------- | ---------- | -------- | ------------------------------------------------ |
| `colorScheme` | `ColorScheme`                          |            |          | Color scheme for the component                   |
| `styleSet`    | `string \| VsButtonStyleSet`           |            |          | Custom style set                                 |
| `circle`      | `boolean`                              | `false`    |          | Renders the button as a circle                   |
| `disabled`    | `boolean`                              | `false`    |          | Disables the button                              |
| `ghost`       | `boolean`                              | `false`    |          | Applies ghost (transparent background) style     |
| `loading`     | `boolean`                              | `false`    |          | Shows a loading spinner and disables interaction |
| `outline`     | `boolean`                              | `false`    |          | Applies outlined style                           |
| `primary`     | `boolean`                              | `false`    |          | Applies primary color scheme                     |
| `responsive`  | `boolean`                              | `false`    |          | Stretches button to fill container width         |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`     |          | Button size                                      |
| `type`        | `'button' \| 'submit' \| 'reset'`      | `'button'` |          | HTML button type attribute                       |

## Types

```typescript
interface VsButtonStyleSet extends CSSProperties {
    $content?: CSSProperties;
    $loading?: VsLoadingStyleSet;
}
```

> [!NOTE]
> `$loading` uses `VsLoadingStyleSet`. See the [VsLoading documentation](../vs-loading/README.md) for details.

### StyleSet Example

```html live
<template>
    <vs-button
        :style-set="{
            borderRadius: '2rem',
            fontWeight: 'bold',
            padding: '0.5rem 2rem',
            $content: {
                letterSpacing: '0.05em',
            },
            $loading: {
                width: '25%', height: '50%',
            },
        }"
    >
        Custom Button
    </vs-button>
</template>
```

## Slots

| Slot      | Description          |
| --------- | -------------------- |
| `default` | Button label content |

## Accessibility

- Sets `tabindex="-1"` on the button while it is disabled or loading, so it leaves the tab order.
- The native `disabled` attribute already removes a disabled button from the tab order.
- This `tabindex` also removes a loading button, because the native `disabled` attribute does not apply to it.
- Moves focus away from the button automatically when `loading` becomes true.
