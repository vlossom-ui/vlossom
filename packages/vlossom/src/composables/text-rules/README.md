> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useTextRules

**Available Version**: 2.4.0+

Returns validation rules for text inputs — required, and max/min text length.

## Feature

- `requiredCheck` — fails when required is true and the value is empty
- `maxCheck` / `minCheck` — fail when the text length is above `max` or below `min`
- Treats empty values (decided by `isEmpty`) as a zero-length string, whatever the input's empty value is
- `defaultRules` — the rules above that are actually configured, in required, max, min order

## Basic Usage

```html
<script setup>
import { ref } from 'vue';
import { useTextRules } from '@/composables';

const required = ref(true);
const max = ref(100);
const min = ref(10);

const { defaultRules } = useTextRules(required, max, min, (v) => v === null || v === '');
</script>
```

## Args

| Arg        | Type                    | Default | Required | Description                      |
| ---------- | ----------------------- | ------- | -------- | -------------------------------- |
| `required` | `Ref<boolean>`          | —       | Yes      | Whether a value is required      |
| `max`      | `Ref<number \| string>` | —       | Yes      | Maximum text length              |
| `min`      | `Ref<number \| string>` | —       | Yes      | Minimum text length              |
| `isEmpty`  | `(v: T) => boolean`     | —       | Yes      | Returns whether a value is empty |

## Types

No additional exported types.

## Return Refs

| RefType        | Type                     | Description                                                                                                                             |
| -------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultRules` | `ComputedRef<Rule<T>[]>` | Rules to pass to `useInput`. Includes `requiredCheck` when required, `maxCheck` when `max` is set, and `minCheck` when `min` is above 0 |

## Return Methods

| Method          | Parameters | Description                                                     |
| --------------- | ---------- | --------------------------------------------------------------- |
| `requiredCheck` | `v: T`     | Returns an error message when required is true and `v` is empty |
| `maxCheck`      | `v: T`     | Returns an error message when the text length exceeds `max`     |
| `minCheck`      | `v: T`     | Returns an error message when the text length is below `min`    |
