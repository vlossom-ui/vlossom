import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';

import VsCheckboxSet from './../VsCheckboxSet.vue';

describe('VsCheckboxSet', () => {
    describe('loading', () => {
        it('loading이면 checkbox 대신 skeleton을 보여 주고, 끝나면 checkbox를 보여 준다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, { props: { options: ['A', 'B'], modelValue: ['A'], loading: true } });
            const container = wrapper.find('.vs-checkbox-set');

            // then
            expect(container.findAll('.vs-skeleton')).toHaveLength(1);
            expect(container.find('input[type="checkbox"]').exists()).toBe(false);
            expect(container.attributes('aria-busy')).toBe('true');

            // when
            await wrapper.setProps({ loading: false });

            // then
            expect(container.find('.vs-skeleton').exists()).toBe(false);
            expect(container.findAll('input[type="checkbox"]')).toHaveLength(2);
            expect(container.attributes('aria-busy')).toBeUndefined();
            expect(wrapper.props('modelValue')).toEqual(['A']);
        });
    });

    describe('비동기 options', () => {
        it('options가 비어 있으면 초기값을 정리하지 않고, options가 들어오면 없는 값만 제거한다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: [],
                    modelValue: ['A', 'B'],
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            await nextTick();
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(warnSpy).not.toHaveBeenCalled();

            // when
            await wrapper.setProps({ options: ['A', 'C', 'D'] });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual(['A']);
            warnSpy.mockRestore();
        });

        it('options를 불러오는 중에는 options에 있는 값만 세어 검증한다', async () => {
            // given
            vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: [],
                    required: true,
                    modelValue: ['A', 'B'],
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            await nextTick();

            // then
            expect(await wrapper.vm.validate()).toBe(false);

            // when
            await wrapper.setProps({ options: ['A', 'C', 'D'] });
            await nextTick();

            // then
            expect(await wrapper.vm.validate()).toBe(true);
            vi.restoreAllMocks();
        });
    });

    describe('v-model', () => {
        it('modelValue를 바꿔서 체크박스 세트 값을 업데이트할 수 있다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: [],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: ['A', 'B'] });

            // then
            expect(wrapper.props('modelValue')).toEqual(['A', 'B']);
            const checkboxes = wrapper.findAllComponents({ name: 'VsCheckbox' });
            const checkboxStates = checkboxes.map((checkbox) => checkbox.vm.isChecked);
            expect(checkboxStates).toEqual([true, true, false]);
        });

        it('modelValue가 빈 배열이면 아무것도 선택되지 않는다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: [],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
            const checkboxes = wrapper.findAllComponents({ name: 'VsCheckbox' });
            const checkboxStates = checkboxes.map((checkbox) => checkbox.vm.isChecked);
            expect(checkboxStates).toEqual([false, false, false]);
        });
    });

    describe('options', () => {
        it('문자열 배열 옵션을 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['Apple', 'Banana', 'Orange'],
                    modelValue: [],
                },
            });

            // then
            const checkboxes = wrapper.findAllComponents({ name: 'VsCheckbox' });
            expect(checkboxes).toHaveLength(3);
        });

        it('객체 배열 옵션을 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: [
                        { id: 1, name: 'Apple' },
                        { id: 2, name: 'Banana' },
                    ],
                    optionLabel: 'name',
                    optionValue: 'id',
                    modelValue: [],
                },
            });

            // then
            const checkboxes = wrapper.findAllComponents({ name: 'VsCheckbox' });
            expect(checkboxes).toHaveLength(2);
            expect(wrapper.vm.getOptionLabel(wrapper.vm.options[0])).toBe('Apple');
            expect(wrapper.vm.getOptionValue(wrapper.vm.options[0])).toBe(1);
        });
    });

    describe('optionDisabled', () => {
        it('true를 반환한 옵션만 비활성화된다', () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: [],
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
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B'],
                    modelValue: [],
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
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: [],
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
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: [],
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
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: [],
                    required: true,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.vm.validate();
            await nextTick();

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('Required');
        });

        it('min 검증이 가능하다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A'],
                    min: 2,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.vm.validate();
            await nextTick();

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('Min number of items');
        });

        it('max 검증이 가능하다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A', 'B', 'C'],
                    max: 2,
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.vm.validate();
            await nextTick();

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('Max number of items');
        });
    });

    describe('validate', () => {
        it('valid할 때 validate 함수를 호출하면 true를 반환한다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A'],
                    required: true,
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });

        it('invalid할 때 validate 함수를 호출하면 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: [],
                    required: true,
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });
    });

    describe('clear', () => {
        it('clear 함수를 호출하면 모든 선택이 해제된다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A', 'B'],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
            expect(wrapper.emitted('clear')?.[0]).toEqual([['A', 'B']]);
        });
    });

    describe('before change', () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('beforeChange 함수에 from, to, option 인자가 전달된다', async () => {
            // given
            const beforeChange = vi.fn().mockResolvedValue(true);
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    modelValue: ['A'],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B', 'C'],
                    beforeChange,
                },
            });

            // when
            await wrapper.findAll('input[type="checkbox"]')[1].trigger('click');

            // then
            expect(beforeChange).toHaveBeenCalledWith(['A'], ['A', 'B'], 'B');
        });

        it('beforeChange 함수가 Promise<true>를 리턴하면 값이 업데이트 된다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    modelValue: ['A'],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B', 'C'],
                    beforeChange: () => Promise.resolve(true),
                },
            });

            // when
            await wrapper.findAll('input[type="checkbox"]')[1].trigger('click');

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toHaveLength(1);
            expect(updateModelValueEvent?.[0]).toEqual([['A', 'B']]);
        });

        it('beforeChange 함수가 Promise<false>를 리턴하면 값이 업데이트 되지 않는다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    modelValue: ['A'],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B', 'C'],
                    beforeChange: () => Promise.resolve(false),
                },
            });

            // when
            await wrapper.findAll('input[type="checkbox"]')[1].trigger('click');

            // then
            const updateModelValueEvent = wrapper.emitted('update:modelValue');
            expect(updateModelValueEvent).toBeUndefined();
        });
    });

    describe('invalid modelValue warning', () => {
        it('options에 없는 초기 modelValue가 있으면 경고가 출력된다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A', 'X', 'Y'],
                },
            });
            await nextTick();

            // then
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('not in options'));
            warnSpy.mockRestore();
        });

        it('options에 있는 유효한 초기 modelValue를 설정하면 경고가 출력되지 않는다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A', 'B'],
                },
            });
            await nextTick();

            // then
            expect(warnSpy).not.toHaveBeenCalled();
            warnSpy.mockRestore();
        });

        it('프로그래매틱하게 options에 없는 값이 포함된 배열로 변경하면 경고가 출력된다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A'],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: ['A', 'X', 'Y'] });
            await nextTick();

            // then
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('not in options'));
            warnSpy.mockRestore();
        });

        it('options에 없는 초기 modelValue가 포함되면 유효한 값만 남도록 리셋된다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A', 'X', 'Y'],
                    'onUpdate:modelValue': (e) => nextTick(() => wrapper.setProps({ modelValue: e })),
                },
            });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['A']]);
        });

        it('프로그래매틱하게 options에 없는 값이 포함된 배열로 변경하면 유효한 값만 남도록 리셋된다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A'],
                    'onUpdate:modelValue': (e) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: ['A', 'X', 'Y'] });
            await nextTick();

            // then
            const events = wrapper.emitted('update:modelValue');
            expect(events?.[events.length - 1]).toEqual([['A']]);
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        function mountRecorded(modelValue: unknown) {
            const recorder = createEventRecorder((value) =>
                nextTick(() => wrapper.setProps({ modelValue: value as string[] })),
            );
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    modelValue: modelValue as string[],
                    options: ['A', 'B', 'C'],
                    required: true,
                    ...recorder.listeners,
                },
            });
            return { wrapper, recorder };
        }

        beforeEach(() => {
            vi.spyOn(console, 'warn').mockImplementation(() => {});
        });

        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('정규화가 필요 없는 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded(['A']);
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', true]]);
        });

        it('options에 없는 값으로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded(['A', 'X']);
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', ['A']],
                ['change', ['A']],
            ]);
        });

        it('null로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded(null);
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', []],
                ['change', []],
            ]);
        });

        it('사용자가 클릭하면 update:modelValue, update:changed, change 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A']);
            await settle();
            recorder.take();

            // when
            await wrapper.findAll('input[type="checkbox"]')[1].trigger('click');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', ['A', 'B']],
                ['update:changed', true],
                ['change', ['A', 'B']],
            ]);
        });

        it('외부에서 정규화가 필요 없는 modelValue가 들어오면 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A']);
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: ['A', 'B'] });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:changed', true],
                ['change', ['A', 'B']],
            ]);
        });

        it('외부에서 options에 없는 값이 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A', 'B']);
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: ['A', 'X'] });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', ['A']],
                ['update:changed', true],
                ['change', ['A']],
            ]);
        });

        it('clear()는 clear를 먼저 emit한 뒤 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A']);
            await settle();
            recorder.take();

            // when
            wrapper.vm.clear();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', ['A']],
                ['update:modelValue', []],
                ['update:valid', false],
                ['update:changed', true],
                ['change', []],
            ]);
        });

        it('reset()은 초기값으로 되돌리며 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A']);
            await settle();
            await wrapper.findAll('input[type="checkbox"]')[1].trigger('click');
            await settle();
            recorder.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', ['A']],
                ['update:changed', false],
                ['change', ['A']],
            ]);
        });

        it('validate()는 이벤트를 emit하지 않는다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded([]);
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
                    components: { VsCheckboxSet },
                    setup() {
                        const value = ref<any>([]);
                        const beforeChange = () => Promise.resolve(true);
                        const onChange = () => seen.push(new FormData(document.querySelector('form')!).getAll('f'));
                        return { value, beforeChange, onChange };
                    },
                    template: `
                        <form>
                            <VsCheckboxSet v-model="value" name="f" :options="['A', 'B']" :before-change="beforeChange" @change="onChange" />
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
        function mountWithDeferredBeforeChange() {
            const resolvers: Record<string, (ok: boolean) => void> = {};
            const beforeChange = (_from: unknown, _to: unknown, optionValue: string) =>
                new Promise<boolean>((resolve) => {
                    resolvers[optionValue] = resolve;
                });
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    modelValue: [],
                    'onUpdate:modelValue': (e: string[]) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B'],
                    beforeChange,
                },
            });
            return { wrapper, resolvers };
        }

        async function selectBothAndResolve(order: [string, string]) {
            const { wrapper, resolvers } = mountWithDeferredBeforeChange();
            const inputs = wrapper.findAll('input[type="checkbox"]');
            await inputs[0].trigger('click');
            await inputs[1].trigger('click');
            resolvers[order[0]]!(true);
            await settle();
            resolvers[order[1]]!(true);
            await settle();
            return wrapper;
        }

        it('A, B를 연달아 선택하고 A, B 순으로 확정되면 앞선 선택이 유지된다', async () => {
            // given, when
            const wrapper = await selectBothAndResolve(['A', 'B']);

            // then
            expect(wrapper.props('modelValue')).toEqual(['A', 'B']);
        });

        it('A, B를 연달아 선택하고 B, A 순으로 확정되면 앞선 선택이 유지된다', async () => {
            // given, when
            const wrapper = await selectBothAndResolve(['B', 'A']);

            // then
            expect(wrapper.props('modelValue')).toEqual(expect.arrayContaining(['A', 'B']));
            expect(wrapper.props('modelValue')).toHaveLength(2);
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

        it('선택된 option마다 같은 name으로 FormData에 들어간다', async () => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    name: 'fruits',
                    modelValue: ['A'],
                    'onUpdate:modelValue': (e: string[]) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B', 'C'],
                },
                attachTo: form,
            });

            // when
            await wrapper.findAll('input[type="checkbox"]')[2].trigger('click');
            await settle();

            // then
            expect(getFormEntries(form)).toEqual([
                ['fruits', 'A'],
                ['fruits', 'C'],
            ]);
            wrapper.unmount();
        });

        it.each([
            ['없음', undefined],
            ['async 승인', () => Promise.resolve(true)],
        ])('change에서 clear하면 자식도 해제되어 제출되지 않는다 (beforeChange: %s)', async (_, beforeChange) => {
            // given
            const wrapper = mount(VsCheckboxSet, {
                props: {
                    name: 'fruit',
                    options: ['A', 'B'],
                    modelValue: [],
                    beforeChange,
                    onChange: () => wrapper.vm.clear(),
                },
                attachTo: form,
            });

            // when
            await wrapper.find('input').trigger('click');
            await settle();

            // then
            expect(wrapper.vm.inputValue).toEqual([]);
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });

        it('disabled이면 FormData에서 빠진다', async () => {
            // given, when
            const wrapper = mount(VsCheckboxSet, {
                props: { name: 'fruits', modelValue: ['A', 'B'], options: ['A', 'B', 'C'], disabled: true },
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
                    return h(VsCheckboxSet, {
                        options: ['A', 'B'],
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

        // mount와 change 때 options 정리로 내부 값이 부모 배열의 복사본이 되어 in-place 변경도 감지된다
        it('부모 배열에 push하면 화면이 체크되고 rules가 다시 돌며 change를 emit한다', async () => {
            // given
            const { wrapper, events } = mountWithParentArray();
            await settle();
            events.splice(0);

            // when
            wrapper.vm.selected.push('A');
            await settle();
            wrapper.vm.selected.push('B');
            await settle();

            // then
            const checkedStates = wrapper
                .findAll('input[type="checkbox"]')
                .map((input) => (input.element as HTMLInputElement).checked);
            expect(checkedStates).toEqual([true, true]);
            expect(events).toEqual([
                ['update:valid', true],
                ['change', ['A']],
                ['change', ['A', 'B']],
            ]);
        });
    });
});
