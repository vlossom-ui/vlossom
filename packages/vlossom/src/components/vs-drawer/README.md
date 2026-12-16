> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsDrawer

A slide-in panel component that overlays content from any edge of the screen with optional dimmed backdrop and focus trapping.

**Available Version**: 2.0.0+

## Feature

- Supports four placement directions: `left`, `right`, `top`, `bottom`
- Optional dimmed backdrop with click-to-close support
- Focus trapping for accessible keyboard navigation
- Opt-in `VsLayout` integration via the `layout` prop — when set, offsets header/footer heights automatically and registers itself for container padding
- Smooth slide-in/out transition animation
- Optional mouse-drag resizing from the inner edge with `resizable`, bounded by `minSize` / `maxSize`
- Controllable via `v-model` or programmatic `openDrawer` / `closeDrawer` methods

## Basic Usage

```html live
<template>
    <vs-button @click="open = true">Open Drawer</vs-button>
    <vs-drawer v-model="open" placement="left">
        <template #header>Header</template>
        <p>Drawer content goes here.</p>
        <vs-button @click="open = false">Close</vs-button>
        <template #footer>Footer</template>
    </vs-drawer>
</template>

<script setup>
import { ref } from 'vue';
const open = ref(false);
</script>
```

### Right-side Drawer with Dimmed Backdrop

```html live
<template>
    <vs-button @click="drawerOpen = true">Open Right Drawer</vs-button>
    <vs-drawer v-model="drawerOpen" placement="right" dimmed dim-close>
        <p>Click the backdrop to close.</p>
    </vs-drawer>
</template>

<script setup>
import { ref } from 'vue';
const drawerOpen = ref(false);
</script>
```

### Fixed-Position Drawer with Custom Size

```html live
<template>
    <vs-button @click="open = true">Open Drawer</vs-button>
    <vs-drawer v-model="open" placement="top" :size="'30%'" position="fixed">
        <p>Top drawer at 30% height.</p>
        <vs-button @click="open = false">Close</vs-button>
    </vs-drawer>
</template>
```

### Resizable Drawer

Set `resizable` to drag the inner edge (the right edge of a `left` drawer, the top edge of a `bottom` drawer, and so on) to change the size. The size stays between `minSize` and `maxSize`; without `maxSize`, it cannot exceed the drawer area. Bind `v-model:size` to read or keep the dragged size in pixels.

```html live
<template>
    <vs-button @click="open = true">Open Drawer</vs-button>
    <vs-drawer v-model="open" v-model:size="size" resizable min-size="160px" max-size="60%">
        <p>Current size: {{ size }}</p>
    </vs-drawer>
</template>

<script setup>
import { ref } from 'vue';
const open = ref(false);
const size = ref('240px');
</script>
```

### Inside VsLayout

Set the `layout` prop to register the drawer with the layout store. Combine with `pushContainer` to push the sibling `VsContainer` aside instead of overlaying it. The container is pushed regardless of the layout width; use `'responsive'` to overlay it in narrow layouts instead. Wrapping the drawer in another component is supported.

```html live
<template>
    <vs-layout>
        <vs-drawer v-model="open" layout push-container placement="left" size="240px">
            <p>Sidebar</p>
        </vs-drawer>
        <vs-container layout>
            <vs-button @click="open = !open">Toggle Sidebar</vs-button>
            <p>Content</p>
        </vs-container>
    </vs-layout>
</template>
```

### Responsive Push

Pass `'responsive'` to push the container only while the parent `VsLayout` is at least 480px wide (`sm`). Below that, the drawer overlays the container.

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

