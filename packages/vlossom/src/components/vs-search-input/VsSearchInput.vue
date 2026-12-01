<template>
    <vs-input
        ref="inputRef"
        class="vs-search-input"
        v-model="searchText"
        :color-scheme="computedColorScheme"
        :style-set="componentStyleSet"
        :style="styleSetVariables"
        :width
        :grid
        :disabled
        :readonly
        :placeholder="placeholder ?? optionMessages.VS_SEARCH_INPUT_PLACEHOLDER"
        :size
        :state
        no-clear
        no-messages
        no-label
        @change="onInputChange"
        @keydown.enter.prevent
    >
        <template #append>
            <vs-select-button
                v-if="toggleOptions.length > 0"
                multiple
                class="vs-search-input-toggles"
                v-model="activeToggles"
                :options="toggleOptions"
                option-label="label"
                option-value="value"
                :color-scheme="computedColorScheme"
                :style-set="componentStyleSet.$toggle"
                :disabled="disabled || readonly"
                :size
            >
                <template #option="{ option }">
                    <span class="vs-search-input-toggle-text">{{ option.text }}</span>
                </template>
            </vs-select-button>
        </template>
    </vs-input>
</template>

<script lang="ts">
import {
    computed,
    defineComponent,
    toRefs,
    ref,
    onBeforeUnmount,
    useTemplateRef,
    watch,
    type PropType,
    type Ref,
    type TemplateRef,
    type ComputedRef,
} from 'vue';
import { VsComponent, type Size, type UIState } from '@/declaration';
import { useColorScheme, useStyleSet, useMessages } from '@/composables';
import { getColorSchemeProps, getStyleSetProps, getResponsiveProps } from '@/props';
import { functionUtil } from '@/utils';
import type { VsSearchInputStyleSet } from './types';

import type { VsInputRef } from '@/components/vs-input/types';
import VsInput from '@/components/vs-input/VsInput.vue';
import VsSelectButton from '@/components/vs-select-button/VsSelectButton.vue';

