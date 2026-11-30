<template>
    <div :class="['vs-table', colorSchemeClass, classObj]" :style="componentInlineStyle">
        <vs-grid v-if="search || $slots['toolbar']" class="vs-table-toolbar" :column-gap="'1rem'">
            <vs-responsive
                class="vs-table-toolbar-start"
                :grid="{ sm: search ? 7 : 12, md: search ? 9 : 12, lg: search ? 10 : 12 }"
                :style="componentStyleSet.$toolbar"
            >
                <slot name="toolbar" />
            </vs-responsive>
            <vs-responsive v-if="search" class="vs-table-search-input" :grid="{ sm: 5, md: 3, lg: 2 }">
                <vs-form-exclude>
                    <vs-search-input
                        ref="searchInputRef"
                        v-bind="searchOptions"
                        :color-scheme="computedColorScheme"
                        :style-set="componentStyleSet.$search"
                        :disabled="loading"
                        :size
                        @search="searchRows"
                    />
                </vs-form-exclude>
            </vs-responsive>
        </vs-grid>

        <div
            v-if="useStickyHeader"
            ref="stickyScrollRef"
            class="vs-table-sticky-wrapper"
            :style="{ top: componentStyleSet.$stickyHeaderTop }"
        >
            <table class="vs-table-table" :style="stickyTableColumnStyle">
                <vs-table-header
                    class="vs-table-sticky-header"
                    v-bind="headerProps"
                    @sort="updateSort"
                    @select-all="selectAll"
                >
                    <template v-for="name in getSlotNames(VS_TABLE_HEADER_SLOT_PREFIXES)" #[name]="slotData">
                        <slot :name v-bind="slotData || {}" />
                    </template>
                </vs-table-header>
            </table>
        </div>

        <div class="vs-table-content" ref="scrollWrapperRef">
            <div ref="headerSentinelRef" class="vs-table-header-sentinel" aria-hidden="true" />
            <table ref="contentTableRef" class="vs-table-table" :style="tableColumnStyle">
                <caption v-if="$slots['caption']" class="vs-table-caption" :style="componentStyleSet.$caption">
                    <slot name="caption" />
                </caption>
                <vs-table-header
                    class="vs-table-original-header"
                    v-bind="headerProps"
                    @sort="updateSort"
                    @select-all="selectAll"
                >
                    <template v-for="name in getSlotNames(VS_TABLE_HEADER_SLOT_PREFIXES)" #[name]="slotData">
                        <slot :name v-bind="slotData || {}" />
                    </template>
                </vs-table-header>

                <draggable
                    v-if="draggable"
                    tag="tbody"
                    class="vs-table-tbody"
                    v-model="draggableItems"
                    v-bind="DEFAULT_SORTABLE_OPTIONS"
                    :item-key="getItemKey"
                    :disabled="loading"
                    @update="$emit('drag', $event)"
                >
                    <template #item="{ element, index }">
                        <vs-table-row v-bind="getRowProps(element, index)" v-on="rowListeners">
                            <template v-for="name in getSlotNames(VS_TABLE_ITEM_SLOT_PREFIXES)" #[name]="slotData">
                                <slot :name v-bind="slotData || {}" />
                            </template>
                        </vs-table-row>
                    </template>
                </draggable>
                <tbody v-else class="vs-table-tbody">
                    <vs-table-row
                        v-for="(item, index) in displayItems"
                        :key="getItemKey(item)"
                        v-bind="getRowProps(item, index)"
                        v-on="rowListeners"
                    >
                        <template v-for="name in getSlotNames(VS_TABLE_ITEM_SLOT_PREFIXES)" #[name]="slotData">
                            <slot :name v-bind="slotData || {}" />
                        </template>
                    </vs-table-row>
                </tbody>

                <tbody v-if="!displayItems.length" class="vs-table-tbody">
                    <tr class="vs-table-body-row">
                        <td class="vs-table-td vs-table-no-data-cell" colspan="100%">
                            <slot v-if="!loading && $slots['empty']" name="empty" />
                            <div v-else class="vs-table-no-data">
                                <vs-loading v-if="loading" :color-scheme="computedColorScheme" />
                                <template v-else>
                                    <BanIcon class="vs-table-no-data-icon" />
                                    <p class="vs-table-no-data-text">{{ optionMessages.VS_TABLE_NO_DATA }}</p>
                                </template>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <vs-table-pagination
            v-if="pagination && totalPages"
            :options="paginationOptions"
            :page="currentPage"
            :page-size="currentPageSize"
            :total-pages
            :total-count
            :page-start-index
            :page-end-index
            :color-scheme="computedColorScheme"
            :style-set="componentStyleSet"
            :size
            :loading
            @update:page="currentPage = $event"
            @update:page-size="currentPageSize = $event"
        />
    </div>
