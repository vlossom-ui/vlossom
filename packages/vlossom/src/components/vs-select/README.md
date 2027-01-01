> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsSelect

A dropdown select component supporting single and multiple selection with search, grouping, and validation.

**Available Version**: 2.0.0+

## Feature

- Single and multiple selection modes
- Built-in search with case-sensitive and regex options
- Option grouping via `groupBy` function
- Select-all checkbox for multiple mode
- Closable chip display for selected values in multiple mode
- Built-in validation support (required, min, max)
- Automatic virtual scrolling when there are more than 100 options (disable with `noVirtual`)
- Customizable option, selected option, and chip styles
- Custom option content that is also applied to the selected option in the trigger

## Basic Usage

```html live
<template>
    <vs-select v-model="selected" :options="options" label="Choose a fruit" />
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(null);
const options = ['Apple', 'Banana', 'Cherry'];
</script>
```

### Multiple Selection

```html live
<template>
    <vs-select v-model="selected" :options="options" multiple label="Choose fruits" />
</template>
```

### With Search

```html live
<template>
    <vs-select v-model="selected" :options="options" :search="true" label="Search and select" />
</template>
```

Search matches the option label by default. Use `search.extraKeys` to also match other fields of object options — useful when the `option` slot shows values that are not part of the label.

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        option-label="name"
        option-value="id"
        :search="{ extraKeys: ['email', 'profile.team'] }"
        label="Search by name, email, or team"
    >
        <template #option="{ option }">{{ option.name }} ({{ option.email }} / {{ option.profile.team }})</template>
    </vs-select>
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(null);
const options = [
    { id: 1, name: 'Alice', email: 'alice@vlossom.com', profile: { team: 'Design' } },
    { id: 2, name: 'Bob', email: 'bob@vlossom.com', profile: { team: 'Platform' } },
];
</script>
```

Keys accept dot paths (`'profile.team'`). When a key points at an object or array, every nested value inside it is searched. An option matches when its label or any listed key's value matches, so regex anchors like `^` and `$` apply to each field. Only the listed keys are searched, and `extraKeys` is ignored for primitive options.

### Focus Placeholder

Show a different placeholder while the select is focused or open. It falls back to `placeholder` otherwise.

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        placeholder="Select a fruit"
        focus-placeholder="Pick from the list below"
        label="Choose a fruit"
    />
</template>
```

### Object Options with Custom Labels

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        option-label="name"
        option-value="id"
        label="Choose a person"
    />
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(null);
const options = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
];
</script>
```

### Custom Option and Selected Option

The `option` slot content is also shown for the selected option in the trigger. Use the `selected-option` slot to show different content in the trigger; it takes precedence over the `option` slot. When either slot is used, chips in multiple mode grow to fit the slot content.

```html live
<template>
    <vs-select v-model="selected" :options="options" option-label="name" option-value="id" label="Choose a person">
        <template #option="{ label, option }">
            <span>{{ label }} ({{ option.email }})</span>
        </template>
        <template #selected-option="{ label }">
            <strong>{{ label }}</strong>
        </template>
    </vs-select>
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(1);
const options = [
    { id: 1, name: 'Alice', email: 'alice@example.com' },
    { id: 2, name: 'Bob', email: 'bob@example.com' },
];
</script>
```

### Without Default Chips

In multiple mode, each selected option is wrapped in a default chip. Use `noChip` to remove it, for example when the `option` or `selected-option` slot renders its own `vs-chip`. Without either slot, the labels are shown as comma-separated text. `collapseChips` still works with `noChip`, but `closableChips` has no effect because there is no default chip to close.

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        option-label="name"
        option-value="id"
        multiple
        collapse-chips
        no-chip
        label="Choose labels"
    >
        <template #option="{ label, option }">
            <vs-chip :color-scheme="option.color" size="xs" primary>{{ label }}</vs-chip>
        </template>
    </vs-select>
</template>

<script setup>
import { ref } from 'vue';
const selected = ref([1, 2]);
const options = [
    { id: 1, name: 'Bug', color: 'red' },
    { id: 2, name: 'Feature', color: 'blue' },
    { id: 3, name: 'Docs', color: 'green' },
];
</script>
```

### Custom Selection

Use the `selection` slot to render the whole selected value area of the trigger yourself, without chips. It takes precedence over the `selected-option` and `option` slots in the trigger. While nothing is selected, the placeholder is shown instead.

