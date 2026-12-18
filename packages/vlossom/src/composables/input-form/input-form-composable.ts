import { type Ref, inject, onMounted, onBeforeUnmount, provide, watch } from 'vue';
import { FORM_INNER_INPUT_KEY, FORM_STORE_KEY, type FormInputEntry } from '@/declaration';
import { FormStore } from '@/stores';

export function useInputForm(
    id: Ref<string>,
    valid: Ref<boolean>,
    changed: Ref<boolean>,
    validate: () => Promise<boolean>,
    clear: () => void,
    reset: () => void,
) {
    const formStore = inject<FormStore>(
        FORM_STORE_KEY,
        FormStore.getDefaultFormStore(), // for no provide error
    );

    const formState = {
        formDisabled: formStore.disabled,
        formReadonly: formStore.readonly,
    };

    // 복합 입력(VsSelect, VsRadioSet 등)이 내부에 렌더링하는 입력은 바깥 입력이 대표하므로 따로 등록하지 않는다
    const isInnerInput = inject(FORM_INNER_INPUT_KEY, false);
    provide(FORM_INNER_INPUT_KEY, true);
    if (isInnerInput) {
        return formState;
    }

    const entry: FormInputEntry = { valid, changed, validate, clear, reset };

    onMounted(() => {
        formStore.register(id.value, entry);
    });

    watch(id, (newId, oldId) => {
        formStore.unregister(oldId);
        formStore.register(newId, entry);
    });

    onBeforeUnmount(() => {
        formStore.unregister(id.value);
    });

    return formState;
}
