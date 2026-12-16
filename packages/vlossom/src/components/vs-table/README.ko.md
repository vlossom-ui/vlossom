> For English documentation, see [README.md](./README.md).

# VsTable

정렬, 검색, 페이지네이션, 선택, 드래그 앤 드롭, 확장 행을 아이템(행) 단위로 다루는 데이터 테이블 컴포넌트입니다.

**사용 가능 버전**: 2.1.0+

## 기능

- 컬럼 정렬, 내장 검색, 페이지네이션 (클라이언트/서버 모드)
- 아이템을 기준으로 동작하는 행 선택과 확장 행 패널
- `items`를 변경하지 않는 드래그 앤 드롭 행 재정렬
- 자동 레이아웃 동기화를 지원하는 스티키 헤더
- 작은 화면에서 컬럼을 세로로 쌓는 반응형 레이아웃

## 기본 사용법

```html live
<template>
    <vs-table :columns="columns" :items="items" item-key="id" />
</template>

<script setup>
const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'age', label: 'Age' },
];
const items = [
    { id: 1, name: 'Alice', age: 30 },
    { id: 2, name: 'Bob', age: 25 },
];
</script>
```

`columns`에는 문자열 배열(`['name', 'age']`)도 전달할 수 있고, 비어 있으면 첫 아이템의 키를 컬럼으로 사용합니다.

### 행 식별

`itemKey`는 무엇을 하나의 행으로 볼지 정합니다. 필드 이름(중첩 경로 가능) 또는 함수를 전달합니다. 지정하지 않으면 아이템 객체의 동일성을 기준으로 하기 때문에, 데이터를 다시 조회해 아이템 객체를 새로 만들어 교체하면 선택/확장 상태가 사라지고 행이 다시 마운트됩니다. 지정하면 이렇게 교체해도 선택이 유지되고, `selectedItems`도 새 아이템 객체로 갱신됩니다. `selectedItems`에는 `items`에 key가 있는 행만 남습니다. 선택된 행이 `items`에서 빠지면 선택이 해제되고, `selectedItems`로 넘긴 행 중 `items`에 없는 행은 제외됩니다. 단 `serverMode`에서는 `items`가 현재 페이지만 담고 있으므로 다른 페이지의 선택은 유지됩니다.

```html live
<template>
    <vs-table :columns="columns" :items="items" :item-key="(item) => item.user.id" />
</template>

<script setup>
const items = [
    { user: { id: 101 }, name: 'Alice', age: 30 },
    { user: { id: 102 }, name: 'Bob', age: 25 },
];
</script>
```

### 검색 및 페이지네이션

```html live
<template>
    <vs-table :columns="columns" :items="items" search pagination />
</template>
```

### 검색 범위

검색은 테이블 바디에 렌더링된 값을 대상으로 동작하므로, 컬럼의 `transform` 결과도 화면에 보이는 그대로 검색됩니다. 셀 또는 extra key 중 하나라도 일치하면 행이 검색되며, 셀 값을 이어 붙이지 않으므로 정규식 `^`, `$`는 각 셀을 기준으로 동작합니다. 범위는 두 가지 옵션으로 조정합니다.

- 컬럼의 `skipSearch`: 렌더링되는 컬럼을 검색 대상에서 제외합니다.
- `search.extraKeys`: 어떤 컬럼으로도 렌더링되지 않는 아이템 필드를 검색 대상에 추가합니다. 슬롯으로 값을 다른 셀에 끌어와 보여주거나, 숨겨진 메타데이터로 필터링할 때 사용합니다.

```html live
<template>
    <vs-table :columns="columns" :items="items" :search="{ extraKeys: ['tags'] }">
        <template #item-name="{ item }">{{ item.name }} ({{ item.tags }})</template>
    </vs-table>
</template>

<script setup>
const columns = [
    { key: 'name', label: 'Name' },
    { key: 'note', label: 'Note', skipSearch: true },
];
const items = [
    { id: 1, name: 'Alice', tags: 'admin, editor', note: 'Team lead' },
    { id: 2, name: 'Bob', tags: 'viewer', note: 'On leave' },
];
</script>
```

둘 다 컬럼 `key`와 동일하게 점 경로(`'metadata.email'`)를 지원합니다. `skipSearch` 컬럼이거나 그 하위 경로인 키는 `extraKeys`에 넣어도 제외된 상태로 유지됩니다.