```html live
<template>
    <vs-select v-model="selected" :options="options" multiple label="Choose fruits">
        <template #selection="{ selectedOptions, clear }">
            <span>{{ selectedOptions.length }} selected</span>
            <button type="button" @click.stop="clear()">Reset</button>
        </template>
    </vs-select>
</template>

<script setup>
import { ref } from 'vue';
const selected = ref(['Apple', 'Banana']);
const options = ['Apple', 'Banana', 'Cherry'];
</script>
```

### Empty Options

When there is no option to show — because `options` is empty or the search keyword matches nothing — the dropdown shows a default empty UI. Use the `empty` slot to replace it.

```html live
<template>
    <vs-select v-model="selected" :options="[]" label="Choose a fruit">
        <template #empty>
            <p>No fruit is available yet.</p>
        </template>
    </vs-select>
</template>
```

### Before Change Hook

`beforeChange` runs before a user operation changes the value. Return `false`, or a promise that resolves to `false`, to cancel the change.

```html
<template>
    <vs-select v-model="selected" :options="options" :before-change="confirmChange" />
</template>

<script setup>
import { ref } from 'vue';

const selected = ref('Apple');
const options = ['Apple', 'Banana', 'Orange'];

function confirmChange(from, to, optionValue) {
    return window.confirm(`${from} → ${to}`);
}
</script>
```

## Props

| Prop               | Type                                                                | Default                   | Required | Description                                                                                         |
| ------------------ | ------------------------------------------------------------------- | ------------------------- | -------- | --------------------------------------------------------------------------------------------------- |
| `colorScheme`      | `string`                                                            | -                         | -        | Color scheme for the component                                                                      |
| `styleSet`         | `string \| VsSelectStyleSet`                                        | -                         | -        | Custom style set for the component                                                                  |
| `disabled`         | `boolean`                                                           | `false`                   | -        | Disables the select                                                                                 |
| `hidden`           | `boolean`                                                           | `false`                   | -        | Hides the component                                                                                 |
| `id`               | `string`                                                            | `''`                      | -        | HTML id attribute                                                                                   |
| `label`            | `string`                                                            | `''`                      | -        | Label text for the select                                                                           |
| `noLabel`          | `boolean`                                                           | `false`                   | -        | Hides the label                                                                                     |
| `noMessages`       | `boolean`                                                           | `false`                   | -        | Hides validation messages                                                                           |
| `required`         | `boolean`                                                           | `false`                   | -        | Marks the field as required                                                                         |
| `messages`         | `Message[]`                                                         | `[]`                      | -        | Validation messages                                                                                 |
| `name`             | `string`                                                            | `''`                      | -        | When set, each selected value gets a hidden input with this name for native form submission         |
| `noDefaultRules`   | `boolean`                                                           | `false`                   | -        | Disables built-in validation rules                                                                  |
| `placeholder`      | `string`                                                            | `''`                      | -        | Placeholder shown when no option is selected                                                        |
| `focusPlaceholder` | `string`                                                            | `''`                      | -        | Placeholder shown while the select is focused/open. Falls back to `placeholder` otherwise.          |
| `readonly`         | `boolean`                                                           | `false`                   | -        | Makes the select read-only                                                                          |
| `rules`            | `Rule[]`                                                            | `[]`                      | -        | Custom validation rules                                                                             |
| `state`            | `'idle' \| 'info' \| 'success' \| 'warning' \| 'error'`             | `'idle'`                  | -        | Validation state                                                                                    |
| `width`            | `string \| number \| Breakpoints`                                   | -                         | -        | Responsive width                                                                                    |
| `grid`             | `string \| number \| Breakpoints`                                   | -                         | -        | Grid column span                                                                                    |
| `options`          | `any[]`                                                             | `[]`                      | -        | Array of option values or objects                                                                   |
| `optionDisabled`   | `((option: any, index: number, options: any[]) => boolean) \| null` | `null`                    | -        | Function that returns whether each option is disabled                                               |
| `optionLabel`      | `string`                                                            | `''`                      | -        | Key name for the label when options are objects                                                     |
| `optionValue`      | `string`                                                            | `''`                      | -        | Key name for the value when options are objects                                                     |
| `groupBy`          | `(option: any, index: number) => string \| null`                    | `null`                    | -        | Function to group options by a string key                                                           |
| `groupOrder`       | `string[]`                                                          | `[]`                      | -        | Order of groups                                                                                     |
| `min`              | `number \| string`                                                  | `0`                       | -        | Minimum number of selections (multiple mode)                                                        |
| `max`              | `number \| string`                                                  | `Number.MAX_SAFE_INTEGER` | -        | Maximum number of selections (multiple mode)                                                        |
| `search`           | `boolean \| SearchOptions`                                          | `false`                   | -        | Enables built-in search                                                                             |
| `beforeChange`     | `(from, to, optionValue?) => boolean \| Promise<boolean>`           | `null`                    | -        | Hook called before a user operation changes the value. A falsy result cancels it                    |
| `closableChips`    | `boolean`                                                           | `false`                   | -        | Shows a close button on selected chips (hidden while disabled or readonly)                          |
| `collapseChips`    | `boolean`                                                           | `false`                   | -        | Collapses selected chips into a count display                                                       |
| `emptyValue`       | `any`                                                               | -                         | -        | Value used when nothing is selected. Defaults to `null` (`[]` in multiple mode)                     |
| `loading`          | `boolean`                                                           | `false`                   | -        | Shows a loading indicator in the trigger and prevents opening the options                           |
| `multiple`         | `boolean`                                                           | `false`                   | -        | Enables multiple selection mode                                                                     |
| `noChip`           | `boolean`                                                           | `false`                   | -        | Shows selected options without the default chips (multiple mode). `closableChips` has no effect     |
| `noClear`          | `boolean`                                                           | `false`                   | -        | Hides the clear button                                                                              |
| `noVirtual`        | `boolean`                                                           | `false`                   | -        | Disables automatic virtual scrolling of the options list                                            |
| `selectAll`        | `boolean`                                                           | `false`                   | -        | Shows a select-all checkbox (multiple mode)                                                         |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                              | `'md'`                    | -        | Trigger height, padding, font, border-radius, and the options dropdown (padding/font/border-radius) |
| `modelValue`       | `any`                                                               | `null`                    | -        | Selected value (v-model)                                                                            |
| `changed`          | `boolean`                                                           | `false`                   | -        | Read-only `v-model:changed` (output only). Externally set values are ignored.                       |
| `valid`            | `boolean`                                                           | `false`                   | -        | Read-only `v-model:valid` (output only). Externally set values are ignored.                         |

