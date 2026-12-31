<template>
    <vs-inner-scroll
        ref="innerScrollRef"
        class="vs-grouped-list"
        :color-scheme="computedColorScheme"
        :style="{ ...styleSetVariables, ...componentInlineStyle }"
        :style-set="{
            $header: componentStyleSet.$header,
            $content: componentStyleSet.$content,
            $footer: componentStyleSet.$footer,
        }"
    >
        <template #header v-if="$slots.header">
            <slot name="header" />
        </template>

        <div
            :key="isVirtual ? 'virtual' : 'static'"
            ref="listRef"
            tabindex="-1"
            :class="['vs-grouped-list-list', { 'vs-virtual': isVirtual }]"
            :style="listStyle"
        >
            <template v-for="{ row, index, style } in renderedRows" :key="row.key">
                <div
                    v-if="row.type === 'group'"
                    class="vs-grouped-list-group"
                    :ref="measureRow"
                    :data-index="index"
                    :style="[componentStyleSet.$group, style]"
                >
                    <slot name="group" :group="row.group.name" :groupIndex="row.groupIndex" :items="row.group.items">
                        <div class="vs-grouped-list-group-content">
                            <span>{{ row.group.name || getMessage('VS_GROUPED_LIST_UNGROUPED') }}</span>
                        </div>
                    </slot>
                </div>
                <div
                    v-else
                    :ref="measureRow"
                    :data-index="index"
                    :id="row.item.id"
                    :class="['vs-grouped-list-item', { 'vs-disabled': row.item.disabled }]"
                    :style="[componentStyleSet.$item, style]"
                    @click.stop="emitClickItem(row.item, row.groupedIndex, row.group, row.groupIndex)"
                >
                    <slot
                        name="item"
                        v-bind="row.item"
                        :groupedIndex="row.groupedIndex"
                        :group="row.group"
                        :groupIndex="row.groupIndex"
                    >
                        <div class="vs-grouped-list-item-content">
                            <span>{{ row.item.label }}</span>
                        </div>
                    </slot>
                </div>
            </template>
        </div>

        <slot v-if="items.length === 0" name="empty" />

        <template #footer v-if="$slots.footer">
            <slot name="footer" />
        </template>
    </vs-inner-scroll>
</template>

<script lang="ts">
import { computed, defineComponent, nextTick, ref, toRefs, useTemplateRef } from 'vue';
import type { ComponentPublicInstance, ComputedRef, CSSProperties, PropType, TemplateRef } from 'vue';
import { useVirtualizer } from '@tanstack/vue-virtual';
import { VsComponent, type OptionItem } from '@/declaration';
import { getColorSchemeProps, getGroupByProps, getStyleSetProps } from '@/props';
import { useColorScheme, useStyleSet, useMessages, useGroupedItems } from '@/composables';
import type { VsInnerScrollRef } from '@/components/vs-inner-scroll/types';
import type { VsGroupedListGroup, VsGroupedListRow, VsGroupedListStyleSet } from './types';
import { ESTIMATED_ROW_HEIGHT, VIRTUAL_THRESHOLD } from './constants';

import VsInnerScroll from '@/components/vs-inner-scroll/VsInnerScroll.vue';

