> For English documentation, see [README.md](./README.md).

# VsFocusTrap

키보드 포커스를 단일 자식 요소 내에 가두는 유틸리티 컴포넌트로, 접근성 있는 모달 및 오버레이 인터랙션을 보장합니다.

**사용 가능 버전**: 2.0.0+

## 기능

- `disabled` prop으로 런타임 시 비활성화 가능
- 프로그래밍 방식 제어를 위한 `focus` 및 `blur` 메서드 노출
- 정확히 하나의 루트 자식 요소 필요

## 기본 사용법

```html live
<template>
    <vs-focus-trap>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
            <vs-input placeholder="첫 번째 필드" />
            <vs-input placeholder="두 번째 필드" />
            <vs-button>제출</vs-button>
        </div>
    </vs-focus-trap>
</template>
```

### 초기 포커스

마운트 시 포커스를 받을 요소에 `autofocus`를 추가합니다. `vs-input` 같은 컴포넌트에도 추가할 수 있으며, 이 경우 컴포넌트 안의 첫 번째 포커스 가능한 요소가 포커스를 받습니다. 마운트 시점에 이미 트랩 안에 포커스가 있으면 그대로 유지합니다.

```html
<template>
    <vs-focus-trap>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
            <vs-input autofocus placeholder="Focused on mount" />
            <button>Cancel</button>
            <button>OK</button>
        </div>
    </vs-focus-trap>
</template>
```

### 조건부 비활성화

```html live
<template>
    <vs-focus-trap :disabled="!isModalOpen">
        <div class="modal-content" style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
            <vs-button>액션</vs-button>
            <vs-button @click="isModalOpen = false">닫기</vs-button>
        </div>
    </vs-focus-trap>
</template>

<script setup>
import { ref } from 'vue';
const isModalOpen = ref(true);
</script>
```

## Props

| Prop       | 타입      | 기본값  | 필수 | 설명                                 |
| ---------- | --------- | ------- | ---- | ------------------------------------ |
| `disabled` | `boolean` | `false` |      | 언마운트 없이 포커스 트래핑 비활성화 |

## 타입

VsFocusTrap은 `StyleSet` 인터페이스가 없습니다.

### StyleSet 예시

VsFocusTrap은 `styleSet` prop을 사용하지 않습니다.

## 슬롯

| 슬롯      | 설명                                                          |
| --------- | ------------------------------------------------------------- |
| `default` | 포커스 트랩 경계로 작동할 자식 요소를 정확히 하나 포함해야 함 |

## 메서드

| 메서드  | 파라미터 | 설명                                                   |
| ------- | -------- | ------------------------------------------------------ |
| `focus` | -        | `autofocus` 요소 또는 포커스 트랩 앵커로 포커스 이동   |
| `blur`  | -        | 트랩이 활성화되기 전에 포커스되었던 요소로 포커스 반환 |

## Accessibility

- 자식 요소 안에서 `Tab`과 `Shift+Tab` 키 탐색을 가둡니다.
- 마지막 요소에서 Tab을 누르면 첫 번째 포커스 가능 요소로, 첫 번째 요소에서 Shift+Tab을 누르면 마지막 요소로 포커스를 이동합니다.
- 마운트 시 트랩 안으로 포커스를 이동합니다.
- 언마운트 시 이전에 포커스되어 있던 요소로 포커스를 되돌립니다.
- native `<dialog>` 요소처럼, 마운트 시 트랩 앵커 대신 `autofocus` 요소에 포커스합니다.

## 주의사항

`VsFocusTrap`의 기본 슬롯은 **정확히 하나**의 루트 자식 요소를 포함해야 합니다. 자식 요소가 없거나 여러 개인 경우 에러가 로그되며 트랩이 올바르게 작동하지 않습니다.