## Types

```typescript
interface VsSelectStyleSet extends CSSProperties {
    $wrapper?: VsInputWrapperStyleSet;
    $chip?: VsChipStyleSet;
    $loading?: VsLoadingStyleSet;
    $selectAllCheckbox?: VsCheckboxStyleSet;
    $options?: VsGroupedListStyleSet;
    $option?: CSSProperties & {
        $focused?: CSSProperties;
        $selected?: CSSProperties;
    };
}

interface SearchOptions {
    useRegex?: boolean;
    useCaseSensitive?: boolean;
    placeholder?: string;
    extraKeys?: string[];
}
```

> [!NOTE]
> `$wrapper` uses [VsInputWrapperStyleSet](../vs-input-wrapper/README.md#types), `$chip` uses [VsChipStyleSet](../vs-chip/README.md#types), `$selectAllCheckbox` uses [VsCheckboxStyleSet](../vs-checkbox/README.md#types), and `$options` uses [VsGroupedListStyleSet](../vs-grouped-list/README.md#types). The `$option.$focused` style is applied to the keyboard-focused option, and `$option.$selected` is applied to selected options. `$loading` uses [VsLoadingStyleSet](../vs-loading/README.md#types).

### StyleSet Example

```html live
<template>
    <vs-select
        v-model="selected"
        :options="options"
        :style-set="{
            $option: {
                padding: '0.5rem 1rem',
                $focused: { backgroundColor: '#eef2ff' },
                $selected: { backgroundColor: '#ede9fe', fontWeight: 'bold' },
            },
        }"
    />
</template>
```

## Events

| Event               | Payload      | Description                                                          |
| ------------------- | ------------ | -------------------------------------------------------------------- |
| `update:modelValue` | `any`        | Emitted when the selected value changes                              |
| `update:changed`    | `boolean`    | Emitted when the changed state updates                               |
| `update:valid`      | `boolean`    | Emitted when the validation state updates                            |
| `change`            | `any`        | Emitted when the selected value changes                              |
| `focus`             | `FocusEvent` | Emitted when the trigger receives focus                              |
| `blur`              | `FocusEvent` | Emitted when the trigger loses focus                                 |
| `click-option`      | `OptionItem` | Emitted when an option is clicked                                    |
| `open`              | -            | Emitted when the dropdown opens                                      |
| `close`             | -            | Emitted when the dropdown closes                                     |
| `clear`             | `any`        | Emitted with the previously selected value when the value is cleared |

## Slots

| Slot              | Description                                                                                                                                                                                                                                                                |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`           | Custom label content                                                                                                                                                                                                                                                       |
| `options-header`  | Custom content above the options list                                                                                                                                                                                                                                      |
| `options-footer`  | Custom content below the options list                                                                                                                                                                                                                                      |
| `group`           | Custom group header; receives group slot props                                                                                                                                                                                                                             |
| `option`          | Custom option content; receives `{ id, option, label, value, index, disabled, group, groupIndex, groupedIndex, selected }`. Also used for the selected option in the trigger unless `selected-option` is provided                                                          |
| `selected-option` | Custom content for each selected option in the trigger (inside each chip in multiple mode, unless `noChip` is set); receives `{ id, option, label, value, index, disabled, selected }`. Takes precedence over `option`                                                     |
| `selection`       | Custom content for the whole selected value area of the trigger, without chips; receives `{ selectedOptions, multiple, disabled, readonly, deselect, clear }`. Shown only while something is selected. Takes precedence over `selected-option` and `option` in the trigger |
| `empty`           | Custom content shown when there is no option to display                                                                                                                                                                                                                    |
| `messages`        | Custom validation messages                                                                                                                                                                                                                                                 |

## Methods

| Method         | Parameters | Description                                                                                    |
| -------------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `focus`        | -          | Focuses the select trigger. Does nothing when disabled                                         |
| `blur`         | -          | Blurs the select trigger                                                                       |
| `openOptions`  | -          | Opens the options dropdown                                                                     |
| `closeOptions` | -          | Closes the options dropdown                                                                    |
| `validate`     | -          | Triggers validation and returns `Promise<boolean>`, resolving after pending async rules finish |
| `clear`        | -          | Clears the selected value                                                                      |
| `reset`        | -          | Resets the selected value to its initial value                                                 |

## Accessibility

- The trigger gets `role="combobox"`.
- The trigger gets `aria-haspopup="listbox"`.
- The trigger sets `aria-expanded` to reflect whether the dropdown is open.
- The trigger sets `aria-controls` to point to the options list.
- The trigger sets `aria-activedescendant` to point to the keyboard-focused option.
- The trigger sets `aria-labelledby` to point to the field label when a label is shown.
- The trigger sets `aria-disabled` when the select is disabled.
- The trigger sets `aria-invalid` and `aria-describedby` based on the validation state.
- The trigger sets `aria-busy` while `loading` is true.
- The clear button gets an `aria-label`.
- The options popup gets `role="listbox"`.
- The options popup sets `aria-multiselectable` when `multiple` is true.
- Each option gets `role="option"`.
- Each option sets `aria-selected` to reflect whether it is selected.
- Each option sets `aria-disabled` when the option is disabled.
- Arrow Up and Arrow Down move the keyboard focus between options, and open the dropdown when it is closed.
- Home and End move the keyboard focus to the first and last option.
- Enter and Space select the keyboard-focused option, or open the dropdown when it is closed.
- Tab closes the open dropdown.
- Escape closes the open dropdown.

## Cautions

- If `modelValue` is set to a value not present in `options` — either on mount or programmatically — the invalid value is reset to `emptyValue` (single) or the invalid entries are removed (multiple; `emptyValue` if none remain), and a console warning is printed.
- If `options` changes and the current `modelValue` is no longer present, the value is reset to `emptyValue` (single) or the missing entries are removed (multiple; `emptyValue` if none remain), and a console warning is printed.
- While `options` is empty, values are not checked against it, so values set before asynchronously loaded options arrive are kept. Once `options` is provided, missing values are cleaned up as described above. Use `loading` (or `disabled`) while options are loading if users should not interact with it. `loading` only affects display and interaction; it does not change when values are cleaned up.
    - An empty `options` cannot be told apart from options that are still loading. If `options` stays empty, the value is kept as is.
    - In the meantime, validation treats no option as selected, so `required` and `min` fail.
- If an option has the same value as `emptyValue`, that value selects the option. `required` passes whenever an option is selected, including options such as `''` or `0`.
- Clicking anywhere in the trigger toggles the options, including clicks inside the `selection` and `selected-option` slots. Use `@click.stop` on interactive elements in those slots.
- In the `selection` slot, `selectedOptions` items have the same shape as the `selected-option` slot props. `disabled` and `readonly` are the effective states, including those inherited from `vs-form`; use them to hide controls such as close buttons. `deselect(id)` and `clear()` do nothing while the select is disabled, readonly, or loading. `clear()` still works with `noClear`, which only hides the clear button.
- `beforeChange` runs when a user selects or deselects an option, closes a chip, uses select-all, or clicks the clear button (including `deselect` and `clear` of the `selection` slot). `optionValue` is the value of the option for a single option, and `undefined` for select-all and clear. The `clear()`/`reset()` methods and external `modelValue` changes skip it.
