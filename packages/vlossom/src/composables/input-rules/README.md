> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useInputRules

**Available Version**: 2.0.0+

Evaluates an array of synchronous and asynchronous validation rules against the current input value, collecting error messages into a reactive list.

## Feature

- Combines `defaultRules` and `rules`, with `defaultRules` prepended unless `noDefaultRules` is `true`
- Supports synchronous rules returning an error message, or an empty string when the value passes
- Supports asynchronous rules returning `Promise<string>`; only the result of the latest check is applied, so late results from outdated checks are ignored
- Re-runs validation automatically whenever the computed rule list changes

## Basic Usage

```html
<script setup>
import { ref } from 'vue';
import { useInputRules } from '@/composables';

const inputValue = ref('');
const rules = ref([
    (val) => (val.length >= 3 ? '' : 'Minimum 3 characters required'),
    async (val) => {
        const taken = await checkIfUsernameTaken(val);
        return taken ? 'Username already taken' : '';
    },
]);
const defaultRules = ref([]);
const noDefaultRules = ref(false);

const { ruleMessages, checkRules, waitRules } = useInputRules(inputValue, rules, defaultRules, noDefaultRules);
</script>
```

## Args

| Arg              | Type             | Default | Required | Description                                                            |
| ---------------- | ---------------- | ------- | -------- | ---------------------------------------------------------------------- |
| `inputValue`     | `Ref<T>`         | —       | Yes      | The current input value passed to each rule function.                  |
| `rules`          | `Ref<Rule<T>[]>` | —       | Yes      | User-supplied validation rules.                                        |
| `defaultRules`   | `Ref<Rule<T>[]>` | —       | Yes      | Built-in rules provided by the component (e.g. required, type checks). |
| `noDefaultRules` | `Ref<boolean>`   | —       | Yes      | When `true`, only `rules` are applied; `defaultRules` are ignored.     |

## Types

```typescript
type Rule<T> = ((value: T) => string) | ((value: T) => PromiseLike<string>);

interface StateMessage {
    state: 'error';
    text: string;
}
```

## Return Refs

| RefType        | Type                  | Description                                       |
| -------------- | --------------------- | ------------------------------------------------- |
| `ruleMessages` | `Ref<StateMessage[]>` | List of error messages produced by failing rules. |

## Return Methods

| Method       | Parameters | Description                                                                                                                   |
| ------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `checkRules` | —          | Runs all computed rules against `inputValue` and updates `ruleMessages` synchronously or after async resolution.              |
| `waitRules`  | —          | Returns a `Promise<void>` that resolves once the latest `checkRules` call, including any started while waiting, has finished. |

## Hooks

| Hook    | Description                                                            |
| ------- | ---------------------------------------------------------------------- |
| `watch` | Watches `computedRules` deeply and re-runs `checkRules` on any change. |

## Cautions

- A rule should return a non-empty string to indicate an error and an empty string when it passes. Do not return `true` for a passing value (`v => !!v || 'message'`); any truthy result is treated as an error.
- Synchronous results are applied immediately. Async results are added once every async rule has settled.
- A rule that throws or returns a rejected promise is treated as failed: the error message (or the stringified reason) is shown as an error message and logged to the console.
