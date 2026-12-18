import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, nextTick, ref } from 'vue';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';
import VsSwitch from './../VsSwitch.vue';

describe('VsSwitch', () => {
    describe('v-model', () => {
        it('modelValue를 바꿔서 스위치 값을 업데이트할 수 있다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: true });

            // then
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('modelValue가 null이면 false로 보정된다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: null,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await nextTick();

            // then
            expect(wrapper.vm.isChecked).toBe(false);
            expect(wrapper.props('modelValue')).toBe(false);
        });

        it('modelValue에 null을 할당하면 falseValue로 보정된다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: 'hello',
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'hello',
                    falseValue: 'world',
                },
            });

            // when
            await wrapper.setProps({ modelValue: null });

            // then
            expect(wrapper.vm.isChecked).toBe(false);
            expect(wrapper.vm.inputValue).toBe('world');
        });
    });

    describe('true / false value', () => {
        it('스위치를 true로 업데이트하면 modelValue를 trueValue로 업데이트한다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: 'B',
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'A',
                    falseValue: 'B',
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toHaveLength(1);
            expect(updateModelValueEvent?.[0][0]).toEqual('A');
        });

        it('스위치를 false로 업데이트하면 modelValue를 falseValue로 업데이트한다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: 'A',
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'A',
                    falseValue: 'B',
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toHaveLength(1);
            expect(updateModelValueEvent?.[0][0]).toEqual('B');
        });

        it('object 타입 trueValue, falseValue를 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: { id: 'A' },
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: { id: 'A' },
                    falseValue: { id: 'B' },
                },
            });

            // then
            expect(wrapper.vm.isChecked).toBe(true);
        });
    });

    describe('true / false label', () => {
        it('false-label을 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    falseLabel: 'Rejected',
                    modelValue: false,
                },
            });

            // then
            const label = wrapper.find('.vs-status-label[data-value=false]');
            expect(label.isVisible()).toBe(true);
            expect(label.text()).toBe('Rejected');
        });
        it('true-label을 설정할 수 있다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    trueLabel: 'Approved',
                    modelValue: false,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            const target = wrapper.find('input.vs-switch-input');
            await target.trigger('click');

            // then
            const label = wrapper.find('.vs-status-label[data-value=true]');
            expect(label.isVisible()).toBe(true);
            expect(label.text()).toBe('Approved');
        });
    });

    describe('v-model (multiple true)', () => {
        it('modelValue 원소 중 하나라도 trueValue와 일치하면 스위치 값은 true이다', () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    multiple: true,
                    modelValue: ['A'],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'A',
                },
            });

            // then
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('스위치를 true로 업데이트하면 trueValue가 modelValue 배열에 포함된다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    multiple: true,
                    modelValue: [],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'A',
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toHaveLength(1);
            expect(updateModelValueEvent?.[0][0]).toEqual(['A']);
        });

        it('modelValue의 초깃값이 null이면 빈 배열로 보정된다', () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    multiple: true,
                    modelValue: null,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'A',
                },
            });

            // then
            expect(wrapper.vm.isChecked).toBe(false);
            expect(wrapper.vm.inputValue).toEqual([]);
        });

        it('modelValue에 null을 할당하면 빈 배열로 보정된다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    multiple: true,
                    modelValue: ['A'],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'A',
                },
            });

            // when
            await wrapper.setProps({ modelValue: null });

            // then
            expect(wrapper.vm.isChecked).toBe(false);
            expect(wrapper.vm.inputValue).toEqual([]);
        });

        it('array 타입 modelValue를 바꿔서 스위치 값을 업데이트할 수 있다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    multiple: true,
                    modelValue: [],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'A',
                },
            });

            // when
            await wrapper.setProps({ modelValue: ['A'] });

            // then
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('object array 타입으로 modelValue의 초깃값을 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    multiple: true,
                    modelValue: [{ id: 'A' }],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: { id: 'A' },
                },
            });

            // then
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('object array 타입으로 modelValue를 업데이트할 수 있다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    multiple: true,
                    modelValue: [],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: { id: 'A' },
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toHaveLength(1);
            expect(updateModelValueEvent?.[0][0]).toEqual([{ id: 'A' }]);
        });

        it('object array 타입 modelValue를 바꿔서 스위치 값을 업데이트할 수 있다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    multiple: true,
                    modelValue: [],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: { id: 'A' },
                },
            });

            // when
            await wrapper.setProps({ modelValue: [{ id: 'A' }] });

            // then
            expect(wrapper.vm.isChecked).toBe(true);
        });
    });

    describe('checked', () => {
        it('checked를 설정하면 체크된 상태로 mount된다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    checked: true,
                },
            });

            // when
            await nextTick();

            // then
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('multiple일 때 checked를 설정하면 array에 값이 들어가 있다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    multiple: true,
                    checked: true,
                    modelValue: [],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await nextTick();

            // then
            expect(wrapper.vm.inputValue).toEqual([true]);
        });

        it('multiple일 때 checked를 설정하면 부모 배열을 바꾸지 않고 새 배열을 emit한다', async () => {
            // given
            const parentArray: string[] = [];

            // when
            const wrapper = mount(VsSwitch, {
                props: { modelValue: parentArray, multiple: true, trueValue: 'a', checked: true },
            });
            await nextTick();

            // then
            expect(parentArray).toEqual([]);
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['a']]);
        });
    });

    describe('clear', () => {
        describe('multiple이 true인 경우', () => {
            it('clear 함수를 호출하면 빈 배열로 업데이트된다', async () => {
                // given
                const wrapper = mount(VsSwitch, {
                    props: {
                        multiple: true,
                        modelValue: ['A', 'B'],
                        'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                        trueValue: 'A',
                    },
                });

                // when
                wrapper.vm.clear();
                await nextTick();

                // then
                expect(wrapper.vm.isChecked).toBe(false);
                expect(wrapper.props('modelValue')).toEqual([]);
                expect(wrapper.emitted('clear')?.[0]).toEqual([['A', 'B']]);
            });
        });

        describe('multiple이 false이거나 v-model이 array 타입이 아닌 경우', () => {
            it('clear 함수를 호출하면 falseValue로 업데이트된다', async () => {
                // given
                const wrapper = mount(VsSwitch, {
                    props: {
                        modelValue: true,
                        'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    },
                });

                // when
                wrapper.vm.clear();
                await nextTick();

                // then
                expect(wrapper.vm.isChecked).toBe(false);
                expect(wrapper.props('modelValue')).toBe(false);
                expect(wrapper.emitted('clear')?.[0]).toEqual([true]);
            });
        });
    });

    describe('rules', () => {
        it('required 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: true,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    required: true,
                },
            });

            // when
            await nextTick();
            await wrapper.setProps({ modelValue: false });

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('required');
        });
    });

    describe('validate', () => {
        it('valid할 때 validate 함수를 호출하면 true를 반환한다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: true,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    required: true,
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });

        it('invalid할 때 validate 함수를 호출하면 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    required: true,
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });
    });

    describe('before change', () => {
        afterEach(() => {
            vi.restoreAllMocks();
            vi.useRealTimers();
        });

        it('beforeChange 함수에 from, to 인자가 전달된다', async () => {
            // given
            const beforeChange = vi.fn().mockResolvedValue(true);
            const wrapper = mount(VsSwitch, {
                props: {
                    trueValue: 'A',
                    falseValue: 'B',
                    modelValue: 'B',
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    beforeChange,
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            expect(beforeChange).toHaveBeenCalledWith('B', 'A');
        });

        it('beforeChange 함수가 Promise<true>를 리턴하면 값이 업데이트된다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    beforeChange: () => Promise.resolve(true),
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toHaveLength(1);
            expect(updateModelValueEvent?.[0][0]).toEqual(true);
        });

        it('beforeChange가 false를 반환하면 네이티브 checked 상태도 바뀌지 않는다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: { modelValue: false, beforeChange: () => Promise.resolve(false) },
                attachTo: document.body,
            });
            await nextTick();
            const input = wrapper.find('input').element as HTMLInputElement;

            // when
            input.click();
            await flushPromises();

            // then
            expect(input.checked).toBe(false);
            wrapper.unmount();
        });

        it.each([
            ['beforeChange가 없으면', undefined],
            ['beforeChange가 Promise<true>를 반환하면', () => Promise.resolve(true)],
        ])('%s 클릭 후 네이티브 checked 상태도 켜진다', async (_, beforeChange) => {
            // given
            vi.useFakeTimers({ toFake: ['setTimeout'] });
            const wrapper = mount(VsSwitch, {
                props: { modelValue: false, beforeChange },
                attachTo: document.body,
            });
            await nextTick();
            const input = wrapper.find('input').element as HTMLInputElement;

            // when
            input.click();
            await flushPromises();
            // 실제 브라우저는 마이크로태스크 처리 후 preventDefault된 click의 checked를 되돌린다
            input.checked = false;
            vi.runAllTimers();

            // then
            expect(wrapper.vm.isChecked).toBe(true);
            expect(input.checked).toBe(true);
            wrapper.unmount();
        });

        it('beforeChange 함수가 Promise<false>를 리턴하면 값이 업데이트되지 않는다', async () => {
            // given
            const wrapper = mount(VsSwitch, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    beforeChange: () => Promise.resolve(false),
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toBeUndefined();
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const rejectFalse = (v: unknown) => (v === false ? 'off' : '');

        function mountRecorded(props: Record<string, unknown>) {
            const recorder = createEventRecorder((value) => wrapper.setProps({ modelValue: value }));
            const wrapper = mount(VsSwitch, { props: { rules: [rejectFalse], ...props, ...recorder.listeners } });
            return { wrapper, recorder };
        }

        it('정규화가 필요 없는 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: true });
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', true]]);
        });

        it('null로 mount하면 falseValue로 정규화하며 update:modelValue만 emit하고 change는 emit하지 않는다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: null });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', false],
                ['update:valid', false],
            ]);
        });

        it('trueValue도 falseValue도 아닌 초기값으로 mount하면 falseValue로 정규화한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: 'x' });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', false],
                ['update:valid', false],
            ]);
        });

        it('checked로 mount하면 update:valid 다음에 update:modelValue를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: false, checked: true });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:valid', true],
                ['update:modelValue', true],
            ]);
        });

        it('multiple에서 null로 mount하면 빈 배열로 정규화하며 update:modelValue를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: null, multiple: true, trueValue: 'A' });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:valid', true],
                ['update:modelValue', []],
            ]);
        });

        it.fails('정규화가 필요한 초기값으로 mount하면 change를 한 번 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: null });
            await settle();

            // then
            expect(recorder.take().filter(([name]) => name === 'change')).toEqual([['change', false]]);
        });

        it('사용자가 켜면 update:modelValue, change, update:changed, update:valid 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: false });
            await settle();
            recorder.take();

            // when
            await wrapper.find('input').trigger('click');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', true],
                ['change', true],
                ['update:changed', true],
                ['update:valid', true],
            ]);
        });

        it('외부에서 정규화가 필요 없는 modelValue가 들어오면 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: false });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: true });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['change', true],
                ['update:changed', true],
                ['update:valid', true],
            ]);
        });

        it('외부에서 trueValue도 falseValue도 아닌 modelValue가 들어오면 정규화하지 않고 꺼진 상태로 둔다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: 'x' });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['change', 'x'],
                ['update:changed', true],
            ]);
            expect(wrapper.vm.isChecked).toBe(false);
        });

        it('외부에서 null이 들어오면 정규화 전후 값으로 change를 두 번 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: null });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['change', null],
                ['update:changed', true],
                ['update:modelValue', false],
                ['change', false],
                ['update:valid', false],
            ]);
        });

        it.fails('외부에서 정규화가 필요한 modelValue가 들어오면 change를 한 번만 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: null });
            await settle();

            // then
            expect(recorder.take().filter(([name]) => name === 'change')).toEqual([['change', false]]);
        });

        it('clear()는 clear를 먼저 emit한 뒤 falseValue로 바꾸는 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: true });
            await settle();
            recorder.take();

            // when
            wrapper.vm.clear();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', true],
                ['update:modelValue', false],
                ['change', false],
                ['update:changed', true],
                ['update:valid', false],
            ]);
        });

        it('reset()은 초기값으로 되돌리며 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: true });
            await settle();
            await wrapper.find('input').trigger('click');
            await settle();
            recorder.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', true],
                ['change', true],
                ['update:changed', false],
                ['update:valid', true],
            ]);
        });

        it('validate()는 이벤트를 emit하지 않는다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: false });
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

        it('켜면 String(trueValue)가 FormData에 들어간다', async () => {
            // given
            const wrapper = mount(VsSwitch, { props: { name: 'agree', modelValue: false }, attachTo: form });

            // when
            await wrapper.find('input').trigger('click');

            // then
            expect(getFormEntries(form)).toEqual([['agree', 'true']]);
            wrapper.unmount();
        });

        it('꺼져 있으면 falseValue와 관계없이 FormData에 들어가지 않는다', () => {
            // given, when
            const wrapper = mount(VsSwitch, {
                props: { name: 'agree', modelValue: 'N', trueValue: 'Y', falseValue: 'N' },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });

        it('문자열이 아닌 trueValue는 String()으로 바꿔 제출해 객체는 [object Object]가 된다', () => {
            // given, when
            const numberSwitch = mount(VsSwitch, {
                props: { name: 'num', modelValue: 1, trueValue: 1, falseValue: 0 },
                attachTo: form,
            });
            const objectSwitch = mount(VsSwitch, {
                props: { name: 'obj', modelValue: { a: 1 }, trueValue: { a: 1 }, falseValue: null },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([
                ['num', '1'],
                ['obj', '[object Object]'],
            ]);
            numberSwitch.unmount();
            objectSwitch.unmount();
        });

        it('multiple이면 배열에 trueValue가 있을 때 trueValue가 들어간다', () => {
            // given, when
            const wrapper = mount(VsSwitch, {
                props: { name: 'fruits', multiple: true, modelValue: ['A'], trueValue: 'A' },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([['fruits', 'A']]);
            wrapper.unmount();
        });

        it('disabled이면 FormData에서 빠진다', () => {
            // given, when
            const wrapper = mount(VsSwitch, {
                props: { name: 'agree', modelValue: true, disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });
    });

    describe('명세: v-model 배열 in-place 변경', () => {
        function mountWithArrayModel() {
            const model = ref<string[]>([]);
            const notEmpty = (v: string[]) => (v.length > 0 ? '' : 'empty');
            const Parent = defineComponent({
                components: { VsSwitch },
                setup() {
                    return { model, rules: [notEmpty] };
                },
                template: '<vs-switch v-model="model" multiple true-value="A" :rules />',
            });
            const wrapper = mount(Parent);
            return { model, wrapper, switchWrapper: wrapper.findComponent(VsSwitch) };
        }

        it('부모가 배열에 push하면 화면은 켜진 상태로 바뀐다', async () => {
            // given
            const { model, wrapper } = mountWithArrayModel();
            await settle();

            // when
            model.value.push('A');
            await settle();

            // then
            expect(wrapper.find('.vs-switch').classes()).toContain('vs-checked');
        });

        it('부모가 배열에 push해도 rules가 다시 돌지 않아 validate()가 이전 결과를 돌려준다', async () => {
            // given
            const { model, switchWrapper } = mountWithArrayModel();
            await settle();

            // when
            model.value.push('A');
            await settle();

            // then
            expect(await switchWrapper.vm.validate()).toBe(false);
        });

        it('부모가 배열에 push하면 update:changed만 emit하고 change는 emit하지 않는다', async () => {
            // given
            const { model, switchWrapper } = mountWithArrayModel();
            await settle();

            // when
            model.value.push('A');
            await settle();

            // then
            expect(switchWrapper.emitted('update:changed')).toEqual([[true]]);
            expect(switchWrapper.emitted('change')).toBeUndefined();
        });

        it.fails('부모가 배열에 push하면 rules가 다시 돈다', async () => {
            // given
            const { model, switchWrapper } = mountWithArrayModel();
            await settle();

            // when
            model.value.push('A');
            await settle();

            // then
            expect(await switchWrapper.vm.validate()).toBe(true);
        });

        it.fails('부모가 배열에 push하면 change를 emit한다', async () => {
            // given
            const { model, switchWrapper } = mountWithArrayModel();
            await settle();

            // when
            model.value.push('A');
            await settle();

            // then
            expect(switchWrapper.emitted('change')).toEqual([[['A']]]);
        });
    });
});
