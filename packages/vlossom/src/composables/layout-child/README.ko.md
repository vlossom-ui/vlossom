> For English documentation, see [README.md](./README.md).

# useLayoutChild

**사용 가능 버전**: 2.0.0+

`layout` prop을 가진 컴포넌트가 `VsLayout` 아래에 있는지 알려 줍니다. 실제 레이아웃 자식(header, footer, drawer, container)만 layout store에 자신을 등록하도록 하기 위한 composable입니다.

## Feature

- `layout` prop이 켜져 있고 `VsLayout` 조상이 있을 때만 `true`인 `isLayoutChild`를 반환합니다
- 자손에게는 레이아웃 context를 막아, 중첩된 컴포넌트가 실수로 레이아웃 자식으로 취급되지 않게 합니다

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

| Arg          | Type           | Default | Required | Description                    |
| ------------ | -------------- | ------- | -------- | ------------------------------ |
| `layoutProp` | `Ref<boolean>` | —       | Yes      | 컴포넌트의 `layout` prop(ref). |

## Return Refs

| RefType         | Type                   | Description                                                         |
| --------------- | ---------------------- | ------------------------------------------------------------------- |
| `isLayoutChild` | `ComputedRef<boolean>` | `layoutProp`가 `true`이고 컴포넌트가 `VsLayout` 안에 있으면 `true`. |

## Cautions

- `setup`에서 호출해야 합니다. `inject`/`provide`를 사용하며, 자신의 자손에게는 `false`를 provide합니다.
