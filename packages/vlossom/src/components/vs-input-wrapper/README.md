# VsInputWrapper

A layout wrapper for form inputs that provides a label, validation messages area, and responsive layout support.

> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

**Available Version**: 2.0.0+

## Feature

- Wraps any form input with a consistent label and message layout.
- Supports horizontal shake animation on validation failure.
- Can render as a `fieldset`/`legend` pair for accessible grouped inputs.
- Integrates with `vs-message` for displaying state-aware validation messages.
- Responsive layout via `width` and `grid` props.

## Basic Usage

```html live
<template>
    <vs-input-wrapper label="Username">
        <input
            type="text"
            placeholder="Enter username"
            style="width: 100%; padding: 0.375rem 0.5rem; border: 1px solid var(--vs-gray-400); border-radius: 0.375rem"
        />
    </vs-input-wrapper>
</template>
```

### With Messages

```html live
<template>
    <vs-input-wrapper
        label="Email"
        :messages="[{ state: 'error', text: 'Invalid email address' }]"
    >
        <input
            type="email"
            placeholder="Enter email"
            style="width: 100%; padding: 0.375rem 0.5rem; border: 1px solid var(--vs-gray-400); border-radius: 0.375rem"
        />
    </vs-input-wrapper>
</template>
```

### Group Label (fieldset)

```html live
<template>
    <vs-input-wrapper label="Shipping Address" :group-label="true">
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
            <input
                type="text"
                placeholder="Street"
                style="width: 100%; padding: 0.375rem 0.5rem; border: 1px solid var(--vs-gray-400); border-radius: 0.375rem"
            />
            <input
                type="text"
                placeholder="City"
                style="width: 100%; padding: 0.375rem 0.5rem; border: 1px solid var(--vs-gray-400); border-radius: 0.375rem"
            />
        </div>
    </vs-input-wrapper>
</template>
```

### Required Field

```html live
<template>
    <vs-input-wrapper label="Password" :required="true">
        <input
            type="password"
            placeholder="Enter password"
            style="width: 100%; padding: 0.375rem 0.5rem; border: 1px solid var(--vs-gray-400); border-radius: 0.375rem"
        />
    </vs-input-wrapper>
</template>
```

## Props

| Prop         | Type                               | Default | Required | Description                                                          |
| ------------ | ---------------------------------- | ------- | -------- | -------------------------------------------------------------------- |
| `styleSet`   | `string \| VsInputWrapperStyleSet` | -       | -        | Custom style set for the component.                                  |
| `width`      | `string \| number \| Breakpoints`  | -       | -        | Width of the component.                                              |
| `grid`       | `string \| number \| Breakpoints`  | -       | -        | Grid column span for layout.                                         |
| `disabled`   | `boolean`                          | `false` | -        | Applies disabled styling to the label and messages.                  |
| `hidden`     | `boolean`                          | `false` | -        | Hides the entire component.                                          |
| `id`         | `string`                           | `''`    | -        | The `id` linked to the label's `for` attribute.                      |
| `label`      | `string`                           | `''`    | -        | Label text displayed above the input.                                |
| `noLabel`    | `boolean`                          | `false` | -        | Hides the label area.                                                |
| `noMessages` | `boolean`                          | `false` | -        | Hides the messages area.                                             |
| `required`   | `boolean`                          | `false` | -        | Shows a required star (*) indicator next to the label.               |
| `groupLabel` | `boolean`                          | `false` | -        | Renders the wrapper as `fieldset`/`legend` for grouped inputs.       |
| `messages`   | `StateMessage[]`                   | `[]`    | -        | Array of state+text messages displayed below the input.              |
| `shake`      | `boolean`                          | `false` | -        | Triggers a horizontal shake animation (e.g., on validation failure). |

## Types

```typescript
interface VsInputWrapperStyleSet extends CSSProperties {
    $label?: CSSProperties;
    $messages?: CSSProperties;
    $message?: VsMessageStyleSet;
}
```

> [!NOTE]
> `$message` uses `VsMessageStyleSet`. See the [VsMessage README](../vs-message/README.md) for details.

### StyleSet Example

```html live
<template>
    <vs-input-wrapper
        label="Styled Wrapper"
        :style-set="{
            padding: '1rem', backgroundColor: '#f9f9f9', color: '#1f2937',
            $label: { color: '#333', fontWeight: '600' },
            $messages: { marginTop: '0.5rem' },
            $message: { fontSize: '0.75rem' },
        }"
    >
        <input
            type="text"
            placeholder="Enter text"
            style="width: 100%; padding: 0.375rem 0.5rem; border: 1px solid var(--vs-gray-400); border-radius: 0.375rem"
        />
    </vs-input-wrapper>
</template>
```

## Slots

| Slot       | Description                                             |
| ---------- | ------------------------------------------------------- |
| `default`  | The form input or content to wrap.                      |
| `label`    | Custom label content replacing the default label text.  |
| `messages` | Custom messages content replacing the default messages. |

## Accessibility

- Renders a `<label for>` linked to the wrapped input's `id`, or a `<legend>` inside a `<fieldset>` when `groupLabel` is set.
- Generates an `${id}-messages` id on the messages container, so an input component can point its `aria-describedby` at the validation messages.
- Relies on each `vs-message` in the messages area to set its own `role="alert"` or `role="status"`, so it does not add a separate `aria-live` region on the container.
