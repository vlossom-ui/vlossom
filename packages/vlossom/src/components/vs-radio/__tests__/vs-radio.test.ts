import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { type VueWrapper, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';
import VsRadio from './../VsRadio.vue';

describe('vs-radio', () => {
    describe('checked', () => {
        it('checked 속성을 전달해서 처음부터 선택 상태로 만들 수 있다', async () => {
            // given
            const wrapper = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'test',
                    checked: true,
                },
            });

            await nextTick();

            // then
            expect(wrapper.vm.isChecked).toBe(true);
            expect(wrapper.find('input').element.checked).toBe(true);
        });
    });

    describe('v-model', () => {
        it('modelValue를 변경해서 선택할 수 있다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadio>> = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'A',
                    modelValue: 'B',
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'A' });

            // then
            expect(wrapper.vm.isChecked).toBe(true);
            expect(wrapper.find('input').element.checked).toBe(true);
        });

        it('modelValue를 변경해서 선택 해제할 수 있다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadio>> = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'A',
                    modelValue: 'A',
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'B' });

            // then
            expect(wrapper.vm.isChecked).toBe(false);
            expect(wrapper.find('input').element.checked).toBe(false);
        });
    });

    describe('clear', () => {
        it('clear 함수를 호출하면 null 값으로 업데이트 된다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadio>> = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'test',
                    modelValue: 'test',
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe(null);
            expect(wrapper.vm.isChecked).toBe(false);
            expect(wrapper.find('input').element.checked).toBe(false);
            expect(wrapper.emitted('clear')?.[0]).toEqual(['test']);
        });
    });

    describe('validate', () => {
        it('valid 할 때 validate 함수를 호출하면 true를 반환한다', async () => {
            // given
            const wrapper = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'test',
                    rules: [() => ''],
                },
            });

            // when
            const result = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(result).toBe(true);
            expect(wrapper.vm.computedMessages).toHaveLength(0);
        });

        it('invalid 할 때 validate 함수를 호출하면 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'test',
                    rules: [() => 'error'],
                },
            });

            // when
            const result = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(result).toBe(false);
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('error');
        });

        describe('required check', () => {
            let wrapper = mount(VsRadio, { props: { name: 'radio', radioValue: 'test' } });

            afterEach(() => {
                wrapper.unmount();
            });

            it('required 상태에서 checked이면 validation true', async () => {
                // given
                wrapper = mount(VsRadio, {
                    props: {
                        name: 'radio',
                        radioValue: 'test',
                        required: true,
                        checked: true,
                    },
                    attachTo: document.body,
                });

                // when
                const result = await wrapper.vm.validate();
                await nextTick();

                // then
                expect(result).toBe(true);
                expect(wrapper.vm.computedMessages).toHaveLength(0);
            });

            it('required 상태에서 unchecked이면 validation false', async () => {
                // given
                wrapper = mount(VsRadio, {
                    props: {
                        name: 'radio',
                        radioValue: 'test',
                        required: true,
                        checked: false,
                    },
                    attachTo: document.body,
                });

                // when
                const result = await wrapper.vm.validate();
                await nextTick();

                // then
                expect(result).toBe(false);
                expect(wrapper.vm.computedMessages).toHaveLength(1);
                expect(wrapper.html()).toContain('required');
            });

            it('modelValue를 코드로 선택값으로 바꾼 직후 validate해도 DOM 반영을 기다리지 않고 통과한다', async () => {
                // given
                wrapper = mount(VsRadio, {
                    props: { name: 'radio', radioValue: 'test', required: true, modelValue: null },
                    attachTo: document.body,
                });

                // when
                wrapper.setProps({ modelValue: 'test' });
                await Promise.resolve();
                const result = await wrapper.vm.validate();

                // then
                expect(result).toBe(true);
            });

            it('같은 name의 다른 radio가 DOM에서 체크되어 있어도 자신의 값이 비어 있으면 통과하지 않는다', async () => {
                // given
                const otherRadio = document.createElement('input');
                otherRadio.type = 'radio';
                otherRadio.name = 'radio';
                otherRadio.checked = true;
                document.body.appendChild(otherRadio);
                wrapper = mount(VsRadio, {
                    props: { name: 'radio', radioValue: 'test', required: true, modelValue: null },
                    attachTo: document.body,
                });

                // when
                const result = await wrapper.vm.validate();

                // then
                expect(result).toBe(false);
                otherRadio.remove();
            });
        });
    });

    describe('before change', () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('beforeChange 함수에 from, to, radioValue 인자가 전달된다', async () => {
            // given
            const beforeChange = vi.fn().mockResolvedValue(true);
            const wrapper: VueWrapper<InstanceType<typeof VsRadio>> = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'A',
                    modelValue: 'B',
                    beforeChange,
                    'onUpdate:modelValue': (value: any | null) => wrapper.setProps({ modelValue: value }),
                } as any,
            });

            const input = wrapper.find('input');
            (input.element as HTMLInputElement).checked = true;

            // when
            await input.trigger('click');

            // then
            expect(beforeChange).toHaveBeenCalledWith('B', 'A', 'A');
        });

        it('beforeChange가 Promise<true>를 반환하면 값이 업데이트 된다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadio>> = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'A',
                    modelValue: 'B',
                    beforeChange: () => Promise.resolve(true),
                    'onUpdate:modelValue': (value: any | null) => wrapper.setProps({ modelValue: value }),
                } as any,
            });

            const input = wrapper.find('input');
            (input.element as HTMLInputElement).checked = true;

            // when
            await input.trigger('click');
            await nextTick();

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toHaveLength(1);
            expect(updateModelValueEvent?.[0][0]).toBe('A');
            expect(wrapper.props('modelValue')).toBe('A');
        });

        it('beforeChange가 Promise<false>를 반환하면 값이 업데이트 되지 않는다', async () => {
            // given
            const wrapper: VueWrapper<InstanceType<typeof VsRadio>> = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'A',
                    modelValue: 'B',
                    beforeChange: () => Promise.resolve(false),
                    'onUpdate:modelValue': (value: any | null) => wrapper.setProps({ modelValue: value }),
                } as any,
            });

            const input = wrapper.find('input');
            (input.element as HTMLInputElement).checked = true;

            // when
            await input.trigger('click');
            await nextTick();

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toBeUndefined();
            expect(wrapper.props('modelValue')).toBe('B');
        });

        it('클릭으로 값이 바뀌면 브라우저가 checked를 되돌린 뒤에도 네이티브 checked가 값과 같다', async () => {
            // given
            vi.useFakeTimers({ toFake: ['setTimeout'] });
            const wrapper = mount(VsRadio, { props: { radioValue: 'A', modelValue: null }, attachTo: document.body });
            const input = wrapper.find('input').element as HTMLInputElement;

            // when
            input.click();
            await nextTick();
            // 실제 브라우저는 마이크로태스크 처리 후 preventDefault된 click의 checked를 되돌린다
            input.checked = false;
            vi.runAllTimers();

            // then
            expect(wrapper.vm.isChecked).toBe(true);
            expect(input.checked).toBe(true);
            wrapper.unmount();
            vi.useRealTimers();
        });

        it('beforeChange가 boolean을 바로 반환해도 동작한다', async () => {
            // given
            const beforeChange = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
            const wrapper = mount(VsRadio, { props: { radioValue: 'A', beforeChange } });

            // when, then
            await wrapper.find('input').trigger('click');
            expect(wrapper.vm.isChecked).toBe(false);

            await wrapper.find('input').trigger('click');
            expect(wrapper.vm.isChecked).toBe(true);
        });
    });

    describe('focus / blur', () => {
        it('focus 이벤트를 발생시킬 수 있다', async () => {
            // given
            const wrapper = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'test',
                },
            });

            // when
            await wrapper.find('input').trigger('focus');

            // then
            expect(wrapper.emitted('focus')).toHaveLength(1);
        });

        it('blur 이벤트를 발생시킬 수 있다', async () => {
            // given
            const wrapper = mount(VsRadio, {
                props: {
                    name: 'radio',
                    radioValue: 'test',
                },
            });

            // when
            await wrapper.find('input').trigger('blur');

            // then
            expect(wrapper.emitted('blur')).toHaveLength(1);
        });
    });
});

