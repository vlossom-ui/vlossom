> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsAccordion

A collapsible content panel that shows or hides its content through a toggle interaction.

**Available Version**: 2.0.0+

## Feature

- Toggle open/closed state by clicking the title area or pressing Enter/Space
- Supports `v-model` binding to control and observe the open state externally
- Keyboard accessible — fully navigable via Enter and Space keys
- Responsive width control via `width` and `grid` props
- Customizable arrow indicator via CSS variables (`arrowColor`, `arrowSize`, `arrowSpacing`)

## Basic Usage

```html live
<template>
    <vs-accordion>
        <template #title>Section Title</template>
        This is the accordion content.
    </vs-accordion>
</template>
```

### With v-model

```html live
<template>
    <vs-accordion v-model="isOpen">
        <template #title>Controlled Accordion</template>
        Content is shown when isOpen is true.
    </vs-accordion>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const isOpen = ref(false);
</script>
```

### Primary Style

```html live
<template>
    <vs-accordion primary>
        <template #title>Primary Accordion</template>
        Content with primary color scheme on the title bar.
    </vs-accordion>
</template>
```

### Disabled

```html live
<template>
    <vs-accordion disabled>
        <template #title>Disabled Accordion</template>
        This accordion cannot be toggled.
    </vs-accordion>
</template>
```

## Props

| Prop          | Type                                   | Default | Required | Description                                 |
| ------------- | -------------------------------------- | ------- | -------- | ------------------------------------------- |
| `colorScheme` | `ColorScheme`                          |         |          | Color scheme for the component              |
| `styleSet`    | `string \| VsAccordionStyleSet`        |         |          | Custom style set                            |
| `width`       | `string \| number \| Breakpoints`      |         |          | Width of the component                      |
| `grid`        | `string \| number \| Breakpoints`      |         |          | Grid column span                            |
| `disabled`    | `boolean`                              | `false` |          | Disables toggle interaction                 |
| `open`        | `boolean`                              | `false` |          | Initial open state                          |
| `primary`     | `boolean`                              | `false` |          | Applies primary color scheme                |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`  |          | Title height, padding, font, and arrow size |
| `modelValue`  | `boolean`                              | `false` |          | v-model binding for open state              |

## Types

```typescript
interface VsAccordionStyleSet extends CSSProperties {
    $accordionBorder?: string;
    $arrowColor?: string;
    $arrowSize?: string;
    $arrowSpacing?: string;
    $title?: CSSProperties;
    $content?: VsExpandableStyleSet;
}
```

> [!NOTE]
> `$content` uses `VsExpandableStyleSet`. See the [VsExpandable documentation](../vs-expandable/README.md) for details.

### StyleSet Example

```html live
<template>
    <vs-accordion
        :style-set="{
            $accordionBorder: '2px solid #6200ea',
            $arrowColor: '#6200ea',
            $arrowSize: '0.5rem',
            $arrowSpacing: '4%',
            borderRadius: '0.75rem',
            $title: { fontWeight: 'bold', padding: '1rem' },
        }"
    >
        <template #title>Custom Styled Accordion</template>
        Content goes here.
    </vs-accordion>
</template>
```

## Events

| Event               | Payload   | Description                                           |
| ------------------- | --------- | ----------------------------------------------------- |
| `update:modelValue` | `boolean` | Emitted when the open state changes                   |
| `toggle`            | `boolean` | Emitted after toggling; payload is the new open state |

## Slots

| Slot      | Description                           |
| --------- | ------------------------------------- |
| `default` | Main collapsible content              |
| `title`   | Content rendered inside the title bar |

## Methods

| Method   | Parameters | Description                             |
| -------- | ---------- | --------------------------------------- |
| `toggle` | —          | Toggles the accordion open/closed state |

## Accessibility

- Marks the title bar with `role="button"`.
- Sets `tabindex="0"` on the title bar, or `tabindex="-1"` when disabled, so keyboard users can reach it.
- Sets `aria-expanded` on the title bar to report the open state.
- Sets `aria-controls` on the title bar to point to the content panel.
- Sets `aria-disabled` on the title bar when disabled.
- Lets users toggle the accordion with the Enter key or the Space key.
- Sets `role="region"` on the content panel.
- Sets `aria-labelledby` on the content panel to link it to the title bar.

## Caution

- Using both `open` and `v-model` simultaneously is not recommended. `v-model` takes precedence during reactivity updates.
