<template>
    <span v-if="isCircular" class="vs-tv-value vs-muted">[Circular]</span>

    <span
        v-else-if="!isTable"
        :class="[
            'vs-tv-value',
            `vs-${type}`,
            { 'vs-true': value === true, 'vs-muted': isMuted, 'vs-copyable': isCopyable },
        ]"
        :style="option.style"
    >
        <a v-if="link" class="vs-tv-link" :href="link" target="_blank" rel="noopener noreferrer">
            {{ option.linkText || text }}
        </a>
        <template v-else>{{ text }}</template>
        <vs-table-viewer-copy-button v-if="isCopyable" :color-scheme="context.colorScheme" :value />
    </span>

    <table v-else class="vs-tv-table" :style="option.style">
        <thead>
            <tr>
                <th class="vs-tv-header" :colspan :style="{ ...context.styleSet.$header, ...getStickyStyle(0) }">
                    <div class="vs-tv-header-content">
                        <button type="button" class="vs-tv-toggle" :aria-expanded="isOpen" @click="isOpen = !isOpen">
                            <ChevronDown :class="['vs-tv-toggle-icon', { 'vs-closed': !isOpen }]" aria-hidden="true" />
                            {{ summary }}
                        </button>
                        <vs-table-viewer-copy-button v-if="isCopyable" :color-scheme="context.colorScheme" :value />
                        <slot-content
                            v-if="context.slots.toolbar"
                            :render="context.slots.toolbar"
                            :args="{ value, path, depth }"
                        />
                        <div v-if="option.openStep || option.search" class="vs-tv-header-end">
                            <vs-table-viewer-open-step
                                v-if="option.openStep"
                                :color-scheme="context.colorScheme"
                                :path
                            />
                            <vs-search-input
                                v-if="option.search"
                                ref="searchInput"
                                class="vs-tv-search"
                                :color-scheme="context.colorScheme"
                                :style-set="context.styleSet.$search"
                                size="xs"
                                use-case-sensitive
                                use-regex
                            />
                        </div>
                    </div>
                </th>
            </tr>
            <tr v-if="model?.columns.length">
                <th
                    v-for="column in model.columns"
                    :key="column"
                    class="vs-tv-key"
                    scope="col"
                    :style="{ ...context.styleSet.$key, ...getStickyStyle(1) }"
                >
                    {{ column }}
                </th>
                <td
                    v-if="hasRowActions"
                    class="vs-tv-key vs-tv-actions"
                    :style="{ ...context.styleSet.$key, ...getStickyStyle(1) }"
                />
            </tr>
        </thead>
        <tbody v-if="model">
            <tr v-for="row in model.rows" :key="row.index" :style="row.item && getRowOption(row.item).style">
                <th
                    v-if="row.label !== undefined"
                    class="vs-tv-key vs-tv-label"
                    scope="row"
                    :style="{ ...context.styleSet.$key, ...labelStyle }"
                >
                    {{ row.label }}
                </th>
                <td
                    v-for="(cell, cellIndex) in row.cells"
                    :key="cellIndex"
                    class="vs-tv-cell"
                    :style="context.styleSet.$cell"
                    :colspan="row.label === undefined && row.cells.length === 1 ? model.colspan : undefined"
                >
                    <vs-table-viewer-node
                        :value="cell.value"
                        :path="cell.path"
                        :ancestors="childAncestors"
                        :sticky-offset="childStickyOffset"
                        :parent-open-level="openLevel"
                    />
                </td>
                <td v-if="hasRowActions" class="vs-tv-cell vs-tv-actions" :style="context.styleSet.$cell">
                    <div v-if="row.item" class="vs-tv-actions-content">
                        <vs-table-viewer-copy-button
                            v-if="getRowOption(row.item).copy"
                            :color-scheme="context.colorScheme"
                            label="Copy row"
                            placement="left"
                            :value="row.item.value"
                        />
                        <slot-content
                            v-if="actionsSlot"
                            :render="actionsSlot"
                            :args="{ ...row.item, depth: depth + 1 }"
                        />
                    </div>
                </td>
            </tr>
            <tr v-if="matchedRows?.length === 0">
                <td class="vs-tv-cell" :style="context.styleSet.$cell" :colspan>
                    <span class="vs-tv-value vs-muted">No results</span>
                </td>
            </tr>
            <tr v-if="rowCount > model.rows.length">
                <td class="vs-tv-cell" :style="context.styleSet.$cell" :colspan>
                    <button type="button" class="vs-tv-more" @click="limit += moreStep">
                        Show more ({{ rowCount - model.rows.length }})
                    </button>
                </td>
            </tr>
        </tbody>
    </table>
