import { describe, it, expect, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { useInputForm } from '@/composables';
import { FORM_CONTEXT_KEY, type FormField } from '@/declaration';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';
import VsForm from './../VsForm.vue';
import VsInput from '@/components/vs-input/VsInput.vue';
import VsTextarea from '@/components/vs-textarea/VsTextarea.vue';
import VsCheckbox from '@/components/vs-checkbox/VsCheckbox.vue';
import VsCheckboxSet from '@/components/vs-checkbox/VsCheckboxSet.vue';
import VsDatePicker from '@/components/vs-date-picker/VsDatePicker.vue';
import VsRadioSet from '@/components/vs-radio/VsRadioSet.vue';
import VsSearchInput from '@/components/vs-search-input/VsSearchInput.vue';
import VsSelect from '@/components/vs-select/VsSelect.vue';

function createField(id: string, field: Partial<Omit<FormField, 'id'>> = {}) {
    return defineComponent({
        setup() {
            useInputForm({
                id: ref(id),
                valid: ref(true),
                changed: ref(false),
                validate: async () => true,
                clear: () => {},
                reset: () => {},
                ...field,
            });
            return () => null;
        },
    });
}

function mountFields(...fields: ReturnType<typeof createField>[]) {
    return mount(VsForm, { slots: { default: () => fields.map((field) => h(field)) } });
}

function lastEmitted(wrapper: VueWrapper<any>, event: string) {
    return wrapper.emitted(event)?.slice(-1)[0]?.[0];
}

describe('VsForm', () => {
    describe('기본 렌더링', () => {
        it('form 태그로 렌더링되어야 한다', () => {
            // given, when
            const wrapper = mount(VsForm);

            // then
            expect(wrapper.find('form').exists()).toBe(true);
            expect(wrapper.find('form').classes()).toContain('vs-form');
        });
    });

    describe('submit 동작', () => {
        it('기본적으로 브라우저 submit을 막는다', () => {
            const wrapper = mount(VsForm);
            const event = new Event('submit', { cancelable: true });
            wrapper.find('form').element.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(true);
        });
    });

    describe('disabled', () => {
        it('disabled이면 자식 input이 disabled가 되고, 바뀌면 따라간다', async () => {
            // given
            const wrapper = mount(VsForm, {
                props: { disabled: true },
                slots: { default: () => h(VsInput) },
            });
            expect(wrapper.find('input').element.disabled).toBe(true);

            // when
            await wrapper.setProps({ disabled: false });

            // then
            expect(wrapper.find('input').element.disabled).toBe(false);
        });
    });

    describe('readonly', () => {
        it('readonly이면 자식 input이 readonly가 되고, 바뀌면 따라간다', async () => {
            // given
            const wrapper = mount(VsForm, {
                props: { readonly: true },
                slots: { default: () => h(VsInput) },
            });
            expect(wrapper.find('input').element.readOnly).toBe(true);

            // when
            await wrapper.setProps({ readonly: false });

            // then
            expect(wrapper.find('input').element.readOnly).toBe(false);
        });
    });

    describe('valid와 changed 상태', () => {
        it('valid - 모든 input이 valid일 때 valid가 true여야 한다', () => {
            // given, when
            const wrapper = mountFields(
                createField('field1', { valid: ref(true) }),
                createField('field2', { valid: ref(true) }),
            );

            // then
            expect(lastEmitted(wrapper, 'update:valid')).toBe(true);
        });

        it('valid - input 중 하나라도 invalid이면 valid가 false여야 한다', () => {
            // given, when
            const wrapper = mountFields(
                createField('field1', { valid: ref(true) }),
                createField('field2', { valid: ref(false) }),
            );

            // then
            expect(lastEmitted(wrapper, 'update:valid')).toBe(false);
        });

        it('valid - 등록된 input이 없을 때 valid가 true여야 한다', () => {
            // when
            const wrapper = mount(VsForm);

            // then
            expect(lastEmitted(wrapper, 'update:valid')).toBe(true);
        });

        it('valid - input의 valid 변경과 해제가 반영되어야 한다', async () => {
            // given
            const valid = ref(true);
            const shown = ref(true);
            const Field = createField('field1', { valid });
            const wrapper = mount(VsForm, { slots: { default: () => (shown.value ? h(Field) : null) } });

            // when
            valid.value = false;
            await nextTick();

            // then
            expect(lastEmitted(wrapper, 'update:valid')).toBe(false);

            // when
            shown.value = false;
            await nextTick();

            // then
            expect(lastEmitted(wrapper, 'update:valid')).toBe(true);
        });

        it('changed - input 중 하나라도 changed이면 changed가 true여야 한다', () => {
            // given, when
            const wrapper = mountFields(
                createField('field1', { changed: ref(false) }),
                createField('field2', { changed: ref(true) }),
            );

            // then
            expect(lastEmitted(wrapper, 'update:changed')).toBe(true);
        });

        it('changed - 모든 input이 changed가 아니면 update:changed를 emit하지 않는다', () => {
            // given, when
            const wrapper = mountFields(
                createField('field1', { changed: ref(false) }),
                createField('field2', { changed: ref(false) }),
            );

            // then
            expect(wrapper.emitted('update:changed')).toBeUndefined();
        });

        it('changed - 등록된 input이 없으면 update:changed를 emit하지 않는다', () => {
            // when
            const wrapper = mount(VsForm);

            // then
            expect(wrapper.emitted('update:changed')).toBeUndefined();
        });
    });

    describe('methods', () => {
        describe('validate', () => {
            it('모든 필드가 유효할 때 true를 반환해야 한다', async () => {
                // given
                const wrapper = mountFields(
                    createField('field1', { validate: async () => true }),
                    createField('field2', { validate: async () => true }),
                );

                // when
                const result = await wrapper.vm.validate();

                // then
                expect(result).toBe(true);
            });

            it('유효하지 않은 필드가 있을 때 false를 반환하고 error 이벤트를 emit해야 한다', async () => {
                // given
                const wrapper = mountFields(
                    createField('field1', { validate: async () => true }),
                    createField('field2', { validate: async () => false }),
                    createField('field3', { validate: async () => false }),
                );

                // when
                const result = await wrapper.vm.validate();

                // then
                expect(result).toBe(false);
                expect(wrapper.emitted('error')).toBeDefined();
                expect(wrapper.emitted('error')?.[0]).toEqual([['field2', 'field3']]);
            });

            it('등록된 모든 validator가 끝날 때까지 기다린 뒤 결과를 반환해야 한다', async () => {
                // given
                let resolveSlow: (valid: boolean) => void = () => {};
                const wrapper = mountFields(
                    createField('fast', { validate: async () => true }),
                    createField('slow', { validate: () => new Promise<boolean>((resolve) => (resolveSlow = resolve)) }),
                );

                // when
                let result: boolean | undefined;
                wrapper.vm.validate().then((value: boolean) => (result = value));
                await flushPromises();

                // then
                expect(result).toBeUndefined();
                resolveSlow(false);
                await flushPromises();
                expect(result).toBe(false);
                expect(wrapper.emitted('error')?.[0]).toEqual([['slow']]);
            });

            it('자식 input의 async rule 결과를 기다려서 반영해야 한다 (#764)', async () => {
                // given
                let resolveRule: (message: string) => void = () => {};
                const asyncRule = () => new Promise<string>((resolve) => (resolveRule = resolve));
                const wrapper = mount(VsForm, {
                    slots: { default: () => h(VsInput, { id: 'user-id', modelValue: 'admin', rules: [asyncRule] }) },
                });
                await flushPromises();

                // when
                let result: boolean | undefined;
                wrapper.vm.validate().then((value: boolean) => (result = value));
                await flushPromises();

                // then
                expect(result).toBeUndefined();
                resolveRule('Already taken');
                await flushPromises();
                expect(result).toBe(false);
                expect(wrapper.emitted('error')?.[0]).toEqual([['user-id']]);
            });
        });

        describe('clear', () => {
            it('clear 호출 시 등록된 모든 input의 clear가 호출되어야 한다', () => {
                // given
                const clear1 = vi.fn();
                const clear2 = vi.fn();
                const wrapper = mountFields(
                    createField('field1', { clear: clear1 }),
                    createField('field2', { clear: clear2 }),
                );

                // when
                wrapper.vm.clear();

                // then
                expect(clear1).toHaveBeenCalledTimes(1);
                expect(clear2).toHaveBeenCalledTimes(1);
            });
        });

        describe('reset', () => {
            it('reset 호출 시 등록된 모든 input의 reset이 호출되어야 한다', () => {
                // given
                const reset1 = vi.fn();
                const reset2 = vi.fn();
                const wrapper = mountFields(
                    createField('field1', { reset: reset1 }),
                    createField('field2', { reset: reset2 }),
                );

                // when
                wrapper.vm.reset();

                // then
                expect(reset1).toHaveBeenCalledTimes(1);
                expect(reset2).toHaveBeenCalledTimes(1);
            });

            it('자식 input의 값을 초기값으로 되돌리고 changed를 false로 만들어야 한다', async () => {
                // given
                const wrapper = mount(VsForm, {
                    slots: { default: () => h(VsInput, { id: 'name', modelValue: 'initial' }) },
                });
                await flushPromises();
                await wrapper.find('input').setValue('edited');
                expect(lastEmitted(wrapper, 'update:changed')).toBe(true);

                // when
                wrapper.vm.reset();
                await flushPromises();

                // then
                expect(lastEmitted(wrapper, 'update:changed')).toBe(false);
            });
        });
    });

    describe('비동기 rule 예외', () => {
        it('rule이 reject되면 validate가 reject되지 않고 false를 반환하며 error 이벤트를 발생시킨다', async () => {
            // given
            vi.spyOn(console, 'error').mockImplementation(() => {});
            const wrapper = mount(VsForm, {
                slots: {
                    default: () =>
                        h(VsInput, { id: 'async-input', rules: [() => Promise.reject(new Error('network error'))] }),
                },
            });
            await nextTick();

            // when
            const result = await wrapper.vm.validate();

            // then
            expect(result).toBe(false);
            expect(wrapper.emitted('error')).toEqual([[['async-input']]]);
        });
    });

    describe('events', () => {
        it('validate 실패 시 error 이벤트가 잘못된 필드 ID 배열과 함께 emit되어야 한다', async () => {
            // given
            const wrapper = mountFields(
                createField('validField', { validate: async () => true }),
                createField('invalidField1', { validate: async () => false }),
                createField('invalidField2', { validate: async () => false }),
            );

            // when
            await wrapper.vm.validate();

            // then
            const errorEvents = wrapper.emitted('error');
            expect(errorEvents).toBeDefined();
            expect(errorEvents?.[0]).toEqual([['invalidField1', 'invalidField2']]);
        });

        it('모든 필드가 유효할 때 error 이벤트가 emit되지 않아야 한다', async () => {
            // given
            const wrapper = mountFields(
                createField('field1', { validate: async () => true }),
                createField('field2', { validate: async () => true }),
            );

            // when
            await wrapper.vm.validate();

            // then
            expect(wrapper.emitted('error')).toBeUndefined();
        });
    });

    describe('복합 입력 컴포넌트의 내부 입력', () => {
        function createProbe() {
            const ids: string[] = [];
            const register = (field: FormField) => {
                ids.push(field.id.value);
                return () => {};
            };
            const context = { disabled: ref(false), readonly: ref(false), register };
            return { ids, global: { provide: { [FORM_CONTEXT_KEY]: context } } };
        }

        it('복합 입력 컴포넌트 자신만 등록되고 내부 구현용 입력은 등록되지 않는다', async () => {
            // given, when
            const { ids, global } = createProbe();
            mount(
                defineComponent({
                    components: { VsCheckboxSet, VsRadioSet, VsDatePicker, VsSearchInput },
                    template: `
                        <vs-checkbox-set id="checkbox-set" :options="['a', 'b']" />
                        <vs-radio-set id="radio-set" :options="['a', 'b']" required />
                        <vs-date-picker id="date-picker" />
                        <vs-search-input id="search-input" />
                    `,
                }),
                { attachTo: document.body, global },
            );
            await nextTick();

            // then
            expect(ids.sort()).toEqual(['checkbox-set', 'date-picker', 'radio-set', 'search-input'].sort());
        });

        it('VsSelect의 검색창과 Select All 체크박스는 목록이 열려도 등록되지 않는다', async () => {
            // given
            vi.useFakeTimers();
            const { ids, global } = createProbe();
            const wrapper = mount(
                defineComponent({
                    components: { VsSelect },
                    template: `
                        <vs-select ref="selectRef" id="select" :options="['a', 'b']" search multiple select-all />
                    `,
                }),
                { attachTo: document.body, global },
            );

            // when
            (wrapper.vm.$refs.selectRef as any).openOptions();
            await nextTick();
            vi.advanceTimersByTime(0);
            await nextTick();

            // then
            expect(document.querySelector('.vs-select-search input')).not.toBeNull();
            expect(ids).toEqual(['select']);
            wrapper.unmount();
            vi.useRealTimers();
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const required = (v: unknown) => (v ? '' : 'required');

        async function mountWithInputs() {
            const firstValue = ref('a');
            const secondValue = ref('b');
            const first = createEventRecorder((value) => (firstValue.value = value as string));
            const second = createEventRecorder((value) => (secondValue.value = value as string));
            const wrapper = mount(VsForm, {
                slots: {
                    default: () => [
                        h(VsInput, {
                            id: 'first',
                            modelValue: firstValue.value,
                            rules: [required],
                            ...first.listeners,
                        }),
                        h(VsTextarea, { id: 'second', modelValue: secondValue.value, ...second.listeners }),
                    ],
                },
            });
            await settle();
            first.take();
            second.take();
            return { wrapper, first, second };
        }

        it('clear()는 각 input에서 clear 다음 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, first, second } = await mountWithInputs();

            // when
            wrapper.vm.clear();
            await settle();

            // then
            expect(first.take()).toEqual([
                ['clear', 'a'],
                ['update:modelValue', ''],
                ['change', ''],
                ['update:changed', true],
                ['update:valid', false],
            ]);
            expect(second.take()).toEqual([
                ['clear', 'b'],
                ['update:modelValue', ''],
                ['update:changed', true],
                ['change', ''],
            ]);
        });

        it('reset()은 각 input을 초기값으로 되돌리며 change를 emit한다', async () => {
            // given
            const { wrapper, first, second } = await mountWithInputs();
            await wrapper.find('input').setValue('');
            await settle();
            first.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(first.take()).toEqual([
                ['update:modelValue', 'a'],
                ['change', 'a'],
                ['update:changed', false],
                ['update:valid', true],
            ]);
            expect(second.take()).toEqual([]);
        });

        it('validate()는 input 이벤트 없이 실패한 id로 error를 emit한다', async () => {
            // given
            const { wrapper, first, second } = await mountWithInputs();
            await wrapper.find('input').setValue('');
            await settle();
            first.take();

            // when
            const result = await wrapper.vm.validate();
            await settle();

            // then
            expect(result).toBe(false);
            expect(wrapper.emitted('error')).toEqual([[['first']]]);
            expect(first.take()).toEqual([]);
            expect(second.take()).toEqual([]);
        });
    });

    describe('명세: submit', () => {
        function mountForm(options: { nativeSubmit: boolean; onSubmit?: (event: Event) => void; rule?: () => any }) {
            const { nativeSubmit, onSubmit, rule = () => '' } = options;
            const wrapper = mount(VsForm, {
                props: { nativeSubmit },
                attrs: { onSubmit },
                slots: {
                    default: () => [
                        h(VsInput, { id: 'name', rules: [rule] }),
                        h('button', { type: 'submit', name: 'action', value: 'save', formaction: '/save' }),
                    ],
                },
                attachTo: document.body,
            });
            const form = wrapper.find('form').element as HTMLFormElement;
            const button = wrapper.find('button[name="action"]').element as HTMLButtonElement;
            return { wrapper, form, button };
        }

        function submit(form: HTMLFormElement, submitter: HTMLElement | null = null) {
            const event = new SubmitEvent('submit', { cancelable: true, submitter });
            form.dispatchEvent(event);
            return event;
        }

        it('submit 시 검증하고 실패하면 nativeSubmit이어도 제출을 막는다', async () => {
            // given
            const onSubmit = vi.fn();
            const { wrapper, form } = mountForm({ nativeSubmit: true, onSubmit, rule: () => 'invalid' });
            const requestSubmit = vi.spyOn(form, 'requestSubmit').mockImplementation(() => {});
            await settle();

            // when
            const event = submit(form);
            await settle();

            // then
            expect(event.defaultPrevented).toBe(true);
            expect(wrapper.emitted('error')).toEqual([[['name']]]);
            expect(requestSubmit).not.toHaveBeenCalled();
            expect(onSubmit).not.toHaveBeenCalled();
            wrapper.unmount();
        });

        it('nativeSubmit이면 async rule을 통과한 뒤 같은 submitter로 한 번만 다시 제출한다', async () => {
            // given
            let resolveRule: (message: string) => void = () => {};
            const rule = () => new Promise<string>((resolve) => (resolveRule = resolve));
            const { wrapper, form, button } = mountForm({ nativeSubmit: true, rule });
            const requestSubmit = vi.spyOn(form, 'requestSubmit').mockImplementation(() => {});
            await settle();

            // when
            const event = submit(form, button);
            submit(form, button);
            await settle();

            // then
            expect(event.defaultPrevented).toBe(true);
            expect(requestSubmit).not.toHaveBeenCalled();

            // when
            resolveRule('');
            await settle();

            // then
            await vi.waitFor(() => expect(requestSubmit).toHaveBeenCalled());
            expect(requestSubmit.mock.calls).toEqual([[button]]);
            wrapper.unmount();
        });

        it('검증이 바로 끝나도 submit 이벤트 처리가 끝난 다음 task에서 다시 제출한다', async () => {
            // given
            const { wrapper, form } = mountForm({ nativeSubmit: true });
            const requestSubmit = vi.spyOn(form, 'requestSubmit').mockImplementation(() => {});
            await settle();

            // when
            submit(form);
            for (let i = 0; i < 50; i++) {
                await Promise.resolve();
            }

            // then
            expect(requestSubmit).not.toHaveBeenCalled();
            await vi.waitFor(() => expect(requestSubmit).toHaveBeenCalledTimes(1));
            wrapper.unmount();
        });

        it('다시 제출된 submit은 막지 않고, submit 이벤트는 그때 한 번만 emit한다', async () => {
            // given
            const received: { prevented: boolean; submitter: HTMLElement | null }[] = [];
            const onSubmit = (event: Event) => {
                received.push({
                    prevented: event.defaultPrevented,
                    submitter: (event as SubmitEvent).submitter,
                });
                // jsdom은 실제 제출을 구현하지 않는다
                event.preventDefault();
            };
            const { wrapper, form, button } = mountForm({ nativeSubmit: true, onSubmit });
            await settle();

            // when
            submit(form, button);
            await settle();

            // then
            await vi.waitFor(() => expect(received).toEqual([{ prevented: false, submitter: button }]));

            // when
            submit(form, button);
            await settle();

            // then
            await vi.waitFor(() => expect(received).toHaveLength(2));
            wrapper.unmount();
        });

        it('submitter 없이 제출해도 검증을 통과하면 다시 제출한다', async () => {
            // given
            const onSubmit = vi.fn((event: Event) => event.preventDefault());
            const { wrapper, form } = mountForm({ nativeSubmit: true, onSubmit });
            await settle();

            // when
            form.requestSubmit();

            // then
            await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
            expect((onSubmit.mock.calls[0][0] as SubmitEvent).submitter).toBeNull();
            wrapper.unmount();
        });

        it('nativeSubmit이 아니면 검증을 통과했을 때 제출하지 않고 submit만 emit한다', async () => {
            // given
            const onSubmit = vi.fn();
            const { wrapper, form } = mountForm({ nativeSubmit: false, onSubmit });
            const requestSubmit = vi.spyOn(form, 'requestSubmit').mockImplementation(() => {});
            await settle();

            // when
            const event = submit(form);
            await settle();

            // then
            expect(event.defaultPrevented).toBe(true);
            expect(requestSubmit).not.toHaveBeenCalled();
            expect(wrapper.emitted('error')).toBeUndefined();
            expect(onSubmit.mock.calls).toEqual([[event]]);
            wrapper.unmount();
        });

        it('nativeSubmit이 아니어도 검증에 실패하면 submit 없이 error를 emit한다', async () => {
            // given
            const onSubmit = vi.fn();
            const { wrapper, form } = mountForm({ nativeSubmit: false, onSubmit, rule: () => 'invalid' });
            await settle();

            // when
            submit(form);
            await settle();

            // then
            expect(wrapper.emitted('error')).toEqual([[['name']]]);
            expect(onSubmit).not.toHaveBeenCalled();
            wrapper.unmount();
        });
    });

    describe('명세: native reset', () => {
        it('native reset을 막고 input을 초기값으로 되돌린다', async () => {
            // given
            const wrapper = mount(VsForm, { slots: { default: () => h(VsInput, { modelValue: 'initial' }) } });
            await settle();
            const input = wrapper.find('input');
            await input.setValue('edited');
            expect(lastEmitted(wrapper, 'update:changed')).toBe(true);

            // when
            const event = new Event('reset', { cancelable: true });
            wrapper.find('form').element.dispatchEvent(event);
            await settle();

            // then
            expect(event.defaultPrevented).toBe(true);
            expect(input.element.value).toBe('initial');
            expect(lastEmitted(wrapper, 'update:changed')).toBe(false);
        });
    });

    describe('명세: update:valid / update:changed', () => {
        it('mount 시 valid를 한 번 알리고, 이후에는 바뀔 때만 emit한다', async () => {
            // given
            const wrapper = mount(VsForm, {
                slots: { default: () => [h(VsInput, { required: true }), h(VsTextarea, { modelValue: 'memo' })] },
            });
            await settle();
            expect(wrapper.emitted('update:valid')).toEqual([[false]]);
            expect(wrapper.emitted('update:changed')).toBeUndefined();

            // when
            await wrapper.find('input').setValue('a');
            await wrapper.find('input').setValue('ab');
            await settle();

            // then
            expect(wrapper.emitted('update:valid')).toEqual([[false], [true]]);
            expect(wrapper.emitted('update:changed')).toEqual([[true]]);

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(wrapper.emitted('update:valid')).toEqual([[false], [true], [false]]);
            expect(wrapper.emitted('update:changed')).toEqual([[true], [false]]);
        });

        it('외부에서 넘긴 valid와 changed는 무시한다', async () => {
            // given, when
            const wrapper = mount(VsForm, {
                props: { valid: false, changed: true },
                slots: { default: () => h(VsInput) },
            });
            await settle();

            // then
            expect(lastEmitted(wrapper, 'update:valid')).toBe(true);
            expect(wrapper.emitted('update:changed')).toBeUndefined();
        });
    });

    describe('명세: 같은 id를 가진 input', () => {
        function mountDuplicatedIds() {
            return mount(VsForm, {
                slots: {
                    default: () => [
                        h(VsInput, { id: 'dup', required: true }),
                        h(VsInput, { id: 'dup', modelValue: 'filled' }),
                    ],
                },
            });
        }

        it('같은 id를 가진 input이 모두 등록되어 함께 검증된다', async () => {
            // given
            const wrapper = mountDuplicatedIds();
            await settle();

            // when
            const result = await wrapper.vm.validate();

            // then
            expect(result).toBe(false);
            expect(wrapper.emitted('error')).toEqual([[['dup']]]);
        });

        it('하나를 unmount해도 다른 쪽 등록이 남는다', async () => {
            // given
            const shown = ref(true);
            const wrapper = mount(VsForm, {
                slots: {
                    default: () => [
                        h(VsInput, { id: 'dup', required: true }),
                        shown.value ? h(VsInput, { id: 'dup', modelValue: 'filled' }) : null,
                    ],
                },
            });
            await settle();

            // when
            shown.value = false;
            await settle();

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });
    });

    it('id가 바뀌면 error에 새 id가 담긴다', async () => {
        // given
        const id = ref('old');
        const wrapper = mount(VsForm, { slots: { default: () => h(VsInput, { id: id.value, required: true }) } });
        await settle();

        // when
        id.value = 'new';
        await settle();
        await wrapper.vm.validate();

        // then
        expect(wrapper.emitted('error')).toEqual([[['new']]]);
    });

    describe('명세: FormData', () => {
        function mountNamedInputs(disabled: boolean) {
            return mount(VsForm, {
                props: { disabled },
                slots: {
                    default: () => [
                        h(VsInput, { name: 'title', modelValue: 'hello' }),
                        h(VsTextarea, { name: 'memo', modelValue: 'world' }),
                        h(VsCheckbox, { name: 'agree', modelValue: true }),
                    ],
                },
            });
        }

        it('form 안 input의 name과 값이 FormData에 들어간다', async () => {
            // given, when
            const wrapper = mountNamedInputs(false);
            await settle();

            // then
            expect(getFormEntries(wrapper.find('form').element)).toEqual([
                ['title', 'hello'],
                ['memo', 'world'],
                ['agree', 'true'],
            ]);
        });

        it('form이 disabled이면 FormData에서 모두 빠진다', async () => {
            // given, when
            const wrapper = mountNamedInputs(true);
            await settle();

            // then
            expect(getFormEntries(wrapper.find('form').element)).toEqual([]);
        });
    });
});