const componentName = VsComponent.VsGroupedList;
export default defineComponent({
    name: componentName,
    components: { VsInnerScroll },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsGroupedListStyleSet>(),
        ...getGroupByProps(),
        items: {
            type: Array as PropType<OptionItem[]>,
            default: () => [],
        },
        noVirtual: { type: Boolean, default: false },
    },
    emits: ['click-item'],
    // expose: ['scrollToItem'],
    setup(props, { emit }) {
        const { getMessage } = useMessages();
        const { colorScheme, styleSet, items, groupBy, groupOrder, noVirtual } = toRefs(props);

        const { computedColorScheme } = useColorScheme(componentName, colorScheme);

        const innerScrollRef: TemplateRef<VsInnerScrollRef> = useTemplateRef('innerScrollRef');
        const listRef: TemplateRef<HTMLElement> = useTemplateRef('listRef');

        const scrollPaddingStart = ref(0);

        const baseStyleSet: ComputedRef<VsGroupedListStyleSet> = computed(() => ({
            $header: { padding: 0 },
            $content: { padding: 0 },
            $footer: { padding: 0 },
        }));

        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsGroupedListStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
        );

        const { groupedItems } = useGroupedItems(items, groupBy, groupOrder);

        const rows: ComputedRef<VsGroupedListRow[]> = computed(() =>
            groupedItems.value.flatMap((group, groupIndex) => {
                const itemRows: VsGroupedListRow[] = group.items.map((item, groupedIndex) => ({
                    type: 'item',
                    key: item.id,
                    item,
                    groupedIndex,
                    group,
                    groupIndex,
                }));
                if (!groupBy.value) {
                    return itemRows;
                }
                return [{ type: 'group', key: `group:${group.name}`, group, groupIndex }, ...itemRows];
            }),
        );

        const isVirtual = computed(() => !noVirtual.value && items.value.length > VIRTUAL_THRESHOLD);

        const virtualizer = useVirtualizer<HTMLElement, HTMLElement>(
            computed(() => ({
                enabled: isVirtual.value,
                count: rows.value.length,
                getScrollElement: () => innerScrollRef.value?.bodyRef ?? null,
                estimateSize: () => ESTIMATED_ROW_HEIGHT,
                getItemKey: (index: number) => rows.value[index]?.key ?? index,
                overscan: 10,
                scrollPaddingStart: scrollPaddingStart.value,
            })),
        );

        const renderedRows: ComputedRef<{ row: VsGroupedListRow; index: number; style?: CSSProperties }[]> = computed(
            () => {
                if (!isVirtual.value) {
                    return rows.value.map((row, index) => ({ row, index }));
                }
                return virtualizer.value.getVirtualItems().flatMap(({ index, start }) => {
                    const row = rows.value[index];
                    return row ? [{ row, index, style: { transform: `translateY(${start}px)` } }] : [];
                });
            },
        );

        const listStyle: ComputedRef<CSSProperties | undefined> = computed(() =>
            isVirtual.value ? { height: `${virtualizer.value.getTotalSize()}px` } : undefined,
        );

        function measureRow(el: Element | ComponentPublicInstance | null) {
            if (isVirtual.value && el instanceof HTMLElement) {
                virtualizer.value.measureElement(el);
            }
        }

        function emitClickItem(item: OptionItem, groupedIndex: number, group: VsGroupedListGroup, groupIndex: number) {
            emit('click-item', { ...item, groupedIndex, group, groupIndex });
        }

        function scrollToItem(id: string, offset: number = 0) {
            if (isVirtual.value) {
                const index = rows.value.findIndex((row) => row.type === 'item' && row.item.id === id);
                if (index === -1) {
                    return;
                }
                // scrollToIndex는 행 높이가 측정될 때마다 목표 위치를 다시 맞추고, offset은 scrollPaddingStart로만 반영된다.
                // 옵션 변경은 watch로 virtualizer에 전달되므로 다음 tick에 스크롤한다.
                scrollPaddingStart.value = offset;
                nextTick(() => virtualizer.value.scrollToIndex(index, { align: 'start' }));
                return;
            }

            const targetItem = items.value.find((i) => i.id === id);
            if (!targetItem || !listRef.value || !innerScrollRef.value) {
                return;
            }

            const targetElement: HTMLElement | null = listRef.value.querySelector(`#${targetItem.id}`);
            if (!targetElement) {
                return;
            }

            nextTick(() => {
                requestAnimationFrame(() => {
                    const scrollContainer = innerScrollRef.value?.bodyRef as HTMLElement | null;
                    if (!scrollContainer || !targetElement) {
                        return;
                    }
                    const containerRect = scrollContainer.getBoundingClientRect();
                    const targetRect = targetElement.getBoundingClientRect();
                    const targetScrollTop = scrollContainer.scrollTop + targetRect.top - containerRect.top - offset;
                    scrollContainer.scrollTo({ top: targetScrollTop, behavior: 'auto' });
                });
            });
        }

        function hasScroll() {
            if (!innerScrollRef.value) {
                return false;
            }
            return innerScrollRef.value.hasScroll();
        }

        return {
            listRef,
            innerScrollRef,
            computedColorScheme,
            componentStyleSet,
            getMessage,
            styleSetVariables,
            componentInlineStyle,
            groupedItems,
            isVirtual,
            virtualizer,
            renderedRows,
            listStyle,
            measureRow,
            emitClickItem,
            scrollToItem,
            hasScroll,
        };
    },
});
</script>

<style src="./VsGroupedList.css" />
