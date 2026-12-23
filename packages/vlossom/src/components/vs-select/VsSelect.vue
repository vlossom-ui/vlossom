<template>
    <vs-input-wrapper
        v-show="!hidden"
        :style-set="componentStyleSet.$wrapper"
        :width
        :grid
        :disabled="computedDisabled"
        :hidden
        :id="computedId"
        :label
        :no-label
        :no-messages
        :required
        :messages="computedMessages"
        :shake
    >
        <template #label v-if="!noLabel && (!!label || !!$slots.label)">
            <slot name="label" />
        </template>

        <div :class="['vs-select', colorSchemeClass, classObj]" :style="styleSetVariables">
            <vs-select-trigger
                ref="triggerRef"
                :id="triggerId"
                :style-set="componentStyleSet"
                :color-scheme="computedColorScheme"
                :is-empty
                :is-open
                :placeholder="computedPlaceholder"
                :multiple
                :collapse-chips
                :closable-chips
                :selected-options
                :state="computedState"
                :no-clear
                :disabled="computedDisabled"
                :readonly="computedReadonly"
                :loading
                :aria-invalid
                :aria-describedby
                role="combobox"
                aria-haspopup="listbox"
                :aria-expanded="isOpen"
                :aria-controls="optionsId"
                :aria-activedescendant="activeDescendantId"
                :aria-labelledby="!noLabel && (label || $slots.label) ? `${computedId}-label` : undefined"
                :aria-disabled="computedDisabled || undefined"
                @click="toggleOpen"
                @deselect="deselectOption"
                @clear="clearByUser"
                @focus="onFocus"
                @blur="onBlur"
            >
                <template #selection="selectionSlotProps" v-if="$slots.selection">
                    <slot name="selection" v-bind="selectionSlotProps" />
                </template>
                <template #selected-option="selectedOptionSlotProps" v-if="$slots['selected-option'] || $slots.option">
                    <slot name="selected-option" v-bind="selectedOptionSlotProps">
                        <slot name="option" v-bind="selectedOptionSlotProps" />
                    </slot>
                </template>
            </vs-select-trigger>
            <vs-floating :target="`#${triggerId}`" v-model="isOpen" placement="bottom" align="start" follow-width>
                <vs-grouped-list
                    ref="optionsListRef"
                    :id="optionsId"
                    role="listbox"
                    :aria-multiselectable="multiple || undefined"
                    :class="['vs-select-options', sizeClass]"
                    :color-scheme="computedColorScheme"
                    :style="styleSetVariables"
                    :style-set="componentStyleSet.$options"
                    :items="filteredOptions"
                    :group-by
                    :group-order
                    :no-virtual
                    @click-item="selectOptionItem"
                >
                    <template #header v-if="isUsingSearch || $slots['options-header']">
                        <div
                            v-if="isUsingSearch"
                            :class="[
                                'vs-select-search',
                                { 'vs-focusable-active': isFocusedKey(SELECT_FOCUS_KEY.search) },
                            ]"
                            :id="getOptionDomId(SELECT_FOCUS_KEY.search)"
                            :data-focusable="SELECT_FOCUS_KEY.search"
                        >
                            <vs-search-input
                                ref="searchInputRef"
                                v-bind="searchProps"
                                :color-scheme="computedColorScheme"
                                :size
                            />
                        </div>
                        <div
                            v-if="isUsingSelectAll"
                            :class="[
                                'vs-select-all',
                                { 'vs-focusable-active': isFocusedKey(SELECT_FOCUS_KEY.selectAll) },
                            ]"
                            :id="getOptionDomId(SELECT_FOCUS_KEY.selectAll)"
                            :data-focusable="SELECT_FOCUS_KEY.selectAll"
                            @click.prevent.stop="toggleSelectAll"
                        >
                            <vs-checkbox
                                :model-value="isSelectedAll"
                                :color-scheme="computedColorScheme"
                                :style-set="componentStyleSet.$selectAllCheckbox"
                                :size
                                :check-label="getMessage('VS_SELECT_ALL')"
                                readonly
                                no-label
                                no-messages
                            />
                        </div>
                        <div class="vs-select-slot" v-if="$slots['options-header']" @keydown.stop>
                            <slot name="options-header" />
                        </div>
                    </template>
                    <template #group="groupSlotProps" v-if="$slots.group">
                        <slot name="group" v-bind="groupSlotProps" />
                    </template>
                    <template #item="{ item, ...itemSlotProps }">
                        <div
                            :class="[
                                'vs-select-option',
                                {
                                    selected: isSelected(itemSlotProps.id),
                                    'vs-focusable-active': isFocusedKey(itemSlotProps.id),
                                },
                            ]"
                            :style="getOptionStyleSet(itemSlotProps.id)"
                            :id="getOptionDomId(itemSlotProps.id)"
                            role="option"
                            :aria-selected="isSelected(itemSlotProps.id)"
                            :aria-disabled="itemSlotProps.disabled || undefined"
                            :data-id="itemSlotProps.id"
                            :data-focusable="itemSlotProps.disabled ? undefined : itemSlotProps.id"
                        >
                            <slot
                                name="option"
                                v-bind="{ ...itemSlotProps, option: item, selected: isSelected(itemSlotProps.id) }"
                            >
                                {{ itemSlotProps.label }}
                            </slot>
                        </div>
                    </template>
                    <template #empty>
                        <div class="vs-select-empty" @keydown.stop>
                            <slot name="empty">
                                <BanIcon class="vs-select-empty-icon" />
                                <p class="vs-select-empty-text">
                                    {{ getMessage('VS_SELECT_NO_OPTIONS') }}
                                </p>
                            </slot>
                        </div>
                    </template>
                    <template #footer v-if="$slots['options-footer']">
                        <div class="vs-select-slot" @keydown.stop>
                            <slot name="options-footer" />
                        </div>
                    </template>
                </vs-grouped-list>
            </vs-floating>
            <template v-if="name">
                <input
                    v-for="(value, index) in hiddenInputValues"
                    :key="`vs-select-hidden-${index}`"
                    type="hidden"
                    :name
                    :disabled="computedDisabled"
                    :value="convertToString(value)"
                />
            </template>
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import {
    computed,
    defineComponent,
    nextTick,
    onBeforeUnmount,
    ref,
    toRefs,
    useTemplateRef,
    watch,
    type ComputedRef,
    type PropType,
    type TemplateRef,
    type CSSProperties,
} from 'vue';
import { VsComponent, type OptionItem, type Size } from '@/declaration';
import {
    getColorSchemeProps,
    getStyleSetProps,
    getOptionsProps,
    getGroupByProps,
    getInputProps,
    getResponsiveProps,
    getMinMaxProps,
    getSearchProps,
} from '@/props';
import {
    useColorScheme,
    useStyleSet,
    useInput,
    useInputOption,
    useOptionList,
    useFocusable,
    useGroupedItems,
    useOverlayCallback,
    useClickOutside,
    useSizeClass,
    useMessages,
    useOptionRules,
} from '@/composables';
import { useOptionNormalize } from '@/composables/input-option/option-normalize-composable';
import { objectUtil, stringUtil } from '@/utils';
import type { VsSelectStyleSet, VsSelectTriggerRef } from './types';
import { useSelectValue, useSelectSearch, useSelectKeyboard } from './composables';
import { SELECT_FOCUS_KEY } from './constants';