describe('vs-radio (multiple inputs)', () => {
    let radio1 = mount(VsRadio, { props: { name: 'radio', radioValue: 'test' } });
    let radio2 = mount(VsRadio, { props: { name: 'radio', radioValue: 'test' } });

    beforeEach(() => {
        radio1 = mount(VsRadio, {
            props: {
                name: 'radio',
                radioValue: 'A',
                modelValue: null,
                'onUpdate:modelValue': (e) => radio1.setProps({ modelValue: e }),
            },
        });

        radio2 = mount(VsRadio, {
            props: {
                name: 'radio',
                radioValue: 'B',
                modelValue: null,
                'onUpdate:modelValue': (e) => radio2.setProps({ modelValue: e }),
            },
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('처음에는 아무 radio도 선택되어 있지 않다', () => {
        // then
        expect(radio1.vm.isChecked).toBe(false);
        expect(radio1.find('input').element.checked).toBe(false);
        expect(radio2.vm.isChecked).toBe(false);
        expect(radio2.find('input').element.checked).toBe(false);
    });

    it('초깃값을 설정하면 해당 radio는 선택되어 있다', () => {
        // given
        const radio3: VueWrapper<InstanceType<typeof VsRadio>> = mount(VsRadio, {
            props: {
                name: 'radio',
                radioValue: 'C',
                modelValue: 'C',
                'onUpdate:modelValue': (e) => radio3.setProps({ modelValue: e }),
            },
        });

        // then
        expect(radio3.vm.isChecked).toBe(true);
        expect(radio3.find('input').element.checked).toBe(true);
        expect(radio1.vm.isChecked).toBe(false);
        expect(radio1.find('input').element.checked).toBe(false);
        expect(radio2.vm.isChecked).toBe(false);
        expect(radio2.find('input').element.checked).toBe(false);
    });

    it('modelValue가 변경되면 해당 radio가 선택된다', async () => {
        // when
        // change modelValue to 'A'
        await radio1.setProps({ modelValue: 'A' });
        await radio2.setProps({ modelValue: 'A' });

        // then
        expect(radio1.vm.isChecked).toBe(true);
        expect(radio1.find('input').element.checked).toBe(true);
        expect(radio2.vm.isChecked).toBe(false);
        expect(radio2.find('input').element.checked).toBe(false);
    });

    it('required를 설정하고 validate 해볼 수 있다', async () => {
        // given
        await radio1.setProps({ required: true });
        await radio2.setProps({ required: true });
        await radio1.setProps({ modelValue: 'A' });
        await radio2.setProps({ modelValue: 'A' });
        await radio1.setProps({ modelValue: null });
        await radio2.setProps({ modelValue: null });

        // when
        const result = await radio1.vm.validate();

        // then
        expect(result).toBe(false);
        expect(radio1.vm.computedMessages).toHaveLength(1);
        expect(radio1.html()).toContain('required');
        expect(radio2.vm.computedMessages).toHaveLength(1);
        expect(radio2.html()).toContain('required');
    });

    it('선택하면 change 이벤트를 값과 함께 한 번만 emit한다', async () => {
        // given
        const wrapper = mount(VsRadio, { props: { radioValue: 'A', modelValue: null } });
        await nextTick();

        // when
        await wrapper.find('input').trigger('click');
        await nextTick();

        // then
        expect(wrapper.emitted('change')).toEqual([['A']]);
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const rejectNull = (v: unknown) => (v === null ? 'empty' : '');

        function mountRecorded(props: Record<string, unknown>) {
            // mount 중에 emit되는 시점에는 wrapper가 아직 없어서 한 tick 미룬다
            const recorder = createEventRecorder((value) => nextTick(() => wrapper.setProps({ modelValue: value })));
            const wrapper = mount(VsRadio, {
                props: { radioValue: 'A', rules: [rejectNull], ...props, ...recorder.listeners },
            });
            return { wrapper, recorder };
        }

        it('radioValue와 같은 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: 'A' });
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', true]]);
        });

        it('checked로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: null, checked: true });
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', 'A'],
                ['change', 'A'],
            ]);
        });

        it('사용자가 선택하면 update:modelValue, update:valid, update:changed, change 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: null });
            await settle();
            recorder.take();

            // when
            await wrapper.find('input').trigger('click');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'A'],
                ['update:valid', true],
                ['update:changed', true],
                ['change', 'A'],
            ]);
        });

        it('외부에서 modelValue가 들어오면 radioValue와 달라도 그대로 받아 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: 'A' });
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

        it('clear()는 clear를 먼저 emit한 뒤 emptyValue로 바꾸는 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: 'A' });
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
            const { wrapper, recorder } = mountRecorded({ modelValue: null });
            await settle();
            await wrapper.find('input').trigger('click');
            await settle();
            recorder.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', null],
                ['update:valid', false],
                ['update:changed', false],
                ['change', null],
            ]);
        });

        it('validate()는 이벤트를 emit하지 않는다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: null });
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

    describe('명세: FormData', () => {
        let form: HTMLFormElement;

        beforeEach(() => {
            form = document.createElement('form');
            document.body.appendChild(form);
        });

        afterEach(() => {
            form.remove();
        });

        it('선택되면 radioValue가 FormData에 들어간다', async () => {
            // given
            const wrapper = mount(VsRadio, {
                props: { name: 'fruit', radioValue: 'A', modelValue: null },
                attachTo: form,
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            expect(getFormEntries(form)).toEqual([['fruit', 'A']]);
            wrapper.unmount();
        });

        it('선택되지 않으면 FormData에 들어가지 않는다', () => {
            // given, when
            const wrapper = mount(VsRadio, {
                props: { name: 'fruit', radioValue: 'A', modelValue: null },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });

        it('문자열이 아닌 radioValue는 convertToString으로 바꿔 제출한다', () => {
            // given, when
            const numberRadio = mount(VsRadio, {
                props: { name: 'num', radioValue: 1, modelValue: 1 },
                attachTo: form,
            });
            const objectRadio = mount(VsRadio, {
                props: { name: 'obj', radioValue: { a: 1 }, modelValue: { a: 1 } },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([
                ['num', '1'],
                ['obj', '{"a":1}'],
            ]);
            numberRadio.unmount();
            objectRadio.unmount();
        });

        it('disabled이면 FormData에서 빠진다', () => {
            // given, when
            const wrapper = mount(VsRadio, {
                props: { name: 'fruit', radioValue: 'A', modelValue: 'A', disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });
    });
});
