import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, nextTick, ref } from 'vue';

import VsSelectButton from './../VsSelectButton.vue';
import VsForm from '@/components/vs-form/VsForm.vue';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';
import { DEFAULT_MESSAGES } from '@/declaration';

describe('VsSelectButton', () => {
    describe('loading', () => {
        it('loading이면 옵션 개수만큼 skeleton을 보여 주고, 끝나면 옵션을 보여 준다', async () => {
            // given
            const wrapper = mount(VsSelectButton, { props: { options: ['A', 'B'], modelValue: 'A', loading: true } });
            const container = wrapper.find('.vs-select-button');

            // then
            expect(container.findAll('.vs-skeleton')).toHaveLength(2);
            expect(container.find('.vs-select-button-item').exists()).toBe(false);
            expect(container.attributes('aria-busy')).toBe('true');

            // when
            await wrapper.setProps({ loading: false });

            // then
            expect(container.find('.vs-skeleton').exists()).toBe(false);
            expect(container.findAll('.vs-select-button-item')).toHaveLength(2);
            expect(container.attributes('aria-busy')).toBeUndefined();
        });
    });

    describe('single selection', () => {
        it('옵션을 클릭하면 선택된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: null,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');

            // when
            (inputs[1].element as HTMLInputElement).checked = true;
            await inputs[1].trigger('change');

            // then
            expect(wrapper.props('modelValue')).toBe('B');
            expect((inputs[1].element as HTMLInputElement).checked).toBe(true);
        });

        it('allowEmpty가 false면 선택된 옵션을 다시 클릭해도 값이 바뀌지 않는다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.findAll('.vs-select-button-item input')[0].trigger('click');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.props('modelValue')).toBe('A');
        });

        it('allowEmpty가 true면 선택된 옵션을 다시 클릭하면 값이 null이 된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    allowEmpty: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.findAll('.vs-select-button-item input')[0].trigger('click');

            // then
            expect(wrapper.props('modelValue')).toBe(null);
            expect(wrapper.emitted('clear')?.[0]).toEqual(['A']);
        });

        it('그룹은 role="radiogroup"을, 각 옵션은 네이티브 input[type=radio]를 쓴다', () => {
            // given
            const wrapper = mount(VsSelectButton, { props: { options: ['A', 'B'], modelValue: 'A' } });

            // then
            expect(wrapper.find('.vs-select-button-group').attributes('role')).toBe('radiogroup');
            const inputs = wrapper.findAll('.vs-select-button-item input');
            expect(inputs[0].attributes('type')).toBe('radio');
            expect((inputs[0].element as HTMLInputElement).checked).toBe(true);
            expect((inputs[1].element as HTMLInputElement).checked).toBe(false);
        });

        it('같은 name을 공유해 네이티브 radio 그룹을 이루고, roving tabindex로 Tab 정지점이 하나다', () => {
            // given
            const wrapper = mount(VsSelectButton, { props: { options: ['A', 'B', 'C'], modelValue: 'B' } });

            // then
            const inputs = wrapper.findAll('.vs-select-button-item input');
            const names = inputs.map((input) => input.attributes('name'));
            expect(new Set(names).size).toBe(1);
            expect(inputs.map((input) => input.attributes('tabindex'))).toEqual(['-1', '0', '-1']);
        });

        it('beforeChange가 거부되면 네이티브가 바꾼 checked 상태를 실제 선택값으로 되돌린다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B', 'C'],
                    beforeChange: () => Promise.resolve(false),
                },
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');

            // when
            (inputs[1].element as HTMLInputElement).checked = true;
            await inputs[1].trigger('change');
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('A');
            expect((inputs[0].element as HTMLInputElement).checked).toBe(true);
            expect((inputs[1].element as HTMLInputElement).checked).toBe(false);
        });
    });

    describe('multiple selection', () => {
        it('클릭마다 하나의 옵션을 토글한다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: ['A'],
                    multiple: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');

            // when
            (inputs[1].element as HTMLInputElement).checked = true;
            await inputs[1].trigger('change');

            // then
            expect(wrapper.props('modelValue')).toEqual(['A', 'B']);

            // when
            (inputs[0].element as HTMLInputElement).checked = false;
            await inputs[0].trigger('change');

            // then
            expect(wrapper.props('modelValue')).toEqual(['B']);
        });

        it('그룹은 role="group"을, 각 옵션은 네이티브 input[type=checkbox]를 쓴다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B'], modelValue: ['A'], multiple: true },
            });

            // then
            expect(wrapper.find('.vs-select-button-group').attributes('role')).toBe('group');
            const inputs = wrapper.findAll('.vs-select-button-item input');
            expect(inputs[0].attributes('type')).toBe('checkbox');
            expect((inputs[0].element as HTMLInputElement).checked).toBe(true);
            expect((inputs[1].element as HTMLInputElement).checked).toBe(false);
        });

        it('allowEmpty는 multiple에서 효과가 없고 각 클릭은 토글이다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: ['A'],
                    multiple: true,
                    allowEmpty: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            const input = wrapper.findAll('.vs-select-button-item input')[0];

            // when
            (input.element as HTMLInputElement).checked = false;
            await input.trigger('change');

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
        });
    });

    describe('optionDisabled', () => {
        it('true를 반환한 옵션만 비활성화된다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: null,
                    optionDisabled: (option: string) => option === 'B',
                },
            });

            // then
            const inputs = wrapper.findAll('.vs-select-button-item input');
            expect(inputs[0].attributes('disabled')).toBeUndefined();
            expect(inputs[1].attributes('disabled')).toBeDefined();
            expect(inputs[2].attributes('disabled')).toBeUndefined();
        });

        it('비활성화된 옵션만 vs-disabled 클래스를 받아 선택되지 않은 옵션과 구분된다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: null,
                    optionDisabled: (option: string) => option === 'B',
                },
            });

            // then
            const items = wrapper.findAll('.vs-select-button-item');
            expect(items[0].classes()).not.toContain('vs-disabled');
            expect(items[1].classes()).toContain('vs-disabled');
            expect(items[2].classes()).not.toContain('vs-disabled');
        });
    });

    describe('max', () => {
        it('multiple에서 선택 개수가 max에 도달하면 선택되지 않은 옵션이 비활성화된다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B', 'C'], modelValue: ['A', 'B'], multiple: true, max: 2 },
            });

            // then
            const inputs = wrapper.findAll('.vs-select-button-item input');
            expect(inputs[0].attributes('disabled')).toBeUndefined();
            expect(inputs[1].attributes('disabled')).toBeUndefined();
            expect(inputs[2].attributes('disabled')).toBeDefined();
        });
    });

    describe('readonly', () => {
        it('클릭으로 값을 바꿀 수 없고 네이티브 checked도 되돌아가지만 포커스는 된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    readonly: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');

            // when
            (inputs[1].element as HTMLInputElement).checked = true;
            await inputs[1].trigger('change');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect((inputs[1].element as HTMLInputElement).checked).toBe(false);
            expect((inputs[0].element as HTMLInputElement).checked).toBe(true);
            expect(inputs[1].attributes('disabled')).toBeUndefined();
        });
    });

    describe('disabled', () => {
        it('모든 옵션 클릭이 무시된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    disabled: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.findAll('.vs-select-button-item input')[1].trigger('change');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });
    });

    describe('name (hidden input)', () => {
        it('single selection은 선택값 하나에 대해 hidden input을 렌더링한다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B'], modelValue: 'A', name: 'answer' },
            });

            // then
            const hiddenInputs = wrapper.findAll('input[type="hidden"]');
            expect(hiddenInputs).toHaveLength(1);
            expect(hiddenInputs[0].attributes('name')).toBe('answer');
            expect(hiddenInputs[0].attributes('value')).toBe('A');
        });

        it('multiple selection은 선택값마다 hidden input을 렌더링한다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B', 'C'], modelValue: ['A', 'C'], multiple: true, name: 'answers' },
            });

            // then
            const hiddenInputs = wrapper.findAll('input[type="hidden"]');
            expect(hiddenInputs).toHaveLength(2);
        });

        it('name이 없으면 hidden input을 렌더링하지 않는다', () => {
            // given
            const wrapper = mount(VsSelectButton, { props: { options: ['A', 'B'], modelValue: 'A' } });

            // then
            expect(wrapper.findAll('input[type="hidden"]')).toHaveLength(0);
        });
    });

    describe('validation', () => {
        it('required 검증이 single selection에 적용된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B'], modelValue: null, required: true },
            });

            // when
            await wrapper.vm.validate();
            await nextTick();

            // then
            expect(wrapper.html()).toContain(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
        });

        it('min/max 검증은 multiple selection에서만 동작한다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B', 'C'], modelValue: ['A'], multiple: true, min: 2 },
            });

            // when
            await wrapper.vm.validate();
            await nextTick();

            // then
            expect(wrapper.html()).toContain(DEFAULT_MESSAGES.VS_VALIDATION_MIN_ITEMS({ value: 2 }));
        });

        it('validate 함수는 통과 여부를 boolean으로 반환한다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B'], modelValue: null, required: true },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);

            // when
            await wrapper.setProps({ modelValue: 'A' });

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });
    });

    describe('clear / reset', () => {
        it('clear 함수를 호출하면 single selection은 null이 된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe(null);
        });

        it('clear 함수를 호출하면 multiple selection은 빈 배열이 된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: ['A'],
                    multiple: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
        });

        it('reset 함수를 호출하면 초기값으로 되돌아간다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            await nextTick();
            const input = wrapper.findAll('.vs-select-button-item input')[1];
            (input.element as HTMLInputElement).checked = true;
            await input.trigger('change');
            await nextTick();
            expect(wrapper.props('modelValue')).toBe('B');

            // when
            wrapper.vm.reset();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('A');
        });
    });

    describe('focus / blur', () => {
        it('focus 함수는 선택된 옵션에 포커스를 준다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B', 'C'], modelValue: 'B' },
                attachTo: document.body,
            });

            // when
            wrapper.vm.focus();

            // then
            expect(document.activeElement).toBe(wrapper.findAll('.vs-select-button-item input')[1].element);

            wrapper.unmount();
        });

        it('선택된 옵션이 없으면 첫 번째 활성 옵션에 포커스를 준다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B'], modelValue: null },
                attachTo: document.body,
            });

            // when
            wrapper.vm.focus();

            // then
            expect(document.activeElement).toBe(wrapper.findAll('.vs-select-button-item input')[0].element);

            wrapper.unmount();
        });

        it('선택된 옵션이 비활성화 상태면 포커스를 건너뛰고 첫 활성 옵션으로 보낸다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'B',
                    optionDisabled: (option: string) => option === 'B',
                },
                attachTo: document.body,
            });

            // when
            wrapper.vm.focus();

            // then
            expect(document.activeElement).toBe(wrapper.findAll('.vs-select-button-item input')[0].element);

            wrapper.unmount();
        });

        it('blur 함수는 포커스를 제거한다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B'], modelValue: 'A' },
                attachTo: document.body,
            });
            wrapper.vm.focus();
            expect(document.activeElement).not.toBe(document.body);

            // when
            wrapper.vm.blur();

            // then
            expect(document.activeElement).toBe(document.body);

            wrapper.unmount();
        });
    });

    describe('keyboard navigation', () => {
        it('ArrowRight/ArrowLeft로 옵션 사이를 이동하면 다른 단일 선택 컴포넌트처럼 그 옵션이 바로 선택된다 (single)', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
                attachTo: document.body,
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');
            (inputs[0].element as HTMLInputElement).focus();

            // when
            await inputs[0].trigger('keydown', { key: 'ArrowRight' });

            // then
            expect(document.activeElement).toBe(inputs[1].element);
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['B']);

            // when
            await inputs[1].trigger('keydown', { key: 'ArrowLeft' });

            // then
            expect(document.activeElement).toBe(inputs[0].element);
            expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['A']);

            wrapper.unmount();
        });

        it('multiple이면 화살표로 이동해도 선택은 바뀌지 않는다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B', 'C'], modelValue: ['A'], multiple: true },
                attachTo: document.body,
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');
            (inputs[0].element as HTMLInputElement).focus();

            // when
            await inputs[0].trigger('keydown', { key: 'ArrowRight' });

            // then
            expect(document.activeElement).toBe(inputs[1].element);
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();

            wrapper.unmount();
        });

        it('끝에서 이동하면 처음으로, 처음에서 반대로 이동하면 끝으로 순환한다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B', 'C'], modelValue: 'A', multiple: true },
                attachTo: document.body,
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');
            (inputs[2].element as HTMLInputElement).focus();

            // when
            await inputs[2].trigger('keydown', { key: 'ArrowRight' });

            // then
            expect(document.activeElement).toBe(inputs[0].element);

            wrapper.unmount();
        });

        it('disabled 옵션은 건너뛴다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    optionDisabled: (option: string) => option === 'B',
                },
                attachTo: document.body,
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');
            (inputs[0].element as HTMLInputElement).focus();

            // when
            await inputs[0].trigger('keydown', { key: 'ArrowRight' });

            // then
            expect(document.activeElement).toBe(inputs[2].element);

            wrapper.unmount();
        });

        it('vertical이면 ArrowUp/ArrowDown으로 이동한다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B', 'C'], modelValue: 'A', vertical: true },
                attachTo: document.body,
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');
            (inputs[0].element as HTMLInputElement).focus();

            // when
            await inputs[0].trigger('keydown', { key: 'ArrowDown' });

            // then
            expect(document.activeElement).toBe(inputs[1].element);

            wrapper.unmount();
        });

        it('Home/End는 첫/마지막 활성 옵션으로 이동한다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'B',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
                attachTo: document.body,
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');
            (inputs[1].element as HTMLInputElement).focus();

            // when
            await inputs[1].trigger('keydown', { key: 'End' });

            // then
            expect(document.activeElement).toBe(inputs[2].element);
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['C']);

            // when
            await inputs[2].trigger('keydown', { key: 'Home' });

            // then
            expect(document.activeElement).toBe(inputs[0].element);
            expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['A']);

            wrapper.unmount();
        });

        it('포커스가 옮겨가면 그 옵션이 새 roving tabindex 대상이 된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B', 'C'], modelValue: 'A' },
                attachTo: document.body,
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');
            (inputs[0].element as HTMLInputElement).focus();

            // when
            await inputs[0].trigger('keydown', { key: 'ArrowRight' });
            await nextTick();

            // then
            expect(inputs[0].attributes('tabindex')).toBe('-1');
            expect(inputs[1].attributes('tabindex')).toBe('0');

            wrapper.unmount();
        });

        it('Space는 가로채지 않고 네이티브 선택 동작에 맡긴다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B'], modelValue: 'A' },
                attachTo: document.body,
            });
            const input = wrapper.findAll('.vs-select-button-item input')[0];
            const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true });

            // when
            input.element.dispatchEvent(event);

            // then
            expect(event.defaultPrevented).toBe(false);

            wrapper.unmount();
        });
    });

    describe('before change', () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('beforeChange 함수에 from, to, option 인자가 전달된다', async () => {
            // given
            const beforeChange = vi.fn().mockResolvedValue(true);
            const wrapper = mount(VsSelectButton, {
                props: {
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B', 'C'],
                    beforeChange,
                },
            });
            const input = wrapper.findAll('.vs-select-button-item input')[1];

            // when
            (input.element as HTMLInputElement).checked = true;
            await input.trigger('change');

            // then
            expect(beforeChange).toHaveBeenCalledWith('A', 'B', 'B');
        });

        it('beforeChange가 false를 반환하면 값이 바뀌지 않는다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B', 'C'],
                    beforeChange: () => Promise.resolve(false),
                },
            });
            const input = wrapper.findAll('.vs-select-button-item input')[1];

            // when
            (input.element as HTMLInputElement).checked = true;
            await input.trigger('change');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });

        it('multiple에서 beforeChange 처리 중 먼저 확정된 선택을 잃지 않는다', async () => {
            // given
            const resolvers: Record<string, (ok: boolean) => void> = {};
            const beforeChange = (_from: any, _to: any, optionValue: string) =>
                new Promise<boolean>((resolve) => {
                    resolvers[optionValue] = resolve;
                });
            const wrapper = mount(VsSelectButton, {
                props: {
                    modelValue: [],
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B'],
                    multiple: true,
                    beforeChange,
                },
            });
            const inputs = wrapper.findAll('.vs-select-button-item input');

            // when: A와 B를 연달아 선택하고, A의 beforeChange가 먼저 확정된다
            (inputs[0].element as HTMLInputElement).checked = true;
            const changeA = inputs[0].trigger('change');
            (inputs[1].element as HTMLInputElement).checked = true;
            const changeB = inputs[1].trigger('change');

            resolvers['A']!(true);
            await changeA;
            await nextTick();

            resolvers['B']!(true);
            await changeB;
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual(expect.arrayContaining(['A', 'B']));
            expect(wrapper.props('modelValue')).toHaveLength(2);
        });
    });

    describe('invalid modelValue warning', () => {
        it('options에 없는 초기 modelValue가 있으면 경고를 출력하고 null로 정리한다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            const wrapper = mount(VsSelectButton, { props: { options: ['A', 'B'], modelValue: 'X' } });
            await nextTick();

            // then
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('not in options'));
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null]);
            warnSpy.mockRestore();
        });

        it('options가 비어 있으면 초기값을 정리하지 않고, options가 들어오면 없는 값만 제거한다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: [],
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            await nextTick();
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(warnSpy).not.toHaveBeenCalled();

            // when
            await wrapper.setProps({ options: ['B', 'C'] });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe(null);
            warnSpy.mockRestore();
        });
    });

    describe('async options', () => {
        it('options를 불러오는 중에는 required 검증이 선택 없음으로 처리된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: [], modelValue: null, required: true },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);

            // when
            await wrapper.setProps({ options: ['A', 'B'], modelValue: 'A' });

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });
    });

    describe('options', () => {
        it('객체 배열 옵션을 optionLabel/optionValue로 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: [
                        { id: 1, name: 'Apple' },
                        { id: 2, name: 'Banana' },
                    ],
                    optionLabel: 'name',
                    optionValue: 'id',
                    modelValue: 1,
                },
            });

            // then
            const items = wrapper.findAll('.vs-select-button-item');
            expect(items).toHaveLength(2);
            expect(items[0].text()).toBe('Apple');
            expect((items[0].find('input').element as HTMLInputElement).checked).toBe(true);
        });
    });

    describe('option slot', () => {
        it('option 슬롯을 쓰면 각 옵션에 aria-label을 설정한다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: [{ label: 'Align left', value: 'left', icon: '⇤' }],
                    optionLabel: 'label',
                    optionValue: 'value',
                    modelValue: 'left',
                },
                slots: { option: '<span>{{ params.option.icon }}</span>' },
            });

            // then
            expect(wrapper.find('.vs-select-button-item input').attributes('aria-label')).toBe('Align left');
        });
    });

    describe('StyleSet', () => {
        it('$item.$selected가 선택된 옵션에만 적용된다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    styleSet: {
                        $item: { borderRadius: '0.375rem', $selected: { backgroundColor: '#ffffff' } },
                    },
                },
            });

            // then
            const items = wrapper.findAll('.vs-select-button-item');
            const [item0, item1] = items.map((item) => item.element as HTMLElement);
            expect(item0.style.borderRadius).toBe('0.375rem');
            expect(item0.style.backgroundColor).toBe('rgb(255, 255, 255)');
            expect(item1.style.borderRadius).toBe('0.375rem');
            expect(item1.style.backgroundColor).toBe('');
        });
    });

    describe('VsForm', () => {
        it('VsForm의 clear/reset/validate와 함께 동작한다', async () => {
            // given
            const Form = defineComponent({
                components: { VsForm, VsSelectButton },
                setup() {
                    const model = ref('A');
                    return { model };
                },
                template: `<vs-form ref="formRef">
                    <vs-select-button v-model="model" :options="['A', 'B', 'C']" required />
                </vs-form>`,
            });
            const wrapper: VueWrapper<any> = mount(Form);
            await nextTick();

            // when
            (wrapper.vm.$refs.formRef as any).clear();
            await nextTick();

            // then
            expect(wrapper.vm.model).toBe(null);

            // when
            (wrapper.vm.$refs.formRef as any).reset();
            await nextTick();

            // then
            expect(wrapper.vm.model).toBe('A');

            // when
            const valid = await (wrapper.vm.$refs.formRef as any).validate();

            // then
            expect(valid).toBe(true);
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const options = ['A', 'B', 'C'];
        const rejectC = (v: unknown) => (v === 'C' ? 'bad' : '');
        const maxOne = (v: unknown) => (Array.isArray(v) && v.length > 1 ? 'too many' : '');

        function mountRecorded(modelValue: unknown, props: Record<string, unknown> = {}) {
            const recorder = createEventRecorder((value) => wrapper.setProps({ modelValue: value }));
            const wrapper = mount(VsSelectButton, {
                props: {
                    options,
                    modelValue,
                    rules: [props.multiple ? maxOne : rejectC],
                    ...props,
                    ...recorder.listeners,
                },
            });
            return { wrapper, recorder };
        }

        async function check(wrapper: VueWrapper<any>, index: number, checked = true) {
            const input = wrapper.findAll('.vs-select-button-item input')[index];
            (input.element as HTMLInputElement).checked = checked;
            await input.trigger('change');
        }

        it('정규화가 필요 없는 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded('A');
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', true]]);
        });

        it('single에서 options에 없는 초기값으로 mount하면 update:modelValue만 emit하고 change는 emit하지 않는다', async () => {
            // given, when
            const { recorder } = mountRecorded('X');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:valid', true],
                ['update:modelValue', null],
            ]);
        });

        it('multiple에서 options에 없는 값이 섞인 초기값으로 mount하면 update:modelValue만 emit하고 change는 emit하지 않는다', async () => {
            // given, when
            const { recorder } = mountRecorded(['A', 'X'], { multiple: true });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:valid', true],
                ['update:modelValue', ['A']],
            ]);
        });

        it('multiple에서 null로 mount하면 내부 값만 []가 되고 update:modelValue는 emit하지 않는다', async () => {
            // given, when
            const { wrapper, recorder } = mountRecorded(null, { multiple: true });
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', true]]);
            expect(wrapper.props('modelValue')).toBe(null);
        });

        it.fails('정규화가 필요한 초기값으로 mount하면 change를 한 번 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded('X');
            await settle();

            // then
            expect(recorder.take().filter(([name]) => name === 'change')).toEqual([['change', null]]);
        });

        it('single에서 사용자가 선택하면 update:modelValue, change, update:changed, update:valid 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            recorder.take();

            // when
            await check(wrapper, 2);
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'C'],
                ['change', 'C'],
                ['update:changed', true],
                ['update:valid', false],
            ]);
        });

        it('multiple에서 사용자가 선택하면 update:modelValue, change, update:changed, update:valid 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A'], { multiple: true });
            await settle();
            recorder.take();

            // when
            await check(wrapper, 1);
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', ['A', 'B']],
                ['change', ['A', 'B']],
                ['update:changed', true],
                ['update:valid', false],
            ]);
        });

        it('allowEmpty에서 선택된 옵션을 다시 누르면 clear를 먼저 emit한 뒤 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A', { allowEmpty: true });
            await settle();
            recorder.take();

            // when
            await wrapper.findAll('.vs-select-button-item input')[0].trigger('click');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', 'A'],
                ['update:modelValue', null],
                ['change', null],
                ['update:changed', true],
            ]);
        });

        it('외부에서 정규화가 필요 없는 modelValue가 들어오면 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A'], { multiple: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: ['A', 'B'] });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['change', ['A', 'B']],
                ['update:changed', true],
                ['update:valid', false],
            ]);
        });

        it('single에서 외부에서 options에 없는 modelValue가 들어오면 정규화 전후 값으로 change를 두 번 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: 'X' });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['change', 'X'],
                ['update:changed', true],
                ['update:modelValue', null],
                ['change', null],
            ]);
        });

        it('multiple에서 외부에서 null이 들어오면 정규화 전후 값으로 change를 두 번 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A'], { multiple: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: null });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['change', null],
                ['update:changed', true],
                ['update:modelValue', []],
                ['change', []],
            ]);
        });

        it.fails('외부에서 정규화가 필요한 modelValue가 들어오면 change를 한 번만 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: 'X' });
            await settle();

            // then
            expect(recorder.take().filter(([name]) => name === 'change')).toEqual([['change', null]]);
        });

        it('clear()는 clear를 먼저 emit한 뒤 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A', 'B'], { multiple: true });
            await settle();
            recorder.take();

            // when
            wrapper.vm.clear();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', ['A', 'B']],
                ['update:modelValue', []],
                ['change', []],
                ['update:changed', true],
                ['update:valid', true],
            ]);
        });

        it('reset()은 초기값으로 되돌리며 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('C');
            await settle();
            wrapper.vm.clear();
            await settle();
            recorder.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'C'],
                ['change', 'C'],
                ['update:changed', false],
                ['update:valid', false],
            ]);
        });

        it('validate()는 이벤트를 emit하지 않는다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('C');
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

        it('single에서 name이 있으면 hidden input 값과 함께 radio group의 기본값 on도 FormData에 들어간다', () => {
            // given, when
            const wrapper = mount(VsSelectButton, {
                props: { id: 'fruit', name: 'answer', options: ['A', 'B'], modelValue: 'A' },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([
                ['fruit-group', 'on'],
                ['answer', 'A'],
            ]);
            wrapper.unmount();
        });

        it.fails('single에서 name이 있으면 선택값 하나만 FormData에 들어간다', () => {
            // given, when
            const wrapper = mount(VsSelectButton, {
                props: { id: 'fruit', name: 'answer', options: ['A', 'B'], modelValue: 'A' },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([['answer', 'A']]);
            wrapper.unmount();
        });

        it('multiple에서 name이 있으면 선택값마다 FormData에 들어간다', () => {
            // given, when
            const wrapper = mount(VsSelectButton, {
                props: { name: 'answers', options: ['A', 'B', 'C'], modelValue: ['A', 'C'], multiple: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([
                ['answers', 'A'],
                ['answers', 'C'],
            ]);
            wrapper.unmount();
        });

        it('disabled여도 hidden input 값은 FormData에 남는다', () => {
            // given, when
            const wrapper = mount(VsSelectButton, {
                props: { name: 'answer', options: ['A', 'B'], modelValue: 'A', disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([['answer', 'A']]);
            wrapper.unmount();
        });

        it.fails('disabled이면 FormData에서 빠진다', () => {
            // given, when
            const wrapper = mount(VsSelectButton, {
                props: { name: 'answer', options: ['A', 'B'], modelValue: 'A', disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });

        it.fails('multiple에서 disabled이면 FormData에서 빠진다', () => {
            // given, when
            const wrapper = mount(VsSelectButton, {
                props: { name: 'answers', options: ['A', 'B'], modelValue: ['A'], multiple: true, disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });
    });

    describe('명세: v-model 배열 in-place 변경', () => {
        function mountWithArrayModel() {
            const recorder = createEventRecorder();
            const model = ref<string[]>([]);
            const Parent = defineComponent({
                components: { VsSelectButton },
                setup() {
                    const maxOne = (v: string[]) => (v.length > 1 ? 'too many' : '');
                    return { model, options: ['A', 'B', 'C'], maxOne, listeners: recorder.listeners };
                },
                template: '<vs-select-button v-model="model" v-bind="listeners" :options :rules="[maxOne]" multiple />',
            });
            const wrapper = mount(Parent);
            return { wrapper, recorder, model };
        }

        it('부모가 배열에 push하면 선택 상태가 바뀐다', async () => {
            // given
            const { wrapper, model } = mountWithArrayModel();
            await settle();

            // when
            model.value.push('B');
            await settle();

            // then
            expect(wrapper.findAll('.vs-select-button-item.vs-selected').map((item) => item.text())).toEqual(['B']);
        });

        it('부모가 배열에 push하면 rules가 다시 돈다', async () => {
            // given
            const { wrapper, model } = mountWithArrayModel();
            await settle();
            model.value.push('A');
            await settle();

            // when
            model.value.push('B');
            await settle();

            // then
            expect(wrapper.text()).toContain('too many');
        });

        it('부모가 배열에 push하면 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { recorder, model } = mountWithArrayModel();
            await settle();
            recorder.take();

            // when
            model.value.push('A');
            await settle();
            model.value.push('B');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['change', ['A']],
                ['update:changed', true],
                ['change', ['A', 'B']],
                ['update:valid', false],
            ]);
        });
    });
});
