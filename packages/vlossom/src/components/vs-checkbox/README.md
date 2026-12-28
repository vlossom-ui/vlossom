> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsCheckbox

A checkbox form input component supporting single and multiple selection modes, with an optional label and validation.

**Available Version**: 2.0.0+

## Feature

- Single checkbox or group selection via `VsCheckboxSet`
- `v-model` binding with support for custom `trueValue` / `falseValue`
- Multiple selection mode with array-based `v-model`
- Indeterminate state support
- Built-in validation with custom rules and required checks
- `beforeChange` hook for async confirmation before value changes

## Basic Usage

```html live
<template>
    <vs-checkbox v-model="checked" check-label="Accept Terms" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
const checked = ref(false);
</script>
```

### Checkbox Group (VsCheckboxSet)

```html live
<template>
    <vs-checkbox-set
        v-model="selectedFruits"
        label="Fruits"
        :options="['Apple', 'Banana', 'Cherry']"
    />
</template>

<script setup lang="ts">
import { ref } from 'vue';
const selectedFruits = ref([]);
</script>
```

### Disabled Options

Use `optionDisabled` to disable specific options.

```html live
<template>
    <vs-checkbox-set
        v-model="selectedFruits"
        label="Fruits"
        :options="['Apple', 'Banana', 'Cherry']"
        :option-disabled="(option) => option === 'Banana'"
    />
</template>

<script setup>
import { ref } from 'vue';
const selectedFruits = ref([]);
</script>
```

### With Validation

```html live
<template>
    <vs-checkbox v-model="agreed" check-label="I agree" required />
</template>
```

### Before Change Hook

```html live
<template>
    <vs-checkbox
        v-model="value"
        check-label="Confirm"
        :before-change="confirmChange"
    />
</template>

<script setup lang="ts">
import { ref } from 'vue';
const value = ref(false);

async function confirmChange(from, to) {
    return window.confirm(`Change from ${from} to ${to}?`);
}
</script>
```

## Props

### VsCheckbox Props

| Prop             | Type                                                                     | Default  | Required | Description                                                                        |
| ---------------- | ------------------------------------------------------------------------ | -------- | -------- | ---------------------------------------------------------------------------------- |
| `colorScheme`    | `ColorScheme`                                                            |          |          | Color scheme for the component                                                     |
| `styleSet`       | `string \| VsCheckboxStyleSet`                                           |          |          | Custom style set                                                                   |
| `width`          | `string \| number \| Breakpoints`                                        |          |          | Width of the component                                                             |
| `grid`           | `string \| number \| Breakpoints`                                        |          |          | Grid column span                                                                   |
| `beforeChange`   | `(from: any, to: any, optionValue?: any) => boolean \| Promise<boolean>` | `null`   |          | Hook called before the value changes. Return `false` or `Promise<false>` to cancel |
| `checked`        | `boolean`                                                                | `false`  |          | Initial checked state                                                              |
| `checkLabel`     | `string`                                                                 | `''`     |          | Label displayed next to the checkbox                                               |
| `disabled`       | `boolean`                                                                | `false`  |          | Disables the checkbox                                                              |
| `hidden`         | `boolean`                                                                | `false`  |          | Hides the component                                                                |
| `id`             | `string`                                                                 | `''`     |          | HTML id attribute                                                                  |
| `indeterminate`  | `boolean`                                                                | `false`  |          | Shows indeterminate state                                                          |
| `label`          | `string`                                                                 | `''`     |          | Field label                                                                        |
| `messages`       | `Message[]`                                                              | `[]`     |          | Validation messages                                                                |
| `modelValue`     | `any`                                                                    | `false`  |          | v-model value                                                                      |
| `multiple`       | `boolean`                                                                | `false`  |          | Enables multiple selection mode                                                    |
| `name`           | `string`                                                                 | `''`     |          | HTML name attribute                                                                |
| `noDefaultRules` | `boolean`                                                                | `false`  |          | Disables default validation rules                                                  |
| `noLabel`        | `boolean`                                                                | `false`  |          | Hides the label                                                                    |
| `noMessages`     | `boolean`                                                                | `false`  |          | Hides validation messages                                                          |
| `readonly`       | `boolean`                                                                | `false`  |          | Makes the checkbox read-only                                                       |
| `required`       | `boolean`                                                                | `false`  |          | Marks field as required                                                            |
| `rules`          | `Rule[]`                                                                 | `[]`     |          | Custom validation rules                                                            |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                                   | `'md'`   |          | Checkbox box size and label font size                                              |
| `state`          | `UIState`                                                                | `'idle'` |          | Validation state                                                                   |
| `trueValue`      | `any`                                                                    | `true`   |          | Value when checked                                                                 |
| `falseValue`     | `any`                                                                    | `false`  |          | Value when unchecked                                                               |
| `changed`        | `boolean`                                                                | `false`  |          | Read-only `v-model:changed` (output only). Externally set values are ignored.      |
| `valid`          | `boolean`                                                                | `false`  |          | Read-only `v-model:valid` (output only). Externally set values are ignored.        |

