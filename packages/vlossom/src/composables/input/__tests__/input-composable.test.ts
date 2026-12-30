import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, nextTick, ref, toRefs, type PropType } from 'vue';
import { getInputProps } from '@/props';
import type { Message, StateMessage } from '@/declaration';
import { createEventRecorder, settle } from '@/test/input-event-recorder';
import { useInput } from './../input-composable';

const EMITS = ['update:modelValue', 'update:changed', 'update:valid', 'change', 'clear'];

const TextInput = defineComponent({
    render: () => null,
    props: {
        ...getInputProps<string>(),
        modelValue: { type: String, default: '' },
        beforeChange: { type: Function as PropType<(...args: any[]) => unknown>, default: null },
        upper: { type: Boolean, default: false },
        initial: { type: String, default: undefined },
    },
    emits: EMITS,
    setup(props, ctx) {
        const { modelValue, beforeChange, upper, initial, id, messages, rules, state, disabled, readonly } =
            toRefs(props);

        function normalize(value: string) {
            const text = value === null || value === undefined ? '' : String(value);
            return upper.value ? text.toUpperCase() : text;
        }

        return useInput<string>(ctx, {
            modelValue,
            normalize,
            normalizeDeps: upper,
            emptyValue: '',
            getInitialValue: () => initial.value ?? modelValue.value,
            beforeChange,
            id,
            disabled,
            readonly,
            messages,
            rules,
            state,
        });
    },
});

const ListInput = defineComponent({
    render: () => null,
    props: {
        ...getInputProps<unknown[]>(),
        modelValue: { type: Array as PropType<unknown[]>, default: () => [] },
        beforeChange: { type: Function as PropType<(...args: any[]) => unknown>, default: null },
    },
    emits: EMITS,
    setup(props, ctx) {
        const { modelValue, beforeChange, rules, disabled } = toRefs(props);

        return useInput<unknown[]>(ctx, {
            modelValue,
            normalize: (value) => (Array.isArray(value) ? value : []),
            emptyValue: () => [],
            beforeChange,
            rules,
            disabled,
        });
    },
});

const required = (v: string) => (v ? '' : 'required');

function mountText(props: Record<string, any> = {}) {
    // mount 중에 emit되는 시점에는 wrapper가 아직 없어서 한 tick 미룬다
    const recorder = createEventRecorder((value) => nextTick(() => wrapper.setProps({ modelValue: value as string })));
    const wrapper = mount(TextInput, { props: { ...recorder.listeners, ...props } });
    return { wrapper, recorder };
}

function deferred<T>() {
    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
}

