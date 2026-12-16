> For English documentation, see [README.md](./README.md).

# VsSteps

진행 상황을 추적하는 단계 시퀀스를 표시하는 스텝 인디케이터 컴포넌트입니다.

**사용 가능 버전**: 2.0.0+

## 기능

- 이름이 있는 단계 시퀀스를 수평 또는 수직으로 표시
- 단계 사이에 애니메이션 진행 바로 진행 상황 추적
- 불리언 또는 단계별 함수를 통한 비활성화 단계 지원
- 단계, 활성 단계, 레이블, 진행 바 스타일 커스터마이징 가능
- `width` 및 `grid` prop을 통한 반응형 레이아웃 지원

## 기본 사용법

```html live
<template>
    <vs-steps v-model="currentStep" :steps="steps" />
</template>

<script setup>
import { ref } from 'vue';
const currentStep = ref(0);
const steps = ['1단계', '2단계', '3단계', '4단계'];
</script>
```

### 수직 레이아웃

```html live
<template>
    <vs-steps v-model="currentStep" :steps="steps" vertical height="12rem" />
</template>
```

### 레이블 없이 사용

```html live
<template>
    <vs-steps v-model="currentStep" :steps="steps" no-label />
</template>
```

### 비활성화 단계 사용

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

| Prop          | Type                                                    | Default | Required | 설명                                             |
| ------------- | ------------------------------------------------------- | ------- | -------- | ------------------------------------------------ |
| `colorScheme` | `string`                                                | -       | -        | 컴포넌트의 색상 스킴                             |
| `styleSet`    | `string \| VsStepsStyleSet`                             | -       | -        | 컴포넌트에 적용할 커스텀 스타일 세트             |
| `width`       | `string \| number \| Breakpoints`                       | -       | -        | 반응형 너비                                      |
| `grid`        | `string \| number \| Breakpoints`                       | -       | -        | 그리드 컬럼 스팬                                 |
| `height`      | `string`                                                | -       | -        | 스텝 컨테이너의 높이 (수직 모드에서 사용)        |
| `disabled`    | `boolean \| ((step: string, index: number) => boolean)` | `false` | -        | 단계 비활성화; 불리언 또는 단계별 함수 사용 가능 |
| `noLabel`     | `boolean`                                               | `false` | -        | 단계 레이블 숨김                                 |
| `steps`       | `string[]`                                              | `[]`    | -        | 단계 레이블 문자열 배열                          |
| `vertical`    | `boolean`                                               | `false` | -        | 단계를 수직으로 표시                             |
| `modelValue`  | `number`                                                | `0`     | -        | 현재 단계 인덱스 (v-model)                       |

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
> `$completed`는 이미 완료된 단계에, `$active`는 현재 단계에 적용됩니다. `$progress`는 progress 트랙(빈 경로), `$progress.$active`는 채워진 부분 스타일입니다.

### StyleSet 사용 예시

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

| Event               | Payload  | 설명                       |
| ------------------- | -------- | -------------------------- |
| `update:modelValue` | `number` | 활성 단계가 변경될 때 발생 |
| `change`            | `number` | 활성 단계가 변경될 때 발생 |

## Slots

| Slot    | 설명                                                                                       |
| ------- | ------------------------------------------------------------------------------------------ |
| `step`  | 각 단계 원의 커스텀 콘텐츠; `{ step, index, isSelected, isPrevious, isDisabled }` 수신     |
| `label` | 각 단계 레이블의 커스텀 콘텐츠; `{ step, index, isSelected, isPrevious, isDisabled }` 수신 |

## Accessibility

- 선택된 스텝은 `aria-current="step"`을 가집니다.
- 비활성화된 스텝은 `aria-disabled`를 가집니다.
- 스텝은 roving `tabindex`를 사용하여 선택된 스텝만 Tab 정지점이 됩니다.
- 화살표 왼쪽/오른쪽 키(세로 배치이면 위/아래 키)는 스텝 간 선택을 이동합니다.
- Home과 End 키는 선택을 첫 번째와 마지막 활성 스텝으로 이동합니다.

## Caution

- `steps`나 `disabled`가 바뀌어 선택된 단계가 범위를 벗어나거나 비활성화되면, VsSteps는 가장 가까운 활성 단계를 선택하고 그 index를 emit합니다. 거리가 같은 단계가 둘이면 index가 작은 단계를 선택합니다.
- `modelValue`가 범위를 벗어나거나 비활성화된 단계를 가리키면 VsSteps는 가장 가까운 활성 단계를 선택하고 그 index를 emit합니다. VsSteps는 `-1`을 "선택 없음"으로 그대로 둡니다.
- 활성 단계가 없는 동안(`steps`가 비었거나 모든 단계가 비활성화됨) VsSteps는 `modelValue`를 유지합니다. 범위를 벗어난 값도 유지합니다. 활성 단계가 생기면 위 규칙을 적용합니다.
- 마지막 단계보다 뒤의 index를 유지하는 동안 모든 단계가 완료로 표시됩니다. 진행 바는 100%에 머뭅니다.