### VsCheckboxSet Props

| Prop             | Type                                                                     | Default   | Required | Description                                                                        |
| ---------------- | ------------------------------------------------------------------------ | --------- | -------- | ---------------------------------------------------------------------------------- |
| `colorScheme`    | `ColorScheme`                                                            |           |          | Color scheme for the component                                                     |
| `styleSet`       | `string \| VsCheckboxSetStyleSet`                                        |           |          | Custom style set                                                                   |
| `width`          | `string \| number \| Breakpoints`                                        |           |          | Width of the component                                                             |
| `grid`           | `string \| number \| Breakpoints`                                        |           |          | Grid column span                                                                   |
| `beforeChange`   | `(from: any, to: any, optionValue?: any) => boolean \| Promise<boolean>` | `null`    |          | Hook called before the value changes. Return `false` or `Promise<false>` to cancel |
| `disabled`       | `boolean`                                                                | `false`   |          | Disables all checkboxes in the set                                                 |
| `hidden`         | `boolean`                                                                | `false`   |          | Hides the component                                                                |
| `id`             | `string`                                                                 | `''`      |          | HTML id attribute                                                                  |
| `label`          | `string`                                                                 | `''`      |          | Field label                                                                        |
| `loading`        | `boolean`                                                                | `false`   |          | Shows a skeleton instead of checkboxes                                             |
| `max`            | `number \| null`                                                         | `null`    |          | Maximum number of selectable items                                                 |
| `messages`       | `Message[]`                                                              | `[]`      |          | Validation messages                                                                |
| `min`            | `number \| null`                                                         | `null`    |          | Minimum number of selectable items                                                 |
| `modelValue`     | `any[]`                                                                  | `[]`      |          | v-model binding (array of selected values)                                         |
| `name`           | `string`                                                                 | `''`      |          | HTML name attribute                                                                |
| `noDefaultRules` | `boolean`                                                                | `false`   |          | Disables default validation rules                                                  |
| `noLabel`        | `boolean`                                                                | `false`   |          | Hides the label                                                                    |
| `noMessages`     | `boolean`                                                                | `false`   |          | Hides validation messages                                                          |
| `options`        | `any[]`                                                                  | `[]`      |          | Array of options to display as checkboxes                                          |
| `optionDisabled` | `((option: any, index: number, options: any[]) => boolean) \| null`      | `null`    |          | Function that returns whether each option is disabled                              |
| `optionLabel`    | `string`                                                                 | `'label'` |          | Key to use as the label for each option                                            |
| `optionValue`    | `string`                                                                 | `'value'` |          | Key to use as the value for each option                                            |
| `readonly`       | `boolean`                                                                | `false`   |          | Makes all checkboxes read-only                                                     |
| `required`       | `boolean`                                                                | `false`   |          | Marks field as required                                                            |
| `rules`          | `Rule[]`                                                                 | `[]`      |          | Custom validation rules                                                            |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                                   | `'md'`    |          | Size propagated to each `VsCheckbox`                                               |
| `state`          | `UIState`                                                                | `'idle'`  |          | Validation state                                                                   |
| `vertical`       | `boolean`                                                                | `false`   |          | Arranges checkboxes vertically                                                     |
| `changed`        | `boolean`                                                                | `false`   |          | Read-only `v-model:changed` (output only). Externally set values are ignored.      |
| `valid`          | `boolean`                                                                | `false`   |          | Read-only `v-model:valid` (output only). Externally set values are ignored.        |

## Types

