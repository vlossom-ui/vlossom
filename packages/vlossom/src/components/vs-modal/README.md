# VsModal

A modal dialog component that renders content in an overlay layer via the Vlossom modal plugin.

> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

**Available Version**: 2.0.0+

## Feature

- Opens and closes a modal dialog controlled by a `v-model` boolean.
- Content is teleported to a configurable container element (default: `body`).
- Supports dimmed overlay background, focus locking, ESC key close, dim click close, and browser back close.
- Optionally locks page scroll, or a specific scroll container by CSS selector, via `scroll-lock`.
- Can be moved by dragging a grip handle at the top center with `draggable`.
- Configurable width via predefined size keywords (`xs`, `sm`, `md`, `lg`, `xl`) or custom values; height fits the content unless specified explicitly.
- Emits `open` and `close` events for lifecycle hooks.
- Removes its open modal when the component unmounts, and when it is deactivated inside `KeepAlive` (reopened on activation if `v-model` is still `true`).

## Basic Usage

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <vs-modal v-model="isOpen">
        <div>
            <h2>Modal Title</h2>
            <p>Modal content goes here.</p>
            <vs-button @click="isOpen = false">Close</vs-button>
        </div>
    </vs-modal>
</template>

<script setup>
import { ref } from 'vue';
const isOpen = ref(false);
</script>
```

### With Dimmed Overlay

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <vs-modal v-model="isOpen" :dimmed="true" :dim-close="true">
        <div>Click outside to close.</div>
    </vs-modal>
</template>
```

### Predefined Size

A size keyword or a single value sets only the width. The height grows with the content and scrolls inside the modal when it exceeds the container.

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <vs-modal v-model="isOpen" size="lg">
        <div>Large modal content.</div>
        <vs-button @click="isOpen = false">Close</vs-button>
    </vs-modal>
</template>
```

### Custom Size

Use an object to set the width and height separately. Both accept size keywords or custom values.

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <vs-modal v-model="isOpen" :size="{ width: '600px', height: '400px' }">
        <div>Custom size modal.</div>
        <vs-button @click="isOpen = false">Close</vs-button>
    </vs-modal>
</template>
```

### Focus Lock and ESC Close

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <vs-modal v-model="isOpen" :focus-lock="true" :esc-close="true">
        <div>Press ESC to close. Focus is trapped inside.</div>
    </vs-modal>
</template>
```

### Draggable

Set `draggable` to show a grip handle at the top center of the modal. Drag the handle with a mouse or touch to move the modal within its container.

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <vs-modal v-model="isOpen" :draggable="true" size="sm">
        <div>Drag the handle at the top to move me.</div>
        <vs-button @click="isOpen = false">Close</vs-button>
    </vs-modal>
</template>
```

### Before Close Hook

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <vs-modal v-model="isOpen" :before-close="confirmClose">
        <div>Try to close me.</div>
        <vs-button @click="isOpen = false">Close</vs-button>
    </vs-modal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const isOpen = ref(false);

async function confirmClose() {
    return window.confirm('Are you sure you want to close?');
}
</script>
```

### Scroll Lock

Set `scroll-lock` to `true` to lock the page (`body`) scroll while the modal is open:

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <vs-modal v-model="isOpen" :scroll-lock="true">
        <div>Background page scroll is locked while open.</div>
        <vs-button @click="isOpen = false">Close</vs-button>
    </vs-modal>
</template>
```

Pass a CSS selector string to lock a specific scroll container instead of `body`. The page keeps scrolling while only the targeted element is locked:

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <div id="scroll-area" style="height: 200px; overflow: auto">
        <p v-for="n in 20" :key="n">Line {{ n }}</p>
    </div>

    <vs-modal v-model="isOpen" scroll-lock="#scroll-area">
        <div>Only #scroll-area is locked; the page can still scroll.</div>
        <vs-button @click="isOpen = false">Close</vs-button>
    </vs-modal>
</template>

<script setup>
import { ref } from 'vue';
const isOpen = ref(false);
</script>
```

### Back Close

Set `back-close` to `true` to close the modal with the browser back button when it is the topmost modal.

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

    <vs-modal v-model="isOpen" :dimmed="true" :back-close="true">
        <div>Press the browser back button to close this modal.</div>
        <vs-button @click="isOpen = false">Close</vs-button>
    </vs-modal>
</template>
```

## Props

