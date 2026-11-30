> 한국어 문서는 [README.ko.md](./README.ko.md)를 참고하세요.

# useLayoutChild

**Available Version**: 2.0.0+

Tells whether a component with the `layout` prop is placed under `VsLayout`, so that only real layout children (header, footer, drawer, container) register themselves to the layout store.

## Feature

- Returns `isLayoutChild`, which is `true` only when the `layout` prop is on and a `VsLayout` ancestor exists
- Blocks the layout context for descendants, so nested components are not treated as layout children by accident

## Basic Usage

```html
<script setup>
import { toRefs } from 'vue';
import { useLayoutChild } from '@/composables';

const props = defineProps({ layout: { type: Boolean, default: false } });
const { layout } = toRefs(props);
const { isLayoutChild } = useLayoutChild(layout);
</script>
```

## Args

| Arg          | Type           | Default | Required | Description                              |
| ------------ | -------------- | ------- | -------- | ---------------------------------------- |
| `layoutProp` | `Ref<boolean>` | —       | Yes      | The component's `layout` prop, as a ref. |

## Return Refs

| RefType         | Type                   | Description                                                                |
| --------------- | ---------------------- | -------------------------------------------------------------------------- |
| `isLayoutChild` | `ComputedRef<boolean>` | `true` when `layoutProp` is `true` and the component is inside `VsLayout`. |

## Cautions

- Call it in `setup`. It uses `inject`/`provide`, and it provides `false` to its own descendants.