</template>

<script lang="ts">
import {
    computed,
    defineComponent,
    nextTick,
    onBeforeUnmount,
    onBeforeUpdate,
    onMounted,
    ref,
    toRefs,
    useTemplateRef,
    watch,
    type ComputedRef,
    type PropType,
    type Ref,
    type TemplateRef,
    type WritableComputedRef,
} from 'vue';
import { useIntersectionObserver, useResizeObserver } from '@vueuse/core';
import { VsComponent, type PropsOf, type Size, type UIState } from '@/declaration';
import { functionUtil, logUtil } from '@/utils';
import { getColorSchemeProps, getSearchProps, getStyleSetProps } from '@/props';
import { useColorScheme, useMessages, useSizeClass, useStyleSet } from '@/composables';

import type {
    VsTableCell,
    VsTableColumnDef,
    VsTableItem,
    VsTableItemKey,
    VsTablePaginationOptions,
    VsTableSearchOptions,
    VsTableStyleSet,
} from './types';
import { DEFAULT_SORTABLE_OPTIONS, VS_TABLE_HEADER_SLOT_PREFIXES, VS_TABLE_ITEM_SLOT_PREFIXES } from './constants';
import { useTableColumnComposable, useTableGridTemplateComposable } from './composables/table-column-composable';
import { useTableDragComposable } from './composables/table-drag-composable';
import { useTableExpandComposable } from './composables/table-expand-composable';
import { useTableItemKeyComposable } from './composables/table-item-key-composable';
import { useTablePaginationComposable } from './composables/table-pagination-composable';
import { useTableSearchComposable } from './composables/table-search-composable';
import { useTableSelectionComposable } from './composables/table-selection-composable';
import { useTableSortComposable } from './composables/table-sort-composable';

import type { VsSearchInputRef } from '@/components/vs-search-input/types';

import draggable from 'vuedraggable';
import { BanIcon } from '@lucide/vue';
import VsGrid from '@/components/vs-grid/VsGrid.vue';
import VsLoading from '@/components/vs-loading/VsLoading.vue';
import VsResponsive from '@/components/vs-responsive/VsResponsive.vue';
import VsSearchInput from '@/components/vs-search-input/VsSearchInput.vue';
import VsTableHeader from './VsTableHeader.vue';
import VsTablePagination from './VsTablePagination.vue';
import VsTableRow from './VsTableRow.vue';
import VsFormExclude from '@/components/vs-form/VsFormExclude';

const componentName = VsComponent.VsTable;

