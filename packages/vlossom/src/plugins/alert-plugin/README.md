> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# Alert Plugin

**Available Version**: 2.0.0+

Displays a modal alert dialog with a single OK button. Returns a `Promise<void>` that resolves when the user closes the dialog.

## Feature

- Opens a modal overlay with custom string or Vue component content
- Provides a single OK button that resolves the returned promise
- Supports custom OK button text, color scheme, and style set
- Keyboard support: the OK button is focused on open, so Enter confirms it; Escape also resolves the promise and closes the dialog
- Closes on Escape by default (`escClose: true`); set `escClose: false` to disable it
- Browser Back does not close the dialog by default. Pass `backClose: true` to close it and resolve the promise with `undefined`.
- Built on top of the Modal Plugin — all `ModalOptions` are inherited
- Opens with a width of `27rem` by default; pass `size` to change it

## Basic Usage

Get the Vlossom instance via `useVlossom()` and call `alert.open`:

```html
<template>
    <vs-button @click="showAlert">Show Alert</vs-button>
</template>

<script setup>
import { useVlossom } from 'vlossom';

const $vs = useVlossom();

async function showAlert() {
    await $vs.alert.open('This is an alert message.');
    console.log('Alert closed');
}
</script>
```

### Using a Vue Component with Props

```html
<script setup>
import { useVlossom } from 'vlossom';
import AlertBody from './AlertBody.vue';

const $vs = useVlossom();

function showCustomAlert() {
    $vs.alert.open(AlertBody, {
        componentProps: { title: 'Notice', icon: 'info' },
        okText: 'OK',
    });
}
</script>
```

### Custom OK Text and Style

```html
<script setup>
import { useVlossom } from 'vlossom';

const $vs = useVlossom();

function showAlert() {
    $vs.alert.open('Operation completed successfully!', {
        okText: 'Got it',
        colorScheme: 'green',
        styleSet: {
            $buttons: { justifyContent: 'end' },
            $okButton: { padding: '0.5rem 2rem' },
        },
    });
}
</script>
```

## Methods

| Method | Parameters                                                  | Description                                                                                                                           |
| ------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `open` | `content: string \| Component, options?: AlertModalOptions` | Opens an alert modal with the given content and options. Returns `Promise<void>` that resolves when the user acknowledges the dialog. |

## Types

```typescript
interface VsAlertStyleSet extends VsModalNodeStyleSet {
    $buttons?: CSSProperties;
    $okButton?: Omit<VsButtonStyleSet, '$loading'>;
}

interface AlertModalOptions extends ModalOptions {
    styleSet?: VsAlertStyleSet;
    colorScheme?: ColorScheme;
    okText?: string;
}

interface AlertPlugin {
    open(content: string, options?: Omit<AlertModalOptions, 'componentProps'>): Promise<void>;
    open(content: Component, options?: AlertModalOptions): Promise<void>;
}
```

> [!NOTE]
> `VsAlertStyleSet` extends `VsModalNodeStyleSet`. Refer to the [VsModal component docs](../../components/vs-modal/README.md) for available modal style options.
> `AlertModalOptions` extends `ModalOptions` from the [Modal Plugin](../modal-plugin/README.md).

## Caution

- The alert plugin depends on the Modal Plugin. Ensure both are registered when setting up the Vlossom plugin.
- Pressing Escape or clicking outside the modal (if `dimClose` is enabled) also resolves the promise and closes the dialog.
- Escape closing is enabled by default. Pass `escClose: false` to keep the modal open on Escape.
