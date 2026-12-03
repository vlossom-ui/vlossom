<template>
    <tr :class="['vs-table-body-row', { 'vs-selected': selected }, stateClasses]" :style="rowStyle">
        <td v-if="showDrag" :class="['vs-table-td', TABLE_DRAG_HANDLE_CLASS]" :style="cellStyle">
            <GripVerticalIcon />
        </td>

        <td
            v-if="showSelect"
            class="vs-table-td vs-table-select-handle"
            :style="cellStyle"
            @click.stop="toggleSelect(!selected, $event)"
        >
            <slot v-if="$slots['select']" name="select" :item :value="selected" :rowIdx="index" />
            <vs-checkbox
                v-else-if="selectable"
                :color-scheme
                :disabled="loading"
                :size
                :model-value="selected"
                @toggle="toggleSelect"
            />
        </td>

        <td
            v-for="(column, colIdx) in columns"
            :key="column.key"
            class="vs-table-td"
            :style="getCellStyle(column)"
            :data-label="column.label"
            @click.stop="clickCell(column, colIdx, $event)"
        >
            <vs-skeleton v-if="loading" :color-scheme :style-set="{ height: '1lh' }" />
            <slot
                v-else-if="getSlotName(column.key, colIdx)"
                :name="getSlotName(column.key, colIdx)"
                :item
                :value="getCellValue(item, column)"
                :colIdx
                :rowIdx="index"
            />
            <span v-else class="vs-table-cell-text w-full">{{ getCellValue(item, column) }}</span>
        </td>

        <template v-if="showExpand">
            <td class="vs-table-td vs-table-expand-handle" :style="cellStyle">
                <vs-button
                    v-if="expandable"
                    :color-scheme
                    :disabled="loading"
                    :style-set="expandButtonStyleSet"
                    :size
                    :aria-label="formatMessage(optionMessages.VS_ARIA_TABLE_EXPAND_ROW)"
                    :aria-expanded="expanded"
                    @click.prevent.stop="$emit('expand-row', item, index, !expanded, $event)"
                >
                    <ChevronDownIcon
                        aria-hidden="true"
                        class="vs-table-expand-icon"
                        :class="{ 'rotate-180': expanded }"
                    />
                </vs-button>
            </td>
            <td class="vs-table-td vs-table-expanded-row">
                <vs-expandable :open="expanded" :size :style-set="expandedPanelStyleSet">
                    <div class="vs-table-expand-content">
                        <slot name="expand" :item :value="expanded" :rowIdx="index" />
                    </div>
                </vs-expandable>
            </td>
        </template>
    </tr>
</template>

<script lang="ts">
import { computed, defineComponent, toRefs, type ComputedRef, type CSSProperties, type PropType } from 'vue';
import { objectUtil } from '@/utils';
import { useMessages, useStateClass } from '@/composables';
import type { ColorScheme, Size, UIState } from '@/declaration';
import type { VsTableColumnDef, VsTableItem, VsTableStyleSet } from './types';
import { ALIGN_ITEMS, JUSTIFY_CONTENTS, TABLE_DRAG_HANDLE_CLASS } from './constants';
import { getCellValue } from './composables/table-column-composable';

import type { VsButtonStyleSet } from '@/components/vs-button/types';
import type { VsExpandableStyleSet } from '@/components/vs-expandable/types';
import { ChevronDownIcon, GripVerticalIcon } from '@lucide/vue';
import VsButton from '@/components/vs-button/VsButton.vue';
import VsCheckbox from '@/components/vs-checkbox/VsCheckbox.vue';
import VsExpandable from '@/components/vs-expandable/VsExpandable.vue';
import VsSkeleton from '@/components/vs-skeleton/VsSkeleton.vue';