export default defineComponent({
    name: componentName,
    components: {
        BanIcon,
        draggable,
        VsFormExclude,
        VsGrid,
        VsLoading,
        VsResponsive,
        VsSearchInput,
        VsTableHeader,
        VsTablePagination,
        VsTableRow,
    },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsTableStyleSet>(),
        ...getSearchProps<VsTableSearchOptions>(),
        columns: {
            type: Array as PropType<VsTableColumnDef[] | string[]>,
            default: () => [],
        },
        items: {
            type: Array as PropType<VsTableItem[]>,
            default: () => [],
            validator: (value: VsTableItem[]) => {
                if (value.length > 0 && typeof value[0] !== 'object') {
                    logUtil.propError(componentName, 'items', 'items must be an array of objects');
                    return false;
                }
                return true;
            },
        },
        itemKey: { type: [String, Function] as PropType<VsTableItemKey> },
        size: { type: String as PropType<Size>, default: 'md' },
        primary: { type: Boolean, default: false },
        responsive: { type: Boolean, default: false },
        stickyHeader: { type: Boolean, default: false },
        loading: { type: Boolean, default: false },
        serverMode: {
            type: Boolean,
            default: false,
            validator: (serverMode: boolean, props: unknown) => {
                const { pagination } = props as PropsOf<typeof VsComponent.VsTable>;
                if (!serverMode || !pagination) {
                    return true;
                }
                const totalItemCount = typeof pagination === 'object' ? pagination.totalItemCount : undefined;
                if (totalItemCount === undefined || totalItemCount === null) {
                    logUtil.propError(
                        componentName,
                        'serverMode',
                        'totalItemCount is required when serverMode is true',
                    );
                    return false;
                }
                if (totalItemCount < 0) {
                    logUtil.propError(componentName, 'serverMode', 'totalItemCount must be greater than or equal to 0');
                    return false;
                }
                return true;
            },
        },
        draggable: { type: Boolean, default: false },
        selectable: {
            type: [Boolean, Function] as PropType<
                boolean | ((item: VsTableItem, index?: number, items?: VsTableItem[]) => boolean)
            >,
            default: false,
        },
        expandable: {
            type: [Boolean, Function] as PropType<
                boolean | ((item: VsTableItem, index?: number, items?: VsTableItem[]) => boolean)
            >,
            default: true,
        },
        state: {
            type: [String, Function] as PropType<
                UIState | ((item: VsTableItem, index?: number, items?: VsTableItem[]) => UIState)
            >,
            default: 'idle',
        },
        pagination: {
            type: [Boolean, Object] as PropType<boolean | VsTablePaginationOptions>,
            default: false,
        },
        // v-model
        selectedItems: {
            type: Array as PropType<VsTableItem[]>,
            default: () => [] as VsTableItem[],
        },
        page: { type: Number as PropType<number> }, // 0-based page index
        pageSize: {
            type: Number as PropType<number>,
            validator: (value: number, props: unknown) => {
                if (value <= 0) {
                    logUtil.propError(componentName, 'pageSize', 'pageSize must be greater than or equal to 1');
                    return false;
                }
                const { pagination } = props as PropsOf<typeof VsComponent.VsTable>;
                const pageSizeOptions = typeof pagination === 'object' ? pagination.pageSizeOptions : undefined;
                if (pageSizeOptions && !pageSizeOptions.some((option) => option.value === value)) {
                    logUtil.propError(
                        componentName,
                        'pageSize',
                        `pageSize ${value} is not in the pageSizeOptions ` +
                            `[${pageSizeOptions.map((option) => option.value).join(', ')}]`,
                    );
                    return false;
                }
                return true;
            },
        },
        pagedItems: { type: Array as PropType<VsTableItem[]>, default: () => [] },
        totalItems: { type: Array as PropType<VsTableItem[]>, default: () => [] },
    },
    emits: [
        'click-cell',
        'click-row',
        'select-row',
        'expand-row',
        'drag',
        'search',
        'paginate',
        'update:selectedItems',
        'update:page',
        'update:pageSize',
        'update:pagedItems',
        'update:totalItems',
    ],
    setup(props, { slots, emit }) {
        const {
            colorScheme,
            styleSet,
            columns: rawColumns,
            items: rawItems,
            itemKey,
            size,
            primary,
            responsive,
            stickyHeader,
            loading,
            serverMode,
            draggable: isDraggable,
            selectable,
            expandable,
            state,
            pagination,
            search: rawSearch,
            selectedItems: rawSelectedItems,
            page: rawPage,
            pageSize: rawPageSize,
        } = toRefs(props);

        const { optionMessages } = useMessages();
        const { colorSchemeClass, computedColorScheme } = useColorScheme(componentName, colorScheme);
        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsTableStyleSet>(
            componentName,
            styleSet,
            computed(() => ({ $pageSizeSelect: { minWidth: '8rem' } })),
        );
        const { sizeClass } = useSizeClass(size);

        const searchInputRef: TemplateRef<VsSearchInputRef> = useTemplateRef('searchInputRef');
        const headerSentinelRef: TemplateRef<HTMLDivElement> = useTemplateRef('headerSentinelRef');
        const contentTableRef: TemplateRef<HTMLTableElement> = useTemplateRef('contentTableRef');
        const scrollWrapperRef: TemplateRef<HTMLDivElement> = useTemplateRef('scrollWrapperRef');
        const stickyScrollRef: TemplateRef<HTMLDivElement> = useTemplateRef('stickyScrollRef');

        const items: ComputedRef<VsTableItem[]> = computed(() => rawItems.value ?? []);
        const getItemState = computed(() =>
            functionUtil.toCallable<[VsTableItem, number?, VsTableItem[]?], UIState>(state.value),
        );

        const { getItemKey } = useTableItemKeyComposable(itemKey);
        const { columns } = useTableColumnComposable(rawColumns, items);
        const { searchOptions, searchedItems } = useTableSearchComposable(searchInputRef, rawSearch, columns, items);
        const { sort, sortedItems, updateSort } = useTableSortComposable(columns, searchedItems);
        const { viewItems, setDragOrder } = useTableDragComposable(sortedItems, items);
        const { paginationOptions, page, pageSize, totalCount, totalPages, pageStartIndex, pageEndIndex } =
            useTablePaginationComposable(
                pagination,
                rawPage,
                rawPageSize,
                serverMode,
                computed(() => viewItems.value.length),
                {
                    updatePage: (nextPage: number) => emit('update:page', nextPage),
                    updatePageSize: (nextPageSize: number) => emit('update:pageSize', nextPageSize),
                },
            );

        const isClientPaged: ComputedRef<boolean> = computed(() => !!pagination.value && !serverMode.value);
        const displayItems: ComputedRef<VsTableItem[]> = computed(() =>
            isClientPaged.value ? viewItems.value.slice(pageStartIndex.value, pageEndIndex.value) : viewItems.value,
        );
        const draggableItems: WritableComputedRef<VsTableItem[]> = computed({
            get: () => displayItems.value,
            set: (nextItems: VsTableItem[]) => setDragOrder(nextItems, isClientPaged.value ? pageStartIndex.value : 0),
        });

        const {
            isSelectable,
            selectedItems,
            anySelectable,
            selectedAll,
            selectedPartial,
            isSelected,
            selectItem,
            selectAll,
            isSameItems,
        } = useTableSelectionComposable(selectable, rawSelectedItems, items, displayItems, getItemKey, serverMode);
        const { isExpandable, anyExpandable, isExpanded, expandItem } = useTableExpandComposable(
            expandable,
            items,
            displayItems,
            getItemKey,
        );
        // slots는 반응형이 아니므로 render 직전마다 존재 여부를 ref에 옮겨 조건부 expand slot을 반영한다
        const hasExpandSlot: Ref<boolean> = ref(!!slots.expand);
        onBeforeUpdate(() => {
            hasExpandSlot.value = !!slots.expand;
        });
        const showExpand: ComputedRef<boolean> = computed(() => anyExpandable.value && hasExpandSlot.value);
        const { gridTemplateColumns, isFitContent } = useTableGridTemplateComposable(columns, {
            drag: isDraggable,
            select: anySelectable,
            expand: showExpand,
        });

        const classObj = computed(() => ({
            'vs-table-responsive': responsive.value,
            // responsive는 container-type 때문에 내용 기반 폭을 가질 수 없다
            'vs-table-fit': isFitContent.value && !responsive.value,
            'vs-primary': primary.value,
            [sizeClass.value]: !!sizeClass.value,
        }));
        const tableColumnStyle = computed(() => ({ gridTemplateColumns: gridTemplateColumns.value }));

        const headerProps = computed(() => ({
            columns: columns.value,
            sort: sort.value,
            colorScheme: computedColorScheme.value,
            styleSet: componentStyleSet.value,
            size: size.value,
            loading: loading.value,
            primary: primary.value,
            selectedAll: selectedAll.value,
            selectedPartial: selectedPartial.value,
            showDrag: isDraggable.value,
            showSelect: anySelectable.value,
            showExpand: showExpand.value,
        }));

        // slots는 반응형이 아니므로 computed로 캐싱하면 조건부 slot(v-if)이 추가·제거될 때 갱신되지 않는다
        function getSlotNames(prefixes: readonly string[]): string[] {
            return Object.keys(slots).filter((slotName) => prefixes.some((prefix) => slotName.startsWith(prefix)));
        }

        function getRowProps(item: VsTableItem, index: number) {
            return {
                item,
                index,
                columns: columns.value,
                colorScheme: computedColorScheme.value,
                styleSet: componentStyleSet.value,
                size: size.value,
                loading: loading.value,
                state: getItemState.value(item, index, displayItems.value),
                selected: isSelected(item),
                expanded: isExpanded(item),
                selectable: isSelectable.value(item, index, displayItems.value),
                expandable: isExpandable.value(item, index, displayItems.value),
                showDrag: isDraggable.value,
                showSelect: anySelectable.value,
                showExpand: showExpand.value,
            };
        }

        function selectRow(item: VsTableItem, index: number, selected: boolean, event: MouseEvent): void {
            if (!selectItem(item, index, selected)) {
                return;
            }
            emit('select-row', item, index, selected, event);
        }

        function expandRow(item: VsTableItem, index: number, expanded: boolean, event: MouseEvent): void {
            if (!expandItem(item, index, expanded)) {
                return;
            }
            emit('expand-row', item, index, expanded, event);
        }

        const rowListeners = {
            'click-cell': (cell: VsTableCell, event: MouseEvent) => emit('click-cell', cell, event),
            'click-row': (item: VsTableItem, index: number, event: MouseEvent) => emit('click-row', item, index, event),
            'select-row': selectRow,
            'expand-row': expandRow,
        };

        function searchRows(searchText: string): void {
            emit('search', displayItems.value, searchText);
        }

        function expand(index: number): void {
            expandItem(displayItems.value[index], index, true);
        }

        function collapse(index: number): void {
            expandItem(displayItems.value[index], index, false);
        }

        /* ── sticky header ── */
        const isHeaderOutOfView: Ref<boolean> = ref(true);
        const useStickyHeader: ComputedRef<boolean> = computed(() => stickyHeader.value && isHeaderOutOfView.value);

        // sticky 헤더는 복제본이라 column의 폭이 실제 table과 달라져서 일치 시키는 작업이 필요
        const stickyColumnTracks: Ref<string> = ref('');
        const stickyTableColumnStyle = computed(() => ({
            gridTemplateColumns: stickyColumnTracks.value || gridTemplateColumns.value,
        }));

        function syncStickyColumns() {
            if (contentTableRef.value) {
                stickyColumnTracks.value = getComputedStyle(contentTableRef.value).gridTemplateColumns;
            }
        }

        function syncStickyScroll() {
            if (stickyScrollRef.value && scrollWrapperRef.value) {
                stickyScrollRef.value.scrollLeft = scrollWrapperRef.value.scrollLeft;
            }
        }

        useResizeObserver(contentTableRef, syncStickyColumns);

        // thead(.vs-table-thead)는 display:contents라 박스가 없어 직접 관측할 수 없다.
        // 콘텐츠 최상단(=헤더 상단)에 둔 sentinel을 관측해, 헤더가 화면 위로 벗어났는지를 판단한다.
        const { pause: pauseHeaderObserver } = useIntersectionObserver(
            headerSentinelRef,
            ([{ isIntersecting }]) => {
                isHeaderOutOfView.value = !isIntersecting;
            },
            // The '999999px' value for rootMargin ensures that the header visibility is considered partially hidden when an x-overflow occurs.
            { threshold: 0, rootMargin: '0px 999999px' },
        );

        watch(useStickyHeader, (visible) => {
            if (visible) {
                nextTick(() => {
                    syncStickyColumns();
                    syncStickyScroll();
                });
            }
        });

        watch(selectedItems, (nextSelectedItems) => emit('update:selectedItems', nextSelectedItems));
        // 초기 selectedItems가 items 기준으로 정리됐다면 부모에도 알린다
        if (!isSameItems(selectedItems.value, rawSelectedItems.value)) {
            emit('update:selectedItems', selectedItems.value);
        }

        // 인라인 search/pagination/columns는 부모 렌더마다 새 배열을 만들므로, 직전 emit과 내용이 같으면 생략해 v-model 무한 갱신을 끊는다
        // prop과 비교하면 v-model 없이 이벤트만 듣는 경우 prop이 늘 기본값 []라서 빈 결과 emit이 빠진다
        function emitOnItemsChange(source: Ref<VsTableItem[]>, event: 'update:pagedItems' | 'update:totalItems') {
            let lastItems: VsTableItem[] | null = null;
            watch(
                source,
                (nextItems) => {
                    if (lastItems && isSameItems(nextItems, lastItems)) {
                        return;
                    }
                    lastItems = nextItems;
                    emit(event, nextItems);
                },
                { immediate: true },
            );
        }
        emitOnItemsChange(displayItems, 'update:pagedItems');
        emitOnItemsChange(viewItems, 'update:totalItems');
        // pageSize 변경은 page를 0으로 리셋하지만 두 변경이 같은 tick에 일어나므로 콜백은 한 번만 실행된다.
        watch([page, pageSize], ([nextPage, nextPageSize]) => emit('paginate', nextPage, nextPageSize));

        onMounted(() => {
            scrollWrapperRef.value?.addEventListener('scroll', syncStickyScroll, { passive: true });

            if (serverMode.value && pagination.value) {
                emit('paginate', page.value, pageSize.value);
            }
        });

        onBeforeUnmount(() => {
            pauseHeaderObserver();
            scrollWrapperRef.value?.removeEventListener('scroll', syncStickyScroll);
        });

        return {
            DEFAULT_SORTABLE_OPTIONS,
            optionMessages,
            colorSchemeClass,
            computedColorScheme,
            componentStyleSet,
            componentInlineStyle,
            classObj,
            searchInputRef,
            headerSentinelRef,
            contentTableRef,
            scrollWrapperRef,
            stickyScrollRef,
            VS_TABLE_HEADER_SLOT_PREFIXES,
            VS_TABLE_ITEM_SLOT_PREFIXES,
            getSlotNames,
            headerProps,
            rowListeners,
            searchOptions,
            displayItems,
            draggableItems,
            tableColumnStyle,
            stickyTableColumnStyle,
            useStickyHeader,
            paginationOptions,
            currentPage: page,
            currentPageSize: pageSize,
            totalPages,
            totalCount,
            pageStartIndex,
            pageEndIndex,
            getItemKey,
            getRowProps,
            searchRows,
            updateSort,
            selectAll,
            expand,
            collapse,
        };
    },
});
</script>

<style src="./VsTable.css" />
