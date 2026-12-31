<template>
    <vs-input-wrapper
        v-show="!hidden"
        :style-set="componentStyleSet.$wrapper"
        :id="computedId"
        :disabled="computedDisabled"
        :messages="computedMessages"
        :width
        :grid
        :hidden
        :label
        :no-label
        :no-messages
        :required
        :shake
    >
        <template #label v-if="!noLabel && (!!label || !!$slots.label)">
            <slot name="label" />
        </template>

        <div
            ref="containerRef"
            :aria-invalid
            :aria-describedby
            :class="['vs-file-input', colorSchemeClass, sizeClass, stateBoxClasses, classObj]"
            :style="componentInlineStyle"
            :tabindex="computedDisabled ? -1 : 0"
            @click.stop="onContainerClick"
            @keydown.enter.prevent.stop="openFileDialog"
            @keydown.space.prevent.stop="openFileDialog"
            @focus.stop="onFocus"
            @blur.stop="onBlur"
        >
            <div class="vs-file-input-prepend" :style="componentStyleSet.$prepend">
                <slot name="prepend">
                    <PaperclipIcon class="vs-file-input-icon" :stroke-width="2.5" />
                </slot>
            </div>

            <div class="vs-file-input-content">
                <template v-if="hasValue">
                    <template v-if="collapseChips && inputValue.length > 1">
                        <vs-chip
                            size="xs"
                            :color-scheme
                            :style-set="componentStyleSet.$chip"
                            :closable="!computedReadonly && !computedDisabled"
                            @close="handleFileRemove(inputValue[0])"
                            @click.stop
                        >
                            {{ inputValue[0].name }}
                        </vs-chip>
                        <span class="vs-file-input-collapsed-count">+{{ inputValue.length - 1 }}</span>
                    </template>
                    <template v-else>
                        <vs-chip
                            v-for="(file, i) in inputValue"
                            :key="`${file.name}-${i}`"
                            size="xs"
                            :color-scheme
                            :style-set="componentStyleSet.$chip"
                            :closable="!computedReadonly && !computedDisabled"
                            @close="handleFileRemove(file)"
                            @click.stop
                        >
                            {{ file.name }}
                        </vs-chip>
                    </template>
                </template>
                <span v-else class="vs-file-input-placeholder">{{ placeholder }}</span>
            </div>

            <button
                v-if="!noClear && hasValue && !computedReadonly && !computedDisabled"
                type="button"
                class="vs-file-input-clear"
                :aria-label="getMessage('VS_ARIA_FILE_INPUT_CLEAR')"
                @click.prevent.stop="clearByUser"
            >
                <XIcon class="vs-file-input-clear-icon" />
            </button>

            <div v-if="$slots['append']" class="vs-file-input-append" :style="componentStyleSet.$append">
                <slot name="append" />
            </div>

            <input
                ref="nativeInputRef"
                type="file"
                class="vs-file-input-native"
                tabindex="-1"
                :id="computedId"
                :accept
                :multiple="multiple || directory"
                :webkitdirectory="directory ? '' : undefined"
                :name
                :aria-required="required"
                :disabled="computedDisabled"
                @change.stop="handleFileChange"
            />
        </div>

        <template #messages v-if="!noMessages">
            <slot name="messages" />
        </template>
    </vs-input-wrapper>
</template>

<script lang="ts">
import { computed, defineComponent, toRefs, useTemplateRef } from 'vue';
import type { ComputedRef, PropType, TemplateRef } from 'vue';
import { VsComponent, type Size } from '@/declaration';
import {
    useColorScheme,
    useFileRules,
    useStyleSet,
    useInput,
    useNativeFiles,
    useStateClass,
    useSizeClass,
    useMessages,
} from '@/composables';
import { getInputProps, getResponsiveProps, getColorSchemeProps, getStyleSetProps, getMinMaxProps } from '@/props';
import type { FileInputValueType, VsFileInputStyleSet } from './types';

import { PaperclipIcon, XIcon } from '@lucide/vue';
import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';
import VsChip from '@/components/vs-chip/VsChip.vue';

const componentName = VsComponent.VsFileInput;