| Prop          | Type                                                                                                  | Default  | Required | Description                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------- | -------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| `colorScheme` | `string`                                                                                              | -        | -        | Color scheme for the modal.                                                                                |
| `styleSet`    | `string \| VsModalNodeStyleSet`                                                                       | -        | -        | Custom style set for the modal node.                                                                       |
| `modelValue`  | `boolean`                                                                                             | `false`  | -        | Controls the visibility of the modal (v-model).                                                            |
| `beforeClose` | `() => Promise<boolean> \| boolean`                                                                   | -        | -        | Hook invoked before the modal closes. Resolve `false` to abort the close. Bypassed by `$vs.modal.clear()`. |
| `backClose`   | `boolean`                                                                                             | `false`  | -        | Closes the modal when the browser back button is pressed while it is the topmost modal.                    |
| `container`   | `string`                                                                                              | `'body'` | -        | CSS selector of the element to teleport the modal into.                                                    |
| `draggable`   | `boolean`                                                                                             | `false`  | -        | Shows a grip handle at the top center that moves the modal within its container when dragged.              |
| `escClose`    | `boolean`                                                                                             | `false`  | -        | Closes the modal when the ESC key is pressed.                                                              |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| string \| number \| { width?: SizeProp; height?: SizeProp }` | -        | -        | Modal width as a keyword or custom value. Use an object to also set the height; otherwise it fits content. |
| `callbacks`   | `OverlayCallbacks`                                                                                    | `{}`     | -        | Overlay callback handlers.                                                                                 |
| `dimClose`    | `boolean`                                                                                             | `false`  | -        | Closes the modal when clicking the dimmed area.                                                            |
| `dimmed`      | `boolean`                                                                                             | `false`  | -        | Shows a dimmed overlay behind the modal.                                                                   |
| `focusLock`   | `boolean`                                                                                             | `false`  | -        | Traps focus within the modal while it is open.                                                             |
| `hideScroll`  | `boolean`                                                                                             | `false`  | -        | Hides the scrollbar inside the modal content.                                                              |
| `scrollLock`  | `boolean \| string`                                                                                   | `false`  | -        | Locks scrolling while the modal is open. Pass a CSS selector to lock that element instead of `container`.  |
| `id`          | `string`                                                                                              | `''`     | -        | Custom ID for the modal overlay instance.                                                                  |

## Types

```typescript
interface VsModalNodeStyleSet extends CSSProperties {
    $content?: CSSProperties;
    $dimmed?: VsDimmedStyleSet;
}
```

> [!NOTE]
> The root style set styles the modal box (size, border, background, radius, shadow). `$content` styles the scrollable content area inside it, which owns the default padding.
> `$dimmed` uses `VsDimmedStyleSet`. See the [VsDimmed README](../vs-dimmed/README.md) for details.

### StyleSet Example

```html live
<template>
    <vs-button @click="isOpen = true">Open Modal</vs-button>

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
        <div>Styled modal content.</div>
        <vs-button @click="isOpen = false">Close</vs-button>
    </vs-modal>
</template>
```

## Events

| Event               | Payload   | Description                                |
| ------------------- | --------- | ------------------------------------------ |
| `update:modelValue` | `boolean` | Emitted when the modal open state changes. |
| `open`              | -         | Emitted when the modal opens.              |
| `close`             | -         | Emitted when the modal closes.             |

## Slots

| Slot      | Description                                   |
| --------- | --------------------------------------------- |
| `default` | The content rendered inside the modal dialog. |

## Accessibility

- Sets `role="dialog"` and `aria-modal="true"` on the modal dialog element.
- Sets `aria-label` on the dialog from the `VS_ARIA_MODAL_LABEL` message.
- Hides the dimmed backdrop from assistive technology with `aria-hidden`.
- Hides the drag handle from assistive technology with `aria-hidden`.
- When `focusLock` is `true`, keeps keyboard focus inside the modal, cycling between the first and last focusable element on Tab and Shift+Tab.
- When `escClose` is `true`, closes the modal when the user presses Escape.

## Caution

`VsModal` requires the Vlossom plugin to be installed in your Vue application. The modal content is mounted via `$vs.modal.open()` and teleported to the `container` element.

Set padding through `$content` rather than the root style set. The default padding belongs to the content area, so a root `padding` adds space around it and moves the scrollbar away from the modal edge.

With `draggable`, the handle takes its own row above the content area, and the content area's top padding is removed by default. The handle is for mouse and touch only and is not focusable. The dragged position resets each time the modal opens.

A modal with a `size` is a query container, so [breakpoints](../vs-responsive/README.md#breakpoints) inside it follow the modal width. A modal without `size`, or with a content-based width such as `auto` or `fit-content`, is sized by its content and is not a query container.

`backClose` uses `history.pushState` to close the modal on browser back navigation (`popstate`). Vlossom also triggers `popstate` when it cleans up history after a modal closes. Vue Router ignores this internal move, but it receives the user's own back navigation as a same-URL navigation, so closing with browser back can run router guards once more. Other routers that handle `popstate` themselves, such as VitePress, may also react when the modal is closed with a button. The page scroll can move if the router resets it (for example, a Vue Router `scrollBehavior` that always returns `{ top: 0 }`). To preserve the scroll position in Vue Router, return `false` for same-URL navigation in `scrollBehavior` (such as `if (to.fullPath === from.fullPath) return false`).

To navigate after closing a `backClose` modal, wait for `await $vs.modal.closeWithId(id)` or the Alert, Confirm, or Prompt promise first. These promises complete after the history cleanup. Navigating while the modal is open, or right after setting `v-model` to `false`, can leave one entry in the previous page's history, so leaving that page later may take one extra back press.

Do not enable `backClose` on a Confirm opened inside a router guard. When browser back starts the navigation, the URL has already changed by the time the guard runs, so cancelling cannot return to the original history position.
