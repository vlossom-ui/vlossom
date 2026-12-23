> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useInputOption

**Available Version**: 2.0.0+

Provides option calculations for selection-based inputs. It extracts labels, values, and keys, and calculates how a selected value should be cleaned up against the current options. It never writes to the input value.

## Feature

- Calculates the cleaned value and the removed values with `sanitize`
- Supports both single-value and multiple-value selection via the `multiple` flag
- Delegates label/value extraction to `useOptionLabelValue`
- Compares values with deep equality

## Basic Usage

```html
<script setup>
import { ref } from 'vue';
import { useInputOption } from '@/composables';

const options = ref([{ label: 'Apple', value: 'apple' }, { label: 'Banana', value: 'banana' }]);
const optionLabel = ref('label');
const optionValue = ref('value');

const { getOptionLabel, getOptionValue, sanitize } = useInputOption(options, optionLabel, optionValue);

sanitize('apple'); // { value: 'apple', removed: [] }
sanitize('cherry'); // { value: null, removed: ['cherry'] }
</script>
```

## Args

| Arg           | Type           | Default       | Required | Description                                                                                      |
| ------------- | -------------- | ------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `options`     | `Ref<any[]>`   | —             | Yes      | The full list of available options.                                                              |
| `optionLabel` | `Ref<string>`  | —             | Yes      | Key path to extract the display label from an option object.                                     |
| `optionValue` | `Ref<string>`  | —             | Yes      | Key path to extract the value from an option object.                                             |
| `multiple`    | `Ref<boolean>` | `ref(false)`  | No       | When `true`, values are treated as arrays.                                                       |
| `emptyValue`  | `Ref<any>`     | `null` / `[]` | No       | The value used when no selected value is in options. Defaults to `[]` when `multiple` is `true`. |

## Types

```typescript
interface SanitizedOptionValue {
    value: any;
    removed: any[];
}
```

## Return Refs

| RefType              | Type                    | Description                                                                              |
| -------------------- | ----------------------- | ---------------------------------------------------------------------------------------- |
| `computedOptionKeys` | `ComputedRef<string[]>` | A unique render key for each option. Warns about duplicate option values in development. |

## Return Methods

| Method           | Parameters    | Description                                                                                                                              |
| ---------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `getOptionLabel` | `option: any` | Returns the display label string for a given option.                                                                                     |
| `getOptionValue` | `option: any` | Returns the value for a given option using `optionValue` key path.                                                                       |
| `isOptionValue`  | `value: any`  | Returns whether the value exists in the current options.                                                                                 |
| `sanitize`       | `value: any`  | Returns `{ value, removed }`: `value` cleaned up against the current options, and the values that were dropped. Pure; prints no warning. |

## Cautions

- Values are not cleaned up automatically when options change. Watch the options and pass the result of `sanitize` to `renormalize` of `useInput`.
- `null`, `undefined`, and `emptyValue` become `emptyValue` and are not reported as removed.
- When `multiple` is `true`, only values in options are kept. If none remain, the result is `emptyValue`.
- When `options` is empty, no value is removed because options may still be loading.
