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

        <div :class="['vs-input', colorSchemeClass, classObj, stateBoxClasses]" :style="componentInlineStyle">
            <div v-if="$slots['prepend']" class="vs-prepend" :style="componentStyleSet.$prepend">
                <slot name="prepend" />
            </div>

            <input
                ref="inputRef"
                :aria-invalid
                :aria-describedby
                :style="componentStyleSet.$input"
                :id="computedId"
                :type
                :value="isFormatted ? displayValue : isEmpty ? '' : inputValue"
                :autocomplete="autocomplete ? 'on' : 'off'"
                :name
                :disabled="computedDisabled"
                :readonly="computedReadonly"
                :aria-required="required"
                :placeholder="computedPlaceholder"
                @beforeinput="onBeforeInput"
                @input.stop="onInput"
                @focus.stop="onFocus"
                @blur.stop="onBlur"
                @change.stop
            />

            <button
                v-if="renderClearButton"
                type="button"
                class="vs-clear-button"
                :aria-label="getMessage('VS_ARIA_INPUT_CLEAR')"
                :class="{ show: hasContent }"
                :disabled="!hasContent"
                :tabindex="hasContent ? 0 : -1"
                @click.stop="clearWithFocus"
            >
                <XIcon class="vs-clear-icon" />
            </button>

            <div v-if="$slots['append']" class="vs-append" :style="componentStyleSet.$append">
                <slot name="append" />
            </div>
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
    toRefs,
    useTemplateRef,
    ref,
    type PropType,
    type Ref,
    type TemplateRef,
    type ComputedRef,
} from 'vue';
import { VsComponent, type Size, type StringModifiers } from '@/declaration';
import {
    useColorScheme,
    useStyleSet,
    useInput,
    useStringModifier,
    useStateClass,
    useSizeClass,
    useMessages,
    useInputFormat,
    type VsInputFormat,
} from '@/composables';
import { getInputProps, getResponsiveProps, getColorSchemeProps, getStyleSetProps, getMinMaxProps } from '@/props';

import type { VsInputType, VsInputValueType, VsInputStyleSet } from './types';
import { useVsInputRules } from './vs-input-rules';

import { XIcon } from '@lucide/vue';
import VsInputWrapper from '@/components/vs-input-wrapper/VsInputWrapper.vue';

const componentName = VsComponent.VsInput;
const FORMATTABLE_TYPES = ['password', 'search', 'tel', 'text', 'url'];

