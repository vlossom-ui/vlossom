> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsPagination

A pagination component that allows navigation through a series of pages.

**Available Version**: 2.0.0+

## Feature

- Supports v-model binding for the current page index (0-based)
- Configurable number of visible page buttons via `showingLength`
- Optional edge buttons (first/last page) via `edgeButtons`
- Ghost and outline button style options
- Customizable button styles via `pageButton` and `controlButton` style sets
- Programmatic navigation methods: `goFirst`, `goLast`, `goPrev`, `goNext`, `setPage`

## Basic Usage

```html live
<template>
    <vs-pagination v-model="page" :length="10" />
</template>

<script setup>
import { ref } from 'vue';
const page = ref(0);
</script>
```

### With Edge Buttons

```html live
<template>
    <vs-pagination v-model="page" :length="20" :showing-length="5" edge-buttons />
</template>
```

### With Ghost and Outline Style

```html live
<template>
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
        <vs-pagination v-model="ghostPage" :length="10" ghost />
        <vs-pagination v-model="outlinePage" :length="10" outline />
    </div>
</template>

<script setup>
import { ref } from 'vue';
const ghostPage = ref(0);
const outlinePage = ref(0);
</script>
```

## Props

| Prop            | Type                                   | Default | Required | Description                                       |
| --------------- | -------------------------------------- | ------- | -------- | ------------------------------------------------- |
| `colorScheme`   | `string`                               | -       | -        | Color scheme for the component                    |
| `styleSet`      | `string \| VsPaginationStyleSet`       | -       | -        | Custom style set for the component                |
| `disabled`      | `boolean`                              | `false` | -        | Disables all pagination buttons                   |
| `edgeButtons`   | `boolean`                              | `false` | -        | Shows first and last page navigation buttons      |
| `ghost`         | `boolean`                              | `false` | -        | Applies ghost style to buttons                    |
| `length`        | `number`                               | `1`     | Yes      | Total number of pages (must be greater than 0)    |
| `outline`       | `boolean`                              | `false` | -        | Applies outline style to buttons                  |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`  | -        | Button height, font, and icon size                |
| `showingLength` | `number`                               | `10`    | -        | Number of page buttons to display at once         |
| `modelValue`    | `number`                               | `0`     | -        | Current page index (0-based), used with `v-model` |

## Types

```typescript
interface VsPaginationStyleSet extends CSSProperties {
    $pageButton?: Omit<VsButtonStyleSet, '$loading'> & {
        $selected?: Omit<VsButtonStyleSet, '$loading'>;
    };
    $controlButton?: Omit<VsButtonStyleSet, '$loading'>;
}
```

> [!NOTE]
> `$pageButton` and `$controlButton` use [VsButtonStyleSet](../vs-button/README.md#types) (excluding `$loading`). The `$pageButton.$selected` style is applied to the currently selected page button.

### StyleSet Example

```html live
<template>
    <vs-pagination
        v-model="page"
        :length="10"
        :style-set="{
            gap: '0.25rem',
            $pageButton: {
                $selected: {
                    backgroundColor: '#4f46e5',
                    color: '#ffffff',
                },
            },
        }"
    />
</template>
```

## Events

| Event               | Payload  | Description                           |
| ------------------- | -------- | ------------------------------------- |
| `update:modelValue` | `number` | Emitted when the current page changes |
| `change`            | `number` | Emitted when the current page changes |

## Slots

| Slot    | Description                                                      |
| ------- | ---------------------------------------------------------------- |
| `first` | Custom icon for the "first page" button                          |
| `last`  | Custom icon for the "last page" button                           |
| `prev`  | Custom icon for the "prev page" button                           |
| `next`  | Custom icon for the "next page" button                           |
| `page`  | Custom content for each page button; receives `{ page: number }` |

## Methods

| Method    | Parameters     | Description                           |
| --------- | -------------- | ------------------------------------- |
| `goFirst` | -              | Navigates to the first page           |
| `goLast`  | -              | Navigates to the last page            |
| `goPrev`  | -              | Navigates to the previous page        |
| `goNext`  | -              | Navigates to the next page            |
| `setPage` | `page: number` | Navigates to the specified page index |

## Accessibility

- Gives each navigation button (first, previous, next, last) an `aria-label` that describes its action.
- Gives each page button an `aria-label` that includes its target page number.

## Caution

- When `length` decreases and the current page is out of range, VsPagination moves to the nearest page (the last page) and emits it.
- When `modelValue` is out of range, VsPagination moves to the nearest page and emits it. VsPagination keeps `-1` as "no selection".
- While `disabled` is `true`, VsPagination keeps the current page. VsPagination also keeps an out-of-range page. When `disabled` becomes `false`, the rules above apply.