describe('useInput composable', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('value binding (inputValue, modelValue)', () => {
        it('setValue로 값을 바꾸면 modelValue를 업데이트 할 수 있다', async () => {
            // given
            const { wrapper } = mountText();

            // when
            const committed = wrapper.vm.setValue('test');
            await settle();

            // then
            expect(committed).toBe(true);
            expect(wrapper.vm.inputValue).toBe('test');
            expect(wrapper.props('modelValue')).toBe('test');
            expect(wrapper.vm.changed).toBe(true);
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['test']);
        });

        it('v-model 바인딩이 없어도 setValue로 값이 바뀐다', () => {
            // given
            const wrapper = mount(TextInput);

            // when
            wrapper.vm.setValue('test');

            // then
            expect(wrapper.vm.inputValue).toBe('test');
            expect(wrapper.props('modelValue')).toBe('');
        });

        it('modelValue prop이 변경되면 inputValue가 동기화되고 change 이벤트가 발생하지만 update:modelValue echo는 발생하지 않는다', async () => {
            // given
            const { wrapper } = mountText();

            // when
            await wrapper.setProps({ modelValue: 'test' });

            // then
            expect(wrapper.vm.inputValue).toBe('test');
            expect(wrapper.vm.changed).toBe(true);
            expect(wrapper.emitted('change')).toEqual([['test']]);
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });

        it('외부 값을 정규화한 결과가 내부 값과 같으면 change 없이 부모의 값만 맞춘다', async () => {
            // given
            const { wrapper, recorder } = mountText({ modelValue: 'A', upper: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: 'a' });
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:modelValue', 'A']]);
            expect(wrapper.props('modelValue')).toBe('A');
        });

        it('inputValue는 읽기 전용이다', () => {
            // given
            vi.spyOn(console, 'warn').mockImplementation(() => {});
            let api!: ReturnType<typeof useInput<string>>;
            const Probe = defineComponent({
                render: () => null,
                setup(_, ctx) {
                    api = useInput<string>(ctx, { modelValue: ref('a'), normalize: (v) => v, emptyValue: '' });
                    return {};
                },
            });
            mount(Probe);

            // when
            (api.inputValue as { value: string }).value = 'b';

            // then
            expect(api.inputValue.value).toBe('a');
        });
    });

    describe('commit 파이프라인', () => {
        it('normalize: 정규화한 값을 쓰고 emit한다', () => {
            // given
            const { wrapper, recorder } = mountText({ upper: true });
            recorder.take();

            // when
            wrapper.vm.setValue('abc');

            // then
            expect(wrapper.vm.inputValue).toBe('ABC');
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'ABC'],
                ['update:changed', true],
                ['change', 'ABC'],
            ]);
        });

        it('compare: 정규화한 결과가 내부 값과 같으면 아무것도 하지 않는다', () => {
            // given
            const { wrapper, recorder } = mountText({ modelValue: 'ABC', upper: true });
            recorder.take();

            // when
            const committed = wrapper.vm.setValue('abc');

            // then
            expect(committed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(false);
            expect(recorder.take()).toEqual([]);
        });

        it('compare: watcher의 이전 값이 아니라 내부 값과 비교한다', async () => {
            // given: 부모가 update:modelValue를 반영하지 않아 modelValue('a')와 내부 값('b')이 다르다
            const wrapper = mount(TextInput, { props: { modelValue: 'a' } });
            wrapper.vm.setValue('b');

            // when
            await wrapper.setProps({ modelValue: 'b' });

            // then
            expect(wrapper.emitted('change')).toEqual([['b']]);
        });

        it('notify: update:modelValue, update:valid, update:changed, change 순으로 동기로 emit한다', () => {
            // given
            const { wrapper, recorder } = mountText({ rules: [required] });
            recorder.take();

            // when
            wrapper.vm.setValue('a');

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'a'],
                ['update:valid', true],
                ['update:changed', true],
                ['change', 'a'],
            ]);
        });

        it('같은 tick에 값이 여러 번 바뀌면 그 횟수만큼 emit한다', () => {
            // given
            const { wrapper } = mountText();

            // when
            wrapper.vm.setValue('a');
            wrapper.vm.setValue('ab');

            // then
            expect(wrapper.emitted('update:modelValue')).toEqual([['a'], ['ab']]);
            expect(wrapper.emitted('change')).toEqual([['a'], ['ab']]);
        });

        it('같은 tick에 값을 바꿨다가 되돌려도 부모와 내부 값이 어긋나지 않는다', async () => {
            // given
            const model = ref('a');
            const Parent = defineComponent({
                components: { TextInput },
                setup() {
                    return { model };
                },
                template: '<text-input v-model="model" />',
            });
            const input = mount(Parent).findComponent(TextInput);
            await settle();

            // when
            input.vm.setValue('b');
            input.vm.reset();
            await settle();

            // then
            expect(model.value).toBe('a');
            expect(input.vm.inputValue).toBe('a');
        });

        it('rule은 commit된 값으로 평가된다', () => {
            // given
            const rule = vi.fn(required);
            const { wrapper } = mountText({ rules: [rule] });

            // when
            wrapper.vm.setValue('a');

            // then
            expect(rule).toHaveBeenLastCalledWith('a');
            expect(wrapper.vm.valid).toBe(true);
        });
    });

    describe('초기화', () => {
        it('정규화가 필요 없는 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountText({ modelValue: 'a' });
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', true]]);
        });

        it('정규화가 필요한 초기값으로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { wrapper, recorder } = mountText({ modelValue: 'a', upper: true });
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', 'A'],
                ['change', 'A'],
            ]);
            expect(wrapper.vm.inputValue).toBe('A');
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(false);
        });

        it('초기값 계산을 넘기면 modelValue 대신 그 값으로 시작한다', async () => {
            // given, when
            const { wrapper, recorder } = mountText({ modelValue: '', initial: 'picked' });
            await settle();

            // then
            expect(wrapper.vm.inputValue).toBe('picked');
            expect(wrapper.vm.changed).toBe(false);
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', 'picked'],
                ['change', 'picked'],
            ]);
        });

        it('rule이 없어도 마운트 후 현재 valid 값을 한 번 emit한다', async () => {
            // given, when
            const { wrapper } = mountText();
            await settle();

            // then
            expect(wrapper.emitted('update:valid')).toEqual([[true]]);
        });

        it('초기값이 유효하지 않으면 false를 한 번만 emit한다', async () => {
            // given, when
            const { wrapper } = mountText({ rules: [required] });
            await settle();

            // then
            expect(wrapper.emitted('update:valid')).toEqual([[false]]);
        });

        it('async rule의 결과로 valid가 바뀌면 update:valid를 emit한다', async () => {
            // given, when
            const { wrapper } = mountText({ rules: [(v: string) => Promise.resolve(required(v))] });
            await settle();

            // then
            expect(wrapper.emitted('update:valid')).toEqual([[true], [false]]);
        });
    });

    describe('messages', () => {
        const messages: StateMessage[] = [
            { state: 'info', text: 'info message' },
            { state: 'success', text: 'success message' },
            { state: 'warning', text: 'warning message' },
        ];

        it('messages를 StateMessage[] 형태로 전달할 수 있다', () => {
            // given, when
            const { wrapper } = mountText({ messages });

            // then
            expect(wrapper.vm.computedMessages).toEqual(messages);
        });

        it('messages를 함수로 전달할 수 있다', () => {
            // given, when
            const { wrapper } = mountText({ messages: messages.map((message) => () => message) as Message[] });

            // then
            expect(wrapper.vm.computedMessages).toEqual(messages);
        });

        it('messages를 PromiseLike를 반환하는 함수로도 전달할 수 있다', async () => {
            // given, when
            const { wrapper } = mountText({
                messages: messages.map((message) => () => Promise.resolve(message)) as Message[],
            });
            await settle();

            // then
            expect(wrapper.vm.computedMessages).toEqual(messages);
        });

        it('messages가 바뀌면 바뀐 message를 반영할 수 있다', async () => {
            // given
            const { wrapper } = mountText({ messages });

            // when
            await wrapper.setProps({ messages: [{ state: 'error', text: 'changed message' }] });

            // then
            expect(wrapper.vm.computedMessages).toEqual([{ state: 'error', text: 'changed message' }]);
        });

        it('messages 함수는 commit된 값으로 다시 평가된다', () => {
            // given
            const { wrapper } = mountText({ messages: [(v: string) => ({ state: 'info', text: `value: ${v}` })] });

            // when
            wrapper.vm.setValue('a');

            // then
            expect(wrapper.vm.computedMessages).toEqual([{ state: 'info', text: 'value: a' }]);
        });
    });

    describe('rules', () => {
        it('rule이 설정되었어도 값의 변경이 없다면 message가 없다', () => {
            // given, when
            const { wrapper } = mountText({ rules: [required] });

            // then
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(false);
            expect(wrapper.vm.computedMessages).toHaveLength(0);
        });

        it('값이 유효하면 rule error message가 없다', () => {
            // given
            const { wrapper } = mountText({ rules: [required] });

            // when
            wrapper.vm.setValue('test');

            // then
            expect(wrapper.vm.valid).toBe(true);
            expect(wrapper.vm.changed).toBe(true);
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedMessages).toHaveLength(0);
        });

        it('값이 유효하지 않으면 rule error message가 있다', () => {
            // given
            const { wrapper } = mountText({ rules: [required] });

            // when
            wrapper.vm.setValue('test');
            wrapper.vm.setValue('');

            // then
            expect(wrapper.vm.valid).toBe(false);
            // 초기값('')으로 되돌아왔으므로 changed는 false다.
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedMessages).toEqual([{ state: 'error', text: 'required' }]);
        });

        it('PromiseLike의 rule도 체크할 수 있다', async () => {
            // given
            const { wrapper } = mountText({
                rules: [
                    (v: string) => Promise.resolve(required(v)),
                    (v: string) => Promise.resolve(v === 'test' ? 'must not be test' : ''),
                ],
            });

            // when
            wrapper.vm.setValue('test');
            wrapper.vm.setValue('');
            await settle();

            // then
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedMessages).toEqual([{ state: 'error', text: 'required' }]);
        });

        it('기존 message가 있으면 rule 체크 결과를 error 타입으로 추가한다', () => {
            // given
            const infoMsg: StateMessage = { state: 'info', text: 'info message' };
            const { wrapper } = mountText({ messages: [infoMsg], rules: [required] });

            // when
            wrapper.vm.setValue('test');
            wrapper.vm.setValue('');

            // then
            expect(wrapper.vm.computedMessages).toEqual([infoMsg, { state: 'error', text: 'required' }]);
        });
    });

    describe('showRuleMessages', () => {
        it('외부 modelValue 변경은 검증 메시지를 켠다', async () => {
            // given
            const { wrapper } = mountText({ modelValue: 'a', rules: [required] });

            // when
            await wrapper.setProps({ modelValue: '' });

            // then
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedState).toBe('error');
        });

        it('clear()는 검증 메시지를 끈다', () => {
            // given
            const { wrapper } = mountText({ modelValue: 'a', rules: [required] });
            wrapper.vm.setValue('b');

            // when
            wrapper.vm.clear();

            // then
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(false);
            expect(wrapper.vm.computedMessages).toHaveLength(0);
        });

        it('reset()은 검증 메시지를 끈다', () => {
            // given
            const { wrapper } = mountText({ rules: [required] });
            wrapper.vm.setValue('a');

            // when
            wrapper.vm.reset();

            // then
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(false);
        });
    });

    describe('validate', () => {
        it('validate 함수를 호출하면 변경이 없어도 message가 노출된다', async () => {
            // given
            const { wrapper } = mountText({ rules: [required] });

            // when
            const result = await wrapper.vm.validate();

            // then
            expect(result).toBe(false);
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(wrapper.vm.computedMessages).toEqual([{ state: 'error', text: 'required' }]);
        });

        it('직전에 바뀐 modelValue를 반영한 뒤 검사한다', async () => {
            // given
            const { wrapper } = mountText({ rules: [required] });

            // when
            wrapper.setProps({ modelValue: 'a' });
            const result = await wrapper.vm.validate();

            // then
            expect(result).toBe(true);
        });

        it('진행 중인 async rule이 끝난 뒤의 결과를 반환한다', async () => {
            // given
            const { wrapper } = mountText({ rules: [(v: string) => Promise.resolve(required(v))] });

            // when
            wrapper.vm.setValue('a');
            wrapper.vm.setValue('');
            const result = await wrapper.vm.validate();

            // then
            expect(result).toBe(false);
        });

        describe('shake', () => {
            it('validate를 호출 했을 때 값이 유효하면 shake 값(boolean)에 변화가 없다', async () => {
                // given
                const { wrapper } = mountText({ rules: [required] });
                const oldShake = wrapper.vm.shake;
                wrapper.vm.setValue('test');

                // when
                const result = await wrapper.vm.validate();
                await nextTick();

                // then
                expect(result).toBe(true);
                expect(wrapper.vm.shake).toBe(oldShake);
            });

            it('validate를 호출 했을 때 값이 유효하지 않으면 shake 값(boolean)이 바뀐다', async () => {
                // given
                const { wrapper } = mountText({ rules: [required] });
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
        it('기본 state는 idle이다', () => {
            // given, when
            const { wrapper } = mountText({ rules: [required] });

            // then
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.computedState).toBe('idle');
        });

        it('state가 주입되면 해당 state를 반환한다', () => {
            // given, when
            const { wrapper } = mountText({ rules: [required], state: 'success' });

            // then
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.computedState).toBe('success');
        });

        it('값의 변경이 있어도 valid하다면 주입된 state를 반환한다', () => {
            // given
            const { wrapper } = mountText({ rules: [required], state: 'success' });

            // when
            wrapper.vm.setValue('test');

            // then
            expect(wrapper.vm.changed).toBe(true);
            expect(wrapper.vm.valid).toBe(true);
            expect(wrapper.vm.computedState).toBe('success');
        });

        it('valid하지 않은 값이 입력되면 주입된 state와 관계없이 error state를 반환한다', () => {
            // given
            const { wrapper } = mountText({ rules: [required], state: 'success' });

            // when
            wrapper.vm.setValue('test');
            wrapper.vm.setValue('');

            // then
            expect(wrapper.vm.valid).toBe(false);
            expect(wrapper.vm.computedState).toBe('error');
            expect(wrapper.vm.ariaInvalid).toBe(true);
        });

        it('valid하지 않을 때 validate를 호출하면 변경이 없어도 error state를 반환한다', async () => {
            // given
            const { wrapper } = mountText({ rules: [required], state: 'success' });

            // when
            const result = await wrapper.vm.validate();

            // then
            expect(result).toBe(false);
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.vm.computedState).toBe('error');
        });
    });

    describe('File[] 값', () => {
        // radash isEqual은 own key가 없는 File을 서로 다른 인스턴스끼리도 동등 판정하므로,
        // File을 담은 값이 reference 비교 기반으로 동작하는지 회귀를 가드한다.
        function makeFile(name: string) {
            return new File(['x'], name, { type: 'text/plain' });
        }

        it('같은 길이의 다른 File 배열로 교체하면 change/update:modelValue가 emit된다', () => {
            // given
            const wrapper = mount(ListInput);
            const file1 = makeFile('a.txt');
            const file2 = makeFile('b.txt');

            // when
            wrapper.vm.setValue([file1]);
            wrapper.vm.setValue([file2]);

            // then
            expect(wrapper.emitted('update:modelValue')).toHaveLength(2);
            expect(wrapper.emitted('change')).toHaveLength(2);
            expect(wrapper.emitted('change')?.[1]).toEqual([[file2]]);
        });

        it('multiple: 같은 길이의 다른 File 배열로 교체해도 emit된다', () => {
            // given
            const wrapper = mount(ListInput);
            const [a, b, c, d] = ['a.txt', 'b.txt', 'c.txt', 'd.txt'].map(makeFile);

            // when
            wrapper.vm.setValue([a, b]);
            wrapper.vm.setValue([c, d]);

            // then
            expect(wrapper.emitted('change')).toHaveLength(2);
            expect(wrapper.emitted('change')?.[1]).toEqual([[c, d]]);
        });

        it('동일한 File 인스턴스 배열을 다시 넣으면 emit되지 않는다', () => {
            // given
            const wrapper = mount(ListInput);
            const file1 = makeFile('a.txt');

            // when
            wrapper.vm.setValue([file1]);
            const committed = wrapper.vm.setValue([file1]);

            // then
            expect(committed).toBe(false);
            expect(wrapper.emitted('change')).toHaveLength(1);
        });
    });

    describe('배열 값', () => {
        function mountWithArrayModel(initial: unknown[] = []) {
            const model = ref<unknown[]>(initial);
            const notEmpty = (v: unknown[]) => (v.length > 0 ? '' : 'required');
            const Parent = defineComponent({
                components: { ListInput },
                setup() {
                    return { model, rules: [notEmpty] };
                },
                template: '<list-input v-model="model" :rules />',
            });
            const wrapper = mount(Parent);
            return { model, input: wrapper.findComponent(ListInput) };
        }

        it('부모가 배열에 push하면 값이 반영되고 rules가 다시 돌며 change를 emit한다', async () => {
            // given
            const { model, input } = mountWithArrayModel();
            await settle();

            // when
            model.value.push('A');
            await settle();

            // then
            expect(input.vm.inputValue).toEqual(['A']);
            expect(input.vm.valid).toBe(true);
            expect(input.emitted('change')).toEqual([[['A']]]);
            expect(input.emitted('update:modelValue')).toBeUndefined();
        });

        it('부모가 splice나 인덱스 교체를 해도 값이 반영된다', async () => {
            // given
            const { model, input } = mountWithArrayModel(['A', 'B']);
            await settle();

            // when
            model.value[0] = 'C';
            await settle();
            model.value.splice(1, 1);
            await settle();

            // then
            expect(input.vm.inputValue).toEqual(['C']);
            expect(input.emitted('change')).toEqual([[['C', 'B']], [['C']]]);
        });

        it('받은 배열과 내부 값은 같은 배열을 공유하지 않는다', async () => {
            // given
            const { model, input } = mountWithArrayModel(['A']);
            await settle();

            // then
            expect(input.vm.inputValue).toEqual(['A']);
            expect(input.vm.inputValue).not.toBe(model.value);

            // when
            model.value = ['B'];
            await settle();

            // then
            expect(input.vm.inputValue).toEqual(['B']);
            expect(input.vm.inputValue).not.toBe(model.value);
        });

        it('emit한 배열과 내부 값은 같은 배열을 공유하지 않는다', () => {
            // given
            const wrapper = mount(ListInput);
            const next = ['A'];

            // when
            wrapper.vm.setValue(next);
            const emitted = wrapper.emitted('update:modelValue')?.[0][0] as unknown[];
            emitted.push('B');
            next.push('C');

            // then
            expect(wrapper.vm.inputValue).toEqual(['A']);
        });

        it('clear 핸들러가 payload 배열을 바꿔도 값 변경 이벤트가 누락되지 않는다', () => {
            // given
            const onClear = vi.fn((value: unknown[]) => value.splice(0));
            const wrapper = mount(ListInput, { props: { modelValue: ['A'], onClear } });

            // when
            wrapper.vm.clear();

            // then
            expect(onClear).toHaveBeenCalledTimes(1);
            expect(wrapper.vm.inputValue).toEqual([]);
            expect(wrapper.emitted('update:modelValue')).toEqual([[[]]]);
            expect(wrapper.emitted('change')).toEqual([[[]]]);
        });

        it('beforeChange가 from 배열을 바꾸고 거부해도 내부 값은 그대로다', () => {
            // given
            const beforeChange = vi.fn((from: unknown[]) => {
                from.push('X');
                return false;
            });
            const wrapper = mount(ListInput, { props: { modelValue: ['A'], beforeChange } });

            // when
            wrapper.vm.setValue(['B']);

            // then
            expect(beforeChange).toHaveBeenCalledTimes(1);
            expect(wrapper.vm.inputValue).toEqual(['A']);
        });

        it('배열의 원소는 참조를 유지한다', () => {
            // given
            const wrapper = mount(ListInput);
            const item = { id: 1 };

            // when
            wrapper.vm.setValue([item]);

            // then
            expect((wrapper.vm.inputValue as unknown[])[0]).toBe(item);
            expect((wrapper.emitted('update:modelValue')?.[0][0] as unknown[])[0]).toBe(item);
        });

        it('reset()은 내부 값을 바꾼 뒤에도 처음의 배열로 되돌린다', async () => {
            // given
            const { model, input } = mountWithArrayModel(['A']);
            await settle();
            model.value.push('B');
            await settle();

            // when
            input.vm.reset();
            await settle();

            // then
            expect(input.vm.inputValue).toEqual(['A']);
            expect(model.value).toEqual(['A']);
            expect(input.vm.changed).toBe(false);
        });
    });

    describe('setValue와 beforeChange', () => {
        it('beforeChange가 없으면 setValue 호출부터 emit까지 동기다', () => {
            // given
            const { wrapper } = mountText();

            // when
            const committed = wrapper.vm.setValue('a');

            // then
            expect(committed).toBe(true);
            expect(wrapper.emitted('change')).toEqual([['a']]);
        });

        it('beforeChange에 from, to, optionValue 인자가 전달된다', () => {
            // given
            const beforeChange = vi.fn(() => true);
            const { wrapper } = mountText({ modelValue: 'a', upper: true, beforeChange });

            // when
            wrapper.vm.setValue('b', { optionValue: 'option' });

            // then
            expect(beforeChange).toHaveBeenCalledWith('A', 'B', 'option');
        });

        it('sync beforeChange가 true를 반환하면 동기로 commit한다', () => {
            // given
            const { wrapper } = mountText({ beforeChange: () => true });

            // when
            const committed = wrapper.vm.setValue('a');

            // then
            expect(committed).toBe(true);
            expect(wrapper.vm.inputValue).toBe('a');
        });

        it('sync beforeChange가 false를 반환하면 값이 바뀌지 않는다', () => {
            // given
            const { wrapper, recorder } = mountText({ beforeChange: () => false });
            recorder.take();

            // when
            const committed = wrapper.vm.setValue('a');

            // then
            expect(committed).toBe(false);
            expect(wrapper.vm.inputValue).toBe('');
            expect(wrapper.vm.showRuleMessages).toBe(false);
            expect(recorder.take()).toEqual([]);
        });

        it('async beforeChange가 true로 끝나면 그때 commit한다', async () => {
            // given
            const gate = deferred<boolean>();
            const { wrapper } = mountText({ beforeChange: () => gate.promise });

            // when
            const committed = wrapper.vm.setValue('a');

            // then
            expect(committed).toBeInstanceOf(Promise);
            expect(wrapper.vm.inputValue).toBe('');

            // when
            gate.resolve(true);

            // then
            expect(await committed).toBe(true);
            expect(wrapper.vm.inputValue).toBe('a');
            expect(wrapper.vm.showRuleMessages).toBe(true);
        });

        it('async beforeChange가 false로 끝나면 값이 바뀌지 않는다', async () => {
            // given
            const { wrapper } = mountText({ beforeChange: () => Promise.resolve(false) });

            // when
            const committed = await wrapper.vm.setValue('a');

            // then
            expect(committed).toBe(false);
            expect(wrapper.vm.inputValue).toBe('');
            expect(wrapper.emitted('change')).toBeUndefined();
        });

        it('async beforeChange가 reject되면 값이 바뀌지 않고 처리되지 않은 rejection도 생기지 않는다', async () => {
            // given
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
            const { wrapper } = mountText({ beforeChange: () => Promise.reject(new Error('failed')) });

            // when
            const committed = await wrapper.vm.setValue('a');

            // then
            expect(committed).toBe(false);
            expect(wrapper.vm.inputValue).toBe('');
            expect(errorSpy).toHaveBeenCalled();
        });

        it('정규화한 결과가 현재 값과 같으면 beforeChange를 부르지 않는다', () => {
            // given
            const beforeChange = vi.fn(() => true);
            const { wrapper } = mountText({ modelValue: 'A', upper: true, beforeChange });

            // when
            wrapper.vm.setValue('a');

            // then
            expect(beforeChange).not.toHaveBeenCalled();
        });

        it('동시에 들어온 제안은 각각 guard를 통과한 시점의 최신 값에 적용된다', async () => {
            // given
            const gates: Record<string, ReturnType<typeof deferred<boolean>>> = { A: deferred(), B: deferred() };
            const beforeChange = (_from: unknown, _to: unknown, optionValue: string) => gates[optionValue].promise;
            const wrapper = mount(ListInput, { props: { beforeChange } });
            const add = (item: string) =>
                wrapper.vm.setValue((current) => [...current, item], { optionValue: item }) as Promise<boolean>;

            // when
            const first = add('A');
            const second = add('B');
            gates.B.resolve(true);
            await second;
            gates.A.resolve(true);
            await first;

            // then
            expect(wrapper.vm.inputValue).toEqual(['B', 'A']);
            expect(wrapper.emitted('change')).toEqual([[['B']], [['B', 'A']]]);
        });

        it('guard를 기다리는 동안 unmount되면 제안을 버린다', async () => {
            // given
            const gate = deferred<boolean>();
            const { wrapper } = mountText({ beforeChange: () => gate.promise });

            // when
            const committed = wrapper.vm.setValue('a');
            wrapper.unmount();
            gate.resolve(true);

            // then
            expect(await committed).toBe(false);
            expect(wrapper.emitted('change')).toBeUndefined();
        });

        it.each(['disabled', 'readonly'])('guard를 기다리는 동안 %s가 되면 제안을 버린다', async (prop) => {
            // given
            const gate = deferred<boolean>();
            const { wrapper } = mountText({ beforeChange: () => gate.promise });

            // when
            const committed = wrapper.vm.setValue('a');
            await wrapper.setProps({ [prop]: true } as Record<string, any>);
            gate.resolve(true);

            // then
            expect(await committed).toBe(false);
            expect(wrapper.vm.inputValue).toBe('');
        });

        it.each(['disabled', 'readonly'])('%s이면 setValue가 값을 바꾸지 않는다', (prop) => {
            // given
            const { wrapper } = mountText({ [prop]: true });

            // when
            const committed = wrapper.vm.setValue('a');

            // then
            expect(committed).toBe(false);
            expect(wrapper.vm.inputValue).toBe('');
        });

        it('clear(), reset(), 외부 modelValue 변경은 beforeChange를 거치지 않는다', async () => {
            // given
            const beforeChange = vi.fn(() => false);
            const { wrapper } = mountText({ modelValue: 'a', beforeChange });

            // when
            await wrapper.setProps({ modelValue: 'b' });
            wrapper.vm.clear();
            wrapper.vm.reset();

            // then
            expect(beforeChange).not.toHaveBeenCalled();
            expect(wrapper.emitted('change')).toEqual([['b'], [''], ['a']]);
        });
    });

    describe('clear', () => {
        it('clear()는 clear를 이전 값과 함께 먼저 emit한 뒤 빈 값으로 commit한다', async () => {
            // given
            const { wrapper, recorder } = mountText({ modelValue: 'test' });
            await settle();
            recorder.take();

            // when
            wrapper.vm.clear();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', 'test'],
                ['update:modelValue', ''],
                ['update:changed', true],
                ['change', ''],
            ]);
            expect(wrapper.vm.inputValue).toBe('');
            expect(wrapper.props('modelValue')).toBe('');
        });

        it('값이 이미 비어 있어도 onClear를 호출하고, reset()에서는 호출하지 않는다', () => {
            // given
            const onClear = vi.fn();
            const wrapper = mount(
                defineComponent({
                    setup: (_, { emit }) =>
                        useInput({ emit }, { modelValue: ref(''), normalize: (v) => v, emptyValue: '', onClear }),
                    render: () => null,
                }),
            );

            // when
            wrapper.vm.reset();
            wrapper.vm.clear();

            // then
            expect(onClear).toHaveBeenCalledTimes(1);
        });

        it('이미 비어 있어도 clear 이벤트를 emit한다', () => {
            // given
            const { wrapper } = mountText();

            // when
            wrapper.vm.clear();

            // then
            expect(wrapper.emitted('clear')).toEqual([['']]);
            expect(wrapper.emitted('change')).toBeUndefined();
        });

        it('값을 바꿨다가 clear하면 초기값과 같아져 changed가 false가 된다', () => {
            // given
            const { wrapper } = mountText();
            wrapper.vm.setValue('test');

            // when
            wrapper.vm.clear();

            // then
            expect(wrapper.vm.changed).toBe(false);
        });

        it('초기값이 있는 입력을 clear하면 기준값과 달라지므로 changed가 true가 된다', () => {
            // given
            const { wrapper } = mountText({ modelValue: 'initial' });

            // when
            wrapper.vm.clear();

            // then
            expect(wrapper.vm.inputValue).toBe('');
            expect(wrapper.vm.changed).toBe(true);
        });

        it('clearByUser()는 beforeChange를 통과하면 clear()와 같이 동작한다', () => {
            // given
            const beforeChange = vi.fn(() => true);
            const { wrapper } = mountText({ modelValue: 'test', beforeChange });

            // when
            const cleared = wrapper.vm.clearByUser();

            // then
            expect(cleared).toBe(true);
            expect(beforeChange).toHaveBeenCalledWith('test', '', undefined);
            expect(wrapper.emitted('clear')).toEqual([['test']]);
            expect(wrapper.vm.inputValue).toBe('');
            expect(wrapper.vm.showRuleMessages).toBe(false);
        });

        it('clearByUser()는 beforeChange가 거부하면 아무것도 하지 않는다', async () => {
            // given
            const { wrapper } = mountText({ modelValue: 'test', beforeChange: () => Promise.resolve(false) });

            // when
            const cleared = await wrapper.vm.clearByUser();

            // then
            expect(cleared).toBe(false);
            expect(wrapper.emitted('clear')).toBeUndefined();
            expect(wrapper.vm.inputValue).toBe('test');
        });
    });

    describe('normalizeDeps', () => {
        it('내용이 바뀌면 beforeChange 없이 현재 값을 다시 정규화하고 메시지를 켠다', async () => {
            // given
            const beforeChange = vi.fn(() => false);
            const { wrapper, recorder } = mountText({ modelValue: 'test', beforeChange });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ upper: true });

            // then
            expect(beforeChange).not.toHaveBeenCalled();
            expect(wrapper.vm.showRuleMessages).toBe(true);
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'TEST'],
                ['update:changed', true],
                ['change', 'TEST'],
            ]);
        });

        it('정규화 결과가 현재 값과 같으면 값 이벤트와 메시지 표시 없이 rule만 다시 평가한다', async () => {
            // given
            let allowed = false;
            const { wrapper, recorder } = mountText({
                modelValue: 'TEST',
                rules: [() => (allowed ? '' : 'not allowed')],
            });
            await settle();
            recorder.take();
            allowed = true;

            // when
            await wrapper.setProps({ upper: true });

            // then
            expect(wrapper.vm.showRuleMessages).toBe(false);
            expect(recorder.take()).toEqual([['update:valid', true]]);
        });

        it('참조만 바뀌고 내용이 같으면 다시 평가하지 않는다', async () => {
            // given
            const rule = vi.fn(() => '');
            const deps = ref(['a']);
            mount(
                defineComponent({
                    render: () => null,
                    setup: () =>
                        useInput(
                            { emit: () => {} },
                            {
                                modelValue: ref(''),
                                emptyValue: '',
                                normalizeDeps: deps,
                                rules: ref([rule]),
                            },
                        ),
                }),
            );
            rule.mockClear();

            // when
            deps.value = ['a'];
            await nextTick();
            expect(rule).not.toHaveBeenCalled();
            deps.value = ['a', 'b'];
            await nextTick();

            // then
            expect(rule).toHaveBeenCalledOnce();
        });
    });

    describe('정규화하면 내부 값과 같아지는 외부 값', () => {
        it('change 없이 정규화된 값을 부모에 돌려준다', async () => {
            // given
            const { wrapper, recorder } = mountText({ modelValue: 'TEST', upper: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: 'test' });
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:modelValue', 'TEST']]);
            expect(wrapper.props('modelValue')).toBe('TEST');
        });
    });

    describe('changed', () => {
        it('값을 바꿨다가 초기값으로 되돌리면 changed가 false가 된다', () => {
            // given
            const { wrapper } = mountText();

            // when
            wrapper.vm.setValue('test');

            // then
            expect(wrapper.vm.changed).toBe(true);

            // when
            wrapper.vm.setValue('');

            // then
            expect(wrapper.vm.changed).toBe(false);
            expect(wrapper.emitted('update:changed')).toEqual([[true], [false]]);
        });
    });

    describe('reset', () => {
        it('reset 함수를 호출하면 기준값으로 되돌아가 changed가 false가 된다', async () => {
            // given
            const { wrapper } = mountText({ modelValue: 'initial' });
            wrapper.vm.setValue('changed');
            expect(wrapper.vm.changed).toBe(true);

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(wrapper.vm.inputValue).toBe('initial');
            expect(wrapper.props('modelValue')).toBe('initial');
            expect(wrapper.vm.changed).toBe(false);
        });

        it('clear와 달리 reset은 빈 값이 아니라 기준값으로 되돌린다', () => {
            // given
            const { wrapper } = mountText({ modelValue: 'initial' });
            wrapper.vm.clear();
            expect(wrapper.vm.inputValue).toBe('');

            // when
            wrapper.vm.reset();

            // then
            expect(wrapper.vm.inputValue).toBe('initial');
            expect(wrapper.vm.changed).toBe(false);
        });
    });
});