키가 객체나 배열을 가리키면 내부의 모든 값이 검색 대상이 되며, 클래스 인스턴스도 포함됩니다. 자기 자신의 열거 가능한 속성만 검색하므로 프로토타입 getter 값은 별도의 키가 필요합니다. 함수와 바이너리 값(`TypedArray`, `Blob`)은 무시하고, `Date`는 ISO 문자열로 검색합니다.

### 선택 가능한 행

```html live
<template>
    <vs-table :columns="columns" :items="items" item-key="id" selectable v-model:selected-items="selected" />
</template>

<script setup>
import { ref } from 'vue';
const selected = ref([]);
</script>
```

헤더 체크박스는 현재 렌더된 행, 즉 검색 후 현재 페이지에 남은 행 중 선택 가능한 행만 전체 선택하거나 해제합니다. 렌더되지 않은 행의 선택 상태는 그대로 유지됩니다.

### 확장 가능한 행

`expandable`의 기본값은 `true`지만, 확장 UI(토글 버튼과 확장 패널)는 `expand` 슬롯이 있을 때만 렌더링됩니다. `:expandable="false"`를 전달하면 확장 기능을 완전히 끕니다.

```html live
<template>
    <vs-table :columns="columns" :items="items" item-key="id">
        <template #expand="{ item }">
            <div>{{ item.detail }}</div>
        </template>
    </vs-table>
</template>

<script setup>
const items = [
    { id: 1, name: 'Alice', age: 30, detail: 'Joined in 2021. Works on the design system.' },
    { id: 2, name: 'Bob', age: 25, detail: 'Joined in 2023. Works on the data team.' },
];
</script>
```

### 테이블이 보여주는 아이템 가져오기

`items`는 입력이며 테이블은 이 배열을 변경하지 않습니다. 검색 · 정렬 · 드래그가 반영된 현재 상태는 출력용 v-model로 가져옵니다.

```html live
<template>
    <vs-table
        :columns="columns"
        :items="items"
        item-key="id"
        search
        pagination
        draggable
        selectable
        v-model:paged-items="pagedItems"
        v-model:total-items="totalItems"
        v-model:selected-items="selectedItems"
    />
    <p>pagedItems: {{ pagedItems.map((item) => item.name).join(', ') }}</p>
    <p>totalItems: {{ totalItems.map((item) => item.name).join(', ') }}</p>
    <p>selectedItems: {{ selectedItems.map((item) => item.name).join(', ') }}</p>
</template>

<script setup>
import { ref } from 'vue';
const pagedItems = ref([]);
const totalItems = ref([]);
const selectedItems = ref([]);
</script>
```

- `pagedItems`: 현재 페이지에 보이는 행
- `totalItems`: 검색과 정렬을 거친 전체 행을 화면 순서대로 (페이지네이션으로 가려진 행 포함)
- `selectedItems`: 현재 선택된 행

### 드래그 가능한 행

드래그는 화면에 보이는 순서를 재배열하며, 정렬이 켜져 있어도 동작합니다. `items`는 그대로 유지되므로 바뀐 순서는 `totalItems` / `pagedItems`나 `drag` 이벤트로 읽습니다. `items`, 검색어, 정렬이 바뀌면 드래그 순서는 버려지고, 페이지네이션이 있으면 드래그는 현재 페이지가 차지한 자리 안에서만 순서를 바꿉니다.

```html live
<template>
    <vs-table :columns="columns" :items="items" item-key="id" draggable v-model:total-items="orderedItems" />
</template>
```

### 빈 상태

행이 없을 때 기본 "No data" 자리표시자 대신 `empty` 슬롯을 렌더링합니다. `loading`이 true이면 로딩 인디케이터가 우선합니다.

```html live
<template>
    <vs-table :columns="columns" :items="[]">
        <template #empty>
            <div>조건에 맞는 결과가 없습니다.</div>
        </template>
    </vs-table>
</template>
```

### 서버 모드

```html live
<template>
    <vs-table
        :columns="columns"
        :items="items"
        item-key="id"
        server-mode
        :pagination="{ totalItemCount: totalCount }"
        v-model:page="page"
        v-model:page-size="pageSize"
        @paginate="fetchData"
    />
</template>
```

## Props

