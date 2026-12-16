> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsSteps

A step indicator component that displays a sequence of steps with progress tracking.

**Available Version**: 2.0.0+

## Feature

- Displays a horizontal or vertical sequence of named steps
- Tracks progress with an animated progress bar between steps
- Supports disabled steps via a boolean or per-step function
- Customizable step, active step, label, progress, and active progress styles
- Responsive layout via `width` and `grid` props

## Basic Usage

```html live
<template>
    <vs-steps v-model="currentStep" :steps="steps" />
</template>

<script setup>
import { ref } from 'vue';
const currentStep = ref(0);
const steps = ['Step 1', 'Step 2', 'Step 3', 'Step 4'];
</script>
```

### Vertical Layout

```html live
<template>
    <vs-steps v-model="currentStep" :steps="steps" vertical height="12rem" />
</template>
```

### Without Labels

```html live
<template>
    <vs-steps v-model="currentStep" :steps="steps" no-label />
</template>
```

### With Disabled Steps

```html live
<template>
    <vs-steps
        v-model="currentStep"
        :steps="steps"
        :disabled="(step, index) => index === 2"
    />
</template>
```

## Props

| Prop          | Type                                                    | Default | Required | Description                                           |
| ------------- | ------------------------------------------------------- | ------- | -------- | ----------------------------------------------------- |
| `colorScheme` | `string`                                                | -       | -        | Color scheme for the component                        |
| `styleSet`    | `string \| VsStepsStyleSet`                             | -       | -        | Custom style set for the component                    |
| `width`       | `string \| number \| Breakpoints`                       | -       | -        | Responsive width                                      |
| `grid`        | `string \| number \| Breakpoints`                       | -       | -        | Grid column span                                      |
| `height`      | `string`                                                | -       | -        | Height of the steps container (used in vertical mode) |
| `disabled`    | `boolean \| ((step: string, index: number) => boolean)` | `false` | -        | Disables steps; can be a boolean or per-step function |
| `noLabel`     | `boolean`                                               | `false` | -        | Hides step labels                                     |
| `steps`       | `string[]`                                              | `[]`    | -        | Array of step label strings                           |
| `vertical`    | `boolean`                                               | `false` | -        | Displays steps vertically                             |
| `modelValue`  | `number`                                                | `0`     | -        | Current step index (v-model)                          |

## Types

```typescript
interface VsStepsStyleSet extends CSSProperties {
    $stepSize?: string;

    $steps?: CSSProperties;
    $step?: CSSProperties & {
        $completed?: CSSProperties;
        $active?: CSSProperties;
    };
    $label?: CSSProperties & {
        $completed?: CSSProperties;
        $active?: CSSProperties;
    };
    $progress?: CSSProperties & {
        $active?: CSSProperties;
    };
}
```

> [!NOTE]
> `$completed` applies to completed steps (passed) and `$active` applies to the current step. `$progress` styles the progress track (empty path) and `$progress.$active` styles the filled portion.

### StyleSet Example

```html live
<template>
    <vs-steps
        v-model="currentStep"
        :steps="steps"
        :style-set="{
            $stepSize: '2rem',
            $step: {
                border: '2px solid #9ca3af',
                $completed: { backgroundColor: '#a5b4fc', borderColor: '#a5b4fc', color: '#1e1b4b' },
                $active: { backgroundColor: '#6366f1', borderColor: '#6366f1', color: '#fff' },
            },
            $progress: {
                backgroundColor: '#9ca3af',
                $active: { backgroundColor: '#6366f1' },
            },
        }"
    />
</template>
```

## Events

| Event               | Payload  | Description                          |
| ------------------- | -------- | ------------------------------------ |
| `update:modelValue` | `number` | Emitted when the active step changes |
| `change`            | `number` | Emitted when the active step changes |

## Slots

| Slot    | Description                                                                                         |
| ------- | --------------------------------------------------------------------------------------------------- |
| `step`  | Custom content for each step circle; receives `{ step, index, isSelected, isPrevious, isDisabled }` |
| `label` | Custom content for each step label; receives `{ step, index, isSelected, isPrevious, isDisabled }`  |

## Accessibility

- The selected step gets `aria-current="step"`.
- A disabled step gets `aria-disabled`.
- The steps use a roving `tabindex`, so only the selected step is a Tab stop.
- Arrow Left and Arrow Right move the selection between steps (Arrow Up and Arrow Down when `vertical`).
- Home and End move the selection to the first and last enabled step.

## Caution

- When `steps` or `disabled` changes and the selected step is out of range or disabled, VsSteps selects the nearest enabled step and emits its index. If two steps are at the same distance, VsSteps selects the step with the lower index.
- When `modelValue` is out of range or points to a disabled step, VsSteps selects the nearest enabled step and emits its index. VsSteps keeps `-1` as "no selection".
- While no step is enabled (`steps` is empty or all steps are disabled), VsSteps keeps `modelValue`. VsSteps also keeps an out-of-range value. When a step becomes enabled, the rules above apply.
- While VsSteps keeps an index after the last step, all steps show as completed. The progress bar stays at 100%.
