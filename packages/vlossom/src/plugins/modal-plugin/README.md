> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# Modal Plugin

**Available Version**: 2.0.0+

Programmatically opens and manages modal dialogs. Supports mounting any string or Vue component as modal content, custom callbacks, keyboard handling, and multi-modal stacking.

## Feature

- Opens modals with string or Vue component content
- Supports custom callbacks for events (e.g. button clicks, keyboard shortcuts)
- Multiple modals can be stacked inside the same or different containers
- Provides imperative API to emit events, close specific modals, or clear all modals
- Configurable overlay behavior: dim, dim-close, dragging, focus lock, scroll hiding, scroll lock, size
- All Alert, Confirm, and Prompt plugins are built on top of this plugin

## Basic Usage

Get the Vlossom instance via `useVlossom()` and call `modal.open`:

```html
<template>
    <vs-button @click="openModal">Open Modal</vs-button>
</template>

<script setup>
import { useVlossom } from 'vlossom';

const $vs = useVlossom();

function openModal() {
    const modalId = $vs.modal.open('Hello from modal!', {
        dimClose: true,
        size: 'sm',
    });
}
</script>
```

### Using a Vue Component as Content

```html
<script setup>
import { useVlossom } from 'vlossom';
import MyModalContent from './MyModalContent.vue';

const $vs = useVlossom();

function openModal() {
    const modalId = $vs.modal.open(MyModalContent, {
        callbacks: {
            'modal-submit': (data) => {
                console.log('Submitted:', data);
                $vs.modal.close();
            },
        },
    });
}
</script>
```

### Passing Props to the Component

Use `componentProps` to forward props to the rendered component. Only applies when `content` is a component — ignored for string content.

```html
<script setup>
import { useVlossom } from 'vlossom';
import UserProfile from './UserProfile.vue';

const $vs = useVlossom();

function openProfile(userId) {
    $vs.modal.open(UserProfile, {
        componentProps: { userId, editable: true },
        size: 'md',
    });
}
</script>
```

### Closing a Modal by ID

```html
<script setup>
import { useVlossom } from 'vlossom';

const $vs = useVlossom();
let currentModalId = null;

function openModal() {
    currentModalId = $vs.modal.open('Are you sure?', {
        dimmed: true,
        escClose: true,
    });
}

function closeModal() {
    if (currentModalId) {
        $vs.modal.closeWithId(currentModalId);
    }
}
</script>
```

### Closing with Browser Back

Set `backClose: true` to close the modal instead of navigating away when the browser back button is pressed:

```html
<script setup>
import { useVlossom } from 'vlossom';

const $vs = useVlossom();

function openModal() {
    $vs.modal.open('This modal closes on browser back.', {
        backClose: true,
    });
}
</script>
```

Browser back applies to the topmost modal. Non-modal overlays such as select dropdowns, drawers, and tooltips do not block it, so the modal still closes when one of them is open above it. If a modal without `backClose` is stacked above, the back navigation is cancelled and the modal below stays open. Closing the last `backClose` modal with ESC, dim click, `close`, `closeWithId`, or `clear` also rewinds the history entry. `close` and `closeWithId` resolve after the rewind, so `await` them before navigating. If `beforeClose` returns `false`, the modal stays open and its history entry is restored.

### Locking Scroll

Set `scrollLock: true` to lock the page (`body`) scroll while the modal is open:

```html
<script setup>
import { useVlossom } from 'vlossom';

const $vs = useVlossom();

function openModal() {
    $vs.modal.open('Background scroll is locked.', {
        scrollLock: true,
    });
}
</script>
```

Pass a CSS selector string to lock a specific scroll container instead of `body`:

```html
<script setup>
import { useVlossom } from 'vlossom';

const $vs = useVlossom();

function openModal() {
    $vs.modal.open('Only #scroll-area is locked; the page can still scroll.', {
        scrollLock: '#scroll-area',
    });
}
</script>
```

## Methods

| Method        | Parameters                                             | Description                                                                                                                                                                                                                                                                                                |
| ------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`        | `content: string \| Component, options?: ModalOptions` | Opens a modal with the given content and options. Returns the modal's unique string ID. When `content` is a component, pass `componentProps` in options to forward props.                                                                                                                                  |
| `emit`        | `eventName: string, ...args: any[]`                    | Emits a named event on the most recently opened modal's callback store.                                                                                                                                                                                                                                    |
| `emitWithId`  | `id: string, eventName: string, ...args: any[]`        | Emits a named event on a specific modal by its ID.                                                                                                                                                                                                                                                         |
| `close`       | `container?: string`                                   | Closes the most recently opened modal. Omit `container` to close the last-opened modal across all containers; pass a `container` to close the last modal in that container. Returns `Promise<boolean>` indicating whether the modal actually closed (a `beforeClose` hook can abort by resolving `false`). |
| `closeWithId` | `id: string`                                           | Closes a specific modal by its ID, regardless of container. Returns `Promise<boolean>` indicating whether the modal actually closed.                                                                                                                                                                       |
| `clear`       | `container?: string`                                   | Closes all modals. Omit `container` to close every modal across all containers; pass a `container` to close only that container's modals. Bypasses `beforeClose`.                                                                                                                                          |

## Types

```typescript
interface ModalOptions {
    beforeClose?: () => Promise<boolean> | boolean;
    container?: string;
    colorScheme?: ColorScheme;
    styleSet?: string | VsModalNodeStyleSet;
    callbacks?: OverlayCallbacks;
    backClose?: boolean;
    dimClose?: boolean;
    dimmed?: boolean;
    draggable?: boolean;
    escClose?: boolean;
    focusLock?: boolean;
    hideScroll?: boolean;
    id?: string;
    scrollLock?: boolean | string;
    componentProps?: Record<string, any>;
    size?: SizeProp | { width?: SizeProp; height?: SizeProp };
}

interface ModalPlugin {
    open(content: string, options?: Omit<ModalOptions, 'componentProps'>): string;
    open(content: Component, options?: ModalOptions): string;
    emit<T = unknown>(eventName: string, ...args: any[]): Promise<T | void>;
    emitWithId<T = unknown>(id: string, eventName: string, ...args: any[]): Promise<T | void>;
    close(container?: string): Promise<boolean>;
    closeWithId(id: string): Promise<boolean>;
    clear(container?: string): void;
}
```

### Aborting close with `beforeClose`

Pass a `beforeClose` hook in `ModalOptions` to gate ESC, dim-click, and `close`/`closeWithId` calls. Resolve `false` to keep the modal open.

```html
<script setup>
import { useVlossom } from 'vlossom';

const $vs = useVlossom();

function openModal() {
    $vs.modal.open('Unsaved changes — close anyway?', {
        dimClose: true,
        escClose: true,
        beforeClose: async () => window.confirm('Discard changes?'),
    });
}
</script>
```

> [!NOTE]
> `styleSet` accepts a `VsModalNodeStyleSet` object or a pre-registered style set name (string). Refer to the [VsModal component docs](../../components/vs-modal/README.md) for style set details.

## Caution

- When `container` is specified, the container element's `position` is automatically set to `relative` if it has no existing position style. This ensures the modal overlay is positioned correctly.
- The modal ID returned by `open` can be used with `closeWithId` to close a specific modal in a multi-modal scenario.
- `emit` targets the last opened modal. Use `emitWithId` for precise targeting when multiple modals are open.
