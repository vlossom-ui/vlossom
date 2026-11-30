<template>
    <thead class="vs-table-thead">
        <tr v-if="columns.length" class="vs-table-header-row" :style="headerStyle">
            <th v-if="showDrag" :class="['vs-table-th', TABLE_DRAG_HANDLE_CLASS]" :style="cellStyle">
                <GripVerticalIcon />
            </th>

            <th
                v-if="showSelect"
                class="vs-table-th vs-table-select-handle"
                :style="cellStyle"
                @click.stop="toggleSelectAll(!selectedAll, $event)"
            >
                <slot
                    v-if="$slots['select']"
                    name="select"
                    :item="null"
                    :value="selectedAll || selectedPartial"
                    :rowIdx="0"
                />
                <vs-checkbox
                    v-else
                    :color-scheme
                    :disabled="loading"
                    :size
                    :style-set="checkboxStyleSet"
                    :model-value="selectedAll"
                    :indeterminate="selectedPartial"
                    @toggle="toggleSelectAll"
                />
            </th>

            <th
                v-for="(column, colIdx) in columns"
                :key="column.key"
                class="vs-table-th"
                :style="getCellStyle(column)"
                :aria-sort="getAriaSort(column)"
            >
                <slot
                    v-if="getSlotName(column.key, colIdx)"
                    :name="getSlotName(column.key, colIdx)"
                    :item="column"
                    :value="column.label"
                    :colIdx
                    :rowIdx="0"
                />
                <span v-else class="vs-table-cell-text">{{ column.label }}</span>
                <button
                    v-if="column.sortable"
                    type="button"
                    class="vs-table-sort-button"
                    :aria-label="
                        formatMessage(optionMessages.VS_ARIA_TABLE_SORT, { label: column.label ?? column.key })
                    "
                    :disabled="loading"
                    @click.stop="sortColumn(column.key)"
                >
                    <component :is="getSortIcon(column)" class="vs-table-sort-icon" aria-hidden="true" />
                </button>
            </th>

            <th v-if="showExpand" class="vs-table-th vs-table-expand-handle" :style="cellStyle" />
        </tr>
    </thead>
</template>

<script lang="ts">
import {
    computed,
    defineComponent,
    toRefs,
    type Component,
    type ComputedRef,
    type CSSProperties,
    type PropType,
} from 'vue';
import { useMessages } from '@/composables';
import { objectUtil } from '@/utils';
import type { ColorScheme, Size } from '@/declaration';
import { VsTableSortType, type VsTableColumnDef, type VsTableSort, type VsTableStyleSet } from './types';
import { JUSTIFY_CONTENTS, TABLE_DRAG_HANDLE_CLASS } from './constants';

import type { VsCheckboxStyleSet } from '@/components/vs-checkbox/types';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, GripVerticalIcon } from '@lucide/vue';
import VsCheckbox from '@/components/vs-checkbox/VsCheckbox.vue';

export default defineComponent({
    components: { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, GripVerticalIcon, VsCheckbox },
    props: {
        columns: { type: Array as PropType<VsTableColumnDef[]>, default: () => [] },
        sort: { type: Object as PropType<VsTableSort>, default: () => ({ key: '', type: VsTableSortType.NONE }) },
        colorScheme: { type: String as PropType<ColorScheme> },
        styleSet: { type: Object as PropType<VsTableStyleSet>, default: () => ({}) },
        size: { type: String as PropType<Size>, default: 'md' },
        loading: { type: Boolean, default: false },
        primary: { type: Boolean, default: false },
        selectedAll: { type: Boolean, default: false },
        selectedPartial: { type: Boolean, default: false },
        showDrag: { type: Boolean, default: false },
        showSelect: { type: Boolean, default: false },
        showExpand: { type: Boolean, default: false },
    },
    emits: ['sort', 'select-all'],
    setup(props, { emit, slots }) {
        const { sort, styleSet, primary, loading } = toRefs(props);
        const { optionMessages, formatMessage } = useMessages();

        const cellStyle: ComputedRef<CSSProperties | undefined> = computed(() => styleSet.value.$cell);
        const headerStyle: ComputedRef<CSSProperties> = computed(() => {
            const { $selected, ...baseRow } = styleSet.value.$row ?? {};
            return objectUtil.assign(baseRow, styleSet.value.$header ?? {});
        });
        const checkboxStyleSet: ComputedRef<VsCheckboxStyleSet> = computed(() => {
            if (!primary.value) {
                return {};
            }
            return {
                $checkboxColor: 'var(--vs-cs-surface)',
                $checkboxCheckedColor: 'var(--vs-cs-text-tinted)',
            };
        });

        function getCellStyle(column: VsTableColumnDef): CSSProperties {
            const align = column.headerAlign;
            return {
                ...cellStyle.value,
                ...(align && { textAlign: align, justifyContent: JUSTIFY_CONTENTS[align] }),
            };
        }

        function getSlotName(colKey: string, colIdx: number): string {
            const candidates = [
                `header-${colKey}`,
                `header-col${colIdx}-row0`,
                'header-row0',
                `header-col${colIdx}`,
                'header',
            ];
            return candidates.find((name) => name in slots) || '';
        }

        function getSortIcon(column: VsTableColumnDef): Component {
            if (column.key !== sort.value.key) {
                return ArrowUpDownIcon;
            }
            if (sort.value.type === VsTableSortType.ASCEND) {
                return ArrowUpIcon;
            }
            if (sort.value.type === VsTableSortType.DESCEND) {
                return ArrowDownIcon;
            }
            return ArrowUpDownIcon;
        }

        function getAriaSort(column: VsTableColumnDef): 'ascending' | 'descending' | 'none' | undefined {
            if (!column.sortable) {
                return undefined;
            }
            if (column.key === sort.value.key && sort.value.type === VsTableSortType.ASCEND) {
                return 'ascending';
            }
            if (column.key === sort.value.key && sort.value.type === VsTableSortType.DESCEND) {
                return 'descending';
            }
            return 'none';
        }

        function sortColumn(colKey: string): void {
            if (loading.value) {
                return;
            }
            emit('sort', colKey);
        }

        function toggleSelectAll(selected: boolean, event: MouseEvent): void {
            if (loading.value) {
                return;
            }
            emit('select-all', selected, event);
        }

        return {
            optionMessages,
            formatMessage,
            getAriaSort,
            TABLE_DRAG_HANDLE_CLASS,
            cellStyle,
            headerStyle,
            checkboxStyleSet,
            getCellStyle,
            getSlotName,
            getSortIcon,
            sortColumn,
            toggleSelectAll,
        };
    },
});
</script>
