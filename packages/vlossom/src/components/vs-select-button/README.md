> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsSelectButton

A form input component that shows options as a connected button group. The selected options show a different background and text color.

**Available Version**: 2.4.0+

## Feature

- Single selection and multiple selection (`multiple`) in one component
- A selection animation on the selected options
- `allowEmpty` to clear the single selection when you click the selected option again
- Per-option disabled state with `optionDisabled`
- Built-in validation with `required`, `min`, `max`, and custom rules, and support for `VsForm`

## Basic Usage

```html live
<template>
    <vs-select-button v-model="view" label="View" :options="['Day', 'Week', 'Month']" />
</template>

<script setup>
import { ref } from 'vue';
const view = ref('Week');
</script>
```

### Multiple Selection

Set `multiple` to select more than one option. The `v-model` value is an array. Each click toggles one option.

```html live
<template>
    <vs-select-button v-model="styles" label="Text Style" :options="['Bold', 'Italic', 'Underline']" multiple />
</template>

<script setup>
import { ref } from 'vue';
const styles = ref(['Bold']);
</script>
```

### Allow Empty

In single selection, you cannot clear the value with a click by default. Set `allowEmpty` to clear the value when you click the selected option again.

```html live
<template>
    <vs-select-button v-model="filter" label="Filter" :options="['Open', 'Closed']" allow-empty />
</template>

<script setup>
import { ref } from 'vue';
const filter = ref(null);
</script>
```

### Disabled Options

Use `optionDisabled` to disable specific options. Keyboard navigation skips disabled options.

```html live
<template>
    <vs-select-button
        v-model="plan"
        label="Plan"
        :options="plans"
        option-label="label"
        option-value="value"
        :option-disabled="(option) => option.soldOut"
    />
</template>

<script setup>
import { ref } from 'vue';
const plan = ref('basic');
const plans = [
    { label: 'Basic', value: 'basic', soldOut: false },
    { label: 'Pro', value: 'pro', soldOut: true },
    { label: 'Team', value: 'team', soldOut: false },
];
</script>
```

### Primary

Set `primary` to fill the selected options with the primary color.

```html live
<template>
    <vs-select-button v-model="size" label="Size" :options="['S', 'M', 'L', 'XL']" primary />
</template>

<script setup>
import { ref } from 'vue';
const size = ref('M');
</script>
```

### Vertical

Set `vertical` to stack the options. In single selection, the browser's native radio group still moves the selection with the up and down arrow keys.

```html live
<template>
    <vs-select-button v-model="sort" label="Sort" :options="['Newest', 'Oldest', 'Popular']" vertical />
</template>

<script setup>
import { ref } from 'vue';
const sort = ref('Newest');
</script>
```

### Full Width

Set `width` to fill a fixed width. Set `responsive` to fill the available width when the viewport is narrower than 768px. In both cases, the options share the width equally.

```html live
<template>
    <vs-select-button v-model="period" label="Period" :options="['1D', '1W', '1M', '1Y']" width="100%" />
    <vs-select-button v-model="period" label="Responsive" :options="['1D', '1W', '1M', '1Y']" responsive />
</template>

<script setup>
import { ref } from 'vue';
const period = ref('1W');
</script>
```

### With Validation

`required` works in single and multiple selection. `min` and `max` work only in multiple selection.

```html live
<template>
    <vs-select-button v-model="delivery" label="Delivery" :options="['Standard', 'Express']" required />
    <vs-select-button
        v-model="toppings"
        label="Toppings (2 to 3)"
        :options="['Cheese', 'Olive', 'Onion', 'Pepper', 'Bacon']"
        multiple
        :min="2"
        :max="3"
    />
</template>

<script setup>
import { ref } from 'vue';
const delivery = ref(null);
const toppings = ref([]);
</script>
```

### Error State

Set `state` to show a state color on the group border. When a validation rule fails, the group border also shows the error color.

```html live
<template>
    <vs-select-button v-model="answer" label="Answer" :options="['Yes', 'No']" state="error" />
</template>

<script setup>
import { ref } from 'vue';
const answer = ref(null);
</script>
```

### Custom Option Content

Use the `option` slot to change the content of each option. When you use the `option` slot, each option gets its label as `aria-label`. Thus an option that shows only an icon still has an accessible name.

```html live
<template>
    <vs-select-button
        v-model="align"
        label="Text Align"
        :options="aligns"
        option-label="label"
        option-value="value"
    >
        <template #option="{ option }">
            <span aria-hidden="true">{{ option.icon }}</span>
        </template>
    </vs-select-button>
</template>

<script setup>
import { ref } from 'vue';
const align = ref('left');
const aligns = [
    { label: 'Align left', value: 'left', icon: '⇤' },
    { label: 'Align center', value: 'center', icon: '↔' },
    { label: 'Align right', value: 'right', icon: '⇥' },
];
</script>
```

