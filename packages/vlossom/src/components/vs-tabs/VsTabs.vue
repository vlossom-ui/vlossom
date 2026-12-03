<template>
    <vs-responsive
        :class="['vs-tabs', colorSchemeClass, classObj]"
        :style="{ ...styleSetVariables, ...componentInlineStyle }"
        :width
        :grid
    >
        <vs-button
            v-if="showControls"
            class="vs-tab-control"
            :aria-label="
                vertical
                    ? formatMessage(optionMessages.VS_ARIA_TABS_PREVIOUS_VERTICAL)
                    : formatMessage(optionMessages.VS_ARIA_TABS_PREVIOUS_HORIZONTAL)
            "
            :disabled="isFirstEdge || isAllDisabled()"
            :style-set="componentStyleSet.$control"
            tabindex="-1"
            :size
            @click.prevent.stop="goPrev"
        >
            <ChevronLeftIcon class="vs-tab-control-icon" />
        </vs-button>

        <div ref="tabsRef" class="vs-tabs-wrap">
            <ul role="tablist" class="vs-tab-list" :style="componentStyleSet.$tabs">
                <li
                    v-for="(tab, index) in tabs"
                    :key="tab"
                    :style="tabStyleSet"
                    :class="['vs-tab-item', { 'vs-selected': isSelected(index), 'vs-disabled': isDisabled(index) }]"
                    role="tab"
                    :aria-selected="isSelected(index)"
                    :aria-disabled="isDisabled(index)"
                    :tabindex="isSelected(index) ? 0 : -1"
                    @click.stop="selectTab(index)"
                    @keydown="(e) => handleKeydown(e, vertical)"
                >
                    <span :style="getTabActiveStyleSet(index)" class="vs-tab-fill" aria-hidden="true" />
                    <span class="vs-tab-label">
                        <slot name="tab" :tab :index>
                            {{ tab }}
                        </slot>
                    </span>
                    <span :style="getTabIndicatorStyleSet(index)" class="vs-tab-indicator" aria-hidden="true" />
                </li>
            </ul>
        </div>

        <vs-button
            v-if="showControls"
            class="vs-tab-control"
            :aria-label="
                vertical
                    ? formatMessage(optionMessages.VS_ARIA_TABS_NEXT_VERTICAL)
                    : formatMessage(optionMessages.VS_ARIA_TABS_NEXT_HORIZONTAL)
            "
            :disabled="isLastEdge || isAllDisabled()"
            :style-set="componentStyleSet.$control"
            tabindex="-1"
            :size
            @click.prevent.stop="goNext"
        >
            <ChevronRightIcon class="vs-tab-control-icon" />
        </vs-button>
    </vs-responsive>
</template>

<script lang="ts">
import {
    computed,
    defineComponent,
    toRefs,
    ref,
    watch,
    onMounted,
    onUnmounted,
    type Ref,
    type PropType,
    type ComputedRef,
    type CSSProperties,
} from 'vue';
import { useColorScheme, useSizeClass, useStyleSet, useIndexSelector, useMessages } from '@/composables';
import { useIndexModelSync } from '@/composables/list-index-selector/index-model-sync-composable';
import { getColorSchemeProps, getStyleSetProps, getResponsiveProps } from '@/props';
import { VsComponent, type Size } from '@/declaration';
import { objectUtil, stringUtil } from '@/utils';
import type { VsTabsStyleSet } from './types';

import { ChevronLeftIcon, ChevronRightIcon } from '@lucide/vue';
import VsButton from '@/components/vs-button/VsButton.vue';
import VsResponsive from '@/components/vs-responsive/VsResponsive.vue';

const componentName = VsComponent.VsTabs;
const TAB_ITEM_SELECTOR = '.vs-tab-item';

