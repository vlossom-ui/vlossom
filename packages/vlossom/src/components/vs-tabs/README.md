> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# VsTabs

A tab navigation component with animated indicator, prev/next control buttons, and vertical layout support.

**Available Version**: 2.0.0+

## Feature

- Tab background fills on hover and selection, with a bottom indicator on the selected tab
- Automatic or manual control buttons for navigating overflow tab lists
- Vertical tab layout support
- Configurable size (`xs`, `sm`, `md`, `lg`, `xl`) and primary visual variants
- Responsive width and grid layout support

## Basic Usage

```html live
<template>
    <vs-tabs v-model="activeTab" :tabs="tabs" />
</template>

<script setup>
import { ref } from 'vue';
const activeTab = ref(0);
const tabs = ['Tab 1', 'Tab 2', 'Tab 3'];
</script>
```

### Custom Tab Content

```html live
<template>
    <vs-tabs v-model="activeTab" :tabs="tabs">
        <template #tab="{ tab, index }">
            <span>{{ index + 1 }}. {{ tab }}</span>
        </template>
    </vs-tabs>
</template>
```

### Vertical Tabs

```html live
<template>
    <vs-tabs v-model="activeTab" :tabs="tabs" vertical />
</template>
```

### With Disabled Tabs

```html live
<template>
    <vs-tabs v-model="activeTab" :tabs="tabs" :disabled="(tab) => tab === 'Tab 2'" />
</template>
```

## Props

| Prop          | Type                                                 | Default  | Required | Description                                                   |
| ------------- | ---------------------------------------------------- | -------- | -------- | ------------------------------------------------------------- |
| `colorScheme` | `string`                                             |          |          | Color scheme for the component                                |
| `styleSet`    | `string \| VsTabsStyleSet`                           |          |          | Custom style set for the component                            |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`               | `'md'`   |          | Tab size (controls height, padding, font, and control button) |
| `disabled`    | `boolean \| (tab: string, index: number) => boolean` | `false`  |          | Disables all or specific tabs                                 |
| `grid`        | `string \| number \| Breakpoints`                    |          |          | Grid column span                                              |
| `height`      | `string \| number`                                   | `'auto'` |          | Height of the tab bar                                         |
| `modelValue`  | `number`                                             | `0`      |          | Index of the active tab, v-model                              |
| `primary`     | `boolean`                                            | `false`  |          | Applies primary color styling                                 |
| `controls`    | `'hide' \| 'show' \| 'auto'`                         | `'auto'` |          | Visibility of prev/next control buttons                       |
| `tabs`        | `string[]`                                           | `[]`     |          | Tab labels                                                    |
| `vertical`    | `boolean`                                            | `false`  |          | Renders tabs vertically                                       |
| `width`       | `string \| number \| Breakpoints`                    |          |          | Component width                                               |

## Types

```typescript
interface VsTabsStyleSet extends CSSProperties {
    $divider?: CSSProperties['border'] & {};

    $tabs?: CSSProperties;
    $tab?: CSSProperties & {
        $active?: CSSProperties;
        $indicator?: CSSProperties;
    };
    $control?: Omit<VsButtonStyleSet, '$loading'>;
}
```

> [!NOTE]
> `$control` uses [`VsButtonStyleSet`](../vs-button/README.md) (excluding `$loading`). `$tab` is applied to the tab, `$tab.$active` is applied to the selected fill layer, and `$tab.$indicator` is applied to the selected tab's indicator.

### StyleSet Example

```html live
<template>
    <vs-tabs
        v-model="activeTab"
        :tabs="tabs"
        :style-set="{
            $divider: '2px solid #9ca3af',
            $tabs: { gap: '0.5rem' },
            $tab: {
                borderRadius: '0.25rem',
                padding: '0.5rem 1.25rem',
                $active: { '--vs-tabs-fill-bg': '#1976d2', color: '#ffffff' },
                $indicator: { backgroundColor: '#1976d2' },
            },
        }"
    />
</template>
```

## Events

| Event               | Payload  | Description                               |
| ------------------- | -------- | ----------------------------------------- |
| `update:modelValue` | `number` | Emitted when the active tab index changes |
| `change`            | `number` | Emitted when the selected tab changes     |

## Slots

| Slot  | Description                                                        |
| ----- | ------------------------------------------------------------------ |
| `tab` | Custom tab item content. Receives `{ tab: string, index: number }` |

## Methods

| Method   | Parameters | Description                   |
| -------- | ---------- | ----------------------------- |
| `goPrev` |            | Navigates to the previous tab |
| `goNext` |            | Navigates to the next tab     |

## Accessibility

- The tab list gets `role="tablist"`.
- Each tab gets `role="tab"`.
- Each tab sets `aria-selected` to reflect whether it is the active tab.
- A disabled tab sets `aria-disabled`.
- The tabs use a roving `tabindex`, so only the selected tab is a Tab stop.
- The prev/next control buttons get an `aria-label`, and set `tabindex="-1"` so they are not a Tab stop.
- Arrow Left and Arrow Right move the selection between tabs (Arrow Up and Arrow Down when `vertical`).
- Home and End move the selection to the first and last enabled tab.

## Caution

- When `tabs` or `disabled` changes and the selected tab is out of range or disabled, VsTabs selects the nearest enabled tab and emits its index. If two tabs are at the same distance, VsTabs selects the tab with the lower index.
- When `modelValue` is out of range or points to a disabled tab, VsTabs selects the nearest enabled tab and emits its index. VsTabs keeps `-1` as "no selection".
- While no tab is enabled (`tabs` is empty or all tabs are disabled), VsTabs keeps `modelValue`. VsTabs also keeps an out-of-range value. When a tab becomes enabled, the rules above apply.
- So VsTabs keeps the first `modelValue` when you load `tabs` after mount.
