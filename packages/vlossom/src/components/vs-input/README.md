# VsInput

A feature-rich text input component with validation, clear button, prepend/append slots, and form integration.

> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

**Available Version**: 2.0.0+

## Feature

- Supports multiple input types: `text`, `email`, `number`, `password`, `search`, `tel`, `url`.
- Built-in clear button that appears on hover/focus.
- Form validation with custom rules and built-in `required`, `min`, `max`, `format` checks.
- Input format (`format`) that accepts only matching characters and inserts separators automatically.
- Prepend and append slot areas for icons or additional content.
- Responsive layout via `width` and `grid` props.

## Basic Usage

```html live
<template>
    <vs-input v-model="text" label="Name" placeholder="Enter your name" />
</template>

<script setup>
import { ref } from 'vue';
const text = ref('');
</script>
```

### Input Types

```html live
<template>
    <vs-input v-model="email" type="email" label="Email" />
    <vs-input v-model="password" type="password" label="Password" />
    <vs-input v-model="count" type="number" label="Count" :min="0" :max="100" />
</template>
```

### With Prepend and Append

```html live
<template>
    <vs-input v-model="value" label="Search">
        <template #prepend>
            <span>🔍</span>
        </template>
        <template #append>
            <span>Go</span>
        </template>
    </vs-input>
</template>
```

### Validation

```html live
<template>
    <vs-input
        v-model="value"
        label="Required Field"
        :required="true"
        :rules="[v => !!v || 'This field is required']"
    />
</template>
```

### Disabled and Readonly

```html live
<template>
    <vs-input v-model="value" label="Disabled" :disabled="true" />
    <vs-input v-model="value" label="Readonly" :readonly="true" />
</template>
```

### Focus Placeholder

```html live
<template>
    <vs-input v-model="value" placeholder="Search" focus-placeholder="Type a keyword..." />
</template>
```

### Format

Use `format` to accept only characters that fit a fixed pattern. Separators are inserted automatically. Pass a string for the pattern only, or an object with `pattern` to set options too. See [useInputFormat](../../composables/input-format/README.md) for the syntax and behavior.

```html live
<template>
    <vs-input v-model="phone" label="Phone" format="999-9999-9999" />
    <vs-input v-model="birthday" label="Birthday (raw)" :format="{ pattern: '9999/99/99', slotChar: 'yyyy/mm/dd', autoClear: false, raw: true }" />
</template>

<script setup>
import { ref } from 'vue';
const phone = ref('');
const birthday = ref('');
</script>
```

> [!NOTE]
> `format` is ignored when `type` is `number` or `email`.
>
> A non-empty value that does not fill the required part of the format fails validation with `VS_VALIDATION_FORMAT`. `noDefaultRules` turns this check off.

## Props

| Prop               | Type                                                                        | Default  | Required | Description                                                                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------- | -------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colorScheme`      | `string`                                                                    | -        | -        | Color scheme for the component.                                                                                                                                                          |
| `styleSet`         | `string \| VsInputStyleSet`                                                 | -        | -        | Custom style set for the component.                                                                                                                                                      |
| `modelValue`       | `string \| number \| null`                                                  | `null`   | -        | The bound value (v-model).                                                                                                                                                               |
| `type`             | `'email' \| 'number' \| 'password' \| 'search' \| 'tel' \| 'text' \| 'url'` | `'text'` | -        | HTML input type.                                                                                                                                                                         |
| `label`            | `string`                                                                    | `''`     | -        | Label text displayed above the input.                                                                                                                                                    |
| `placeholder`      | `string`                                                                    | `''`     | -        | Placeholder text for the input.                                                                                                                                                          |
| `focusPlaceholder` | `string`                                                                    | `''`     | -        | Placeholder shown while the input is focused. Falls back to `placeholder` when not focused.                                                                                              |
| `disabled`         | `boolean`                                                                   | `false`  | -        | Disables the input.                                                                                                                                                                      |
| `readonly`         | `boolean`                                                                   | `false`  | -        | Makes the input read-only.                                                                                                                                                               |
| `required`         | `boolean`                                                                   | `false`  | -        | Marks the field as required (adds validation).                                                                                                                                           |
| `noClear`          | `boolean`                                                                   | `false`  | -        | Hides the clear button.                                                                                                                                                                  |
| `autocomplete`     | `boolean`                                                                   | `false`  | -        | Enables browser autocomplete.                                                                                                                                                            |
| `emptyValue`       | `string \| number \| null`                                                  | -        | -        | Value used when the input is empty. Defaults to `''` (`null` for `number`).                                                                                                              |
| `format`           | `VsInputFormat`                                                             | `''`     | -        | Input format (`9`: digit, `a`: letter, `*`: letter or digit, `?`: rest is optional). Use `{ pattern, slotChar, autoClear, raw }` to set options. Ignored for `number` and `email` types. |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                                      | `'md'`   | -        | Input height, padding, font, and border-radius.                                                                                                                                          |
| `noLabel`          | `boolean`                                                                   | `false`  | -        | Hides the label area.                                                                                                                                                                    |
| `noMessages`       | `boolean`                                                                   | `false`  | -        | Hides the messages area.                                                                                                                                                                 |
| `hidden`           | `boolean`                                                                   | `false`  | -        | Hides the entire component.                                                                                                                                                              |
| `id`               | `string`                                                                    | `''`     | -        | The `id` attribute for the input element.                                                                                                                                                |
| `name`             | `string`                                                                    | `''`     | -        | The `name` attribute for the input element.                                                                                                                                              |
| `messages`         | `Message[]`                                                                 | `[]`     | -        | External messages (state + text) to display below the input.                                                                                                                             |
| `rules`            | `Rule[]`                                                                    | `[]`     | -        | Validation rules applied on change.                                                                                                                                                      |
| `noDefaultRules`   | `boolean`                                                                   | `false`  | -        | Disables the built-in required/min/max/format rules.                                                                                                                                     |
| `state`            | `UIState`                                                                   | `'idle'` | -        | External validation state (`idle`, `info`, `success`, `warning`, `error`).                                                                                                               |
| `min`              | `string \| number`                                                          | -        | -        | Minimum value (number type) or minimum length (text type). Not checked when empty.                                                                                                       |
| `max`              | `string \| number`                                                          | -        | -        | Maximum value (number type) or maximum length (text type). Not checked when empty.                                                                                                       |
| `width`            | `string \| number \| Breakpoints`                                           | -        | -        | Width of the component.                                                                                                                                                                  |
| `grid`             | `string \| number \| Breakpoints`                                           | -        | -        | Grid column span for layout.                                                                                                                                                             |
| `changed`          | `boolean`                                                                   | `false`  | -        | Read-only `v-model:changed` binding (output only). Externally set values are ignored.                                                                                                    |
| `valid`            | `boolean`                                                                   | `false`  | -        | Read-only `v-model:valid` binding (output only). Externally set values are ignored.                                                                                                      |

## Types

```typescript
type VsInputFormat = string | VsInputFormatOptions;

