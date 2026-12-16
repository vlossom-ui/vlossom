> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsFocusTrap

A utility component that traps keyboard focus within its single child element, ensuring accessible modal and overlay interactions.

**Available Version**: 2.0.0+

## Feature

- Can be disabled at runtime via the `disabled` prop
- Exposes `focus` and `blur` methods for programmatic control
- Requires exactly one root child element

## Basic Usage

```html live
<template>
    <vs-focus-trap>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
            <vs-input placeholder="First field" />
            <vs-input placeholder="Second field" />
            <vs-button>Submit</vs-button>
        </div>
    </vs-focus-trap>
</template>
```

### Initial Focus

Add `autofocus` to the element that should receive focus on mount. You can also add it to a component such as `vs-input`; the first focusable element inside the component receives focus. If focus is already inside the trap on mount, it stays there.

```html
<template>
    <vs-focus-trap>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
            <vs-input autofocus placeholder="Focused on mount" />
            <button>Cancel</button>
            <button>OK</button>
        </div>
    </vs-focus-trap>
</template>
```

### Conditionally Disabled

```html live
<template>
    <vs-focus-trap :disabled="!isModalOpen">
        <div class="modal-content" style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
            <vs-button>Action</vs-button>
            <vs-button @click="isModalOpen = false">Close</vs-button>
        </div>
    </vs-focus-trap>
</template>

<script setup>
import { ref } from 'vue';
const isModalOpen = ref(true);
</script>
```

## Props

| Prop       | Type      | Default | Required | Description                               |
| ---------- | --------- | ------- | -------- | ----------------------------------------- |
| `disabled` | `boolean` | `false` |          | Disable focus trapping without unmounting |

## Types

VsFocusTrap has no `StyleSet` interface.

### StyleSet Example

VsFocusTrap does not use a `styleSet` prop.

## Slots

| Slot      | Description                                                                     |
| --------- | ------------------------------------------------------------------------------- |
| `default` | Must contain exactly one child element that will act as the focus trap boundary |

## Methods

| Method  | Parameters | Description                                                                |
| ------- | ---------- | -------------------------------------------------------------------------- |
| `focus` | -          | Move focus to the `autofocus` element or the focus trap anchor             |
| `blur`  | -          | Return focus to the element that was focused before the trap was activated |

## Accessibility

- Traps `Tab` and `Shift+Tab` key navigation within the child element.
- Moves focus to the first focusable element when the user presses Tab on the last element, and to the last element when the user presses Shift+Tab on the first element.
- Moves focus into the trap when it mounts.
- Restores focus to the previously focused element when the trap unmounts.
- Focuses the `autofocus` element on mount instead of the trap anchor, like a native `<dialog>` element.

## Caution

`VsFocusTrap` requires its default slot to contain **exactly one** root child element. Providing zero or multiple root elements will log an error and the trap will not function correctly.
