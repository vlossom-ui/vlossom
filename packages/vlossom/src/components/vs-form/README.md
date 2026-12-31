> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsForm

A form container component that manages validation state and propagates `disabled`/`readonly` states to all child input components.

**Available Version**: 2.0.0+

## Feature

- Provides a form context that all child `Vlossom` form inputs register with
- Centralized `validate()` method to trigger validation across all child inputs
- Centralized `clear()` method to empty all child inputs
- Centralized `reset()` method to restore all child inputs to their initial values
- Form-level `valid` and `changed` state through `v-model:valid` and `v-model:changed`
- Propagates `disabled` and `readonly` states to all child form components
- Renders as a `<form>` element using `VsGrid` internally for responsive layout
- Validates all child inputs on submit and prevents native browser submission by default; set `native-submit` to let the browser submit once validation passes
- Connects the native `reset` event to `reset()`

## Basic Usage

```html live
<template>
    <vs-form ref="formRef" :row-gap="8" @error="onError">
        <vs-input v-model="name" label="Name" required :grid="{ sm: 12, md: 6 }" />
        <vs-input v-model="email" label="Email" required :grid="{ sm: 12, md: 6 }" />
        <vs-responsive :grid="12">
            <vs-button @click="submit">Submit</vs-button>
        </vs-responsive>
    </vs-form>
</template>

<script setup>
import { ref } from 'vue';
const formRef = ref(null);
const name = ref('');
const email = ref('');

async function submit() {
    const isValid = await formRef.value.validate();
    if (isValid) {
        console.log('Form is valid');
    }
}

function onError(invalidIds) {
    console.log('Invalid fields:', invalidIds);
}
</script>
```

### Disabled Form

```html live
<template>
    <vs-form :disabled="isDisabled">
        <vs-input v-model="value" label="Disabled field" />
    </vs-form>
</template>

<script setup>
import { ref } from 'vue';
const isDisabled = ref(true);
const value = ref('');
</script>
```

### Form State, Submit, and Reset

Submitting validates every child input and emits `submit` when it passes. A `type="reset"` button restores the initial values.

```html live
<template>
    <vs-form v-model:valid="valid" v-model:changed="changed" :row-gap="8" @submit="onSubmit">
        <vs-input v-model="name" label="Name" required />
        <div>
            <vs-button type="submit">Submit</vs-button>
            <vs-button type="reset">Reset</vs-button>
        </div>
        <p>valid: {{ valid }}, changed: {{ changed }}</p>
    </vs-form>
</template>

<script setup>
import { ref } from 'vue';
const name = ref('');
const valid = ref(false);
const changed = ref(false);

function onSubmit() {
    console.log('Submitted:', name.value);
}
</script>
```

### Native Submit

With `native-submit`, the browser submits the form only after validation passes.

```html
<template>
    <vs-form native-submit action="/articles" method="post">
        <vs-input v-model="title" name="title" label="Title" required />
        <vs-button type="submit" name="action" value="save">Save</vs-button>
        <vs-button type="submit" name="action" value="publish" formaction="/articles/publish">Publish</vs-button>
    </vs-form>
</template>

<script setup>
import { ref } from 'vue';
const title = ref('');
</script>
```

### With Grid Layout

```html live
<template>
    <vs-form :grid-size="12" :column-gap="16" :row-gap="8">
        <vs-input v-model="firstName" label="First Name" :grid="6" />
        <vs-input v-model="lastName" label="Last Name" :grid="6" />
    </vs-form>
</template>
```

## Props

| Prop           | Type               | Default | Required | Description                                                                       |
| -------------- | ------------------ | ------- | -------- | --------------------------------------------------------------------------------- |
| `gridSize`     | `number \| string` |         |          | Number of grid columns (default: 12)                                              |
| `columnGap`    | `number \| string` |         |          | Gap between grid columns                                                          |
| `rowGap`       | `number \| string` |         |          | Gap between grid rows                                                             |
| `changed`      | `boolean`          | `false` |          | Read-only `v-model:changed` (output only). Externally set values are ignored.     |
| `disabled`     | `boolean`          | `false` |          | Disable all child form inputs                                                     |
| `nativeSubmit` | `boolean`          | `false` |          | Let the browser submit the form (Enter or a submit button) once validation passes |
| `readonly`     | `boolean`          | `false` |          | Make all child form inputs read-only                                              |
| `valid`        | `boolean`          | `false` |          | Read-only `v-model:valid` (output only). Externally set values are ignored.       |

## Types

VsForm has no `StyleSet` interface.

### StyleSet Example

VsForm does not use a `styleSet` prop. Use `VsGrid` props (`gridSize`, `columnGap`, `rowGap`) to control layout.

## Events

| Event            | Payload       | Description                                                                                            |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------ |
| `update:changed` | `boolean`     | Emitted when the changed state of the form updates                                                     |
| `update:valid`   | `boolean`     | Emitted once on mount, then when the valid state of the form updates                                   |
| `error`          | `string[]`    | Emitted when `validate()` or a submit finds invalid fields. Payload contains the ids of invalid fields |
| `submit`         | `SubmitEvent` | Emitted when a submit (Enter or a submit button) passes validation                                     |

## Slots

| Slot      | Description                                        |
| --------- | -------------------------------------------------- |
| `default` | Form content — place Vlossom input components here |

## Methods

| Method     | Parameters | Description                                                                                                                                                           |
| ---------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `validate` | -          | Triggers validation for all child inputs and waits for their pending async rules. Returns `Promise<boolean>` indicating whether the form is valid                     |
| `clear`    | -          | Empties all child inputs                                                                                                                                              |
| `reset`    | -          | Restores all child inputs to the values captured at initialization (so `changed` becomes `false`). Returns `Promise<void>` that resolves when all inputs are restored |

## Cautions

- `disabled` or `readonly` inputs are left out of validation, like in native forms: they do not affect `valid`, `validate()`, or `error`. If the form itself is `disabled` or `readonly`, all inputs are left out.
- With `native-submit`, the browser submission is held until validation finishes and then resumed with the submit button's `name`, `value`, and `formaction` intact. `submit` is emitted right before the browser submits, so calling `preventDefault()` on its payload cancels the submission.
- `submit` is not emitted when validation fails, or when `validate()` is called directly.
- Submits triggered while validation is still running are ignored.
- The native `reset` event is prevented and replaced by `reset()`, so plain HTML inputs placed in the form are not reset.
- `reset()` restores inputs one by one in the order they were mounted. If an input's `options` depend on another input's value (such as country → city), place it after the input it depends on; otherwise its initial value may be missing from the current `options` and is removed.
- Inputs rendered inside another input component (such as the radios of `VsRadioSet`, the search box of `VsSelect`, or the input of `VsDatePicker`) are not registered separately; the outer input represents them. This also applies to inputs placed in another input's slots.