import { BanIcon } from '@lucide/vue';
import type { VsSearchInputRef } from '@/components/vs-search-input/types';
import type { VsGroupedListRef } from '@/components/vs-grouped-list/types';
import VsCheckbox from '@/components/vs-checkbox/VsCheckbox.vue';
import VsFloating from '@/components/vs-floating/VsFloating.vue';
import VsGroupedList from '@/components/vs-grouped-list/VsGroupedList.vue';
import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';
import VsSearchInput from '@/components/vs-search-input/VsSearchInput.vue';
import VsSelectTrigger from './VsSelectTrigger.vue';

const componentName = VsComponent.VsSelect;
export default defineComponent({
    name: componentName,
    components: { VsFloating, VsInputWrapper, VsSearchInput, VsCheckbox, VsGroupedList, VsSelectTrigger, BanIcon },
    props: {
        ...getInputProps<any>(),
        ...getResponsiveProps(),
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsSelectStyleSet>(),
        ...getOptionsProps(),
        ...getGroupByProps(),
        ...getMinMaxProps(componentName),
        ...getSearchProps(),
        beforeChange: {
            type: Function as PropType<(from: any, to: any, optionValue?: any) => boolean | Promise<boolean>>,
            default: null,
        },
        closableChips: { type: Boolean, default: false },
        collapseChips: { type: Boolean, default: false },
        emptyValue: { type: null },
        loading: { type: Boolean, default: false },
        multiple: { type: Boolean, default: false },
        noClear: { type: Boolean, default: false },
        noVirtual: { type: Boolean, default: false },
        selectAll: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },

        // v-model
        modelValue: { type: null, default: null },
    },
    emits: [
        'update:modelValue',
        'update:changed',
        'update:valid',
        'change',
        'focus',
        'blur',
        'click-option',
        'open',
        'close',
        'clear',
    ],
    setup(props, { emit }) {
        const { getMessage } = useMessages();
        const {
            beforeChange,
            colorScheme,
            styleSet,
            options,
            optionLabel,
            optionValue,
            optionDisabled,
            modelValue,
            id,
            readonly,
            messages,
            rules,
            noDefaultRules,
            state,
            required,
            disabled,
            search,
            multiple,
            min,
            max,
            size,
            placeholder,
            focusPlaceholder,
            selectAll,
            groupBy,
            groupOrder,
            emptyValue,
            loading,
        } = toRefs(props);

        const isOpen = ref(false);
        const isFocused = ref(false);

        const computedEmptyValue = computed(() => {
            if (emptyValue.value !== undefined) {
                return emptyValue.value;
            }
            return multiple.value ? [] : null;
        });

        const triggerRef: TemplateRef<VsSelectTriggerRef> = useTemplateRef('triggerRef');
        const searchInputRef: TemplateRef<VsSearchInputRef> = useTemplateRef('searchInputRef');
        const optionsListRef: TemplateRef<VsGroupedListRef> = useTemplateRef('optionsListRef');

        const isUsingSelect = computed(() => isFocused.value || isOpen.value);

        const { colorSchemeClass, computedColorScheme } = useColorScheme(componentName, colorScheme);

        const baseStyleSet: ComputedRef<VsSelectStyleSet> = computed(() => {
            return {
                $loading: { width: '1.25em', height: '1em' },
                $options: { maxHeight: '30rem' },
            };
        });
        const { componentStyleSet, styleSetVariables } = useStyleSet<VsSelectStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
        );

        const { computedOptions } = useOptionList(options, optionLabel, optionValue, optionDisabled);

        const { isUsingSearch, searchProps, extraKeys } = useSelectSearch(search);

        function getOptionSearchTexts(option: OptionItem): string[] {
            if (!option.item || typeof option.item !== 'object') {
                return [option.label];
            }
            const extraTexts = extraKeys.value.map((key) => stringUtil.toSearchText(objectUtil.get(option.item, key)));
            return [option.label, ...extraTexts.filter(Boolean)];
        }

        const filteredOptions: ComputedRef<OptionItem[]> = computed(() => {
            const searchInput = searchInputRef.value;
            if (!searchInput) {
                return computedOptions.value;
            }
            return computedOptions.value.filter((option) => {
                return searchInput.match(getOptionSearchTexts(option));
            });
        });

        const optionsListElement = computed(() => optionsListRef.value?.$el as HTMLElement);

        const isUsingSelectAll = computed(() => multiple.value && selectAll.value);

        const { groupedItems } = useGroupedItems(filteredOptions, groupBy, groupOrder);
        const displayedOptions = computed(() => groupedItems.value.flatMap((group) => group.items));

        const focusableKeys = computed(() => [
            ...(isUsingSearch.value ? [SELECT_FOCUS_KEY.search] : []),
            ...(isUsingSelectAll.value ? [SELECT_FOCUS_KEY.selectAll] : []),
            ...displayedOptions.value.filter((option) => !option.disabled).map((option) => option.id),
        ]);

        const {
            focusIndex,
            focusedKey,
            isFocused: isFocusedKey,
            updateFocusIndex,
            addMouseMoveListener,
            removeMouseMoveListener,
        } = useFocusable(optionsListElement, focusableKeys);

        function scrollToOption(optionId: string) {
            const optionElement = optionsListElement.value?.querySelector(`[data-id="${optionId}"]`);
            if (optionElement) {
                optionElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
                optionsListRef.value?.scrollToItem(optionId);
            }
        }

        const { isOptionValue, sanitize } = useInputOption(
            options,
            optionLabel,
            optionValue,
            multiple,
            computedEmptyValue,
        );

        const { normalize, renormalizeOnOptionsChange } = useOptionNormalize(
            componentName,
            options,
            multiple,
            sanitize,
        );

        const { defaultRules } = useOptionRules(required, isOptionValue, multiple, max, min);

        const {
            ariaInvalid,
            ariaDescribedby,
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            inputValue,
            shake,
            setValue,
            clearByUser,
            renormalize,
            validate,
            clear,
            reset,
        } = useInput(
            {
                // VsForm의 clear()는 컴포넌트를 거치지 않아서, 검색어를 지울 시점을 clear 이벤트로 안다
                emit: (event: any, ...args: any[]) => {
                    emit(event, ...args);
                    if (event === 'clear') {
                        searchInputRef.value?.clear();
                    }
                },
            },
            {
                modelValue,
                normalize,
                emptyValue: computedEmptyValue,
                beforeChange,
                id,
                disabled,
                readonly,
                messages,
                rules,
                defaultRules,
                noDefaultRules,
                state,
            },
        );

        renormalizeOnOptionsChange(inputValue, renormalize);

        const isSelectUnavailable = computed(() => {
            return computedDisabled.value || computedReadonly.value || loading.value;
        });

        const {
            isSelectedAll,
            isEmpty,
            selectedOptions,
            selectedValues,
            isSelected,
            getSelectedValue,
            getDeselectedValue,
            getAllSelectedValue,
            getAllDeselectedValue,
        } = useSelectValue({ inputValue, computedOptions, filteredOptions, multiple, isOptionValue });

        const hiddenInputValues = computed(() => {
            const value = inputValue.value;
            // options를 불러오는 중에도 값은 제출되어야 해서, 선택된 옵션이 아니라 값을 기준으로 한다
            if (options.value.length > 0 || objectUtil.isEqual(value, computedEmptyValue.value)) {
                return selectedValues.value;
            }
            return Array.isArray(value) && multiple.value ? value : [value];
        });

        function selectOption(optionId: string) {
            setValue((current: any) => getSelectedValue(current, optionId), {
                optionValue: getOptionValueById(optionId),
            });
        }

        function deselectOption(optionId: string) {
            if (isSelectUnavailable.value) {
                return;
            }
            setValue((current: any) => getDeselectedValue(current, optionId), {
                optionValue: getOptionValueById(optionId),
            });
        }

        function getOptionValueById(optionId: string) {
            return computedOptions.value.find((option) => option.id === optionId)?.value;
        }

        function toggleOption(optionId: string) {
            if (multiple.value && isSelected(optionId)) {
                deselectOption(optionId);
            } else {
                selectOption(optionId);
            }
        }

        function toggleSelectAll() {
            if (isSelectUnavailable.value) {
                return;
            }
            setValue(isSelectedAll.value ? getAllDeselectedValue : getAllSelectedValue);
        }

        const { computedCallbacks } = useSelectKeyboard({
            isOpen,
            focusIndex,
            focusableKeys,
            focusedKey,
            searchInputRef,
            filteredOptions,
            isSelected,
            updateFocusIndex,
            scrollToOption,
            openOptions,
            closeOptions,
            toggleSelectAll,
            selectOptionItem,
        });

        const { activate: activateOverlayCallback, deactivate: deactivateOverlayCallback } = useOverlayCallback(
            computedId,
            computedCallbacks,
        );

        const triggerId = computed(() => `${computedId.value}-trigger`);
        const optionsId = computed(() => `${computedId.value}-options`);
        // 옵션 id는 값 기반 hash라 select끼리 겹칠 수 있어 목록 id를 접두어로 붙인다
        const getOptionDomId = (key: string) => `${optionsId.value}-${key}`;
        const activeDescendantId = computed(() =>
            isOpen.value && focusedKey.value ? getOptionDomId(focusedKey.value) : undefined,
        );
        const { addClickOutsideListener, removeClickOutsideListener } = useClickOutside(
            [`#${triggerId.value}`, `#${optionsId.value}`],
            closeOptions,
        );

        const { sizeClass } = useSizeClass(size);

        const classObj = computed(() => ({
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
            [sizeClass.value]: !!sizeClass.value,
        }));

        const computedPlaceholder = computed(() => {
            if (isUsingSelect.value && focusPlaceholder.value) {
                return focusPlaceholder.value;
            }
            return placeholder.value ?? '';
        });

        function toggleOpen() {
            if (isSelectUnavailable.value) {
                return;
            }

            if (isOpen.value) {
                closeOptions();
            } else {
                openOptions();
            }
        }

        function selectOptionItem(optionItem: OptionItem) {
            if (isSelectUnavailable.value) {
                return;
            }

            toggleOption(optionItem.id);

            if (!multiple.value) {
                closeOptions();
            }

            emit('click-option', optionItem);
        }

        function onFocus(e: FocusEvent) {
            isFocused.value = true;
            emit('focus', e);
        }

        function onBlur(e: FocusEvent) {
            isFocused.value = false;
            emit('blur', e);
        }

        function focus() {
            triggerRef.value?.focus();
        }

        function blur() {
            triggerRef.value?.blur();
        }

        function openOptions() {
            if (isSelectUnavailable.value || isOpen.value) {
                return;
            }

            isOpen.value = true;
            emit('open');

            // setTimeout + nextTick을 사용해야 DOM이 완전히 렌더링된 후 스크롤 가능
            setTimeout(() => {
                nextTick(() => {
                    addMouseMoveListener();

                    const selectedId = displayedOptions.value.find((option) => isSelected(option.id))?.id;
                    if (selectedId && optionsListRef.value?.hasScroll()) {
                        optionsListRef.value?.scrollToItem(selectedId, 50);
                    }

                    if (isUsingSearch.value) {
                        searchInputRef.value?.focus();
                        updateFocusIndex(0);
                    } else if (selectedId) {
                        updateFocusIndex(focusableKeys.value.indexOf(selectedId));
                    }
                });
            }, 50);
        }

        function getOptionStyleSet(optionId: string): CSSProperties {
            const { $focused = {}, $selected = {}, ...base } = componentStyleSet.value.$option ?? {};
            const isOptionFocused = focusedKey.value === optionId;
            if (isSelected(optionId)) {
                return objectUtil.assign(base, $selected);
            }
            if (isOptionFocused) {
                return objectUtil.assign(base, $focused);
            }
            return base;
        }

        function closeOptions() {
            if (!isOpen.value) {
                return;
            }

            removeMouseMoveListener();
            isOpen.value = false;
            emit('close');

            // 닫히는 목록(검색창) 안에 있거나 갈 곳 없이 body로 떨어진 포커스만 트리거로 되돌린다.
            // 바깥 클릭으로 다른 요소가 포커스를 가져간 경우까지 빼앗으면 안 된다.
            const activeElement = document.activeElement;
            if (
                !activeElement ||
                activeElement === document.body ||
                optionsListElement.value?.contains(activeElement)
            ) {
                focus();
            }

            setTimeout(() => {
                searchInputRef.value?.clear();
            }, 250); // wait for the animation
        }

        watch(isUsingSelect, () => {
            if (isUsingSelect.value) {
                activateOverlayCallback();
            } else {
                deactivateOverlayCallback();
            }
        });

        watch([computedDisabled, computedReadonly, loading], () => {
            closeOptions();
        });

        watch(isOpen, () => {
            if (isOpen.value) {
                addClickOutsideListener();
            } else {
                removeClickOutsideListener();
            }
        });

        onBeforeUnmount(() => {
            removeClickOutsideListener();
            removeMouseMoveListener();
        });

        return {
            ariaInvalid,
            ariaDescribedby,
            getOptionDomId,
            activeDescendantId,
            triggerRef,
            searchInputRef,
            optionsListRef,
            triggerId,
            optionsId,
            isOpen,
            inputValue,
            colorSchemeClass,
            sizeClass,
            styleSetVariables,
            componentStyleSet,
            getMessage,
            classObj,
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            computedPlaceholder,
            filteredOptions,
            shake,
            openOptions,
            closeOptions,
            isSelected,
            toggleSelectAll,
            isUsingSearch,
            isUsingSelectAll,
            isFocusedKey,
            SELECT_FOCUS_KEY,
            searchProps,
            toggleOpen,
            selectOptionItem,
            isSelectedAll,
            computedColorScheme,
            onFocus,
            onBlur,
            focus,
            blur,
            validate,
            clear,
            clearByUser,
            reset,
            isEmpty,
            selectedOptions,
            hiddenInputValues,
            convertToString: stringUtil.convertToString,
            deselectOption,
            getOptionStyleSet,
        };
    },
});
</script>

<style src="./VsSelect.css" />