export default defineComponent({
    components: { ChevronDownIcon, GripVerticalIcon, VsButton, VsCheckbox, VsExpandable, VsSkeleton },
    props: {
        item: { type: null as unknown as PropType<VsTableItem>, required: true },
        index: { type: Number, required: true },
        columns: { type: Array as PropType<VsTableColumnDef[]>, default: () => [] },
        colorScheme: { type: String as PropType<ColorScheme> },
        styleSet: { type: Object as PropType<VsTableStyleSet>, default: () => ({}) },
        size: { type: String as PropType<Size>, default: 'md' },
        state: { type: String as PropType<UIState>, default: 'idle' },
        loading: { type: Boolean, default: false },
        selected: { type: Boolean, default: false },
        expanded: { type: Boolean, default: false },
        selectable: { type: Boolean, default: false },
        expandable: { type: Boolean, default: false },
        showDrag: { type: Boolean, default: false },
        showSelect: { type: Boolean, default: false },
        showExpand: { type: Boolean, default: false },
    },
    emits: ['click-cell', 'click-row', 'select-row', 'expand-row'],
    setup(props, { emit, slots }) {
        const { item, index, styleSet, state, selected, loading } = toRefs(props);
        const { optionMessages, formatMessage } = useMessages();

        const { stateClasses } = useStateClass(state);

        const expandButtonStyleSet: ComputedRef<VsButtonStyleSet> = computed(() => ({
            $content: { padding: '0' },
            border: 'none',
            width: 'calc(var(--vs-size-height, var(--vs-comp-height-md)) * 0.75)',
            height: 'calc(var(--vs-size-height, var(--vs-comp-height-md)) * 0.75)',
            backgroundColor: 'var(--vs-cs-bg-tinted)',
            color: 'var(--vs-cs-text-tinted)',
        }));
        const expandedPanelStyleSet: ComputedRef<VsExpandableStyleSet> = computed(() => ({
            borderTop: '1px dashed var(--vs-cs-border)',
            backgroundColor: 'var(--vs-no-color)',
            boxShadow: 'inset 0 0 0.6rem 0 var(--vs-cs-shadow)',
        }));

        const cellStyle: ComputedRef<CSSProperties | undefined> = computed(() => styleSet.value.$cell);
        const rowStyle: ComputedRef<CSSProperties> = computed(() => {
            const { $selected = {}, ...baseRow } = styleSet.value.$row ?? {};
            return selected.value ? objectUtil.assign(baseRow, $selected) : baseRow;
        });

        function getCellStyle(column: VsTableColumnDef): CSSProperties {
            const { align, verticalAlign } = column;
            return {
                ...cellStyle.value,
                ...(align && { textAlign: align, justifyContent: JUSTIFY_CONTENTS[align] }),
                ...(verticalAlign && { alignItems: ALIGN_ITEMS[verticalAlign] }),
            };
        }

        function getSlotName(colKey: string, colIdx: number): string {
            const candidates = [
                `item-${colKey}`,
                `item-col${colIdx}-row${index.value}`,
                `item-row${index.value}`,
                `item-col${colIdx}`,
                'item',
            ];
            return candidates.find((name) => name in slots) || '';
        }

        function clickCell(column: VsTableColumnDef, colIdx: number, event: MouseEvent): void {
            if (loading.value) {
                return;
            }
            emit(
                'click-cell',
                {
                    item: item.value,
                    value: getCellValue(item.value, column),
                    colKey: column.key,
                    rowIdx: index.value,
                    colIdx,
                },
                event,
            );
            emit('click-row', item.value, index.value, event);
        }

        function toggleSelect(nextSelected: boolean, event: MouseEvent): void {
            if (loading.value) {
                return;
            }
            emit('select-row', item.value, index.value, nextSelected, event);
        }

        return {
            optionMessages,
            formatMessage,
            TABLE_DRAG_HANDLE_CLASS,
            getCellValue,
            stateClasses,
            expandButtonStyleSet,
            expandedPanelStyleSet,
            cellStyle,
            rowStyle,
            getCellStyle,
            getSlotName,
            clickCell,
            toggleSelect,
        };
    },
});
</script>
