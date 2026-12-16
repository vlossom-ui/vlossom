> For English documentation, see [README.md](./README.md).

# VsTabs

애니메이션 인디케이터, 이전/다음 컨트롤 버튼, 세로 레이아웃을 지원하는 탭 내비게이션 컴포넌트입니다.

**사용 가능 버전**: 2.0.0+

## 기능

- hover 및 선택 시 차오르는 탭 배경과 선택된 탭의 하단 인디케이터
- 탭 목록 오버플로우 시 자동 또는 수동 컨트롤 버튼
- 세로 탭 레이아웃 지원
- size (`xs`, `sm`, `md`, `lg`, `xl`) 설정 및 Primary 시각적 변형
- 반응형 너비 및 그리드 레이아웃 지원

## 기본 사용법

```html live
<template>
    <vs-tabs v-model="activeTab" :tabs="tabs" />
</template>

<script setup>
import { ref } from 'vue';
const activeTab = ref(0);
const tabs = ['탭 1', '탭 2', '탭 3'];
</script>
```

### 커스텀 탭 내용

```html live
<template>
    <vs-tabs v-model="activeTab" :tabs="tabs">
        <template #tab="{ tab, index }">
            <span>{{ index + 1 }}. {{ tab }}</span>
        </template>
    </vs-tabs>
</template>
```

### 세로 탭

```html live
<template>
    <vs-tabs v-model="activeTab" :tabs="tabs" vertical />
</template>
```

### 비활성화된 탭

```html live
<template>
    <vs-tabs v-model="activeTab" :tabs="tabs" :disabled="(tab) => tab === '탭 2'" />
</template>
```

## Props

| Prop          | 타입                                                 | 기본값   | 필수 | 설명                                            |
| ------------- | ---------------------------------------------------- | -------- | ---- | ----------------------------------------------- |
| `colorScheme` | `string`                                             |          |      | 컴포넌트 색상 스키마                            |
| `styleSet`    | `string \| VsTabsStyleSet`                           |          |      | 컴포넌트 커스텀 스타일 세트                     |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`               | `'md'`   |      | 탭 크기 (높이 · 패딩 · 폰트 · 컨트롤 버튼 제어) |
| `disabled`    | `boolean \| (tab: string, index: number) => boolean` | `false`  |      | 전체 또는 특정 탭 비활성화                      |
| `grid`        | `string \| number \| Breakpoints`                    |          |      | 그리드 열 스팬                                  |
| `height`      | `string \| number`                                   | `'auto'` |      | 탭 바의 높이                                    |
| `modelValue`  | `number`                                             | `0`      |      | 활성 탭의 인덱스, v-model                       |
| `primary`     | `boolean`                                            | `false`  |      | Primary 색상 스타일 적용                        |
| `controls`    | `'hide' \| 'show' \| 'auto'`                         | `'auto'` |      | 이전/다음 탭 컨트롤 버튼 표시 여부              |
| `tabs`        | `string[]`                                           | `[]`     |      | 탭 레이블 목록                                  |
| `vertical`    | `boolean`                                            | `false`  |      | 세로 방향으로 탭 렌더링                         |
| `width`       | `string \| number \| Breakpoints`                    |          |      | 컴포넌트 너비                                   |

## 타입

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
> `$control`은 [`VsButtonStyleSet`](../vs-button/README.ko.md)을 사용합니다(`$loading` 제외). `$tab`은 탭에 적용되고 `$tab.$active`는 선택된 fill 레이어에 적용됩니다. `$tab.$indicator`는 선택된 탭의 indicator에 적용됩니다.

### StyleSet 예시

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

## 이벤트

| 이벤트              | 페이로드 | 설명                        |
| ------------------- | -------- | --------------------------- |
| `update:modelValue` | `number` | 활성 탭 인덱스 변경 시 발생 |
| `change`            | `number` | 선택된 탭 변경 시 발생      |

## 슬롯

| 슬롯  | 설명                                                         |
| ----- | ------------------------------------------------------------ |
| `tab` | 커스텀 탭 아이템 내용. `{ tab: string, index: number }` 수신 |

## 메서드

| 메서드   | 매개변수 | 설명             |
| -------- | -------- | ---------------- |
| `goPrev` |          | 이전 탭으로 이동 |
| `goNext` |          | 다음 탭으로 이동 |

## Accessibility

- 탭 목록은 `role="tablist"`를 가집니다.
- 각 탭은 `role="tab"`을 가집니다.
- 각 탭은 활성 탭인지에 따라 `aria-selected`를 설정합니다.
- 비활성화된 탭은 `aria-disabled`를 설정합니다.
- 탭은 roving `tabindex`를 사용하여 선택된 탭만 Tab 정지점이 됩니다.
- 이전/다음 컨트롤 버튼은 `aria-label`을 가지며, `tabindex="-1"`로 탭 정지점에서 제외됩니다.
- 화살표 왼쪽/오른쪽 키(세로 배치이면 위/아래 키)는 탭 간 선택을 이동합니다.
- Home과 End 키는 선택을 첫 번째와 마지막 활성 탭으로 이동합니다.

## Caution

- `tabs`나 `disabled`가 바뀌어 선택된 탭이 범위를 벗어나거나 비활성화되면, VsTabs는 가장 가까운 활성 탭을 선택하고 그 index를 emit합니다. 거리가 같은 탭이 둘이면 index가 작은 탭을 선택합니다.
- `modelValue`가 범위를 벗어나거나 비활성화된 탭을 가리키면 VsTabs는 가장 가까운 활성 탭을 선택하고 그 index를 emit합니다. VsTabs는 `-1`을 "선택 없음"으로 그대로 둡니다.
- 활성 탭이 없는 동안(`tabs`가 비었거나 모든 탭이 비활성화됨) VsTabs는 `modelValue`를 유지합니다. 범위를 벗어난 값도 유지합니다. 활성 탭이 생기면 위 규칙을 적용합니다.
- 그래서 마운트 뒤에 `tabs`를 불러와도 VsTabs는 처음 `modelValue`를 유지합니다.
