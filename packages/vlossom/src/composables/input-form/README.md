> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useInputForm

**Available Version**: 2.0.0+

Connects an individual input component to the nearest parent `VsForm` via Vue's provide/inject mechanism, enabling form-level validation, clearing, resetting, and state synchronization.

## Feature

- Injects the parent form store using `FORM_STORE_KEY`; falls back to a no-op default store when no form is present
- Registers one entry per input (`valid`, `changed`, `validate`, `clear`, `reset`) with the form store, so `VsForm` reads the input's refs directly and calls its functions
- Automatically registers and unregisters the input on mount/unmount and id changes
- Exposes form-driven `formDisabled` and `formReadonly` refs

## Basic Usage

```html
<script setup>
import { ref, computed } from 'vue';
import { useInputForm } from '@/composables';

// Typically used internally by useInput
const id = computed(() => 'my-input-id');
const valid = ref(true);
const changed = ref(false);

async function validate() { return valid.value; }
function clear() { /* empty the value */ }
function reset() { /* restore the initial value */ }

const { formDisabled, formReadonly } = useInputForm(id, valid, changed, validate, clear, reset);
</script>
```

## Args

| Arg        | Type                     | Default | Required | Description                                                              |
| ---------- | ------------------------ | ------- | -------- | ------------------------------------------------------------------------ |
| `id`       | `Ref<string>`            | —       | Yes      | Reactive ref holding the input's unique id used to register in the form. |
| `valid`    | `Ref<boolean>`           | —       | Yes      | Reactive validity state of the input.                                    |
| `changed`  | `Ref<boolean>`           | —       | Yes      | Reactive ref indicating whether the user has changed the value.          |
| `validate` | `() => Promise<boolean>` | —       | Yes      | Validation function called when the form triggers validation.            |
| `clear`    | `() => void`             | —       | Yes      | Clear function called when the form triggers a clear.                    |
| `reset`    | `() => void`             | —       | Yes      | Reset function called when the form triggers a reset.                    |

## Types

No additional exported types.

## Return Refs

| RefType        | Type           | Description                                              |
| -------------- | -------------- | -------------------------------------------------------- |
| `formDisabled` | `Ref<boolean>` | `true` when the parent form sets all inputs to disabled. |
| `formReadonly` | `Ref<boolean>` | `true` when the parent form sets all inputs to readonly. |

## Hooks

| Hook              | Description                                                                            |
| ----------------- | -------------------------------------------------------------------------------------- |
| `onMounted`       | Registers the input's entry with the form store under the current `id`.                |
| `onBeforeUnmount` | Unregisters the input from the form store.                                             |
| `watch`           | Watches `id`; unregisters the old id first, then registers the entry under the new id. |

## Cautions

- This composable is intended to be used inside `useInput`. Using it standalone requires a compatible form store to be provided.
- When `id` changes, the old id is removed from the form and the new id is registered automatically.
- Inputs rendered inside another input component (such as the radios of `VsRadioSet`, the search box of `VsSelect`, or the input of `VsDatePicker`) are not registered separately; the outer input represents them. This also applies to inputs placed in another input's slots.