</template>

<script lang="ts">
import {
    computed,
    defineComponent,
    inject,
    onBeforeUnmount,
    ref,
    toRaw,
    toRefs,
    useTemplateRef,
    watch,
    type CSSProperties,
    type FunctionalComponent,
    type PropType,
} from 'vue';
import { ChevronDown } from '@lucide/vue';
import { VsSearchInput, type VsSearchInputRef } from 'vlossom';
import { formatValue } from '@/utils/format-value-util';
import { getLink } from '@/utils/link-util';
import { getSearchTexts } from '@/utils/search-util';
import { createTableModel, getItemCount, isTableType, resolveType, type TableCell } from '@/utils/table-model-util';
import { isKeyedObject } from '@/utils/value-type-util';
import { TABLE_VIEWER_CONTEXT } from './constants';
import type { VsTableViewerPathArgs, VsTableViewerSlots } from './types';
import VsTableViewerCopyButton from './VsTableViewerCopyButton.vue';
import VsTableViewerOpenStep from './VsTableViewerOpenStep.vue';

// 고정된 헤더가 쌓여 내용을 가리지 않도록 이 깊이부터는 고정하지 않는다
const STICKY_DEPTH = 3;

type SlotContentProps = { render: NonNullable<VsTableViewerSlots['toolbar']>; args: VsTableViewerPathArgs };

// slot 함수를 바로 컴포넌트로 쓰면, 함수가 바뀔 때마다 내용이 다시 마운트되어 상태를 잃는다
const SlotContent: FunctionalComponent<SlotContentProps> = ({ render, args }) => render(args);
SlotContent.props = ['render', 'args'];

