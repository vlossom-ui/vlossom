import { inject, onBeforeUnmount, provide, ref } from 'vue';
import { FORM_CONTEXT_KEY, type FormField } from '@/declaration';

export function useInputForm(field: FormField) {
    const form = inject(FORM_CONTEXT_KEY, null);
    if (!form) {
        return { formDisabled: ref(false), formReadonly: ref(false) };
    }

    const { disabled, readonly, register } = form;
    if (register) {
        onBeforeUnmount(register(field));
        // 복합 입력(VsSelect, VsRadioSet 등)이 내부에 렌더링하는 입력은 바깥 입력이 대표하므로 따로 등록하지 않는다
        provide(FORM_CONTEXT_KEY, { disabled, readonly });
    }

    return { formDisabled: disabled, formReadonly: readonly };
}
