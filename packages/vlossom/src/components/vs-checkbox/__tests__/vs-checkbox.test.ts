import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';
import VsCheckbox from './../VsCheckbox.vue';

describe('vs-checkbox', () => {
    describe('v-model', () => {
        it('modelValue의 초깃값을 설정할 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: true,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // then
            expect(wrapper.find('input').element.checked).toBe(true);
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('modelValue를 업데이트 할 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toHaveLength(1);
            expect(updateModelValueEvent?.[0][0]).toEqual(true);
            expect(wrapper.find('input').element.checked).toBe(true);
        });

        it('modelValue를 바꿔서 checkbox 값을 업데이트 할 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: true });

            // then
            expect(wrapper.find('input').element.checked).toBe(true);
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('modelValue가 null이면 false로 가공해준다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: null,
                    'onUpdate:modelValue': (e) => nextTick(() => wrapper.setProps({ modelValue: e })),
                },
            });

            // when
            await settle();

            // then
            expect(wrapper.find('input').element.checked).toBe(false);
            expect(wrapper.props('modelValue')).toBe(false);
        });

        it('modelValue를 null로 할당하면 falseValue로 보정해준다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: true,
                    'onUpdate:modelValue': (e) => nextTick(() => wrapper.setProps({ modelValue: e })),
                    trueValue: 'hello',
                    falseValue: 'world',
                },
            });

            // when
            await wrapper.setProps({ modelValue: null });

            // then
            expect(wrapper.find('input').element.checked).toBe(false);
            expect(wrapper.vm.isChecked).toBe(false);
            expect(wrapper.vm.inputValue).toBe('world');
        });
    });

    describe('true / false value', () => {
        it('trueValue, falseValue를 설정할 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: 'A',
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'A',
                    falseValue: 'B',
                },
            });

            // then
            expect(wrapper.find('input').element.checked).toBe(true);
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('checkbox를 true로 업데이트하면 modelValue를 trueValue 값으로 업데이트 한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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

        it('checkbox를 false로 업데이트하면 modelValue를 falseValue 값으로 업데이트 한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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
            expect(wrapper.find('input').element.checked).toBe(false);
        });

        it('object 타입 trueValue, falseValue를 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: { id: 'A' },
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: { id: 'A' },
                    falseValue: { id: 'B' },
                },
            });

            // then
            expect(wrapper.find('input').element.checked).toBe(true);
            expect(wrapper.vm.isChecked).toBe(true);
        });
    });

    describe('v-model (multiple true)', () => {
        it('modelValue 원소 중 하나라도 trueValue와 일치하면 checkbox 값은 true이다', () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    multiple: true,
                    modelValue: ['A'],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: 'A',
                },
            });

            // then
            expect(wrapper.find('input').element.checked).toBe(true);
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('input을 click해서 true로 업데이트하면 trueValue가 modelValue배열에 포함된다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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
            expect(wrapper.find('input').element.checked).toBe(true);
        });

        it('modelValue의 초깃값이 null이면 빈 배열로 보정해준다', () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    multiple: true,
                    modelValue: null,
                    'onUpdate:modelValue': (e) => nextTick(() => wrapper.setProps({ modelValue: e })),
                    trueValue: 'A',
                },
            });

            // then
            expect(wrapper.find('input').element.checked).toBe(false);
            expect(wrapper.vm.isChecked).toBe(false);
            expect(wrapper.vm.inputValue).toEqual([]);
        });

        it('modelValue에 null을 할당하면 빈 배열로 보정해준다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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
            expect(wrapper.find('input').element.checked).toBe(false);
            expect(wrapper.vm.isChecked).toBe(false);
            expect(wrapper.vm.inputValue).toEqual([]);
        });

        it('array 타입 modelValue를 바꿔서 checkbox 값을 업데이트 할 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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
            expect(wrapper.find('input').element.checked).toBe(true);
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('object array 타입으로 modelValue의 초깃값을 설정할 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    multiple: true,
                    modelValue: [{ id: 'A' }],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    trueValue: { id: 'A' },
                },
            });

            await nextTick();

            // then
            expect(wrapper.find('input').element.checked).toBe(true);
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('object array 타입으로 modelValue 를 업데이트 할 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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

        it('object array 타입으로 modelValue를 업데이트해서 checkbox 값을 업데이트 할 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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
            expect(wrapper.find('input').element.checked).toBe(true);
            expect(wrapper.vm.isChecked).toBe(true);
        });
    });

    describe('checked', () => {
        it('checked를 설정하면 check 된 상태로 mount 된다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    checked: true,
                },
            });

            // when
            await nextTick();

            // then
            expect(wrapper.find('input').element.checked).toBe(true);
        });

        it('multiple일 때 checked를 설정하면 array에 값이 들어가 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    multiple: true,
                    checked: true,
                    modelValue: [],
                    'onUpdate:modelValue': (e) => nextTick(() => wrapper.setProps({ modelValue: e })),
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
            const wrapper = mount(VsCheckbox, {
                props: { modelValue: parentArray, multiple: true, trueValue: 'a', checked: true },
            });
            await nextTick();

            // then
            expect(parentArray).toEqual([]);
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['a']]);
        });
    });

    describe('indeterminate', () => {
        it('indeterminate를 input의 DOM 프로퍼티에 반영해 보조기술이 mixed 상태로 읽게 한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    indeterminate: true,
                },
            });

            // then
            expect(wrapper.find('input').element.indeterminate).toBe(true);

            // when
            await wrapper.setProps({ indeterminate: false });

            // then
            expect(wrapper.find('input').element.indeterminate).toBe(false);
        });
    });

    describe('toggle', () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('toggle 함수를 호출하면 체크 상태가 전환되고 true를 반환한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            const result = await wrapper.vm.toggle();
            await nextTick();

            // then
            expect(result).toBe(true);
            expect(wrapper.vm.isChecked).toBe(true);
            expect(wrapper.props('modelValue')).toBe(true);
        });

        it('disabled이면 toggle 함수가 상태를 바꾸지 않고 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    disabled: true,
                },
            });

            // when
            const result = await wrapper.vm.toggle();
            await nextTick();

            // then
            expect(result).toBe(false);
            expect(wrapper.vm.isChecked).toBe(false);
        });

        it('readonly이면 toggle 함수가 상태를 바꾸지 않고 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    readonly: true,
                },
            });

            // when
            const result = await wrapper.vm.toggle();
            await nextTick();

            // then
            expect(result).toBe(false);
            expect(wrapper.vm.isChecked).toBe(false);
        });

        it('beforeChange가 false를 반환하면 toggle 함수가 상태를 바꾸지 않고 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    beforeChange: () => Promise.resolve(false),
                },
            });

            // when
            const result = await wrapper.vm.toggle();
            await nextTick();

            // then
            expect(result).toBe(false);
            expect(wrapper.vm.isChecked).toBe(false);
        });

        it('toggle 함수 호출은 toggle 이벤트를 발생시키지 않는다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.vm.toggle();
            await nextTick();

            // then
            expect(wrapper.emitted('toggle')).toBeUndefined();
        });

        it('input click 시 toggle 이벤트가 새 체크 상태, 마우스 이벤트와 함께 발생한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            const toggleEvent = wrapper.emitted('toggle');
            expect(toggleEvent).toHaveLength(1);
            expect(toggleEvent?.[0][0]).toBe(true);
            expect(toggleEvent?.[0][1]).toBeInstanceOf(Event);
        });

        it('beforeChange가 false를 반환하면 input click 시 toggle 이벤트가 발생하지 않는다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: false,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    beforeChange: () => Promise.resolve(false),
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            expect(wrapper.emitted('toggle')).toBeUndefined();
        });
    });

    describe('clear', () => {
        describe('multiple 이 true인 경우', () => {
            it('clear 함수를 호출하면 빈 배열로 업데이트된다', async () => {
                // given
                const wrapper = mount(VsCheckbox, {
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

        describe('multiple 이 false 이거나 v-model이 array 타입이 아닌 경우', () => {
            it('clear 함수를 호출하면 falseValue 값으로 업데이트 할 수 있다', async () => {
                // given
                const wrapper = mount(VsCheckbox, {
                    props: {
                        modelValue: true,
                        'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    },
                });

                // when
                wrapper.vm.clear();
                await nextTick();

                // then
                expect(wrapper.find('input').element.checked).toBe(false);
                expect(wrapper.vm.isChecked).toBe(false);
                expect(wrapper.props('modelValue')).toBe(false);
                expect(wrapper.emitted('clear')?.[0]).toEqual([true]);
            });
        });
    });

    describe('rules', () => {
        it('required 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: true,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    required: true,
                },
            });

            // when
            await nextTick();
            await wrapper.find('input').trigger('click');

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('required');
        });
    });

    describe('validate', () => {
        it('valid 할 때 validate 함수를 호출하면 true를 반환한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: {
                    modelValue: true,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    required: true,
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });

        it('invalid 할 때 validate 함수를 호출하면 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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
        });

        it('beforeChange 함수에 from, to, optionValue 인자가 전달된다', async () => {
            // given
            const beforeChange = vi.fn().mockResolvedValue(true);
            const wrapper = mount(VsCheckbox, {
                props: {
                    trueValue: 'A',
                    falseValue: 'B',
                    beforeChange,
                },
            });

            // when
            await wrapper.find('input').trigger('click');

            // then
            expect(beforeChange).toHaveBeenCalledWith('B', 'A', 'A');
        });

        it('beforeChange 함수가 Promise<true>를 리턴하면 값이 업데이트 된다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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

        it('beforeChange 함수가 Promise<false>를 리턴하면 값이 업데이트 되지 않는다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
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

        it('클릭으로 값이 바뀌면 브라우저가 checked를 되돌린 뒤에도 네이티브 checked가 값과 같다', async () => {
            // given
            vi.useFakeTimers({ toFake: ['setTimeout'] });
            const wrapper = mount(VsCheckbox, { props: { modelValue: false }, attachTo: document.body });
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

        it('change 핸들러 안에서 읽은 FormData가 바뀐 값과 같다', async () => {
            // given
            const form = document.createElement('form');
            document.body.appendChild(form);
            const submitted: FormDataEntryValue[][] = [];
            const wrapper = mount(VsCheckbox, {
                props: {
                    name: 'agree',
                    trueValue: 'Y',
                    falseValue: 'N',
                    beforeChange: () => Promise.resolve(true),
                    onChange: () => submitted.push(new FormData(form).getAll('agree')),
                },
                attachTo: form,
            });
            await settle();
            submitted.length = 0;

            // when
            await wrapper.find('input').trigger('click');
            await settle();
            wrapper.vm.clear();

            // then
            expect(submitted).toEqual([['Y'], []]);
            wrapper.unmount();
            form.remove();
        });

        it('beforeChange가 boolean을 바로 반환해도 동작한다', async () => {
            // given
            const beforeChange = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
            const wrapper = mount(VsCheckbox, { props: { beforeChange } });

            // when, then
            await wrapper.find('input').trigger('click');
            expect(wrapper.vm.isChecked).toBe(false);

            await wrapper.find('input').trigger('click');
            expect(wrapper.vm.isChecked).toBe(true);
        });

        it('beforeChange를 기다리는 동안 다시 클릭해도 승인된 값이 뒤집히지 않는다', async () => {
            // given
            const resolvers: ((ok: boolean) => void)[] = [];
            const beforeChange = () => new Promise<boolean>((resolve) => resolvers.push(resolve));
            const wrapper = mount(VsCheckbox, { props: { beforeChange } });

            // when
            await wrapper.find('input').trigger('click');
            await wrapper.find('input').trigger('click');
            resolvers.forEach((resolve) => resolve(true));
            await settle();

            // then
            expect(wrapper.vm.isChecked).toBe(true);
            expect(wrapper.emitted('update:modelValue')).toEqual([[true]]);
        });
    });

    describe('focus / blur', () => {
        it('focus 이벤트를 발생시킬 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox);

            // when
            await wrapper.find('input').trigger('focus');

            // then
            expect(wrapper.emitted('focus')).toHaveLength(1);
        });

        it('blur 이벤트를 발생시킬 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckbox);

            // when
            await wrapper.find('input').trigger('blur');

            // then
            expect(wrapper.emitted('blur')).toHaveLength(1);
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        function mountRecorded(props: Record<string, unknown>) {
            // mount 중에 emit되는 시점에는 wrapper가 아직 없어서 한 tick 미룬다
            const recorder = createEventRecorder((value) => nextTick(() => wrapper.setProps({ modelValue: value })));
            const wrapper = mount(VsCheckbox, {
                props: { required: true, ...props, ...recorder.listeners },
            });
            return { wrapper, recorder };
        }

        it('정규화가 필요 없는 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: false });
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', false]]);
        });

        it('null로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: null });
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', false],
                ['change', false],
            ]);
        });

        it('checked로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded({ modelValue: false, checked: true });
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', true],
                ['change', true],
            ]);
        });

        it('사용자가 클릭하면 update:modelValue, update:valid, update:changed, change 순으로 emit한다', async () => {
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
                ['update:valid', true],
                ['update:changed', true],
                ['change', true],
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
                ['update:valid', true],
                ['update:changed', true],
                ['change', true],
            ]);
        });

        it('외부에서 null이 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: null });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', false],
                ['update:valid', false],
                ['update:changed', true],
                ['change', false],
            ]);
        });

        it('clear()는 clear를 먼저 emit한 뒤 값 변경 이벤트를 emit한다', async () => {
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
                ['update:valid', false],
                ['update:changed', true],
                ['change', false],
            ]);
        });

        it('reset()은 초기값으로 되돌리며 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded({ modelValue: false });
            await settle();
            await wrapper.find('input').trigger('click');
            await settle();
            recorder.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', false],
                ['update:valid', false],
                ['update:changed', false],
                ['change', false],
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

        describe('multiple', () => {
            function mountMultiple(props: Record<string, unknown>) {
                return mountRecorded({ multiple: true, trueValue: 'A', ...props });
            }

            it('null로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
                // given, when
                const { recorder } = mountMultiple({ modelValue: null });
                await settle();

                // then
                expect(recorder.takeWithoutValid()).toEqual([
                    ['update:modelValue', []],
                    ['change', []],
                ]);
            });

            it('checked로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
                // given, when
                const { recorder } = mountMultiple({ modelValue: ['B'], checked: true });
                await settle();

                // then
                expect(recorder.takeWithoutValid()).toEqual([
                    ['update:modelValue', ['B', 'A']],
                    ['change', ['B', 'A']],
                ]);
            });

            it('사용자가 클릭하면 trueValue를 배열 끝에 더해 emit한다', async () => {
                // given
                const { wrapper, recorder } = mountMultiple({ modelValue: ['B'] });
                await settle();
                recorder.take();

                // when
                await wrapper.find('input').trigger('click');
                await settle();

                // then
                expect(recorder.take()).toEqual([
                    ['update:modelValue', ['B', 'A']],
                    ['update:valid', true],
                    ['update:changed', true],
                    ['change', ['B', 'A']],
                ]);
            });

            it('외부에서 null이 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
                // given
                const { wrapper, recorder } = mountMultiple({ modelValue: ['A'] });
                await settle();
                recorder.take();

                // when
                await wrapper.setProps({ modelValue: null });
                await settle();

                // then
                expect(recorder.take()).toEqual([
                    ['update:modelValue', []],
                    ['update:valid', false],
                    ['update:changed', true],
                    ['change', []],
                ]);
            });

            it('clear()는 trueValue가 아닌 값까지 비운다', async () => {
                // given
                const { wrapper, recorder } = mountMultiple({ modelValue: ['A', 'B'] });
                await settle();
                recorder.take();

                // when
                wrapper.vm.clear();
                await settle();

                // then
                expect(recorder.take()).toEqual([
                    ['clear', ['A', 'B']],
                    ['update:modelValue', []],
                    ['update:valid', false],
                    ['update:changed', true],
                    ['change', []],
                ]);
            });
        });
    });

    describe('명세: beforeChange 동시성', () => {
        function createDeferredBeforeChange() {
            const resolvers: Record<string, (ok: boolean) => void> = {};
            const beforeChange = (_from: unknown, _to: unknown, optionValue: string) =>
                new Promise<boolean>((resolve) => {
                    resolvers[optionValue] = resolve;
                });
            return { resolvers, beforeChange };
        }

        function mountSharedArray(beforeChange: (from: unknown, to: unknown, optionValue: string) => Promise<boolean>) {
            const Parent = defineComponent({
                setup() {
                    const selected = ref<string[]>([]);
                    return { selected };
                },
                render() {
                    return ['A', 'B'].map((value) =>
                        h(VsCheckbox, {
                            multiple: true,
                            trueValue: value,
                            beforeChange,
                            modelValue: this.selected,
                            'onUpdate:modelValue': (next: string[]) => {
                                this.selected = next;
                            },
                        }),
                    );
                },
            });
            return mount(Parent);
        }

        it('같은 배열을 공유하는 독립 checkbox에서 A, B 순으로 확정되면 둘 다 남는다', async () => {
            // given
            const { resolvers, beforeChange } = createDeferredBeforeChange();
            const wrapper = mountSharedArray(beforeChange);
            const inputs = wrapper.findAll('input');

            // when
            await inputs[0].trigger('click');
            await inputs[1].trigger('click');
            resolvers['A']!(true);
            await settle();
            resolvers['B']!(true);
            await settle();

            // then
            expect(wrapper.vm.selected).toEqual(['A', 'B']);
            expect(inputs.map((input) => (input.element as HTMLInputElement).checked)).toEqual([true, true]);
        });

        it('같은 배열을 공유하는 독립 checkbox에서 B, A 순으로 확정되면 둘 다 남는다', async () => {
            // given
            const { resolvers, beforeChange } = createDeferredBeforeChange();
            const wrapper = mountSharedArray(beforeChange);
            const inputs = wrapper.findAll('input');

            // when
            await inputs[0].trigger('click');
            await inputs[1].trigger('click');
            resolvers['B']!(true);
            await settle();
            resolvers['A']!(true);
            await settle();

            // then
            expect(wrapper.vm.selected).toEqual(['B', 'A']);
            expect(inputs.map((input) => (input.element as HTMLInputElement).checked)).toEqual([true, true]);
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

        it('checked이면 trueValue를 문자열로 바꿔 FormData에 넣는다', async () => {
            // given, when
            const wrapper = mount(VsCheckbox, { props: { name: 'agree', modelValue: true }, attachTo: form });
            await settle();

            // then
            expect(getFormEntries(form)).toEqual([['agree', 'true']]);
            wrapper.unmount();
        });

        it('객체 trueValue는 JSON 문자열로 FormData에 넣는다', async () => {
            // given, when
            const wrapper = mount(VsCheckbox, {
                props: { name: 'item', modelValue: { id: 1 }, trueValue: { id: 1 } },
                attachTo: form,
            });
            await settle();

            // then
            expect(getFormEntries(form)).toEqual([['item', '{"id":1}']]);
            wrapper.unmount();
        });

        it('unchecked이면 FormData에서 빠지고, 클릭하면 들어간다', async () => {
            // given
            const wrapper = mount(VsCheckbox, {
                props: { name: 'agree', modelValue: 'N', trueValue: 'Y', falseValue: 'N' },
                attachTo: form,
            });
            await settle();
            expect(getFormEntries(form)).toEqual([]);

            // when
            await wrapper.find('input').trigger('click');
            await settle();

            // then
            expect(getFormEntries(form)).toEqual([['agree', 'Y']]);
            wrapper.unmount();
        });

        it('multiple이면 배열에 trueValue가 있을 때만 trueValue를 넣는다', async () => {
            // given, when
            const checkedWrapper = mount(VsCheckbox, {
                props: { name: 'fruits', modelValue: ['A', 'B'], multiple: true, trueValue: 'A' },
                attachTo: form,
            });
            const uncheckedWrapper = mount(VsCheckbox, {
                props: { name: 'fruits', modelValue: ['A', 'B'], multiple: true, trueValue: 'C' },
                attachTo: form,
            });
            await settle();

            // then
            expect(getFormEntries(form)).toEqual([['fruits', 'A']]);
            checkedWrapper.unmount();
            uncheckedWrapper.unmount();
        });

        it('disabled이면 FormData에서 빠진다', async () => {
            // given, when
            const wrapper = mount(VsCheckbox, {
                props: { name: 'agree', modelValue: true, disabled: true },
                attachTo: form,
            });
            await settle();

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });
    });

    describe('명세: v-model 배열 in-place 변경', () => {
        function mountWithParentArray() {
            const events: unknown[][] = [];
            const Parent = defineComponent({
                setup() {
                    const selected = ref<string[]>([]);
                    return { selected };
                },
                render() {
                    return h(VsCheckbox, {
                        multiple: true,
                        trueValue: 'A',
                        rules: [(value: string[]) => (value.length > 0 ? '' : 'empty')],
                        modelValue: this.selected,
                        'onUpdate:modelValue': (next: string[]) => {
                            this.selected = next;
                        },
                        onChange: (value: string[]) => events.push(['change', [...value]]),
                        'onUpdate:valid': (valid: boolean) => events.push(['update:valid', valid]),
                    });
                },
            });
            const wrapper = mount(Parent);
            return { wrapper, events };
        }

        it('multiple에서 부모 배열에 push하면 화면이 체크된다', async () => {
            // given
            const { wrapper } = mountWithParentArray();
            await settle();

            // when
            wrapper.vm.selected.push('A');
            await settle();

            // then
            expect((wrapper.find('input').element as HTMLInputElement).checked).toBe(true);
        });

        it('multiple에서 부모 배열에 push하면 rules가 다시 돌고 change를 emit한다', async () => {
            // given
            const { wrapper, events } = mountWithParentArray();
            await settle();
            events.splice(0);

            // when
            wrapper.vm.selected.push('A');
            await settle();

            // then
            expect(events).toEqual([
                ['update:valid', true],
                ['change', ['A']],
            ]);
        });
    });
});
