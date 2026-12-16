> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsToast

A toast notification component with auto-close, hover pause, and a close button.

**Available Version**: 2.0.0+

## Feature

- Auto-closes after a configurable timeout (default 5 seconds)
- Pauses the auto-close timer when the mouse hovers over the toast
- Built-in close button that emits a `close` event
- Primary and non-primary visual variants
- Designed to be used with `VsToastView` for managing multiple toasts

## Basic Usage

```html live
<template>
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
        <vs-button @click="visible = true">Show Toast</vs-button>
        <vs-toast v-if="visible" @close="visible = false">
            Operation completed successfully!
        </vs-toast>
    </div>
</template>

<script setup>
import { ref } from 'vue';
const visible = ref(true);
</script>
```

### With Custom Timeout

```html live
<template>
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
        <vs-button @click="visible = true">Show Toast</vs-button>
        <vs-toast v-if="visible" :timeout="3000" @close="visible = false">
            This toast closes in 3 seconds.
        </vs-toast>
    </div>
</template>

<script setup>
import { ref } from 'vue';
const visible = ref(true);
</script>
```

### Manual Close Only

```html live
<template>
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
        <vs-button @click="visible = true">Show Toast</vs-button>
        <vs-toast v-if="visible" :auto-close="false" @close="visible = false">
            Click the X button to close.
        </vs-toast>
    </div>
</template>

<script setup>
import { ref } from 'vue';
const visible = ref(true);
</script>
```

### Using VsToastView

`VsToastView` is the container component that renders all active toasts. Place it once at the app root.

```html
<template>
    <vs-toast-view />
</template>
```

Toasts are typically triggered via the `$vs.toast` plugin API.

## Props

| Prop          | Type                        | Default | Required | Description                             |
| ------------- | --------------------------- | ------- | -------- | --------------------------------------- |
| `colorScheme` | `string`                    |         |          | Color scheme for the component          |
| `styleSet`    | `string \| VsToastStyleSet` |         |          | Custom style set for the component      |
| `autoClose`   | `boolean`                   | `true`  |          | Automatically closes after `timeout` ms |
| `primary`     | `boolean`                   | `true`  |          | Applies primary color to the toast      |
| `timeout`     | `number`                    | `5000`  |          | Milliseconds before auto-close          |

## Types

```typescript
interface VsToastStyleSet extends CSSProperties {
    $closeButton?: Omit<VsButtonStyleSet, '$loading'>;
}
```

> [!NOTE]
> `$closeButton` uses [`VsButtonStyleSet`](../vs-button/README.md) (excluding `$loading`).

### StyleSet Example

```html live
<template>
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
        <vs-button @click="visible = true">Show Toast</vs-button>
        <vs-toast
            v-if="visible"
            :style-set="{
                backgroundColor: '#323232',
                color: '#ffffff',
                borderRadius: '0.5rem',
                padding: '0.75rem 1rem',
                $closeButton: {
                    color: '#ffffff',
                },
            }"
            @close="visible = false"
        >
            Custom styled toast
        </vs-toast>
    </div>
</template>

<script setup>
import { ref } from 'vue';
const visible = ref(true);
</script>
```

## Events

| Event   | Payload | Description                                                                |
| ------- | ------- | -------------------------------------------------------------------------- |
| `close` |         | Emitted when the toast should be closed (auto-close or close button click) |

## Slots

| Slot      | Description           |
| --------- | --------------------- |
| `default` | Toast message content |

## Accessibility

- Sets `role="status"` on the toast element so assistive technology treats it as a status message.
- Sets `aria-live="polite"` on the toast element so assistive technology announces it without interrupting the current task.
- Sets `aria-atomic="true"` on the toast element so assistive technology announces the whole message as one unit.
- The close button has an `aria-label` (`Close`) that describes its action to assistive technology.
