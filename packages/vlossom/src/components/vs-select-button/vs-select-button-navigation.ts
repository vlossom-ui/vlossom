import { computed, ref, watch, type Ref, type TemplateRef } from 'vue';
import { NOT_SELECTED } from '@/declaration';
import { objectUtil } from '@/utils';
import { useIndexSelector } from '@/composables';
import type VsButton from '@/components/vs-button/VsButton.vue';

export function useVsSelectButtonNavigation(
    ctx: { emit: any },
    params: {
        options: Ref<any[]>;
        multiple: Ref<boolean>;
        vertical: Ref<boolean>;
        inputValue: Ref<any>;
        computedReadonly: Ref<boolean>;
        computedDisabled: Ref<boolean>;
        isOptionEffectivelyDisabled: (option: any, index: number) => boolean;
        getOptionValue: (option: any) => any;
        selectSingle: (option: any, index: number) => void | Promise<void>;
    },
) {
    const { emit } = ctx;
    const {
        options,
        multiple,
        vertical,
        inputValue,
        computedReadonly,
        computedDisabled,
        isOptionEffectivelyDisabled,
        getOptionValue,
        selectSingle,
    } = params;

    const groupRef: TemplateRef<HTMLDivElement> = ref(null);
    const buttonRefs: TemplateRef<InstanceType<typeof VsButton>[]> = ref([]);

    const disabledFn = computed(() => (option: any, index: number) => isOptionEffectivelyDisabled(option, index));
    const { selectedIndex, syncIndex, findActiveIndexForwardFrom, findActiveIndexBackwardFrom } = useIndexSelector(
        options,
        disabledFn,
    );

    const focusedIndex = ref(NOT_SELECTED);

    // beforeChange가 아직 끝나지 않았거나 거부했을 때도 탭 순서는 항상 실제 선택값을 따라야 하므로
    // selectedIndex를 focusedIndex보다 먼저 본다
    const rovingIndex = computed(() => {
        if (selectedIndex.value !== NOT_SELECTED) {
            return selectedIndex.value;
        }
        if (focusedIndex.value !== NOT_SELECTED) {
            return focusedIndex.value;
        }
        return findActiveIndexForwardFrom(0);
    });

    function rovingTabIndex(index: number): number {
        return index === rovingIndex.value ? 0 : -1;
    }

    function syncSelectedIndex() {
        if (multiple.value) {
            return;
        }
        const idx = options.value.findIndex((option) =>
            objectUtil.isEqual(getOptionValue(option), inputValue.value),
        );
        syncIndex(idx);
    }

    watch([inputValue, options, multiple], syncSelectedIndex, { immediate: true });

    function onKeydown(e: KeyboardEvent, currentIndex: number) {
        if (multiple.value || computedReadonly.value || computedDisabled.value) {
            return;
        }

        const keyMap = {
            prev: vertical.value ? 'ArrowUp' : 'ArrowLeft',
            next: vertical.value ? 'ArrowDown' : 'ArrowRight',
        };

        let targetIndex = NOT_SELECTED;
        if (e.key === keyMap.prev) {
            targetIndex = findActiveIndexBackwardFrom(currentIndex - 1);
        } else if (e.key === keyMap.next) {
            targetIndex = findActiveIndexForwardFrom(currentIndex + 1);
        } else if (e.key === 'Home') {
            targetIndex = findActiveIndexForwardFrom(0);
        } else if (e.key === 'End') {
            targetIndex = findActiveIndexBackwardFrom(options.value.length - 1);
        } else {
            return;
        }

        if (targetIndex === NOT_SELECTED || targetIndex === currentIndex) {
            return;
        }

        e.preventDefault();
        focusedIndex.value = targetIndex;
        (buttonRefs.value?.[targetIndex] as any)?.$el?.focus();
        selectSingle(options.value[targetIndex], targetIndex);
    }

    function onOptionFocus(option: any, index: number, e: FocusEvent): void {
        if (!multiple.value) {
            focusedIndex.value = index;
        }
        emit('focus', option, e);
    }

    function onOptionBlur(option: any, e: FocusEvent): void {
        emit('blur', option, e);
    }

    function focus(): void {
        let idx = NOT_SELECTED;
        if (multiple.value) {
            const current = Array.isArray(inputValue.value) ? inputValue.value : [];
            idx = options.value.findIndex((option) =>
                current.some((v: any) => objectUtil.isEqual(getOptionValue(option), v)),
            );
        } else {
            idx = selectedIndex.value;
        }
        if (idx === NOT_SELECTED) {
            idx = findActiveIndexForwardFrom(0);
        }
        if (idx === NOT_SELECTED) {
            return;
        }
        (buttonRefs.value?.[idx] as any)?.$el?.focus();
    }

    function blur(): void {
        const el = groupRef.value?.querySelector<HTMLElement>(':focus');
        el?.blur();
    }

    return {
        groupRef,
        buttonRefs,
        rovingTabIndex,
        onKeydown,
        onOptionFocus,
        onOptionBlur,
        focus,
        blur,
    };
}
