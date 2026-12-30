> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useValueMatcher

**Available Version**: 2.0.0+

Manages toggle-style value matching for checkbox and switch components, supporting both single-value and multiple-value (array) modes with configurable `trueValue` and `falseValue`.

## Feature

- Determines whether the input value matches `trueValue` in both single and multiple (array) modes
- Provides helpers to get, update, and clear the value in a way consistent with the current mode
- Supports deep equality comparison via `objectUtil.isEqual`

## Basic Usage

```html
<template>
    <input
        type="checkbox"
        :checked="isMatched(inputValue)"
        @change="toggle"
    />
</template>

<script setup>
import { ref } from 'vue';
import { useValueMatcher } from '@/composables';

const multiple = ref(false);
const inputValue = ref(false);
const trueValue = ref(true);
const falseValue = ref(false);

const { isMatched, getUpdatedValue, getClearedValue } = useValueMatcher(multiple, trueValue, falseValue);

function toggle(e) {
    inputValue.value = getUpdatedValue(inputValue.value, e.target.checked);
}
</script>
```

## Args

| Arg          | Type           | Default | Required | Description                                                                     |
| ------------ | -------------- | ------- | -------- | ------------------------------------------------------------------------------- |
| `multiple`   | `Ref<boolean>` | —       | Yes      | When `true`, the value is treated as an array and `trueValue` is added/removed. |
| `trueValue`  | `Ref<any>`     | —       | Yes      | The value representing the "checked" / "on" state.                              |
| `falseValue` | `Ref<any>`     | —       | Yes      | The value representing the "unchecked" / "off" state.                           |

## Types

No additional exported types.

## Return Methods

| Method               | Parameters                      | Description                                                                                                                                  |
| -------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `isMatched`          | `value: any`                    | Returns `true` when `value` equals `trueValue` (single) or contains it (multiple).                                                           |
| `getNormalizedValue` | `value: any`                    | Returns a value valid for the mode: an empty array if `value` is not an array (multiple), or `falseValue` if it is not `trueValue` (single). |
| `getUpdatedValue`    | `value: any, isTruthy: boolean` | Returns the next value based on `value`: the array with `trueValue` added/removed (multiple), or `trueValue`/`falseValue` (single).          |
| `getClearedValue`    | —                               | Returns the cleared value: an empty array (multiple) or `falseValue` (single).                                                               |

## Cautions

- It only calculates values and never writes them; apply the returned value yourself. In multiple mode, a value that is not an array is treated as an empty array.
- Deep equality (`objectUtil.isEqual`) is used for all comparisons, so object-type `trueValue` / `falseValue` are supported.
