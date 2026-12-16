> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsTooltip

A floating tooltip component that attaches to a target element and supports hover, click, and keyboard interactions.

**Available Version**: 2.0.0+

## Feature

- Two usage modes: wrap the trigger via the default slot, or attach to an external element via a CSS selector
- Supports hover, click-to-open, and contents-hover modes
- Configurable placement (top, bottom, left, right) and alignment (start, center, end)
- Configurable wrapper tag (`span` by default) for slot mode
- Arrow indicator with customizable color and size
- Escape key closes the tooltip (configurable)
- Configurable enter and leave delays

## Basic Usage

### Slot Mode (default)

When `target` is omitted, the default slot is wrapped by an element that becomes the trigger.

```html live
<template>
    <vs-tooltip>
        <vs-button>Hover me</vs-button>
        <template #tooltip>This is a tooltip</template>
    </vs-tooltip>
</template>
```

### Target Mode

Pass `target` as a CSS selector to attach the tooltip to an external element.

```html live
<template>
    <vs-button id="my-btn">Hover me</vs-button>
    <vs-tooltip target="#my-btn">
        <template #tooltip>This is a tooltip</template>
    </vs-tooltip>
</template>
```

### Click-to-Open Tooltip

```html live
<template>
    <vs-tooltip clickable>
        <vs-button>Click me</vs-button>
        <template #tooltip>Opened by click</template>
    </vs-tooltip>
</template>
```

### Bottom Placement

```html live
<template>
    <vs-tooltip placement="bottom" align="start">
        <vs-button>Hover me</vs-button>
        <template #tooltip>Bottom-start tooltip</template>
    </vs-tooltip>
</template>
```

### Contents Hover

```html live
<template>
    <vs-tooltip contents-hover>
        <vs-button>Hover me</vs-button>
        <template #tooltip>
            <a href="#">Click this link inside the tooltip</a>
        </template>
    </vs-tooltip>
</template>
```

### Custom Wrapper Tag

```html live
<template>
    <vs-tooltip tag="div">
        <div style="padding: 0.75rem 1rem; border: 1px dashed #9ca3af; border-radius: 0.375rem">Block-level trigger</div>
        <template #tooltip>Wrapped by a div</template>
    </vs-tooltip>
</template>
```

## Props

| Prop            | Type                          | Default    | Required | Description                                                                                          |
| --------------- | ----------------------------- | ---------- | -------- | ---------------------------------------------------------------------------------------------------- |
| `colorScheme`   | `string`                      |            |          | Color scheme for the component                                                                       |
| `styleSet`      | `string \| VsTooltipStyleSet` |            |          | Custom style set for the component                                                                   |
| `target`        | `string`                      | `''`       |          | CSS selector of the trigger element. If omitted, the default slot is wrapped and used as the trigger |
| `tag`           | `string`                      | `'span'`   |          | Tag name of the wrapper element rendered around the default slot (slot mode only)                    |
| `align`         | `Alignment`                   | `'center'` |          | Alignment of the tooltip relative to the target (`start`, `center`, `end`)                           |
| `clickable`     | `boolean`                     | `false`    |          | Requires a click on the target to open                                                               |
| `contentsHover` | `boolean`                     | `false`    |          | Keeps the tooltip open while hovering its contents                                                   |
| `disabled`      | `boolean`                     | `false`    |          | Disables the tooltip                                                                                 |
| `enterDelay`    | `string \| number`            | `0`        |          | Delay (ms) before the tooltip appears                                                                |
| `escClose`      | `boolean`                     | `true`     |          | Closes the tooltip when Escape is pressed                                                            |
| `leaveDelay`    | `string \| number`            | `0`        |          | Delay (ms) before the tooltip disappears                                                             |
| `margin`        | `string \| number`            | `10`       |          | Gap (px) between the target and the tooltip                                                          |
| `noAnimation`   | `boolean`                     | `false`    |          | Disables the open/close animation                                                                    |
| `placement`     | `Placement`                   | `'top'`    |          | Placement of the tooltip (`top`, `bottom`, `left`, `right`)                                          |

## Types

```typescript
interface VsTooltipStyleSet {
    $arrowColor?: string;
    $arrowSize?: string;

    $tooltip?: CSSProperties;
    $trigger?: CSSProperties; // styles for the wrapper element in slot mode
}
```

### StyleSet Example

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
        <vs-button>Hover me</vs-button>
        <template #tooltip>Custom tooltip</template>
    </vs-tooltip>
</template>
```

## Slots

| Slot      | Description                                                                                 |
| --------- | ------------------------------------------------------------------------------------------- |
| `default` | Trigger content (rendered only when `target` is not provided; wrapped by the `tag` element) |
| `tooltip` | Tooltip content shown in the floating panel                                                 |

## Accessibility

- Sets `role="tooltip"` on the tooltip element.
- Sets `aria-describedby` on the target element, pointing to the tooltip's `id`, while the tooltip is visible, and removes it when the tooltip hides.
- Closes the tooltip when the user presses the Escape key, when `escClose` is `true` (the default).