| Prop            | Type                                           | Default  | Description                                                                                                          |
| --------------- | ---------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------- |
| `colorScheme`   | `string`                                       |          | 컴포넌트 컬러 스킴                                                                                                   |
| `styleSet`      | `string \| VsTableStyleSet`                    |          | 컴포넌트 스타일 세트                                                                                                 |
| `columns`       | `VsTableColumnDef[] \| string[]`               | `[]`     | 컬럼 정의. 비어 있으면 첫 아이템의 키를 사용합니다                                                                   |
| `items`         | `VsTableItem[]`                                | `[]`     | 데이터 행. 테이블이 변경하지 않습니다                                                                                |
| `itemKey`       | `string \| ((item) => string \| number)`       |          | 행 식별 키. 생략하면 아이템 객체의 동일성을 사용합니다                                                               |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`         | `'md'`   | 테이블 크기 — 셀 패딩/폰트에 반영되고 검색 입력, 페이지네이션(페이지 크기 셀렉트 포함), 선택 체크박스로 전파됩니다   |
| `draggable`     | `boolean`                                      | `false`  | 드래그 앤 드롭 행 재정렬 활성화                                                                                      |
| `expandable`    | `boolean \| (item, index?, items?) => boolean` | `true`   | 행 확장 활성화. 확장 UI는 `expand` 슬롯이 있을 때만 렌더링됩니다                                                     |
| `loading`       | `boolean`                                      | `false`  | 로딩 상태 표시 및 검색/페이지네이션/드래그/선택 비활성화                                                             |
| `page`          | `number`                                       |          | 현재 페이지 인덱스 (0부터 시작), v-model                                                                             |
| `pageSize`      | `number`                                       |          | 페이지당 행 수, v-model. 기본값은 pageSizeOptions의 첫 번째 값                                                       |
| `pagedItems`    | `VsTableItem[]`                                | `[]`     | 현재 페이지의 행. 읽기 전용 `v-model:paged-items` (출력 전용). 외부에서 설정한 값은 무시됩니다.                      |
| `pagination`    | `boolean \| VsTablePaginationOptions`          | `false`  | 페이지네이션 활성화                                                                                                  |
| `primary`       | `boolean`                                      | `false`  | 헤더에 primary 색상 적용                                                                                             |
| `responsive`    | `boolean`                                      | `false`  | 테이블 너비가 `sm` [브레이크포인트](../vs-responsive/README.md#breakpoints) 미만이면 각 행을 세로로 쌓아 표시        |
| `search`        | `boolean \| SearchOptions`                     | `false`  | 내장 검색 활성화                                                                                                     |
| `selectable`    | `boolean \| (item, index?, items?) => boolean` | `false`  | 행 선택 활성화                                                                                                       |
| `selectedItems` | `VsTableItem[]`                                | `[]`     | 선택된 행, v-model                                                                                                   |
| `serverMode`    | `boolean`                                      | `false`  | 서버 사이드 페이지네이션 모드                                                                                        |
| `state`         | `UIState \| (item, index?, items?) => UIState` | `'idle'` | 행 상태 스타일                                                                                                       |
| `stickyHeader`  | `boolean`                                      | `false`  | 스크롤 시 헤더 고정                                                                                                  |
| `totalItems`    | `VsTableItem[]`                                | `[]`     | 검색과 정렬을 거친 전체 행(화면 순서). 읽기 전용 `v-model:total-items` (출력 전용). 외부에서 설정한 값은 무시됩니다. |

`selectable`, `expandable`, `state`를 함수로 전달하면 `index`는 현재 화면에 표시된 행 중 위치이고 `items`는 그 표시된 행 목록이므로, `items[index]`는 항상 `item`입니다.

## Types

```typescript
interface VsTableStyleSet extends CSSProperties {
    $toolbar?: CSSProperties;
    $search?: VsSearchInputStyleSet;
    $caption?: CSSProperties;
    $header?: CSSProperties;
    $stickyHeaderTop?: string;
    $row?: CSSProperties & {
        $selected?: CSSProperties;
    };
    $cell?: CSSProperties;
    $pagination?: VsPaginationStyleSet;
    $pageSizeSelect?: VsSelectStyleSet;
}

type VsTableItemKey<I = VsTableItem> = VsTableColumnKey<I> | ((item: I) => string | number);

interface SearchOptions {
    useRegex?: boolean;
    useCaseSensitive?: boolean;
    placeholder?: string;
    extraKeys?: string[];
}

interface VsTableColumnDef<I = VsTableItem> {
    key: VsTableColumnKey<I>;
    label: string;
    headerAlign?: TextAlignment;
    align?: TextAlignment;
    verticalAlign?: VerticalAlignment;
    minWidth?: SizeProp;
    maxWidth?: SizeProp;
    width?: SizeProp;
    sortable?: boolean;
    sortBy?: VsTableColumnKey<I>;
    skipSearch?: boolean;
    transform?: (value: any, item: I) => unknown;
}