| Prop            | Type                                     | Default      | Required | Description                                                                                                                                                                                   |
| --------------- | ---------------------------------------- | ------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colorScheme`   | `string`                                 |              |          | Color scheme for the component                                                                                                                                                                |
| `styleSet`      | `string \| VsDrawerStyleSet`             |              |          | Custom style set for the component                                                                                                                                                            |
| `callbacks`     | `OverlayCallbacks`                       | `{}`         |          | Callback functions for overlay events                                                                                                                                                         |
| `dimClose`      | `boolean`                                | `false`      |          | Close the drawer when the dimmed backdrop is clicked                                                                                                                                          |
| `dimmed`        | `boolean`                                | `false`      |          | Show a dimmed backdrop behind the drawer                                                                                                                                                      |
| `escClose`      | `boolean`                                | `false`      |          | Close the drawer when the Escape key is pressed                                                                                                                                               |
| `focusLock`     | `boolean`                                | `false`      |          | Trap focus inside the drawer while it is open                                                                                                                                                 |
| `hideScroll`    | `boolean`                                | `false`      |          | Hide the scrollbar inside the drawer                                                                                                                                                          |
| `id`            | `string`                                 | `''`         |          | HTML id attribute for the drawer                                                                                                                                                              |
| `position`      | `'absolute' \| 'fixed'`                  | `'absolute'` |          | CSS position of the drawer panel                                                                                                                                                              |
| `open`          | `boolean`                                | `false`      |          | Open the drawer on mount                                                                                                                                                                      |
| `layout`        | `boolean`                                | `false`      |          | Opt in to `VsLayout` integration. Requires a `VsLayout` ancestor; without one this prop has no effect                                                                                         |
| `pushContainer` | `PushContainer`                          | `false`      |          | When used with `layout`, push the sibling `VsContainer` to make room for the drawer instead of overlaying it. With `'responsive'`, it only pushes while the `VsLayout` is at least 480px wide |
| `placement`     | `'left' \| 'right' \| 'top' \| 'bottom'` | `'left'`     |          | Edge from which the drawer slides in                                                                                                                                                          |
| `size`          | `string \| number`                       |              |          | Width (left/right) or height (top/bottom) of the drawer panel. Accepts size tokens (`xs`, `sm`, `md`, `lg`, `xl`) or CSS values                                                               |
| `resizable`     | `boolean`                                | `false`      |          | Allow resizing the drawer by dragging its inner edge                                                                                                                                          |
| `minSize`       | `string \| number`                       |              |          | Minimum size while resizing. Accepts the same values as `size`                                                                                                                                |
| `maxSize`       | `string \| number`                       |              |          | Maximum size while resizing. Accepts the same values as `size`. Defaults to the drawer area                                                                                                   |
| `modelValue`    | `boolean`                                | `false`      |          | v-model binding to control open state                                                                                                                                                         |

## Types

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
> `$dimmed` uses [VsDimmedStyleSet](../vs-dimmed/README.md).

### StyleSet Example

```html live
<template>
    <vs-button @click="open = true">Open Drawer</vs-button>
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
        <template #header>My Header</template>
        <p>Content area</p>
        <vs-button @click="open = false">Close</vs-button>
        <template #footer>My Footer</template>
    </vs-drawer>
</template>
```

## Events

| Event               | Payload   | Description                                        |
| ------------------- | --------- | -------------------------------------------------- |
| `update:modelValue` | `boolean` | Emitted when the open state changes                |
| `update:size`       | `number`  | Emitted with the new size in pixels while resizing |
| `open`              | -         | Emitted when the drawer opens                      |
| `close`             | -         | Emitted when the drawer closes                     |
| `click-dimmed`      | -         | Emitted when the dimmed backdrop is clicked        |

## Slots

| Slot      | Description                |
| --------- | -------------------------- |
| `default` | Main content of the drawer |
| `header`  | Header area of the drawer  |
| `footer`  | Footer area of the drawer  |

## Methods

| Method        | Parameters | Description                        |
| ------------- | ---------- | ---------------------------------- |
| `openDrawer`  | -          | Programmatically opens the drawer  |
| `closeDrawer` | -          | Programmatically closes the drawer |

## Accessibility

- Sets `role="dialog"` on the drawer content when the drawer blocks the background or traps focus (`dimmed` or `focusLock` is set).
- Sets `aria-modal` on the drawer content together with `role="dialog"`.
- Traps focus inside the drawer while it is open, when `focusLock` is set.
- Closes the drawer when the user presses the Escape key, when `escClose` is set.
- Sets `role="separator"` on the resize handle.
- Sets `aria-orientation` on the resize handle to match the resize direction.
- Sets `aria-label` on the resize handle to name its action for assistive technology.
- Sets `aria-valuenow` on the resize handle to report the current size.
- Lets users resize the drawer from the resize handle with the arrow keys.
