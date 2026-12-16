> For English documentation, see [README.md](./README.md).

# VsPagination

여러 페이지를 탐색할 수 있는 페이지네이션 컴포넌트입니다.

**사용 가능 버전**: 2.0.0+

## 기능

- 현재 페이지 인덱스(0-based)를 v-model로 바인딩 지원
- `showingLength`로 표시할 페이지 버튼 수 설정 가능
- `edgeButtons`로 첫 페이지/마지막 페이지 이동 버튼 활성화 가능
- Ghost 및 Outline 버튼 스타일 옵션 지원
- `pageButton`과 `controlButton`으로 버튼 스타일 커스터마이징 가능
- 프로그래밍 방식 탐색 메서드: `goFirst`, `goLast`, `goPrev`, `goNext`, `setPage`

## 기본 사용법

```html live
<template>
    <vs-pagination v-model="page" :length="10" />
</template>

<script setup>
import { ref } from 'vue';
const page = ref(0);
</script>
```

### Edge 버튼 사용

```html live
<template>
    <vs-pagination v-model="page" :length="20" :showing-length="5" edge-buttons />
</template>
```

### Ghost 및 Outline 스타일 적용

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

| Prop            | Type                                   | Default | Required | 설명                                                |
| --------------- | -------------------------------------- | ------- | -------- | --------------------------------------------------- |
| `colorScheme`   | `string`                               | -       | -        | 컴포넌트의 색상 스킴                                |
| `styleSet`      | `string \| VsPaginationStyleSet`       | -       | -        | 컴포넌트에 적용할 커스텀 스타일 세트                |
| `disabled`      | `boolean`                              | `false` | -        | 모든 페이지네이션 버튼을 비활성화                   |
| `edgeButtons`   | `boolean`                              | `false` | -        | 첫 페이지 및 마지막 페이지 이동 버튼 표시           |
| `ghost`         | `boolean`                              | `false` | -        | 버튼에 ghost 스타일 적용                            |
| `length`        | `number`                               | `1`     | Yes      | 전체 페이지 수 (0보다 커야 함)                      |
| `outline`       | `boolean`                              | `false` | -        | 버튼에 outline 스타일 적용                          |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`  | -        | 버튼 높이 · 폰트 · 아이콘 크기 제어                 |
| `showingLength` | `number`                               | `10`    | -        | 한 번에 표시할 페이지 버튼 수                       |
| `modelValue`    | `number`                               | `0`     | -        | 현재 페이지 인덱스 (0-based), `v-model`과 함께 사용 |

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
> `$pageButton`과 `$controlButton`은 [VsButtonStyleSet](../vs-button/README.md#types)(`$loading` 제외)을 사용합니다. `$pageButton.$selected`는 현재 선택된 페이지 버튼에 적용됩니다.

### StyleSet 사용 예시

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

| Event               | Payload  | 설명                         |
| ------------------- | -------- | ---------------------------- |
| `update:modelValue` | `number` | 현재 페이지가 변경될 때 발생 |
| `change`            | `number` | 현재 페이지가 변경될 때 발생 |

## Slots

| Slot    | 설명                                                  |
| ------- | ----------------------------------------------------- |
| `first` | "첫 페이지" 버튼 커스텀 아이콘                        |
| `last`  | "마지막 페이지" 버튼 커스텀 아이콘                    |
| `prev`  | "이전 페이지" 버튼 커스텀 아이콘                      |
| `next`  | "다음 페이지" 버튼 커스텀 아이콘                      |
| `page`  | 각 페이지 버튼 커스텀 콘텐츠; `{ page: number }` 수신 |

## Methods

| Method    | Parameters     | 설명                        |
| --------- | -------------- | --------------------------- |
| `goFirst` | -              | 첫 번째 페이지로 이동       |
| `goLast`  | -              | 마지막 페이지로 이동        |
| `goPrev`  | -              | 이전 페이지로 이동          |
| `goNext`  | -              | 다음 페이지로 이동          |
| `setPage` | `page: number` | 지정한 페이지 인덱스로 이동 |

## Accessibility

- 각 탐색 버튼(첫 페이지, 이전, 다음, 마지막)에 동작을 설명하는 `aria-label`을 지정합니다.
- 각 페이지 버튼에 이동할 페이지 번호를 포함한 `aria-label`을 지정합니다.

## Caution

- `length`가 줄어 현재 페이지가 범위를 벗어나면 VsPagination은 가장 가까운 페이지(마지막 페이지)로 이동하고 그 페이지를 emit합니다.
- `modelValue`가 범위를 벗어나면 VsPagination은 가장 가까운 페이지로 이동하고 그 페이지를 emit합니다. VsPagination은 `-1`을 "선택 없음"으로 그대로 둡니다.
- `disabled`가 `true`인 동안 VsPagination은 현재 페이지를 유지합니다. 범위를 벗어난 페이지도 유지합니다. `disabled`가 `false`가 되면 위 규칙을 적용합니다.