const componentName = VsComponent.VsSearchInput;
export default defineComponent({
    name: componentName,
    components: { VsInput, VsSelectButton },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsSearchInputStyleSet>(),
        ...getResponsiveProps(),
        disabled: { type: Boolean, default: false },
        placeholder: { type: String },
        readonly: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },
        state: { type: String as PropType<UIState>, default: 'idle' },
        useCaseSensitive: { type: Boolean, default: false },
        useRegex: { type: Boolean, default: false },

        // v-model
        modelValue: { type: String, default: '' },
        caseSensitive: { type: Boolean, default: false },
        regex: { type: Boolean, default: false },
    },
    emits: ['search', 'update:modelValue', 'update:caseSensitive', 'update:regex'],
    setup(props, { emit }) {
        const { colorScheme, styleSet, modelValue, caseSensitive, regex } = toRefs(props);
        const { optionMessages } = useMessages();

        const searchText: Ref<string> = ref(modelValue.value);
        const debouncedText: Ref<string> = ref(modelValue.value);
        const inputRef: TemplateRef<VsInputRef> = useTemplateRef('inputRef');
        const isCaseSensitiveOn = ref(caseSensitive.value);
        const isRegexOn = ref(regex.value);

        const { computedColorScheme } = useColorScheme(componentName, colorScheme);

        const baseStyleSet: ComputedRef<VsSearchInputStyleSet> = computed(() => {
            return {
                $append: {
                    backgroundColor: 'transparent',
                    padding: '0 0.3rem',
                },
                $toggle: {
                    padding: '0',
                    backgroundColor: 'transparent',
                    $item: { $content: { padding: '0' } },
                },
            };
        });

        // useCaseSensitive/useRegex 여부에 따라 보여줄 옵션만 조립하고,
        // 라벨은 현재 on/off 상태에 맞는 aria 설명으로 바꿔 접근성 문구를 그대로 유지한다.
        const toggleOptions = computed(() => {
            const options: { value: string; label: string; text: string }[] = [];
            if (props.useCaseSensitive) {
                options.push({
                    value: 'caseSensitive',
                    label: isCaseSensitiveOn.value
                        ? optionMessages.value.VS_ARIA_SEARCH_INPUT_CASE_SENSITIVE
                        : optionMessages.value.VS_ARIA_SEARCH_INPUT_CASE_INSENSITIVE,
                    text: 'Aa',
                });
            }
            if (props.useRegex) {
                options.push({
                    value: 'regex',
                    label: isRegexOn.value
                        ? optionMessages.value.VS_ARIA_SEARCH_INPUT_REGEX
                        : optionMessages.value.VS_ARIA_SEARCH_INPUT_NO_REGEX,
                    text: '.*',
                });
            }
            return options;
        });

        const activeToggles = computed<string[]>({
            get: () => {
                const values: string[] = [];
                if (isCaseSensitiveOn.value) {
                    values.push('caseSensitive');
                }
                if (isRegexOn.value) {
                    values.push('regex');
                }
                return values;
            },
            set: (values) => {
                const nextCaseSensitive = values.includes('caseSensitive');
                const nextRegex = values.includes('regex');
                if (nextCaseSensitive !== isCaseSensitiveOn.value) {
                    isCaseSensitiveOn.value = nextCaseSensitive;
                    emit('update:caseSensitive', nextCaseSensitive);
                }
                if (nextRegex !== isRegexOn.value) {
                    isRegexOn.value = nextRegex;
                    emit('update:regex', nextRegex);
                }
            },
        });

        const { componentStyleSet, styleSetVariables } = useStyleSet<VsSearchInputStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
        );

        // 부모가 modelValue로 넣은 값은 VsInput을 거쳐 change로 되돌아오므로, 그 값은 다시 emit하지 않도록 기억해 둔다.
        // 건너뛰더라도 debounce는 거쳐야 대기 중이던 이전 입력값이 뒤늦게 emit되지 않는다.
        let syncedText: string | null = null;

        const debouncedEmitSearch = functionUtil.debounce(
            { delay: 400 },
            (value: string, isSyncedFromModel = false) => {
                debouncedText.value = value;
                if (isSyncedFromModel) {
                    return;
                }
                emit('search', value);
                if (value !== modelValue.value) {
                    emit('update:modelValue', value);
                }
            },
        );

        function onInputChange(value: string | number | null) {
            const stringValue = value === null || value === undefined ? '' : String(value);
            const isSyncedFromModel = stringValue === syncedText;
            syncedText = null;
            debouncedEmitSearch(stringValue, isSyncedFromModel);
        }

        function matchByText(text: string): boolean {
            const searchTextValue = isCaseSensitiveOn.value ? debouncedText.value : debouncedText.value.toLowerCase();
            const targetText = isCaseSensitiveOn.value ? text : text.toLowerCase();
            return targetText.includes(searchTextValue);
        }

        function matchByRegex(text: string): boolean {
            try {
                const pattern = debouncedText.value;
                const flags = isCaseSensitiveOn.value ? 'g' : 'gi';

                const regexPattern = new RegExp(pattern, flags);
                return regexPattern.test(text);
            } catch {
                // 정규식 오류 시 일반 텍스트 검색으로 fallback
                return matchByText(text);
            }
        }

        function match(text: string): boolean {
            if (!debouncedText.value) {
                return true;
            }

            if (isRegexOn.value) {
                return matchByRegex(text);
            }
            return matchByText(text);
        }

        function focus() {
            inputRef.value?.focus();
        }

        function blur() {
            inputRef.value?.blur();
        }

        function select() {
            inputRef.value?.select();
        }

        function clear() {
            inputRef.value?.clear();
            searchText.value = '';
            debouncedText.value = '';
        }

        watch([isCaseSensitiveOn, isRegexOn], () => {
            select();
            debouncedEmitSearch(searchText.value);
        });

        watch(modelValue, (value) => {
            if (value !== searchText.value) {
                syncedText = value;
            }
            searchText.value = value;
            debouncedText.value = value;
        });

        watch(caseSensitive, (value) => {
            isCaseSensitiveOn.value = value;
        });

        watch(regex, (value) => {
            isRegexOn.value = value;
        });

        onBeforeUnmount(() => {
            debouncedEmitSearch.cancel();
        });

        return {
            inputRef,
            searchText,
            debouncedText,
            isCaseSensitiveOn,
            isRegexOn,
            toggleOptions,
            activeToggles,
            optionMessages,
            computedColorScheme,
            componentStyleSet,
            styleSetVariables,
            onInputChange,
            // Methods
            match,
            focus,
            blur,
            select,
            clear,
        };
    },
});
</script>

<style src="./VsSearchInput.css" />