export default defineComponent({
    name: componentName,
    components: { VsInputWrapper, XIcon },
    props: {
        ...getInputProps<VsInputValueType>(),
        ...getResponsiveProps(),
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsInputStyleSet>(),
        // number 타입에서 min=0이나 음수 min도 '지정됨'으로 구분하려고 max처럼 안전 정수 끝값을 기본값으로 쓴다
        ...getMinMaxProps(componentName, { minDefault: Number.MIN_SAFE_INTEGER }),
        autocomplete: { type: Boolean, default: false },
        emptyValue: { type: [String, Number] as PropType<VsInputValueType> },
        format: {
            type: [String, Object] as PropType<VsInputFormat>,
            default: '',
            validator: (value: VsInputFormat) => typeof value === 'string' || typeof value?.pattern === 'string',
        },
        noClear: { type: Boolean, default: false },
        size: { type: String as PropType<Size>, default: 'md' },
        type: { type: String as PropType<VsInputType>, default: 'text' },
        // v-model
        modelValue: {
            type: [String, Number] as PropType<VsInputValueType>,
            default: null,
        },
        modelModifiers: {
            type: Object as PropType<StringModifiers>,
            default: () => ({}),
        },
    },
    emits: ['update:modelValue', 'update:changed', 'update:valid', 'change', 'focus', 'blur', 'clear'],
    // expose: ['focus', 'blur', 'validate', 'clear', 'reset', 'select'],
    setup(props, { emit }) {
        const { getMessage } = useMessages();
        const {
            colorScheme,
            styleSet,
            type,
            emptyValue,
            modelValue,
            modelModifiers,
            required,
            max,
            min,
            id,
            noClear,
            disabled,
            readonly,
            messages,
            rules,
            noDefaultRules,
            size,
            state,
            placeholder,
            focusPlaceholder,
            format,
        } = toRefs(props);

        const inputValue: Ref<VsInputValueType> = ref(modelValue.value);
        const focused: Ref<boolean> = ref(false);

        const inputRef: TemplateRef<HTMLInputElement> = useTemplateRef('inputRef');
        const isNumberInput = computed(() => type.value === 'number');

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsInputStyleSet>(
            componentName,
            styleSet,
        );

        const { modifyStringValue } = useStringModifier(modelModifiers);
        const computedEmptyValue = computed(() => {
            if (emptyValue.value !== undefined) {
                return emptyValue.value;
            }
            return isNumberInput.value ? null : '';
        });

        function isEmptyValue(v: VsInputValueType | undefined) {
            return v === undefined || v === null || v === '' || v === computedEmptyValue.value;
        }

        const isEmpty = computed(() => isEmptyValue(inputValue.value));
        // number input: non-numeric text makes target.value '' while the text stays visible
        const hasBadInput = ref(false);
        const hasContent = computed(() => !isEmpty.value || hasBadInput.value);

        // number, email은 커서 위치 API가 없어 format을 적용할 수 없다
        const activeFormat = computed<VsInputFormat>(() =>
            FORMATTABLE_TYPES.includes(type.value) ? format.value : '',
        );
        const isFormatted = computed(() => {
            const { value } = activeFormat;
            return !!(typeof value === 'string' ? value : value.pattern);
        });
        const formatModel = computed<string>({
            get: () => (inputValue.value === null || inputValue.value === undefined ? '' : String(inputValue.value)),
            set: (v) => {
                inputValue.value = convertValue(v);
            },
        });
        const { displayValue, isComplete, formatListeners } = useInputFormat(formatModel, activeFormat);

        const isFormatIncomplete = computed(() => isFormatted.value && !isComplete.value);
        const { defaultRules } = useVsInputRules(required, max, min, type, isEmptyValue, isFormatIncomplete);

        function convertValue(v: VsInputValueType | undefined): VsInputValueType {
            if (isEmptyValue(v)) {
                return computedEmptyValue.value;
            }

            if (isNumberInput.value) {
                return Number(v);
            }

            return modifyStringValue(String(v));
        }

        const {
            ariaInvalid,
            ariaDescribedby,
            computedId,
            computedMessages,
            computedState,
            computedDisabled,
            computedReadonly,
            shake,
            validate,
            clear,
            reset,
        } = useInput(
            { emit },
            {
                inputValue,
                modelValue,
                id,
                disabled,
                readonly,
                messages,
                rules,
                defaultRules,
                noDefaultRules,
                state,
                callbacks: {
                    onMounted: () => {
                        inputValue.value = convertValue(inputValue.value);
                    },
                    onChange: () => {
                        inputValue.value = convertValue(inputValue.value);
                    },
                    onClear: () => {
                        inputValue.value = computedEmptyValue.value;
                        hasBadInput.value = false;
                        if (inputRef.value) {
                            inputRef.value.value = '';
                        }
                    },
                },
            },
        );

        const { sizeClass } = useSizeClass(size);

        const classObj = computed(() => ({
            'vs-focus-visible': !computedDisabled.value && !computedReadonly.value,
            'vs-focus-within': !computedDisabled.value && !computedReadonly.value,
            'vs-disabled': computedDisabled.value,
            'vs-readonly': computedReadonly.value,
            [sizeClass.value]: !!sizeClass.value,
        }));

        const { stateBoxClasses } = useStateClass(computedState);

        const renderClearButton = computed(
            () => hasContent.value && !noClear.value && !computedReadonly.value && !computedDisabled.value,
        );

        const computedPlaceholder: ComputedRef<string> = computed(() => {
            if (focused.value && focusPlaceholder.value) {
                return focusPlaceholder.value;
            }
            return placeholder.value || '';
        });

        function onBeforeInput(event: InputEvent) {
            if (isFormatted.value) {
                formatListeners.beforeinput(event);
            }
        }

        function onInput(event: Event) {
            if (isFormatted.value) {
                formatListeners.input(event);
                return;
            }
            const target = event.target as HTMLInputElement;
            hasBadInput.value = !!target.validity?.badInput;
            const value = target.value || '';
            inputValue.value = convertValue(value);
        }

        function focus() {
            inputRef.value?.focus();
        }

        function blur() {
            inputRef.value?.blur();
        }

        function onFocus(e: FocusEvent) {
            if (isFormatted.value) {
                formatListeners.focus(e);
            }
            emit('focus', e);
            focused.value = true;
        }

        function onBlur(e: FocusEvent) {
            if (isFormatted.value) {
                formatListeners.blur(e);
            }
            emit('blur', e);
            focused.value = false;
        }

        function select() {
            inputRef.value?.select();
        }

        function clearWithFocus() {
            clear();
            focus();
        }

        return {
            ariaInvalid,
            ariaDescribedby,
            // Refs
            inputRef,

            // Computed
            classObj,
            colorSchemeClass,
            componentStyleSet,
            styleSetVariables,
            componentInlineStyle,
            inputValue,
            isEmpty,
            hasContent,
            computedMessages,
            computedDisabled,
            computedReadonly,
            computedPlaceholder,
            getMessage,
            renderClearButton,
            shake,
            stateBoxClasses,
            computedId,
            isFormatted,
            displayValue,

            // Methods
            onBeforeInput,
            onInput,
            focus,
            blur,
            select,
            clear,
            reset,
            onFocus,
            onBlur,
            validate,
            clearWithFocus,
        };
    },
});
</script>

<style lang="css" src="./VsInput.css" />