export default defineComponent({
    name: componentName,
    components: { VsButton, VsResponsive, ChevronLeftIcon, ChevronRightIcon },
    props: {
        ...getResponsiveProps(),
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsTabsStyleSet>(),
        controls: {
            type: String as PropType<'hide' | 'show' | 'auto'>,
            default: 'auto',
        },
        size: { type: String as PropType<Size>, default: 'md' },
        disabled: {
            type: [Boolean, Function] as PropType<boolean | ((tab: string, index: number) => boolean)>,
            default: false,
        },
        height: { type: [String, Number] },
        primary: { type: Boolean, default: false },
        tabs: {
            type: Array as PropType<string[]>,
            default: () => [],
        },
        vertical: { type: Boolean, default: false },

        // v-model
        modelValue: { type: Number, default: 0 },
    },
    emits: ['update:modelValue', 'change'],
    // expose: ['goPrev', 'goNext'],
    setup(props, { emit }) {
        const { optionMessages, formatMessage } = useMessages();
        const { colorScheme, styleSet, size, disabled, primary, height, controls, tabs, modelValue, vertical } =
            toRefs(props);
        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const tabsRef: Ref<HTMLElement | null> = ref(null);
        const visibleTabCount = ref(0);

        let resizeObserver: ResizeObserver | null = null;
        let resizeFrame: number | null = null;

        const baseStyleSet: ComputedRef<VsTabsStyleSet> = computed(() => ({
            $control: {
                $content: {
                    padding: '0.4rem',
                },
            },
        }));

        const additionalStyleSet: ComputedRef<Partial<VsTabsStyleSet>> = computed(() => {
            return objectUtil.shake({
                height: height.value === undefined ? undefined : stringUtil.toStringSize(height.value),
            });
        });

        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsTabsStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
            additionalStyleSet,
        );

        const {
            selectedIndex,
            isSelected,
            isDisabled,
            isAllDisabled,
            findActiveIndexForwardFrom,
            findActiveIndexBackwardFrom,
            selectIndex: selectTab,
            syncIndex,
            handleKeydown,
            isFirstEdge,
            isLastEdge,
        } = useIndexSelector(tabs, disabled);

        const { sizeClass } = useSizeClass(size);
        const classObj = computed(() => ({
            'vs-primary': primary.value,
            'vs-vertical': vertical.value,
            [sizeClass.value]: !!sizeClass.value,
        }));

        const showControls = computed(() => {
            if (controls.value === 'auto') {
                return visibleTabCount.value < tabs.value.length;
            }
            return controls.value === 'show';
        });

        const tabStyleSet = computed<CSSProperties>(() => {
            const base = objectUtil.omit({ ...(componentStyleSet.value.$tab ?? {}) }, ['$active']);
            return base;
        });

        function getTabItems(): HTMLElement[] {
            return Array.from(tabsRef.value?.querySelectorAll<HTMLElement>(TAB_ITEM_SELECTOR) ?? []);
        }

        function scrollTo(index: number) {
            const tabItems = getTabItems();
            const targetTab = tabItems[index];

            if (!targetTab) {
                return;
            }

            targetTab.focus();
            targetTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        }

        function goPrev() {
            const targetIndex = findActiveIndexBackwardFrom(selectedIndex.value - 1);
            selectTab(targetIndex);
        }

        function goNext() {
            const targetIndex = findActiveIndexForwardFrom(selectedIndex.value + 1);
            selectTab(targetIndex);
        }

        function calculateVisibleTabCount() {
            if (controls.value !== 'auto') {
                return;
            }

            const tabListSize = vertical.value ? tabsRef.value?.clientHeight : tabsRef.value?.clientWidth;

            if (!tabListSize) {
                visibleTabCount.value = 0;
                return;
            }

            let visibleTabsCount = 0;
            let accumulatedSize = 0;

            const tabItems = getTabItems();

            tabItems.some((tabItem) => {
                const tabSize = vertical.value ? tabItem.offsetHeight : tabItem.offsetWidth;
                const canFit = accumulatedSize + tabSize <= tabListSize;

                if (canFit) {
                    accumulatedSize += tabSize;
                    visibleTabsCount++;
                    return false;
                }
                return true;
            });

            visibleTabCount.value = visibleTabsCount;
        }

        function scheduleVisibleTabCountCalculation() {
            if (controls.value !== 'auto') {
                return;
            }

            if (resizeFrame !== null) {
                // 예약되었지만 아직 실행되지 않은 이전 작업을 취소해 중복 계산을 방지합니다.
                cancelAnimationFrame(resizeFrame);
            }

            // requestAnimationFrame은 예약된 작업의 ID를 반환합니다.
            resizeFrame = requestAnimationFrame(() => {
                resizeFrame = null;
                calculateVisibleTabCount();
            });
        }

        function getTabActiveStyleSet(index: number): CSSProperties {
            const { $active = {} } = componentStyleSet.value.$tab ?? {};
            return isSelected(index) ? $active : {};
        }

        function getTabIndicatorStyleSet(index: number): CSSProperties {
            const { $indicator = {} } = componentStyleSet.value.$tab ?? {};
            return isSelected(index) ? $indicator : {};
        }

        onMounted(() => {
            if (tabsRef.value) {
                resizeObserver = new ResizeObserver(scheduleVisibleTabCountCalculation);
                resizeObserver.observe(tabsRef.value);
            }
        });

        onUnmounted(() => {
            if (resizeFrame !== null) {
                cancelAnimationFrame(resizeFrame);
                resizeFrame = null;
            }

            if (resizeObserver) {
                resizeObserver.disconnect();
                resizeObserver = null;
            }
        });

        watch(selectedIndex, scrollTo);

        useIndexModelSync(modelValue, selectedIndex, syncIndex, (index: number) => {
            emit('update:modelValue', index);
            emit('change', index);
        });

        watch([tabs, controls], scheduleVisibleTabCountCalculation, { deep: true, flush: 'post' });

        return {
            // Style
            colorSchemeClass,
            componentStyleSet,
            styleSetVariables,
            componentInlineStyle,
            classObj,
            tabStyleSet,
            getTabActiveStyleSet,
            getTabIndicatorStyleSet,

            // Selection
            isSelected,
            isDisabled,
            isAllDisabled,
            selectedIndex,
            selectTab,
            isFirstEdge,
            isLastEdge,
            optionMessages,
            formatMessage,

            // DOM Refs
            tabsRef,

            // Event Handlers
            handleKeydown,

            // Controls
            showControls,
            goPrev,
            goNext,
        };
    },
});
</script>

<style src="./VsTabs.css" />
