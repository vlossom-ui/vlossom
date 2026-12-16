> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsTextarea

A multi-line text input component with validation, string modifiers, and min/max length constraints.

**Available Version**: 2.0.0+

## Feature

- Multi-line text input with full validation support
- String modifiers (trim, lowercase, uppercase, etc.) applied via `v-model.trim` style modifiers
- Min/max length validation with default rules
- `header` and `footer` slots for toolbars rendered inside the textarea box
- Integrated with `VsInputWrapper` for label, message, and state display
- Autocomplete and read-only modes

## Basic Usage

```html live
<template>
    <vs-textarea v-model="text" label="Description" placeholder="Enter description..." />
</template>

<script setup>
import { ref } from 'vue';
const text = ref('');
</script>
```

### With Validation

```html live
<template>
    <vs-textarea
        v-model="text"
        label="Bio"
        required
        :min="10"
        :max="200"
        :messages="[{ state: 'info', text: 'Enter 10–200 characters' }]"
    />
</template>
```

### With Header and Footer

```html live
<template>
    <vs-textarea v-model="text" label="Message" placeholder="Ask anything">
        <template #footer>
            <vs-button size="sm">Attach</vs-button>
            <vs-button size="sm" style="margin-left: auto">Send</vs-button>
        </template>
    </vs-textarea>
</template>
```

### Read-only Mode

```html live
<template>
    <vs-textarea v-model="text" label="Notes" readonly />
</template>
```

### Focus Placeholder

```html live
<template>
    <vs-textarea
        v-model="text"
        label="Description"
        placeholder="Enter description..."
        focus-placeholder="Type your text here"
    />
</template>
```

## Props

| Prop               | Type                                   | Default  | Required | Description                                                                                    |
| ------------------ | -------------------------------------- | -------- | -------- | ---------------------------------------------------------------------------------------------- |
| `colorScheme`      | `string`                               |          |          | Color scheme for the component                                                                 |
| `styleSet`         | `string \| VsTextareaStyleSet`         |          |          | Custom style set for the component                                                             |
| `autocomplete`     | `boolean`                              | `false`  |          | Enables browser autocomplete                                                                   |
| `changed`          | `boolean`                              | `false`  |          | Read-only `v-model:changed` (output only). Externally set values are ignored.                  |
| `disabled`         | `boolean`                              | `false`  |          | Disables the textarea                                                                          |
| `emptyValue`       | `string \| null`                       | `''`     |          | Value used when the textarea is empty                                                          |
| `grid`             | `string \| number \| Breakpoints`      |          |          | Grid column span                                                                               |
| `hidden`           | `boolean`                              | `false`  |          | Hides the component                                                                            |
| `id`               | `string`                               | `''`     |          | HTML `id` attribute                                                                            |
| `label`            | `string`                               | `''`     |          | Label text                                                                                     |
| `max`              | `number \| string`                     |          |          | Maximum character length. Not checked when empty                                               |
| `messages`         | `Message[]`                            | `[]`     |          | Validation messages                                                                            |
| `min`              | `number \| string`                     |          |          | Minimum character length. Not checked when empty                                               |
| `modelValue`       | `string \| null`                       | `''`     |          | v-model value                                                                                  |
| `modelModifiers`   | `StringModifiers`                      | `{}`     |          | String modifier flags                                                                          |
| `name`             | `string`                               | `''`     |          | HTML `name` attribute                                                                          |
| `noDefaultRules`   | `boolean`                              | `false`  |          | Disables built-in min/max/required rules                                                       |
| `noLabel`          | `boolean`                              | `false`  |          | Hides the label area                                                                           |
| `noMessages`       | `boolean`                              | `false`  |          | Hides the message area                                                                         |
| `placeholder`      | `string`                               | `''`     |          | Placeholder text                                                                               |
| `focusPlaceholder` | `string`                               | `''`     |          | Placeholder shown while the textarea is focused. Falls back to `placeholder` when not focused. |
| `readonly`         | `boolean`                              | `false`  |          | Makes the textarea read-only                                                                   |
| `required`         | `boolean`                              | `false`  |          | Marks the field as required                                                                    |
| `rules`            | `Rule[]`                               | `[]`     |          | Custom validation rules                                                                        |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`   |          | Font size and padding                                                                          |
| `state`            | `UIState`                              | `'idle'` |          | UI state (`idle`, `success`, `warning`, `error`)                                               |
| `valid`            | `boolean`                              | `false`  |          | Read-only `v-model:valid` (output only). Externally set values are ignored.                    |
| `width`            | `string \| number \| Breakpoints`      |          |          | Component width                                                                                |

## Types

```typescript
interface VsTextareaStyleSet extends CSSProperties {
    $header?: CSSProperties;
    $footer?: CSSProperties;
    $textarea?: CSSProperties;
    $wrapper?: VsInputWrapperStyleSet;
}
```

> [!NOTE]
> Root-level CSS properties style the outer box that contains the header, textarea, and footer.

> [!NOTE]
> `$wrapper` uses [`VsInputWrapperStyleSet`](../vs-input-wrapper/README.md).

### StyleSet Example

```html live
<template>
    <vs-textarea
        v-model="text"
        label="Description"
        :style-set="{
            borderRadius: '1rem',
            $textarea: {
                minHeight: '6rem',
                fontFamily: 'monospace',
                fontSize: '0.875rem',
            },
            $footer: { justifyContent: 'flex-end' },
        }"
    />
</template>
```

## Events

| Event               | Payload          | Description                                               |
| ------------------- | ---------------- | --------------------------------------------------------- |
| `update:modelValue` | `string \| null` | Emitted when the value changes                            |
| `update:changed`    | `boolean`        | Emitted when the changed state updates                    |
| `update:valid`      | `boolean`        | Emitted when the valid state updates                      |
| `change`            | `string`         | Emitted on value change                                   |
| `focus`             | `FocusEvent`     | Emitted on focus                                          |
| `blur`              | `FocusEvent`     | Emitted on blur                                           |
| `clear`             | `string`         | Emitted with the previous value when the value is cleared |

## Slots

| Slot       | Description                                          |
| ---------- | ---------------------------------------------------- |
| `label`    | Custom label content                                 |
| `header`   | Content displayed above the textarea, inside the box |
| `footer`   | Content displayed below the textarea, inside the box |
| `messages` | Custom message content                               |

## Methods

| Method     | Parameters | Description                                                                                    |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `focus`    |            | Focuses the textarea                                                                           |
| `blur`     |            | Blurs the textarea                                                                             |
| `validate` |            | Triggers validation and returns `Promise<boolean>`, resolving after pending async rules finish |
| `clear`    |            | Clears the value                                                                               |
| `reset`    |            | Resets the value to its initial value                                                          |
| `select`   |            | Selects all text in the textarea                                                               |

## Accessibility

- Sets `aria-invalid` on the textarea element to report the current validation state.
- Sets `aria-describedby` on the textarea element to link it to its validation messages.
- Sets `aria-required` on the textarea element when the `required` prop is `true`.
