> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsFileInput

An input-style file selector component that opens a file dialog on click or keyboard (Enter/Space) and displays selected files as chips.

**Available Version**: 2.1.0+

## Feature

- Single and multiple file selection modes
- Folder selection mode (`webkitdirectory`)
- Displays selected files as chips with a close button
- `collapseChips` to collapse chips when many files are selected
- File dialog triggered by click
- Built-in validation support (required, file type, min/max file count)
- Customizable prepend icon via `prepend` slot

## Basic Usage

```html live
<template>
    <vs-file-input v-model="files" label="Attachment" placeholder="Select a file" />
</template>

<script setup>
import { ref } from 'vue';
const files = ref([]);
</script>
```

### Multiple File Selection

```html live
<template>
    <vs-file-input v-model="files" multiple label="Attachments" placeholder="Select files" />
</template>
```

### File Type Restriction

```html live
<template>
    <!-- Images only -->
    <vs-file-input v-model="files" accept="image/*" label="Image" />

    <!-- PDF only -->
    <vs-file-input v-model="files" accept=".pdf" label="PDF" />
</template>
```

### Collapse Chips

```html live
<template>
    <vs-file-input v-model="files" multiple collapse-chips label="Attachments" />
</template>
```

### Form Integration

```html live
<template>
    <vs-form ref="formRef" :row-gap="8">
        <vs-file-input v-model="files" label="Required File" required />
        <vs-responsive :grid="12">
            <vs-button @click="formRef.validate()">Submit</vs-button>
        </vs-responsive>
    </vs-form>
</template>
```

## Props

| Prop             | Type                                                    | Default  | Required | Description                                                                   |
| ---------------- | ------------------------------------------------------- | -------- | -------- | ----------------------------------------------------------------------------- |
| `colorScheme`    | `string`                                                | -        | -        | Color scheme for the component                                                |
| `styleSet`       | `string \| VsFileInputStyleSet`                         | -        | -        | Custom style set for the component                                            |
| `disabled`       | `boolean`                                               | `false`  | -        | Disables the component                                                        |
| `hidden`         | `boolean`                                               | `false`  | -        | Hides the component                                                           |
| `id`             | `string`                                                | `''`     | -        | HTML id attribute                                                             |
| `label`          | `string`                                                | `''`     | -        | Label text                                                                    |
| `noLabel`        | `boolean`                                               | `false`  | -        | Hides the label                                                               |
| `noMessages`     | `boolean`                                               | `false`  | -        | Hides validation messages                                                     |
| `required`       | `boolean`                                               | `false`  | -        | Marks the field as required                                                   |
| `messages`       | `Message[]`                                             | `[]`     | -        | Validation messages                                                           |
| `name`           | `string`                                                | `''`     | -        | HTML name attribute                                                           |
| `noDefaultRules` | `boolean`                                               | `false`  | -        | Disables built-in validation rules                                            |
| `placeholder`    | `string`                                                | `''`     | -        | Placeholder shown when no file is selected                                    |
| `readonly`       | `boolean`                                               | `false`  | -        | Makes the component read-only                                                 |
| `rules`          | `Rule[]`                                                | `[]`     | -        | Custom validation rules                                                       |
| `state`          | `'idle' \| 'info' \| 'success' \| 'warning' \| 'error'` | `'idle'` | -        | Validation state                                                              |
| `width`          | `string \| number \| Breakpoints`                       | -        | -        | Responsive width                                                              |
| `grid`           | `string \| number \| Breakpoints`                       | -        | -        | Grid column span                                                              |
| `accept`         | `string`                                                | `''`     | -        | Accepted file types (native accept attribute)                                 |
| `max`            | `number \| string`                                      | -        | -        | Maximum number of files                                                       |
| `min`            | `number \| string`                                      | -        | -        | Minimum number of files                                                       |
| `collapseChips`  | `boolean`                                               | `false`  | -        | Show only the first chip and abbreviate the rest as +N                        |
| `directory`      | `boolean`                                               | `false`  | -        | Enables folder selection mode (webkitdirectory)                               |
| `multiple`       | `boolean`                                               | `false`  | -        | Allows multiple file selection                                                |
| `noClear`        | `boolean`                                               | `false`  | -        | Hides the clear-all button                                                    |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                  | `'md'`   | -        | Component size                                                                |
| `modelValue`     | `File[]`                                                | `[]`     | -        | Selected files (v-model). See [Caution](#caution).                            |
| `changed`        | `boolean`                                               | `false`  | -        | Read-only `v-model:changed` (output only). Externally set values are ignored. |
| `valid`          | `boolean`                                               | `false`  | -        | Read-only `v-model:valid` (output only). Externally set values are ignored.   |

## Types

```typescript
interface VsFileInputStyleSet extends CSSProperties {
    $prepend?: CSSProperties;
    $append?: CSSProperties;
    $chip?: VsChipStyleSet;
    $wrapper?: VsInputWrapperStyleSet;
}
```

> [!NOTE]
> `$wrapper` uses [VsInputWrapperStyleSet](../vs-input-wrapper/README.md#types) and `$chip` uses [VsChipStyleSet](../vs-chip/README.md#types).

### StyleSet Example

```html live
<template>
    <vs-file-input
        v-model="files"
        label="Attachment"
        :style-set="{ $chip: { backgroundColor: '#e0f2fe' } }"
    />
</template>
```

## Events

| Event               | Payload      | Description                                                |
| ------------------- | ------------ | ---------------------------------------------------------- |
| `update:modelValue` | `File[]`     | Emitted when the selected files change                     |
| `update:changed`    | `boolean`    | Emitted when the changed state updates                     |
| `update:valid`      | `boolean`    | Emitted when the validation state updates                  |
| `change`            | `File[]`     | Emitted when files change via user interaction             |
| `focus`             | `FocusEvent` | Emitted when the component receives focus                  |
| `blur`              | `FocusEvent` | Emitted when the component loses focus                     |
| `clear`             | `File[]`     | Emitted with the previous files when all files are cleared |

## Slots

| Slot       | Description                                             |
| ---------- | ------------------------------------------------------- |
| `label`    | Custom label content                                    |
| `prepend`  | Custom prepend content (replaces the default clip icon) |
| `append`   | Custom append content                                   |
| `messages` | Custom validation messages                              |

## Methods

| Method     | Parameters | Description                                                                                    |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `focus`    | -          | Focuses the component                                                                          |
| `blur`     | -          | Blurs the component                                                                            |
| `validate` | -          | Triggers validation and returns `Promise<boolean>`, resolving after pending async rules finish |
| `clear`    | -          | Clears all selected files                                                                      |
| `reset`    | -          | Resets selected files to the initial value                                                     |

## Accessibility

- Sets `aria-invalid` and `aria-describedby` on the component container to reflect the current validation state.
- Sets `aria-required` on the native file input when the field is required.
- Makes the container focusable with `tabindex="0"`, and sets `tabindex="-1"` when the component is disabled.
- Sets `tabindex="-1"` on the native file input itself, so only the container is a Tab stop.
- Opens the file dialog when the user presses Enter or Space while the container has focus.
- Gives the clear button an `aria-label` that describes its action.

## Caution

Writing a non-empty `File[]` to `v-model` updates the Vlossom UI and validation, but the browser does not allow injecting `File` objects into the native `<input type="file">` — those files are not included in a native form submit. Writing `[]` (clear) does propagate.
