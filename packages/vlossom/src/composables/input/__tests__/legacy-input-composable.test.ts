import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, nextTick, ref, toRefs } from 'vue';
import { getInputProps } from '@/props';
import type { Message, StateMessage } from '@/declaration';
import { useLegacyInput } from './../legacy-input-composable';

describe('useLegacyInput composable', () => {
    const inputValue = ref('');
    let onMountedSpy = vi.fn();
    let onChangeSpy = vi.fn();
    let onClearSpy = vi.fn(() => {
        inputValue.value = '';
    });

    const TestInputComponent = defineComponent({
        render: () => null,
        props: {
            ...getInputProps<string>(),
            modelValue: { type: String, default: '' },
        },
        setup(props, ctx) {
            const { modelValue, id, messages, rules, state, disabled, readonly } = toRefs(props);

            return {
                ...useLegacyInput(ctx, {
                    inputValue,
                    modelValue,
                    id,
                    disabled,
                    readonly,
                    callbacks: {
                        onMounted: onMountedSpy,
                        onChange: onChangeSpy,
                        onClear: onClearSpy,
                    },
                    messages,
                    rules,
                    state,
                }),
            };
        },
    });

    beforeEach(() => {
        inputValue.value = '';
        onMountedSpy = vi.fn();
        onChangeSpy = vi.fn();
        onClearSpy = vi.fn(() => {
            inputValue.value = '';
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('value binding (inputValue, modelValue)', () => {
        it('inputValue 값을 업데이트 해서 modelValue를 업데이트 할 수 있다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();

            // then
            expect(inputValue.value).toBe('test');
            expect(wrapper.vm.modelValue).toBe('test');
            expect(wrapper.vm.changed).toBe(true);
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['test']);
        });

        it('modelValue를 바꿔서 inputValue 값을 바꿀 수 있다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // when
            await nextTick();
            await wrapper.setProps({ modelValue: 'test' });

            // then
            expect(inputValue.value).toBe('test');
            expect(wrapper.vm.modelValue).toBe('test');
            expect(wrapper.vm.changed).toBe(true);
            expect(wrapper.emitted().change).toHaveLength(1);
            expect(wrapper.emitted().change?.[0]).toEqual(['test']);
        });

        it('modelValue prop이 변경되면 inputValue가 동기화되고 change 이벤트가 발생하지만 update:modelValue echo는 발생하지 않는다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // when
            await nextTick();
            await wrapper.setProps({ modelValue: 'test' });

            // then
            expect(inputValue.value).toBe('test');
            expect(wrapper.emitted('change')).toHaveLength(1);
            expect(wrapper.emitted('change')?.[0]).toEqual(['test']);
            expect(wrapper.emitted('update:modelValue')).toBeFalsy();
        });

        it('mount 시점에 onMounted callback을 실행한다', () => {
            // given
            // when
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // then
            expect(onMountedSpy).toHaveBeenCalledTimes(1);
        });

        it('inputValue가 변경되면 onChange callback을 실행한다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();

            // then
            expect(onChangeSpy).toHaveBeenCalledTimes(1);
            expect(onChangeSpy).toHaveBeenCalledWith('test', '');
        });
    });

    describe('messages', () => {
        it('messages를 StateMessage[] 형태로 전달할 수 있다', async () => {
            // given
            const messages: StateMessage[] = [
                { state: 'info', text: 'info message' },
                { state: 'success', text: 'success message' },
                { state: 'warning', text: 'warning message' },
            ];
            const wrapper = mount(TestInputComponent, {
                props: {
                    messages,
                },
            });

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(3);
            expect(wrapper.vm.computedMessages).toEqual(messages);
        });

        it('messages를 함수로 전달할 수 있다', () => {
            // given
            const messages = [
                { state: 'info', text: 'info message' },
                { state: 'success', text: 'success message' },
                { state: 'warning', text: 'warning message' },
            ];
            const wrapper = mount(TestInputComponent, {
                props: {
                    messages: [() => messages[0], () => messages[1], () => messages[2]] as Message[],
                },
            });

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(3);
            expect(wrapper.vm.computedMessages).toEqual(messages);
        });

        it('messages를 PromiseLike를 반환하는 함수로도 전달할 수 있다', async () => {
            // given
            const messages = [
                { state: 'info', text: 'info message' },
                { state: 'success', text: 'success message' },
                { state: 'warning', text: 'warning message' },
            ];
            const wrapper = mount(TestInputComponent, {
                props: {
                    messages: [
                        () => Promise.resolve(messages[0]),
                        () => Promise.resolve(messages[1]),
                        () => Promise.resolve(messages[2]),
                    ] as Message[],
                },
            });

            // call nextTick twice to check PromiseLike rule
            await nextTick();
            await nextTick();

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(3);
            expect(wrapper.vm.computedMessages).toEqual(messages);
        });

        it('messages가 바뀌면 바뀐 message를 반영할 수 있다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    messages: [
                        { state: 'info', text: 'info message' },
                        { state: 'success', text: 'success message' },
                        { state: 'warning', text: 'warning message' },
                    ],
                },
            });

            await wrapper.setProps({
                messages: [{ state: 'error', text: 'changed message' }],
            });

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.vm.computedMessages[0].state).toBe('error');
            expect(wrapper.vm.computedMessages[0].text).toBe('changed message');
        });
    });

    describe('rules', () => {
        it('rule이 설정되었어도 값의 변경이 없다면 message가 없다', () => {
            //given
            const wrapper = mount(TestInputComponent, {
                props: {
                    rules: [(v: string) => (v ? '' : 'required')],
                },
            });

            // then
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(false);
            expect(wrapper.vm.computedMessages).toHaveLength(0);
        });

        it('값이 유효하면 rule error message가 없다', async () => {
            //given
            const wrapper = mount(TestInputComponent, {
                props: {
                    rules: [(v: string) => (v ? '' : 'required')],
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();

            // then
            expect(wrapper.vm.valid).toBe(true);
            expect(wrapper.vm.changed).toBe(true);
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedMessages).toHaveLength(0);
        });

        it('값이 유효하지 않으면 rule error message가 있다', async () => {
            //given
            const wrapper = mount(TestInputComponent, {
                props: {
                    rules: [(v: string) => (v ? '' : 'required')],
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();
            inputValue.value = '';
            await nextTick();

            // then
            expect(wrapper.vm.valid).toBe(false);
            // 초기값('')으로 되돌아왔으므로 changed는 false다.
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedMessages).toEqual([{ state: 'error', text: 'required' }]);
        });

        it('PromiseLike의 rule도 체크할 수 있다', async () => {
            //given
            const wrapper = mount(TestInputComponent, {
                props: {
                    rules: [
                        (v: string) => Promise.resolve(v ? '' : 'required'),
                        (v: string) => Promise.resolve(v === 'test' ? 'must not be test' : ''),
                    ],
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();
            inputValue.value = '';
            // call nextTick twice to check PromiseLike rule
            await nextTick();
            await nextTick();

            // then
            expect(wrapper.vm.valid).toBe(false);
            // 초기값('')으로 되돌아왔으므로 changed는 false다.
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedMessages).toEqual([{ state: 'error', text: 'required' }]);
        });

        it('기존 message가 있으면 rule 체크 결과를 danger 타입으로 추가한다', async () => {
            // given
            const infoMsg: StateMessage = { state: 'info', text: 'info message' };
            const wrapper = mount(TestInputComponent, {
                props: {
                    messages: [infoMsg],
                    rules: [(v: string) => (v ? '' : 'required')],
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();
            inputValue.value = '';
            await nextTick();

            // then
            expect(wrapper.vm.valid).toBe(false);
            // 초기값('')으로 되돌아왔으므로 changed는 false다.
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedMessages).toHaveLength(2);
            expect(wrapper.vm.computedMessages[0]).toEqual(infoMsg);
            expect(wrapper.vm.computedMessages[1]).toEqual({ state: 'error', text: 'required' });
        });
    });

    describe('validate', () => {
        it('validate 함수를 호출하면 변경이 없어도 message가 노출된다', async () => {
            //given
            const wrapper = mount(TestInputComponent, {
                props: {
                    rules: [(v: string) => (v ? '' : 'required')],
                },
            });

            // when
            const result = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(result).toBe(false);
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedMessages).toEqual([{ state: 'error', text: 'required' }]);
        });

        describe('shake', () => {
            it('validate를 호출 했을 때 값이 유효하면 shake 값(boolean)에 변화가 없다', async () => {
                // given
                const wrapper = mount(TestInputComponent, {
                    props: {
                        rules: [(v: string) => (v ? '' : 'required')],
                    },
                });
                const oldShake = wrapper.vm.shake;
                await nextTick();
                inputValue.value = 'test';
                await nextTick();

                // when
                const result = await wrapper.vm.validate();
                await nextTick();

                // then
                expect(result).toBe(true);
                expect(wrapper.vm.shake).toBe(oldShake);
            });

            it('validate를 호출 했을 때 값이 유효하지 않으면 shake 값(boolean)이 바뀐다', async () => {
                // given
                const wrapper = mount(TestInputComponent, {
                    props: {
                        rules: [(v: string) => (v ? '' : 'required')],
                    },
                });
                const oldShake = wrapper.vm.shake;

                // when
                const result = await wrapper.vm.validate();
                await nextTick();

                // then
                expect(result).toBe(false);
                expect(wrapper.vm.shake).toBe(!oldShake);
            });
        });
    });

    describe('computedState', () => {
        it('기본 state는 idle이다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                    rules: [(v: string) => (v ? '' : 'required')],
                },
            });

            // then
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.computedState).toBe('idle');
        });

        it('state가 주입되면 해당 state를 반환한다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                    rules: [(v: string) => (v ? '' : 'required')],
                    state: 'success',
                },
            });

            // then
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.computedState).toBe('success');
        });

        it('값의 변경이 있어도 valid하다면 주입된 state를 반환한다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                    rules: [(v: string) => (v ? '' : 'required')],
                    state: 'success',
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();

            // then
            expect(wrapper.vm.changed).toBe(true);
            expect(wrapper.vm.valid).toBe(true);
            expect(wrapper.vm.computedState).toBe('success');
        });

        it('valid하지 않은 값이 입력되면 주입된 state와 관계없이 error state를 반환한다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                    rules: [(v: string) => (v ? '' : 'required')],
                    state: 'success',
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();
            inputValue.value = '';
            await nextTick();

            // then
            // 초기값('')으로 되돌아왔으므로 changed는 false다.
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.computedState).toBe('error');
        });

        it('valid하지 않을 때 validate를 호출하면 변경이 없어도 error state를 반환한다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                    rules: [(v: string) => (v ? '' : 'required')],
                    state: 'success',
                },
            });

            // when
            await nextTick();
            const result = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(result).toBe(false);
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.computedState).toBe('error');
        });
    });

    describe('File[] inputValue', () => {
        // radash isEqual은 own key가 없는 File을 서로 다른 인스턴스끼리도 동등 판정하므로,
        // File을 담은 inputValue가 reference 비교 기반으로 동작하는지 회귀를 가드한다.
        function makeFile(name: string) {
            return new File(['x'], name, { type: 'text/plain' });
        }

        function setupFileInput() {
            const fileInputValue = ref<File[]>([]);
            const fileOnChangeSpy = vi.fn();

            const FileInputComponent = defineComponent({
                render: () => null,
                props: {
                    ...getInputProps<File[]>(),
                    modelValue: { type: Array, default: () => [] },
                },
                setup(props, ctx) {
                    const { modelValue, id } = toRefs(props);
                    return {
                        ...useLegacyInput(ctx, {
                            inputValue: fileInputValue,
                            modelValue: modelValue,
                            id,
                            callbacks: { onChange: fileOnChangeSpy },
                        }),
                    };
                },
            });

            const wrapper = mount(FileInputComponent);
            return { wrapper, fileInputValue, fileOnChangeSpy };
        }

        it('같은 길이의 다른 File 배열로 교체하면 change/update:modelValue가 emit된다', async () => {
            // given
            const { wrapper, fileInputValue, fileOnChangeSpy } = setupFileInput();
            const file1 = makeFile('a.txt');
            const file2 = makeFile('b.txt');

            // when
            await nextTick();
            fileInputValue.value = [file1];
            await nextTick();
            fileInputValue.value = [file2];
            await nextTick();

            // then
            expect(fileOnChangeSpy).toHaveBeenCalledTimes(2);
            expect(wrapper.emitted('change')).toHaveLength(2);
            expect(wrapper.emitted('change')?.[1]).toEqual([[file2]]);

            wrapper.unmount();
        });

        it('multiple: 같은 길이의 다른 File 배열로 교체해도 emit된다', async () => {
            // given
            const { wrapper, fileInputValue, fileOnChangeSpy } = setupFileInput();
            const a = makeFile('a.txt');
            const b = makeFile('b.txt');
            const c = makeFile('c.txt');
            const d = makeFile('d.txt');

            // when
            await nextTick();
            fileInputValue.value = [a, b];
            await nextTick();
            fileInputValue.value = [c, d];
            await nextTick();

            // then
            expect(fileOnChangeSpy).toHaveBeenCalledTimes(2);
            expect(wrapper.emitted('change')?.[1]).toEqual([[c, d]]);

            wrapper.unmount();
        });

        it('동일한 File 인스턴스 배열을 재할당하면 emit되지 않는다', async () => {
            // given
            const { wrapper, fileInputValue, fileOnChangeSpy } = setupFileInput();
            const file1 = makeFile('a.txt');

            // when
            await nextTick();
            fileInputValue.value = [file1];
            await nextTick();
            fileInputValue.value = [file1];
            await nextTick();

            // then
            expect(fileOnChangeSpy).toHaveBeenCalledTimes(1);
            expect(wrapper.emitted('change')).toHaveLength(1);

            wrapper.unmount();
        });
    });

    describe('clear', () => {
        it('clear 함수를 호출하면 onClear callback이 실행된다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.modelValue).toBe('');
            expect(inputValue.value).toBe('');
            expect(onClearSpy).toHaveBeenCalledTimes(1);
            expect(wrapper.emitted('clear')?.[0]).toEqual(['test']);
        });

        it('초기값이 있는 입력을 clear하면 기준값과 달라지므로 changed가 true가 된다', async () => {
            // given
            inputValue.value = 'initial';
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: 'initial',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // when
            await nextTick();
            expect(wrapper.vm.changed).toBe(false);
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(inputValue.value).toBe('');
            expect(wrapper.vm.changed).toBe(true);
        });
    });

    describe('changed', () => {
        it('값을 바꿨다가 초기값으로 되돌리면 changed가 false가 된다', async () => {
            // given
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: '',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // when
            await nextTick();
            inputValue.value = 'test';
            await nextTick();
            expect(wrapper.vm.changed).toBe(true);

            inputValue.value = '';
            await nextTick();

            // then
            expect(wrapper.vm.changed).toBe(false);
        });
    });

    describe('reset', () => {
        it('reset 함수를 호출하면 기준값으로 되돌아가 changed가 false가 된다', async () => {
            // given
            inputValue.value = 'initial';
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: 'initial',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // when
            await nextTick();
            inputValue.value = 'changed';
            await nextTick();
            expect(wrapper.vm.changed).toBe(true);

            wrapper.vm.reset();
            await nextTick();

            // then
            expect(inputValue.value).toBe('initial');
            expect(wrapper.vm.modelValue).toBe('initial');
            expect(wrapper.vm.changed).toBe(false);
        });

        it('clear와 달리 reset은 빈 값이 아니라 기준값으로 되돌린다', async () => {
            // given
            inputValue.value = 'initial';
            const wrapper = mount(TestInputComponent, {
                props: {
                    modelValue: 'initial',
                    'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }),
                },
            });

            // when
            await nextTick();
            wrapper.vm.clear();
            await nextTick();
            expect(inputValue.value).toBe('');
            expect(wrapper.vm.changed).toBe(true);

            wrapper.vm.reset();
            await nextTick();

            // then
            expect(inputValue.value).toBe('initial');
            expect(wrapper.vm.changed).toBe(false);
        });
    });
});