## Props

| Prop             | Type                                                                | Default                   | Required | Description                                                                                                         |
| ---------------- | ------------------------------------------------------------------- | ------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| `colorScheme`    | `ColorScheme`                                                       |                           |          | Color scheme for the component                                                                                      |
| `styleSet`       | `string \| VsSelectButtonStyleSet`                                  |                           |          | Custom style set                                                                                                    |
| `width`          | `string \| number \| Breakpoints`                                   |                           |          | Width of the component. When set, the options share the width equally                                               |
| `grid`           | `string \| number \| Breakpoints`                                   |                           |          | Grid column span                                                                                                    |
| `allowEmpty`     | `boolean`                                                           | `false`                   |          | In single selection, a click on the selected option clears the value                                                |
| `beforeChange`   | `(from, to, optionValue?) => boolean \| Promise<boolean>`           | `null`                    |          | Hook called before a user operation changes the value. A falsy result cancels it                                    |
| `disabled`       | `boolean`                                                           | `false`                   |          | Disables all options                                                                                                |
| `hidden`         | `boolean`                                                           | `false`                   |          | Hides the component                                                                                                 |
| `id`             | `string`                                                            | `''`                      |          | HTML id attribute                                                                                                   |
| `label`          | `string`                                                            | `''`                      |          | Field label                                                                                                         |
| `loading`        | `boolean`                                                           | `false`                   |          | Shows a skeleton pill per option instead of the options                                                             |
| `max`            | `number \| string`                                                  | `Number.MAX_SAFE_INTEGER` |          | Maximum number of selected options. Works only in multiple selection. Once reached, unselected options are disabled |
| `messages`       | `Message[]`                                                         | `[]`                      |          | Validation messages                                                                                                 |
| `min`            | `number \| string`                                                  | `0`                       |          | Minimum number of selected options. Works only in multiple selection                                                |
| `modelValue`     | `any`                                                               | `null`                    |          | v-model value. One option value in single selection, an array of option values in `multiple` mode                   |
| `multiple`       | `boolean`                                                           | `false`                   |          | Enables multiple selection                                                                                          |
| `name`           | `string`                                                            | `''`                      |          | When set, each selected value gets a hidden input with this name for native form submission                         |
| `noDefaultRules` | `boolean`                                                           | `false`                   |          | Disables default validation rules                                                                                   |
| `noLabel`        | `boolean`                                                           | `false`                   |          | Hides the label                                                                                                     |
| `noMessages`     | `boolean`                                                           | `false`                   |          | Hides validation messages                                                                                           |
| `options`        | `any[]`                                                             | `[]`                      |          | Array of options to show as buttons                                                                                 |
| `optionDisabled` | `((option: any, index: number, options: any[]) => boolean) \| null` | `null`                    |          | Function that returns whether each option is disabled                                                               |
| `optionLabel`    | `string`                                                            | `''`                      |          | Key to use as the label of each object option                                                                       |
| `optionValue`    | `string`                                                            | `''`                      |          | Key to use as the value of each object option                                                                       |
| `primary`        | `boolean`                                                           | `false`                   |          | Fills the selected options with the primary color                                                                   |
| `readonly`       | `boolean`                                                           | `false`                   |          | Blocks value changes. The options keep their normal look                                                            |
| `required`       | `boolean`                                                           | `false`                   |          | Marks field as required                                                                                             |
| `responsive`     | `boolean`                                                           | `false`                   |          | Fills the available width when the viewport is narrower than 768px                                                  |
| `rules`          | `Rule[]`                                                            | `[]`                      |          | Custom validation rules                                                                                             |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                              | `'md'`                    |          | Height, padding, and font size of the options                                                                       |
| `state`          | `UIState`                                                           | `'idle'`                  |          | Validation state. The group border shows the state color                                                            |
| `vertical`       | `boolean`                                                           | `false`                   |          | Stacks the options vertically                                                                                       |
| `changed`        | `boolean`                                                           | `false`                   |          | Read-only `v-model:changed` (output only). Externally set values are ignored.                                       |
| `valid`          | `boolean`                                                           | `false`                   |          | Read-only `v-model:valid` (output only). Externally set values are ignored.                                         |

## Types

```typescript
interface VsSelectButtonStyleSet extends CSSProperties {
    $item?: CSSProperties & {
        $selected?: CSSProperties;
    };
    $skeleton?: VsSkeletonStyleSet;
    $wrapper?: VsInputWrapperStyleSet;
}
```