export default defineComponent({
    name: componentName,
    components: { VsInputWrapper, VsChip, PaperclipIcon, XIcon },
    props: {
        ...getInputProps<FileInputValueType>(),
        ...getResponsiveProps(),
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsFileInputStyleSet>(),
        ...getMinMaxProps(componentName),
        accept: { type: String, default: '' },
        collapseChips: { type: Boolean, default: false },
        directory: { type: Boolean, default: false },
        noClear: { type: Boolean, default: false },
        multiple: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },

        // v-model
        modelValue: {
            type: Array as PropType<FileInputValueType>,
            default: () => [],
        },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'clear'],
    setup(props, { emit }) {
        const { getMessage } = useMessages();
        const {
            colorScheme,
            styleSet,
            accept,
            directory,
            multiple,
            size,
            required,
            min,
            max,
            modelValue,
            id,
            disabled,
            readonly,
            messages,
            rules,
            noDefaultRules,
            state,
        } = toRefs(props);

        const containerRef: TemplateRef<HTMLDivElement> = useTemplateRef('containerRef');
        const nativeInputRef: TemplateRef<HTMLInputElement> = useTemplateRef('nativeInputRef');

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, componentInlineStyle } = useStyleSet<VsFileInputStyleSet>(componentName, styleSet);

        const { defaultRules } = useFileRules(accept, required, max, min);

        const allowsMany = computed(() => multiple.value || directory.value);

        function normalizeFiles(files: FileInputValueType | null | undefined): FileInputValueType {
            const next = files ?? [];
            return allowsMany.value ? next : next.slice(0, 1);
        }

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
            validate,
            clear,
            reset,
        } = useInput<FileInputValueType>(
            { emit },
            {
                modelValue,
                normalize: normalizeFiles,
                normalizeDeps: allowsMany,
                emptyValue: () => [],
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

        const { syncNativeFiles } = useNativeFiles(nativeInputRef, inputValue);

        const { sizeClass } = useSizeClass(size);
        const { stateBoxClasses } = useStateClass(computedState);

        const hasValue = computed(() => inputValue.value.length > 0);

        const classObj: ComputedRef<Record<string, boolean>> = computed(() => ({
            'vs-focus-visible': !computedDisabled.value && !computedReadonly.value,
            'vs-focus-within': !computedDisabled.value && !computedReadonly.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
        }));

        function openFileDialog(): void {
            if (computedDisabled.value || computedReadonly.value) {
                return;
            }
            nativeInputRef.value?.click();
        }

        function onContainerClick(): void {
            openFileDialog();
        }

        function handleFileChange(e: Event): void {
            const target = e.target as HTMLInputElement;
            const files = Array.from(target.files ?? []);
            if (files.length > 0) {
                setValue(files);
            }
            // 대화상자를 취소하면 브라우저가 files를 비울 수 있고, 값이 그대로면 watcher가 돌지 않는다
            syncNativeFiles();
        }

        function handleFileRemove(file: File): void {
            setValue((current) => current.filter((f) => f !== file));
        }

        function focus(): void {
            if (computedDisabled.value) {
                return;
            }
            containerRef.value?.focus();
        }

        function blur(): void {
            containerRef.value?.blur();
        }

        function onFocus(e: FocusEvent): void {
            emit('focus', e);
        }

        function onBlur(e: FocusEvent): void {
            emit('blur', e);
        }

        return {
            ariaInvalid,
            ariaDescribedby,
            // Refs
            containerRef,
            nativeInputRef,

            // Computed
            classObj,
            colorSchemeClass,
            componentStyleSet,
            componentInlineStyle,
            hasValue,
            inputValue,
            computedMessages,
            computedDisabled,
            computedReadonly,
            computedState,
            getMessage,
            sizeClass,
            shake,
            stateBoxClasses,
            computedId,

            // Methods
            onContainerClick,
            onFocus,
            onBlur,
            handleFileChange,
            handleFileRemove,
            openFileDialog,
            focus,
            blur,
            clear,
            clearByUser,
            reset,
            validate,
        };
    },
});
</script>

<style lang="css" src="./VsFileInput.css" />