```typescript
interface VsCheckboxStyleSet extends CSSProperties {
    $checkboxCheckedColor?: string;
    $checkboxColor?: string;
    $checkboxSize?: string;
    $checkbox?: CSSProperties;
    $checkboxLabel?: CSSProperties;
    $wrapper?: VsInputWrapperStyleSet;
}

interface VsCheckboxSetStyleSet extends CSSProperties {
    $checkbox?: Omit<VsCheckboxStyleSet, '$wrapper'>;
    $skeleton?: VsSkeletonStyleSet;
    $wrapper?: VsInputWrapperStyleSet;
}
```

> [!NOTE]
> `$wrapper` uses `VsInputWrapperStyleSet`. See the [VsInputWrapper documentation](../vs-input-wrapper/README.md) for details. `$skeleton` uses [VsSkeletonStyleSet](../vs-skeleton/README.md#types).

### StyleSet Example

```html live
<template>
    <vs-checkbox
        v-model="checked"
        check-label="Custom Checkbox"
        :style-set="{
            $checkboxSize: '1.5rem',
            $checkboxColor: '#9ca3af',
            $checkboxCheckedColor: '#6200ea',
            $checkboxLabel: {
                fontSize: '1rem',
                fontWeight: '500',
            },
        }"
    />
</template>
```

## Events

| Event               | Payload               | Description                                                                  |
| ------------------- | --------------------- | ---------------------------------------------------------------------------- |
| `update:modelValue` | `any`                 | Emitted when the value changes                                               |
| `update:changed`    | `boolean`             | Emitted when changed state updates                                           |
| `update:valid`      | `boolean`             | Emitted when validation state updates                                        |
| `change`            | `any`                 | Emitted on value change                                                      |
| `focus`             | `FocusEvent`          | Emitted when the checkbox gains focus                                        |
| `blur`              | `FocusEvent`          | Emitted when the checkbox loses focus                                        |
| `toggle`            | `boolean, MouseEvent` | Emitted after toggling; payload is the new checked state and the mouse event |
| `clear`             | `any`                 | Emitted with the previous value when the value is cleared                    |

## Slots

| Slot          | Description                         |
| ------------- | ----------------------------------- |
| `default`     | —                                   |
| `label`       | Custom label content                |
| `check-label` | Custom content next to the checkbox |
| `messages`    | Custom validation message content   |

## Methods

### VsCheckbox

| Method     | Parameters | Description                                                                                    |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `clear`    | —          | Clears the checkbox value                                                                      |
| `reset`    | —          | Resets the checkbox value to its initial value                                                 |
| `validate` | —          | Triggers validation and returns `Promise<boolean>`, resolving after pending async rules finish |
| `focus`    | —          | Focuses the checkbox input element                                                             |
| `blur`     | —          | Blurs the checkbox input element                                                               |
| `toggle`   | —          | Toggles the checked state and returns whether the value changed                                |

### VsCheckboxSet

| Method     | Parameters | Description                                                                                    |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `clear`    | —          | Clears the selected values                                                                     |
| `reset`    | —          | Resets the selected values to their initial value                                              |
| `validate` | —          | Triggers validation and returns `Promise<boolean>`, resolving after pending async rules finish |
| `focus`    | —          | Focuses the first checkbox input not disabled by `optionDisabled`                              |
| `blur`     | —          | Blurs the focused checkbox input                                                               |

## Accessibility

- Sets `aria-invalid` on the checkbox input to report its validation state.
- Sets `aria-describedby` on the checkbox input to link it to its validation messages.
- Sets `aria-readonly` on the checkbox input when it is read-only.
- Sets `aria-required` on the checkbox input when it is required.
- Sets `aria-busy` on the `VsCheckboxSet` group wrapper while `loading` is true.

## Cautions

- If `modelValue` of `VsCheckboxSet` is set to values not present in `options` — either on mount or programmatically — the invalid values are removed and a console warning is printed.
- If `options` changes and some selected values are no longer present, the missing entries are removed and a console warning is printed.
- While `options` is empty, values are not checked against it, so values set before asynchronously loaded options arrive are kept. Once `options` is provided, missing values are cleaned up as described above. Use `loading` (or `disabled`) while options are loading if users should not interact with it. `loading` only affects display and interaction; it does not change when values are cleaned up.
    - An empty `options` cannot be told apart from options that are still loading. If `options` stays empty, the value is kept as is.
    - In the meantime, validation treats no option as selected, so `required` and `min` fail.
- With `multiple`, `checked` emits a new array with `trueValue` added instead of changing the bound array. When several inputs share one `v-model`, set the initial values in the bound array instead of using `checked`; only the last `checked` input is kept.