interface VsInputFormatOptions {
    pattern: string;
    slotChar?: string; // default '_'
    autoClear?: boolean; // default true
    raw?: boolean; // default false
}

interface VsInputStyleSet extends CSSProperties {
    $prepend?: CSSProperties;
    $append?: CSSProperties;
    $input?: CSSProperties;
    $wrapper?: VsInputWrapperStyleSet;
}
```

> [!NOTE]
> `$wrapper` uses `VsInputWrapperStyleSet`. See the [VsInputWrapper README](../vs-input-wrapper/README.md) for details.

### StyleSet Example

```html live
<template>
    <vs-input
        v-model="value"
        label="Styled Input"
        :style-set="{
            borderRadius: '20px', height: '3rem',
            $input: { fontSize: '1rem' },
            $prepend: { backgroundColor: '#eee', color: '#1f2937', padding: '0 0.5rem' },
            $append: { backgroundColor: '#eee', color: '#1f2937', padding: '0 0.5rem' },
            $wrapper: { $label: { color: '#2563eb' } },
        }"
    >
        <template #prepend>
            <span>🔍</span>
        </template>
        <template #append>
            <span>Go</span>
        </template>
    </vs-input>
</template>
```

## Events

| Event               | Payload                    | Description                                                |
| ------------------- | -------------------------- | ---------------------------------------------------------- |
| `update:modelValue` | `string \| number \| null` | Emitted when the input value changes.                      |
| `update:changed`    | `boolean`                  | Emitted when the changed state updates.                    |
| `update:valid`      | `boolean`                  | Emitted when the validation state updates.                 |
| `change`            | -                          | Emitted after the value is committed.                      |
| `focus`             | `FocusEvent`               | Emitted when the input receives focus.                     |
| `blur`              | `FocusEvent`               | Emitted when the input loses focus.                        |
| `clear`             | `string \| number \| null` | Emitted with the previous value when the value is cleared. |

## Slots

| Slot       | Description                                          |
| ---------- | ---------------------------------------------------- |
| `label`    | Custom label content replacing the default label.    |
| `prepend`  | Content displayed to the left inside the input box.  |
| `append`   | Content displayed to the right inside the input box. |
| `messages` | Custom messages content below the input.             |

## Methods

| Method     | Parameters | Description                                                                                    |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `focus`    | -          | Focuses the input element.                                                                     |
| `blur`     | -          | Blurs the input element.                                                                       |
| `validate` | -          | Triggers validation and returns `Promise<boolean>`, resolving after pending async rules finish |
| `clear`    | -          | Clears the input value.                                                                        |
| `reset`    | -          | Resets the input value to its initial value.                                                   |
| `select`   | -          | Selects all text in the input element.                                                         |

## Accessibility

- Sets `aria-invalid` and `aria-describedby` on the input to reflect the current validation state.
- Sets `aria-required` on the input when the field is required.
- Gives the clear button an `aria-label` that describes its action.
- Removes the clear button from the tab order until the input has content.
