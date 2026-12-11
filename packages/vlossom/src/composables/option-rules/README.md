> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useOptionRules

**Available Version**: 2.4.0+

Returns validation rules for inputs that pick values from `options` — required, and max/min selection count for multiple selection.

## Feature

- `requiredCheck` — fails when required is true and nothing in `options` is selected
- `maxCheck` / `minCheck` — fail when the multiple selection count is above `max` or below `min`; always pass in single selection
- Counts only values that are in `options`, so stale values left while options are loading are not counted
- `defaultRules` — the rules above that are actually configured, in required, max, min order

## Basic Usage

```html
<script setup>
import { ref } from 'vue';
import { useInputOption, useOptionRules } from '@/composables';

const inputValue = ref([]);
const options = ref(['A', 'B', 'C']);
const required = ref(true);
const multiple = ref(true);
const max = ref(2);
const min = ref(1);

const { isOptionValue } = useInputOption(inputValue, options, ref(''), ref(''), multiple);
const { defaultRules } = useOptionRules(required, isOptionValue, multiple, max, min);
</script>
```

## Args

| Arg             | Type                      | Default                        | Required | Description                                    |
| --------------- | ------------------------- | ------------------------------ | -------- | ---------------------------------------------- |
| `required`      | `Ref<boolean>`            | —                              | Yes      | Whether at least one option must be selected   |
| `isOptionValue` | `(value: any) => boolean` | —                              | Yes      | Returns whether a value is in `options`        |
| `multiple`      | `Ref<boolean>`            | `ref(false)`                   | No       | Whether the value is an array of selections    |
| `max`           | `Ref<number \| string>`   | `ref(Number.MAX_SAFE_INTEGER)` | No       | Maximum selection count for multiple selection |
| `min`           | `Ref<number \| string>`   | `ref(0)`                       | No       | Minimum selection count for multiple selection |

## Types

No additional exported types.

## Return Refs

| RefType        | Type                       | Description                                                                                                                       |
| -------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `defaultRules` | `ComputedRef<Rule<any>[]>` | Rules to pass to `useInput`. Includes `requiredCheck` when required, and `maxCheck`/`minCheck` when multiple and the limit is set |

## Return Methods

| Method          | Parameters   | Description                                                                    |
| --------------- | ------------ | ------------------------------------------------------------------------------ |
| `requiredCheck` | `value: any` | Returns an error message when required is true and no option value is selected |
| `maxCheck`      | `value: any` | Returns an error message when the multiple selection count exceeds `max`       |
| `minCheck`      | `value: any` | Returns an error message when the multiple selection count is below `min`      |
