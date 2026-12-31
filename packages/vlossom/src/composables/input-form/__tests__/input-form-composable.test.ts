import { defineComponent, h, ref } from 'vue';
import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { FORM_CONTEXT_KEY, type FormContext, type FormField } from '@/declaration';
import { useInputForm } from './../input-form-composable';

function createField(id: string): FormField {
    return {
        id: ref(id),
        valid: ref(true),
        changed: ref(false),
        disabled: ref(false),
        readonly: ref(false),
        validate: async () => true,
        clear: () => {},
        reset: () => {},
    };
}

function createInput(field: FormField, onSetup: (state: ReturnType<typeof useInputForm>) => void = () => {}) {
    return defineComponent({
        setup(_, { slots }) {
            onSetup(useInputForm(field));
            return () => h('div', slots.default?.());
        },
    });
}

function createContext() {
    const unregister = vi.fn();
    const register = vi.fn<(field: FormField) => () => void>(() => unregister);
    const context: FormContext = { disabled: ref(false), readonly: ref(false), register };
    return { context, register, unregister };
}

describe('useInputForm', () => {
    it('setup에서 field를 그대로 등록하고 언마운트 시 해제한다', () => {
        // given
        const { context, register, unregister } = createContext();
        const field = createField('name');

        // when
        const wrapper = mount(createInput(field), { global: { provide: { [FORM_CONTEXT_KEY]: context } } });

        // then
        expect(register).toHaveBeenCalledTimes(1);
        expect(register.mock.calls[0][0]).toBe(field);
        expect(unregister).not.toHaveBeenCalled();

        // when
        wrapper.unmount();

        // then
        expect(unregister).toHaveBeenCalledTimes(1);
    });

    it('form의 disabled와 readonly를 반영한다', () => {
        // given
        const { context } = createContext();
        let state!: ReturnType<typeof useInputForm>;
        mount(
            createInput(createField('name'), (value) => (state = value)),
            { global: { provide: { [FORM_CONTEXT_KEY]: context } } },
        );
        expect([state.formDisabled.value, state.formReadonly.value]).toEqual([false, false]);

        // when
        context.disabled.value = true;
        context.readonly.value = true;

        // then
        expect([state.formDisabled.value, state.formReadonly.value]).toEqual([true, true]);
    });

    it('다른 입력 안쪽의 입력은 등록되지 않지만 disabled와 readonly는 이어받는다', () => {
        // given
        const { context, register } = createContext();
        const outer = createField('outer');
        let innerState!: ReturnType<typeof useInputForm>;
        const Inner = createInput(createField('inner'), (value) => (innerState = value));

        // when
        mount(createInput(outer), {
            slots: { default: () => h(Inner) },
            global: { provide: { [FORM_CONTEXT_KEY]: context } },
        });
        context.disabled.value = true;
        context.readonly.value = true;

        // then
        expect(register.mock.calls.map(([field]) => field.id.value)).toEqual(['outer']);
        expect([innerState.formDisabled.value, innerState.formReadonly.value]).toEqual([true, true]);
    });

    it('form 밖에서는 disabled와 readonly가 false이다', () => {
        // given, when
        let state!: ReturnType<typeof useInputForm>;
        mount(createInput(createField('name'), (value) => (state = value)));

        // then
        expect([state.formDisabled.value, state.formReadonly.value]).toEqual([false, false]);
    });
});
