> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useInputForm

**Available Version**: 2.0.0+

Connects an individual input component to the nearest parent `VsForm` via Vue's provide/inject mechanism, enabling form-level validation, clearing, resetting, and state synchronization.

## Feature

- Injects the `FormContext` provided by the nearest `VsForm`; does nothing when no form is present
- Registers one field object per input, so `VsForm` reads the input's refs directly and calls its functions
- Registers during setup and unregisters on unmount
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
const disabled = ref(false);
const readonly = ref(false);

async function validate() { return valid.value; }
function clear() { /* empty the value */ }
function reset() { /* restore the initial value */ }

const { formDisabled, formReadonly } = useInputForm({
    id,
    valid,
    changed,
    disabled,
    readonly,
    validate,
    clear,
    reset,
});
</script>
```

## Args

| Arg     | Type        | Default | Required | Description                                   |
| ------- | ----------- | ------- | -------- | --------------------------------------------- |
| `field` | `FormField` | —       | Yes      | Object that represents the input in the form. |

### FormField

| Field      | Type                     | Description                                                               |
| ---------- | ------------------------ | ------------------------------------------------------------------------- |
| `id`       | `Ref<string>`            | Input id, reported in the `error` event of `VsForm`.                      |
| `valid`    | `Ref<boolean>`           | Reactive validity state of the input.                                     |
| `changed`  | `Ref<boolean>`           | Reactive ref indicating whether the value differs from the initial value. |
| `disabled` | `Ref<boolean>` | The input's own disabled state. When `true`, the form skips its validation. |
| `readonly` | `Ref<boolean>` | The input's own readonly state. When `true`, the form skips its validation. |
| `validate` | `() => Promise<boolean>` | Called when the form triggers validation.                                 |
| `clear`    | `() => void`             | Called when the form triggers a clear.                                    |
| `reset`    | `() => void`             | Called when the form triggers a reset.                                    |

## Types

```typescript
interface FormField {
    id: Ref<string>;
    valid: Ref<boolean>;
    changed: Ref<boolean>;
    disabled: Ref<boolean>;
    readonly: Ref<boolean>;
    validate: () => Promise<boolean>;
    clear: () => void;
    reset: () => void;
}

interface FormContext {
    disabled: Ref<boolean>;
    readonly: Ref<boolean>;
    register?: (field: FormField) => () => void;
}
```

## Return Refs

| RefType        | Type           | Description                                              |
| -------------- | -------------- | -------------------------------------------------------- |
| `formDisabled` | `Ref<boolean>` | `true` when the parent form sets all inputs to disabled. |
| `formReadonly` | `Ref<boolean>` | `true` when the parent form sets all inputs to readonly. |

## Hooks

| Hook              | Description                          |
| ----------------- | ------------------------------------ |
| `onBeforeUnmount` | Unregisters the field from the form. |

## Cautions

- This composable is intended to be used inside `useInput`. Call it once per component, during setup.
- Fields are identified by object, not by `id`. Inputs that share an `id` are all registered, and a changed `id` is picked up without registering again.
- Inputs rendered inside another input component (such as the radios of `VsRadioSet`, the search box of `VsSelect`, or the input of `VsDatePicker`) are not registered separately; the outer input represents them. This also applies to inputs placed in another input's slots. They still follow the form's `disabled` and `readonly`.