> [!NOTE]
> The root properties apply to the group that holds the options. `$item` applies to each option (the `label` that wraps the native input). `$item.$selected` applies to the selected options. `$skeleton` uses [VsSkeletonStyleSet](../vs-skeleton/README.md#types). `$wrapper` uses `VsInputWrapperStyleSet`. See the [VsInputWrapper documentation](../vs-input-wrapper/README.md) for details.

### StyleSet Example

This example uses the StyleSet to show each selected option as a floating pill.

```html live
<template>
    <vs-select-button
        v-model="theme"
        label="Theme"
        :options="['Light', 'Dark', 'System']"
        :style-set="{
            padding: '3px',
            backgroundColor: '#f1f5f9',
            $item: {
                borderRadius: '0.375rem',
                $selected: {
                    backgroundColor: '#ffffff',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.12)',
                    color: '#0f172a',
                },
            },
        }"
    />
</template>

<script setup>
import { ref } from 'vue';
const theme = ref('System');
</script>
```

## Events

| Event               | Payload           | Description                                                                 |
| ------------------- | ----------------- | --------------------------------------------------------------------------- |
| `update:modelValue` | `any`             | Emitted when the value changes                                              |
| `update:changed`    | `boolean`         | Emitted when the changed state updates                                      |
| `update:valid`      | `boolean`         | Emitted when the validation state updates                                   |
| `change`            | `any`             | Emitted on value change                                                     |
| `focus`             | `any, FocusEvent` | Emitted when an option gets focus. The payload is the option and the event  |
| `blur`              | `any, FocusEvent` | Emitted when an option loses focus. The payload is the option and the event |
| `clear`             | `any`             | Emitted with the previous value when the value is cleared                   |

## Slots

| Slot       | Description                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------------- |
| `label`    | Custom label content                                                                            |
| `option`   | Custom option content. Receives `{ option: any, value: any, label: string, selected: boolean }` |
| `messages` | Custom validation message content                                                               |

## Methods

| Method     | Parameters | Description                                                                                    |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `clear`    | —          | Clears the value. The value becomes `null` in single selection and `[]` in multiple selection  |
| `reset`    | —          | Resets the value to its initial value                                                          |
| `validate` | —          | Triggers validation and returns `Promise<boolean>`, resolving after pending async rules finish |
| `focus`    | —          | Focuses the selected option. If no option is selected, it focuses the first enabled option     |
| `blur`     | —          | Removes focus from the focused option                                                          |

## Accessibility

- Each option renders as a native `<input type="radio">` (single selection) or `<input type="checkbox">` (`multiple`), so the browser exposes the native role and checked state.
- When the `option` slot is used, each option gets an `aria-label` set to the option label.
- The group gets `role="radiogroup"` in single selection and `role="group"` in multiple selection; the role is omitted while `loading`.
- The wrapper sets `aria-busy` while `loading` is true.
- The group uses a roving `tabindex`, so only one option (the selected option, or the first enabled option) is a Tab stop.
- Arrow Left and Arrow Right move the focus between options (Arrow Up and Arrow Down when `vertical`), wrapping around and skipping disabled options.
- Home and End move the focus to the first and last enabled option.
- Space selects the focused option.

## Caution

- Each option is a native `<input type="radio">` (single selection) or `<input type="checkbox">` (`multiple`), visually hidden inside a `label`. The browser exposes the native `radio`/`checkbox` role and checked state, so there is no explicit `role` or `aria-checked`/`aria-pressed` on the option.
- Single selection groups the options with a shared, internally generated `name` for native form semantics. This internal name is separate from the `name` prop, which only names the hidden form-submission input.
- Both single and multiple selection use the same keyboard model: the group has one Tab stop, which lands on the selected option (or the first enabled option if none is selected). Arrow Left/Right moves focus between options (Arrow Up/Down when `vertical`), wrapping from the last option to the first and back, skipping disabled options. Home and End move focus to the first and last enabled option. In single selection, moving with these keys also selects the option. In multiple selection they only move focus, and Space toggles the focused option. The `focus()` method never changes the value.
- `readonly` blocks value changes by click and keyboard. Because native inputs do not support `readonly` for radio/checkbox, the component prevents the native click and keeps the checked state equal to the value. The options can still get focus.
- When the options do not fit in the width, the group scrolls horizontally. The options do not wrap.
- `allowEmpty` has no effect in multiple selection, because each click always toggles one option.
- In single selection without `allowEmpty`, a click cannot clear the value. `clear()` and `VsForm` clear still set the value to `null`.
- If `modelValue` has a value that is not in `options`, the component removes the value and prints a console warning. In single selection, the value becomes `null`. The same cleanup occurs when `options` changes.
- While `options` is empty, the component does not check the value against `options`. Thus a value that you set before options load asynchronously stays. Use `loading` (or `disabled`) while options load. In the meantime, validation treats no option as selected, so `required` and `min` fail.
