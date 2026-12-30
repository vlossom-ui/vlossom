import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, nextTick, ref } from 'vue';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';

import VsRadioSet from './../VsRadioSet.vue';
import VsForm from '@/components/vs-form/VsForm.vue';

describe('VsRadioSet', () => {
    describe('loading', () => {
        it('loading이면 radio 대신 skeleton을 보여 주고, 끝나면 radio를 보여 준다', async () => {
            // given
            const wrapper = mount(VsRadioSet, { props: { options: ['A', 'B'], modelValue: 'A', loading: true } });
            const container = wrapper.find('.vs-radio-set');

            // then
            expect(container.findAll('.vs-skeleton')).toHaveLength(1);
            expect(container.find('input[type="radio"]').exists()).toBe(false);
            expect(container.attributes('aria-busy')).toBe('true');

            // when
            await wrapper.setProps({ loading: false });

            // then
            expect(container.find('.vs-skeleton').exists()).toBe(false);
            expect(container.findAll('input[type="radio"]')).toHaveLength(2);
            expect(container.attributes('aria-busy')).toBeUndefined();
            expect(wrapper.props('modelValue')).toBe('A');
        });
    });

    describe('비동기 options', () => {
        it('options가 비어 있으면 초기값을 정리하지 않고, options가 들어오면 그 기준으로 정리한다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: [],
                    modelValue: 'A',
                    'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
                },
            });
            await nextTick();
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(warnSpy).not.toHaveBeenCalled();

            // when
            await wrapper.setProps({ options: ['A', 'B'] });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('A');
            expect(wrapper.find('input:checked').exists()).toBe(true);

            // when
            await wrapper.setProps({ options: ['C'] });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe(null);
            warnSpy.mockRestore();
        });
    });

    describe('emptyValue', () => {
        it('modelValue가 emptyValue와 같으면 마운트 시 값을 바꾸지 않고 경고도 출력하지 않는다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            const wrapper = mount(VsRadioSet, {
                props: { options: ['A', 'B'], modelValue: '', emptyValue: '' },
            });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(warnSpy).not.toHaveBeenCalled();
            warnSpy.mockRestore();
        });

        it('clear 시 emptyValue를 emit한다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    emptyValue: '',
                    'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('');
        });

        it('options에 없는 값은 emptyValue로 초기화된다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            const wrapper = mount(VsRadioSet, {
                props: { options: ['A', 'B'], modelValue: 'invalid', emptyValue: '' },
            });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['']);
            warnSpy.mockRestore();
        });

        it('required일 때 emptyValue는 빈 값으로 검증된다', async () => {
            // given
            const wrapper = mount(VsRadioSet, {
                props: { options: ['A', 'B'], modelValue: '', emptyValue: '', required: true },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });

        it('VsForm clear 시 자식 radio도 같은 emptyValue를 써서 다른 값을 emit하지 않는다', async () => {
            // given
            const values: any[] = [];
            const Form = defineComponent({
                components: { VsForm, VsRadioSet },
                setup() {
                    const model = ref('');
                    return { model, onUpdate: (v: any) => values.push(v) };
                },
                template: `<vs-form ref="formRef">
                    <vs-radio-set v-model="model" :options="['A', 'B', 'C']" empty-value="" @update:modelValue="onUpdate" />
                </vs-form>`,
            });
            const wrapper = mount(Form);
            await nextTick();

            // when
            (wrapper.vm.$refs.formRef as any).clear();
            await nextTick();
            await nextTick();

            // then
            expect(values).toEqual([]);
        });

        it('required일 때 빈 문자열 옵션을 선택하면 통과한다', async () => {
            // given
            const wrapper = mount(VsRadioSet, {
                props: { options: ['', 'A'], modelValue: '', required: true },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });
    });

    describe('v-model', () => {
        it('modelValue 변경으로 라디오 선택 상태를 제어할 수 있다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
                },
            });

            // then
            const radios = wrapper.findAllComponents({ name: 'VsRadio' });
            expect(radios).toHaveLength(3);
            expect(radios[0].vm.isChecked).toBe(true);

            // when
            await radios[1].find('input').trigger('click');
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('B');
            expect(radios[1].vm.isChecked).toBe(true);
        });

        it('modelValue가 업데이트되면 해당 라디오가 선택된다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'C' });
            await nextTick();

            // then
            const radios = wrapper.findAllComponents({ name: 'VsRadio' });
            expect(radios[2].vm.isChecked).toBe(true);
            expect(radios[2].find('input').element.checked).toBe(true);
        });

        it('modelValue가 선택되어 있는 경우, 같은 값을 가진 라디오 버튼을 클릭하더라도 선택 상태가 유지된다.', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                },
            });
            const targetRadio = wrapper.findAllComponents({ name: 'VsRadio' })[0];

            // when
            await targetRadio.find('input').trigger('click');
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('A');
            expect(targetRadio.vm.isChecked).toBe(true);
            expect(targetRadio.find('input').element.checked).toBe(true);
        });
    });

    describe('options', () => {
        it('객체 배열 옵션을 사용할 수 있다', () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: [
                        { id: 1, name: 'Apple' },
                        { id: 2, name: 'Banana' },
                    ],
                    optionLabel: 'name',
                    optionValue: 'id',
                    modelValue: null,
                },
            });

            // then
            const radios = wrapper.findAllComponents({ name: 'VsRadio' });
            expect(radios).toHaveLength(2);
            expect(wrapper.vm.getOptionLabel(wrapper.vm.options[0])).toBe('Apple');
            expect(wrapper.vm.getOptionValue(wrapper.vm.options[0])).toBe(1);
        });
    });

    describe('optionDisabled', () => {
        it('true를 반환한 옵션만 비활성화된다', () => {
            // given
            const wrapper = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: null,
                    optionDisabled: (option: string) => option === 'B',
                },
            });

            // then
            const inputs = wrapper.findAll('input');
            expect(inputs[0].attributes('disabled')).toBeUndefined();
            expect(inputs[1].attributes('disabled')).toBeDefined();
            expect(inputs[2].attributes('disabled')).toBeUndefined();
        });

        it('disabled이면 optionDisabled와 관계없이 모든 옵션이 비활성화된다', () => {
            // given
            const wrapper = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B'],
                    modelValue: null,
                    disabled: true,
                    optionDisabled: () => false,
                },
            });

            // then
            const inputs = wrapper.findAll('input');
            expect(inputs.every((input) => input.attributes('disabled') !== undefined)).toBe(true);
        });

        it('focus를 호출하면 비활성화되지 않은 첫 옵션에 포커스된다', () => {
            // given
            const wrapper = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: null,
                    optionDisabled: (option: string) => option === 'A',
                },
                attachTo: document.body,
            });

            // when
            wrapper.vm.focus();

            // then
            expect(document.activeElement).toBe(wrapper.findAll('input')[1].element);

            wrapper.unmount();
        });

        it('blur를 호출하면 첫 옵션이 아닌 옵션의 포커스도 해제된다', () => {
            // given
            const wrapper = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: null,
                },
                attachTo: document.body,
            });
            (wrapper.findAll('input')[2].element as HTMLInputElement).focus();

            // when
            wrapper.vm.blur();

            // then
            expect(document.activeElement).toBe(document.body);

            wrapper.unmount();
        });
    });

    describe('validation', () => {
        it('required 검증이 가능하다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    required: true,
                    modelValue: null,
                },
            });

            // when
            const result = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(result).toBe(false);
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('required');
        });

        it('값이 존재하는 경우, validate 함수를 호출하면 true를 반환한다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B'],
                    required: true,
                    modelValue: 'A',
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });
    });

    describe('before change', () => {
        afterEach(() => {
            vi.restoreAllMocks();
            vi.useRealTimers();
        });

        it('beforeChange 함수에 from, to, optionValue 인자가 전달된다', async () => {
            // given
            const beforeChange = vi.fn().mockResolvedValue(true);
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    beforeChange,
                    'onUpdate:modelValue': (value: any) => wrapper.setProps({ modelValue: value }),
                } as any,
            });

            const targetRadio = wrapper.findAllComponents({ name: 'VsRadio' })[1];
            const input = targetRadio.find('input');
            (input.element as HTMLInputElement).checked = true;

            // when
            await input.trigger('click');

            // then
            expect(beforeChange).toHaveBeenCalledWith('A', 'B', 'B');
        });

        it('beforeChange가 Promise<true>를 반환하면 값이 업데이트 된다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    beforeChange: () => Promise.resolve(true),
                    'onUpdate:modelValue': (value: any) => wrapper.setProps({ modelValue: value }),
                } as any,
            });

            const targetRadio = wrapper.findAllComponents({ name: 'VsRadio' })[1];
            const input = targetRadio.find('input');
            (input.element as HTMLInputElement).checked = true;

            // when
            await input.trigger('click');
            await nextTick();

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toHaveLength(1);
            expect(updateModelValueEvent?.[0][0]).toBe('B');
            expect(wrapper.props('modelValue')).toBe('B');
        });

        it.each([
            ['beforeChange가 없으면', undefined],
            ['beforeChange가 Promise<true>를 반환하면', () => Promise.resolve(true)],
        ])('%s 클릭한 라디오의 네이티브 checked 상태도 바뀐다', async (_, beforeChange) => {
            // given
            vi.useFakeTimers({ toFake: ['setTimeout'] });
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    beforeChange,
                    'onUpdate:modelValue': (value: any) => wrapper.setProps({ modelValue: value }),
                } as any,
                attachTo: document.body,
            });
            await nextTick();
            const [radioA, radioB] = wrapper.findAll('input').map((input) => input.element as HTMLInputElement);

            // when
            radioB.click();
            await flushPromises();
            // 실제 브라우저는 마이크로태스크 처리 후 preventDefault된 click의 checked를 되돌린다
            radioA.checked = true;
            vi.runAllTimers();

            // then
            expect(wrapper.props('modelValue')).toBe('B');
            expect(radioA.checked).toBe(false);
            expect(radioB.checked).toBe(true);
            wrapper.unmount();
        });

        it('beforeChange가 false를 반환하면 클릭한 라디오가 체크되지 않고 기존 선택이 유지된다', async () => {
            // given
            const wrapper = mount(VsRadioSet, {
                props: { options: ['A', 'B'], modelValue: 'A', beforeChange: () => Promise.resolve(false) } as any,
                attachTo: document.body,
            });
            await nextTick();
            const [radioA, radioB] = wrapper.findAll('input').map((input) => input.element as HTMLInputElement);

            // when
            radioB.click();
            await flushPromises();

            // then
            expect(radioA.checked).toBe(true);
            expect(radioB.checked).toBe(false);
            wrapper.unmount();
        });

        it('beforeChange가 Promise<false>를 반환하면 값이 업데이트 되지 않는다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    beforeChange: () => Promise.resolve(false),
                    'onUpdate:modelValue': (value: any) => wrapper.setProps({ modelValue: value }),
                } as any,
            });

            const targetRadio = wrapper.findAllComponents({ name: 'VsRadio' })[1];
            const input = targetRadio.find('input');
            (input.element as HTMLInputElement).checked = true;

            // when
            await input.trigger('click');
            await nextTick();

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toBeUndefined();
            expect(wrapper.props('modelValue')).toBe('A');
        });
    });

    describe('clear', () => {
        it('clear 함수를 호출하면 선택이 해제된다. null 값으로 업데이트된다.', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe(null);
            expect(wrapper.emitted('clear')?.[0]).toEqual(['A']);
        });
    });

    describe('invalid modelValue warning', () => {
        it('options에 없는 초기 modelValue를 설정하면 경고가 출력된다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'invalid',
                },
            });
            await nextTick();

            // then
            expect(warnSpy).toHaveBeenCalledWith(
                expect.stringContaining('Values not in options were removed: ["invalid"]'),
            );
            warnSpy.mockRestore();
        });

        it('options에 있는 유효한 초기 modelValue를 설정하면 경고가 출력되지 않는다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                },
            });
            await nextTick();

            // then
            expect(warnSpy).not.toHaveBeenCalled();
            warnSpy.mockRestore();
        });

        it('프로그래매틱하게 options에 없는 값으로 변경하면 경고가 출력된다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'invalid' });
            await nextTick();

            // then
            expect(warnSpy).toHaveBeenCalledWith(
                expect.stringContaining('Values not in options were removed: ["invalid"]'),
            );
            warnSpy.mockRestore();
        });

        it('options에 없는 초기 modelValue를 설정하면 null로 리셋된다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'invalid',
                    'onUpdate:modelValue': (value) => nextTick(() => wrapper.setProps({ modelValue: value })),
                },
            });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null]);
        });

        it('프로그래매틱하게 options에 없는 값으로 변경하면 null로 리셋된다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadioSet>> = mount(VsRadioSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'invalid' });
            await nextTick();

            // then
            const events = wrapper.emitted('update:modelValue');
            expect(events?.[events.length - 1]).toEqual([null]);
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const rejectNull = (v: unknown) => (v === null ? 'empty' : '');

        function mountRecorded(modelValue: unknown) {
            const recorder = createEventRecorder((value) => nextTick(() => wrapper.setProps({ modelValue: value })));
            const wrapper = mount(VsRadioSet, {
                props: { modelValue, options: ['A', 'B', 'C'], rules: [rejectNull], ...recorder.listeners },
            });
            return { wrapper, recorder };
        }

        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('options에 있는 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded('A');
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', true]]);
        });

        it('options에 없는 초기값으로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given
            vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            const { recorder } = mountRecorded('X');
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', null],
                ['change', null],
            ]);
        });

        it('사용자가 선택하면 update:modelValue, update:changed, change 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            recorder.take();

            // when
            await wrapper.findAll('input')[1].trigger('click');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'B'],
                ['update:changed', true],
                ['change', 'B'],
            ]);
        });

        it('외부에서 options에 있는 modelValue가 들어오면 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: 'B' });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:changed', true],
                ['change', 'B'],
            ]);
        });

        it('외부에서 options에 없는 modelValue가 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
            // given
            vi.spyOn(console, 'warn').mockImplementation(() => {});
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: 'X' });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', null],
                ['update:valid', false],
                ['update:changed', true],
                ['change', null],
            ]);
        });

        it('clear()는 clear를 먼저 emit한 뒤 emptyValue로 바꾸는 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            recorder.take();

            // when
            wrapper.vm.clear();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', 'A'],
                ['update:modelValue', null],
                ['update:valid', false],
                ['update:changed', true],
                ['change', null],
            ]);
        });

        it('reset()은 초기값으로 되돌리며 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            await wrapper.findAll('input')[1].trigger('click');
            await settle();
            recorder.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'A'],
                ['update:changed', false],
                ['change', 'A'],
            ]);
        });

        it('validate()는 이벤트를 emit하지 않는다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(null);
            await settle();
            recorder.take();

            // when
            const result = await wrapper.vm.validate();
            await settle();

            // then
            expect(result).toBe(false);
            expect(recorder.take()).toEqual([]);
        });
    });

    describe('change 시점의 FormData', () => {
        it('async beforeChange를 통과한 선택이 change 핸들러의 FormData에 담겨 있다', async () => {
            // given
            const seen: FormDataEntryValue[][] = [];
            const wrapper = mount(
                defineComponent({
                    components: { VsRadioSet },
                    setup() {
                        const value = ref<any>(null);
                        const beforeChange = () => Promise.resolve(true);
                        const onChange = () => seen.push(new FormData(document.querySelector('form')!).getAll('f'));
                        return { value, beforeChange, onChange };
                    },
                    template: `
                        <form>
                            <VsRadioSet v-model="value" name="f" :options="['A', 'B']" :before-change="beforeChange" @change="onChange" />
                        </form>
                    `,
                }),
                { attachTo: document.body },
            );
            await settle();

            // when
            await wrapper.findAll('input')[1]!.trigger('click');
            await settle();

            // then
            expect(seen).toEqual([['B']]);
            wrapper.unmount();
        });
    });

    describe('명세: beforeChange 동시성', () => {
        function mountPending() {
            const resolvers: Record<string, (ok: boolean) => void> = {};
            const beforeChange = (_from: unknown, _to: unknown, optionValue: string) =>
                new Promise<boolean>((resolve) => {
                    resolvers[optionValue] = resolve;
                });
            const recorder = createEventRecorder((value) => nextTick(() => wrapper.setProps({ modelValue: value })));
            const wrapper = mount(VsRadioSet, {
                props: { modelValue: null, options: ['A', 'B'], beforeChange, ...recorder.listeners },
            });
            return { wrapper, recorder, resolvers };
        }

        it('A 대기 중 B를 누르고 A, B 순으로 통과하면 나중에 통과한 B가 남는다', async () => {
            // given
            const { wrapper, recorder, resolvers } = mountPending();
            await settle();
            recorder.take();
            const inputs = wrapper.findAll('input');

            // when
            await inputs[0].trigger('click');
            await inputs[1].trigger('click');
            resolvers['A']!(true);
            await settle();
            resolvers['B']!(true);
            await settle();

            // then
            expect(wrapper.props('modelValue')).toBe('B');
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'A'],
                ['update:changed', true],
                ['change', 'A'],
                ['update:modelValue', 'B'],
                ['change', 'B'],
            ]);
        });

        it('A 대기 중 B를 누르고 B, A 순으로 통과하면 나중에 통과한 A가 남는다', async () => {
            // given
            const { wrapper, recorder, resolvers } = mountPending();
            await settle();
            recorder.take();
            const inputs = wrapper.findAll('input');

            // when
            await inputs[0].trigger('click');
            await inputs[1].trigger('click');
            resolvers['B']!(true);
            await settle();
            resolvers['A']!(true);
            await settle();

            // then
            expect(wrapper.props('modelValue')).toBe('A');
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'B'],
                ['update:changed', true],
                ['change', 'B'],
                ['update:modelValue', 'A'],
                ['change', 'A'],
            ]);
        });
    });

    describe('명세: FormData', () => {
        let form: HTMLFormElement;

        beforeEach(() => {
            form = document.createElement('form');
            document.body.appendChild(form);
        });

        afterEach(() => {
            form.remove();
        });

        it('name이 있으면 선택된 option 값만 FormData에 들어간다', async () => {
            // given
            const wrapper = mount(VsRadioSet, {
                props: { name: 'fruit', options: ['A', 'B'], modelValue: 'A' },
                attachTo: form,
            });

            // when
            await wrapper.findAll('input')[1].trigger('click');

            // then
            expect(getFormEntries(form)).toEqual([['fruit', 'B']]);
            wrapper.unmount();
        });

        it('name이 없으면 id를 name으로 써서 FormData에 들어간다', () => {
            // given, when
            const wrapper = mount(VsRadioSet, {
                props: { id: 'fruit', options: ['A', 'B'], modelValue: 'B' },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([['fruit', 'B']]);
            wrapper.unmount();
        });

        it('문자열이 아닌 option 값은 convertToString으로 바꿔 제출한다', () => {
            // given, when
            const numberSet = mount(VsRadioSet, {
                props: { name: 'num', options: [1, 2], modelValue: 2 },
                attachTo: form,
            });
            const objectSet = mount(VsRadioSet, {
                props: { name: 'obj', options: [{ a: 1 }], modelValue: { a: 1 } },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([
                ['num', '2'],
                ['obj', '{"a":1}'],
            ]);
            numberSet.unmount();
            objectSet.unmount();
        });

        it.each([
            ['없음', undefined],
            ['async 승인', () => Promise.resolve(true)],
        ])('change에서 clear하면 자식도 해제되어 제출되지 않는다 (beforeChange: %s)', async (_, beforeChange) => {
            // given
            const wrapper = mount(VsRadioSet, {
                props: {
                    name: 'fruit',
                    options: ['A', 'B'],
                    modelValue: null,
                    beforeChange,
                    onChange: () => wrapper.vm.clear(),
                },
                attachTo: form,
            });

            // when
            await wrapper.find('input').trigger('click');
            await settle();

            // then
            expect(wrapper.vm.inputValue).toEqual(null);
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });

        it('disabled이면 FormData에서 빠진다', () => {
            // given, when
            const wrapper = mount(VsRadioSet, {
                props: { name: 'fruit', options: ['A', 'B'], modelValue: 'B', disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });
    });
});