interface VsTableCell<I = VsTableItem> {
    item: I;
    value: unknown;
    colKey: VsTableColumnKey<I>;
    rowIdx: number;
    colIdx: number;
}

interface VsTablePaginationOptions {
    pageSizeOptions?: VsTablePageSizeOptions;
    showPageSizeSelect?: boolean;
    showingLength?: number;
    edgeButtons?: boolean;
    showTotal?: boolean;
    totalItemCount?: number;
}
```

`maxWidth`만 지정한 컬럼은 `6rem`보다 좁아지지 않습니다. `maxWidth`가 `6rem`보다 작으면 `maxWidth`까지만 줄어듭니다. 다른 최소 폭이 필요하면 `minWidth`를 함께 지정하세요.

### StyleSet 예시

```html live
<template>
    <vs-table
        :columns="columns"
        :items="items"
        :style-set="{
            borderRadius: '0.5rem', overflow: 'hidden',
            $header: { fontSize: '0.875rem', fontWeight: 700 },
            $stickyHeaderTop: '60px',
            $row: {
                height: '3rem',
                $selected: { backgroundColor: '#e3f2fd' },
            },
            $cell: { padding: '0.5rem 1rem' },
        }"
    />
</template>
```

`$stickyHeaderTop`은 `stickyHeader`가 켜져 있을 때 나타나는 고정 헤더의 `top` 오프셋입니다. 기본값은 뷰포트 최상단(`0`)이며, 고정 앱 헤더 아래로 내리려면 `'60px'`처럼 지정합니다.

## Events

| Event                  | Payload                                                                    | Description                                                                            |
| ---------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `click-cell`           | `(cell: VsTableCell, event: MouseEvent)`                                   | 바디 셀을 클릭했을 때                                                                  |
| `click-row`            | `(item: VsTableItem, index: number, event: MouseEvent)`                    | 바디 행을 클릭했을 때                                                                  |
| `select-row`           | `(item: VsTableItem, index: number, selected: boolean, event: MouseEvent)` | 행이 선택되거나 해제됐을 때                                                            |
| `expand-row`           | `(item: VsTableItem, index: number, expanded: boolean, event: MouseEvent)` | 행이 펼쳐지거나 접혔을 때                                                              |
| `drag`                 | `(event: { oldIndex: number; newIndex: number })`                          | 드래그 앤 드롭으로 순서가 바뀐 뒤. SortableJS의 드래그 이벤트 객체를 그대로 전달합니다 |
| `search`               | `(items: VsTableItem[], searchText: string)`                               | 검색 시. 필터링 후 화면에 보이는 행과 함께 발생합니다                                  |
| `paginate`             | `(nextPage: number, pageSize: number)`                                     | 페이지 또는 페이지 크기가 바뀌었을 때 (페이지 크기가 바뀌면 페이지는 0으로 리셋)       |
| `update:selectedItems` | `VsTableItem[]`                                                            | 선택된 행이 바뀌었을 때                                                                |
| `update:page`          | `number`                                                                   | 현재 페이지가 바뀌었을 때                                                              |
| `update:pageSize`      | `number`                                                                   | 페이지 크기가 바뀌었을 때                                                              |
| `update:pagedItems`    | `VsTableItem[]`                                                            | 현재 페이지의 행이 바뀌었을 때                                                         |
| `update:totalItems`    | `VsTableItem[]`                                                            | 검색/정렬을 거친 전체 행이 바뀌었을 때                                                 |

`index`는 현재 화면에 표시된 행들 안에서의 위치입니다.

## Slots

| Slot           | Slot Props                                          | Description                                                 |
| -------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| `toolbar`      |                                                     | 검색 입력 왼쪽 영역. 액션 버튼이나 커스텀 컨트롤을 넣습니다 |
| `caption`      |                                                     | 테이블 캡션                                                 |
| `header-[key]` | `{ item: VsTableColumnDef, value, colIdx, rowIdx }` | 특정 컬럼 키의 헤더 셀                                      |
| `item-[key]`   | `{ item: VsTableItem, value, colIdx, rowIdx }`      | 특정 컬럼 키의 아이템 셀                                    |
| `select`       | `{ item, value, rowIdx }`                           | 헤더와 바디 행의 선택 컬럼 셀                               |
| `expand`       | `{ item, value, rowIdx }`                           | 확장 패널. 확장 UI를 렌더링하려면 반드시 필요합니다         |
| `empty`        |                                                     | 행이 없을 때 표시할 내용                                    |

헤더 셀 슬롯은 `header-`, 바디 셀 슬롯은 `item-` 접두사를 쓰며, 각각 `[key]` → `col{colIdx}-row{rowIdx}` → `row{rowIdx}` → `col{colIdx}` → 접두사 단독(`header` / `item`) 순으로 매칭됩니다.

전달된 슬롯이 아무것도 렌더링하지 않으면 셀은 빈 칸으로 남습니다. 기본 내용을 보여주려면 슬롯 `<template>` 자체에 `v-if`를 걸면 됩니다.

`select` 슬롯은 헤더와 모든 바디 행의 선택 컬럼 셀을 한 번에 교체합니다. 헤더 셀에서는 `item`이 `null`이고 `value`가 전체 선택 상태, `rowIdx`가 `0`이므로 `item`으로 헤더 여부를 구분합니다. 셀 아무 곳이나 클릭하면 선택이 토글되므로 커스텀 콘텐츠에 별도 클릭 핸들러는 필요 없으며, `selectable`에서 제외된 행은 토글되지 않습니다.

## Methods

| Method     | Parameters      | Description                                                                                     |
| ---------- | --------------- | ----------------------------------------------------------------------------------------------- |
| `expand`   | `index: number` | 현재 표시된 행 중 해당 index의 행을 펼칩니다. 행이 없거나 확장 불가면 아무 동작도 하지 않습니다 |
| `collapse` | `index: number` | 현재 표시된 행 중 해당 index의 행을 접습니다. 행이 없거나 확장 불가면 아무 동작도 하지 않습니다 |

## Accessibility

- 정렬 가능한 컬럼 헤더는 현재 정렬 상태에 따라 `aria-sort`를 `ascending`, `descending`, `none` 중 하나로 설정합니다.
- 정렬 가능한 컬럼 헤더의 정렬 버튼은 컬럼명을 담은 `aria-label`을 가집니다.
- 정렬 아이콘은 `aria-hidden="true"`로 보조 기술에서 숨겨집니다.
- 행 확장 버튼은 `aria-label`을 가집니다.
- 행 확장 버튼은 행이 펼쳐졌는지에 따라 `aria-expanded`를 설정합니다.
- 행 확장 아이콘은 `aria-hidden="true"`로 보조 기술에서 숨겨집니다.

## Caution

- 행 이벤트는 셀 객체가 아니라 아이템을 전달합니다. 값이 필요하면 `item`에서 읽거나, 렌더링된 셀 값이 필요할 때 `click-cell`을 사용하세요.
- 헤더 셀 클릭은 `click-cell`을 발생시키지 않습니다. 정렬은 `sortable` 컬럼의 정렬 아이콘으로 트리거됩니다.
- `responsive` 레이아웃에서는 헤더가 숨겨지고 각 셀에 컬럼의 `label` 텍스트가 라벨로 표시됩니다. `header-*` 슬롯 내용은 이 라벨에 렌더링되지 않습니다.
- 드래그는 테이블이 보여주는 순서만 바꿉니다. `items`가 갱신돼도 순서를 유지해야 한다면 `totalItems`나 `drag` 이벤트로 받아 직접 저장하세요.
- `items`는 템플릿 안의 배열 리터럴이 아니라 `ref`, `computed`, API 응답처럼 참조가 유지되는 값으로 넘기세요. 템플릿 리터럴은 부모가 렌더될 때마다 새 행 객체를 만들기 때문에, `v-model:total-items`나 `v-model:paged-items`를 함께 바인딩하면 갱신이 무한 반복됩니다.
- 저장해 둔 선택을 복원하려면 `items`가 로드된 뒤에 `selectedItems`를 넣으세요. 아직 `items`에 없는 행은 선택에서 제외됩니다.
- 페이지 수가 줄어 현재 page가 범위를 벗어나면 테이블은 가장 가까운 페이지로 이동하고 `update:page`와 `paginate`를 emit합니다. 페이지 수는 `items`가 줄 때, client mode에서 검색 결과가 줄 때, server mode에서 `totalItemCount`가 줄 때 줄어듭니다. 첫 페이지로 돌아가지 않습니다. 첫 페이지를 보이려면 `page`를 `0`으로 설정하세요.
- `loading`이 `true`이거나 총 개수가 `0`인 동안 테이블은 `page`를 유지합니다. loading이 끝나거나 총 개수가 `0`보다 커지면 위 규칙을 적용합니다.