export default defineComponent({
    name: 'VsTableViewerNode',
    components: { ChevronDown, SlotContent, VsSearchInput, VsTableViewerCopyButton, VsTableViewerOpenStep },
    props: {
        value: { required: true },
        path: { type: Array as PropType<string[]>, default: () => [''] },
        ancestors: { type: Array as PropType<unknown[]>, default: () => [] },
        // 위에 이미 고정된 바깥 표의 헤더 행 수
        stickyOffset: { type: Number, default: 0 },
        parentOpenLevel: { type: Number, default: undefined },
    },
    setup(props) {
        const { value, path, ancestors, stickyOffset, parentOpenLevel } = toRefs(props);

        const context = inject(TABLE_VIEWER_CONTEXT)!;

        const depth = computed(() => ancestors.value.length);
        const option = computed(() =>
            context.value.resolveOption({ path: path.value, value: value.value, depth: depth.value }),
        );
        const type = computed(() => resolveType(value.value, option.value.type));
        const isTable = computed(() => isTableType(type.value));
        const isCircular = computed(() => isTable.value && ancestors.value.includes(toRaw(value.value)));
        const isMuted = computed(() => !option.value.formatter && (value.value === null || value.value === ''));
        const isEmpty = computed(() => value.value === null || value.value === undefined || value.value === '');
        const isCopyable = computed(() => !!option.value.copy && !isEmpty.value);
        const link = computed(() => (isEmpty.value ? undefined : getLink(value.value, option.value.url)));
        const text = computed(() => formatValue(value.value, type.value, option.value));

        // 펼침 상태와 표시 개수는 사용자가 바꾸는 상태라 옵션은 처음 값으로만 쓴다
        const openLevel = ref(parentOpenLevel.value);
        const isOpen = ref(
            openLevel.value === undefined
                ? (option.value.open ?? depth.value < context.value.openDepth)
                : depth.value < openLevel.value,
        );
        const tableState = { path, depth, isOpen, openLevel };
        const { tables } = context.value;
        watch(
            () => isTable.value && !isCircular.value,
            (isShown) => {
                if (isShown) {
                    tables.add(tableState);
                } else {
                    tables.delete(tableState);
                }
            },
            { immediate: true },
        );
        onBeforeUnmount(() => tables.delete(tableState));

        const moreStep = computed(() => Math.max(1, option.value.showMore ?? context.value.showMore));
        const isNestedList = computed(() => depth.value > 0 && isTable.value && type.value !== 'object');
        const getInitialLimit = () =>
            option.value.showMore === undefined && isNestedList.value
                ? Math.max(1, context.value.nestedShowMore)
                : moreStep.value;
        const limit = ref(getInitialLimit());
        // null이던 값이 나중에 표가 되면 표시 개수를 새 타입에 맞게 다시 정한다
        watch([isTable, isNestedList], () => {
            limit.value = getInitialLimit();
        });

        const childAncestors = computed(() => [...ancestors.value, toRaw(value.value)]);
        const itemCount = computed(() =>
            type.value === 'object' && option.value.keys ? option.value.keys.length : getItemCount(value.value),
        );

        function createModel(rowLimit: number) {
            return createTableModel(value.value, type.value, path.value, rowLimit, option.value.keys);
        }

        // 검색어를 입력할 때만 계산하고, 검색어가 바뀌어도 다시 모으지 않는다
        const searchInputRef = useTemplateRef<VsSearchInputRef>('searchInput');
        const allRows = computed(() => createModel(Infinity).rows);
        const searchTexts = computed(() =>
            allRows.value.map((row) => getSearchTexts(row, childAncestors.value, context.value.resolveOption)),
        );
        const matchedRows = computed(() => {
            const searchInput = searchInputRef.value;
            return searchInput?.debouncedText
                ? allRows.value.filter((_, index) => searchInput.match(searchTexts.value[index]!))
                : undefined;
        });
        const rowCount = computed(() => matchedRows.value?.length ?? itemCount.value);

        watch(
            () => searchInputRef.value?.debouncedText,
            (text) => {
                if (text) {
                    isOpen.value = true;
                }
            },
        );

        const model = computed(() => {
            if (!isOpen.value) {
                return undefined;
            }
            const rows = matchedRows.value?.slice(0, limit.value);
            // 열은 limit과 관계없이 전체 항목에서 정해진다
            return rows ? { ...createModel(0), rows } : createModel(limit.value);
        });

        function getRowOption(item: TableCell) {
            return context.value.resolveOption({ ...item, depth: depth.value + 1 });
        }

        const actionsSlot = computed(() => (option.value.actions === false ? undefined : context.value.slots.actions));
        const isSplitIntoColumns = computed(() => type.value === 'object-array' && !!model.value?.columns.length);
        // 더 보기나 검색으로 열이 생겼다 사라지지 않도록, 보이는 행이 아니라 전체 항목에서 정한다
        const hasRowActions = computed(
            () =>
                isSplitIntoColumns.value &&
                (!!actionsSlot.value ||
                    (value.value as unknown[]).some(
                        (item, index) =>
                            isKeyedObject(item) &&
                            getRowOption({ value: item, path: [...path.value, `[${index}]`] }).copy,
                    )),
        );
        const colspan = computed(() => model.value && model.value.colspan + (hasRowActions.value ? 1 : 0));

        const childStickyOffset = computed(() => stickyOffset.value + (model.value?.columns.length ? 2 : 1));
        // 바깥 표가 안쪽 표를 덮고, 같은 표에서는 헤더가 행 이름을 덮는 순서로 쌓는다
        const zIndex = computed(() => (STICKY_DEPTH - depth.value) * 2);

        function getStickyStyle(rowIndex: number): CSSProperties {
            if (depth.value >= STICKY_DEPTH) {
                return {};
            }
            return {
                position: 'sticky',
                top: `calc(var(--vs-tv-header-height) * ${stickyOffset.value + rowIndex})`,
                zIndex: zIndex.value,
            };
        }

        // 안쪽 표의 행 이름은 바깥 행 이름에 가려지므로 가장 바깥 표만 고정한다
        const labelStyle = computed<CSSProperties>(() =>
            depth.value === 0 ? { position: 'sticky', left: 0, zIndex: zIndex.value - 1 } : {},
        );

        const summary = computed(() => {
            const unit = type.value === 'object' ? 'key' : 'item';
            const matched = matchedRows.value ? `${matchedRows.value.length} / ` : '';
            const count = `${matched}${itemCount.value} ${unit}${itemCount.value === 1 ? '' : 's'}`;
            const title = option.value.title || { map: 'Map', set: 'Set' }[type.value as string];
            return title ? `${title} (${count})` : count;
        });

        return {
            context,
            depth,
            option,
            text,
            moreStep,
            type,
            isTable,
            isCircular,
            isMuted,
            isCopyable,
            getRowOption,
            actionsSlot,
            hasRowActions,
            colspan,
            link,
            isOpen,
            openLevel,
            limit,
            childAncestors,
            childStickyOffset,
            getStickyStyle,
            labelStyle,
            matchedRows,
            rowCount,
            model,
            summary,
        };
    },
});
</script>
