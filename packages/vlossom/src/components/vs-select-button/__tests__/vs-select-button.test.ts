import { describe, it, expect, vi, afterEach } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, nextTick, ref } from 'vue';

import VsSelectButton from './../VsSelectButton.vue';
import VsForm from '@/components/vs-form/VsForm.vue';

describe('VsSelectButton', () => {
    describe('loading', () => {
        it('loading이면 옵션 개수만큼 skeleton을 보여 주고, 끝나면 버튼을 보여 준다', async () => {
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
            const buttons = wrapper.findAll('.vs-select-button-item');

            // when
            await buttons[1].trigger('click');

            // then
            expect(wrapper.props('modelValue')).toBe('B');
            expect(buttons[1].attributes('aria-checked')).toBe('true');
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
            await wrapper.findAll('.vs-select-button-item')[0].trigger('click');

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
            await wrapper.findAll('.vs-select-button-item')[0].trigger('click');

            // then
            expect(wrapper.props('modelValue')).toBe(null);
            expect(wrapper.emitted('clear')?.[0]).toEqual(['A']);
        });

        it('role과 aria 속성이 radiogroup/radio 패턴을 따른다', () => {
            // given
            const wrapper = mount(VsSelectButton, { props: { options: ['A', 'B'], modelValue: 'A' } });

            // then
            expect(wrapper.find('.vs-select-button-group').attributes('role')).toBe('radiogroup');
            const buttons = wrapper.findAll('.vs-select-button-item');
            expect(buttons[0].attributes('role')).toBe('radio');
            expect(buttons[0].attributes('aria-checked')).toBe('true');
            expect(buttons[1].attributes('aria-checked')).toBe('false');
        });

        it('선택된 옵션만 tabindex 0을 갖는 roving tabindex를 적용한다', () => {
            // given
            const wrapper = mount(VsSelectButton, { props: { options: ['A', 'B', 'C'], modelValue: 'B' } });

            // then
            const buttons = wrapper.findAll('.vs-select-button-item');
            expect(buttons[0].attributes('tabindex')).toBe('-1');
            expect(buttons[1].attributes('tabindex')).toBe('0');
            expect(buttons[2].attributes('tabindex')).toBe('-1');
        });

        it('화살표 키로 포커스를 옮기면서 선택한다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
                attachTo: document.body,
            });

            // when
            await wrapper.findAll('.vs-select-button-item')[0].trigger('keydown', { key: 'ArrowRight' });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('B');

            wrapper.unmount();
        });

        it('vertical이면 위/아래 화살표 키로 이동한다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    vertical: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
                attachTo: document.body,
            });

            // when
            await wrapper.findAll('.vs-select-button-item')[0].trigger('keydown', { key: 'ArrowDown' });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('B');

            wrapper.unmount();
        });

        it('비활성 옵션은 화살표 키 이동에서 건너뛴다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    optionsDisabled: (option: string) => option === 'B',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
                attachTo: document.body,
            });

            // when
            await wrapper.findAll('.vs-select-button-item')[0].trigger('keydown', { key: 'ArrowRight' });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('C');

            wrapper.unmount();
        });

        it('End 키로 마지막 옵션을 선택한다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
                attachTo: document.body,
            });

            // when
            await wrapper.findAll('.vs-select-button-item')[0].trigger('keydown', { key: 'End' });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('C');

            wrapper.unmount();
        });

        it('allowEmpty여도 Home/End가 이미 선택된 옵션을 가리키면 값을 지우지 않는다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: 'A',
                    allowEmpty: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
                attachTo: document.body,
            });

            // when
            await wrapper.findAll('.vs-select-button-item')[0].trigger('keydown', { key: 'Home' });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.props('modelValue')).toBe('A');

            wrapper.unmount();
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

            // when
            await wrapper.findAll('.vs-select-button-item')[1].trigger('click');

            // then
            expect(wrapper.props('modelValue')).toEqual(['A', 'B']);

            // when
            await wrapper.findAll('.vs-select-button-item')[0].trigger('click');

            // then
            expect(wrapper.props('modelValue')).toEqual(['B']);
        });

        it('role과 aria-pressed 속성이 group 패턴을 따른다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B'], modelValue: ['A'], multiple: true },
            });

            // then
            expect(wrapper.find('.vs-select-button-group').attributes('role')).toBe('group');
            const buttons = wrapper.findAll('.vs-select-button-item');
            expect(buttons[0].attributes('aria-pressed')).toBe('true');
            expect(buttons[1].attributes('aria-pressed')).toBe('false');
            expect(buttons[0].attributes('role')).toBeUndefined();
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

            // when
            await wrapper.findAll('.vs-select-button-item')[0].trigger('click');

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
        });
    });

    describe('optionsDisabled', () => {
        it('boolean이면 모든 옵션이 비활성화된다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: { options: ['A', 'B'], modelValue: null, optionsDisabled: true },
            });

            // then
            const buttons = wrapper.findAll('.vs-select-button-item');
            expect(buttons.every((button) => button.attributes('disabled') !== undefined)).toBe(true);
        });

        it('함수이면 특정 옵션만 비활성화된다', () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B', 'C'],
                    modelValue: null,
                    optionsDisabled: (option: string) => option === 'B',
                },
            });

            // then
            const buttons = wrapper.findAll('.vs-select-button-item');
            expect(buttons[0].attributes('disabled')).toBeUndefined();
            expect(buttons[1].attributes('disabled')).toBeDefined();
            expect(buttons[2].attributes('disabled')).toBeUndefined();
        });
    });

    describe('readonly', () => {
        it('클릭과 키보드로 값을 바꿀 수 없지만 포커스는 된다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    options: ['A', 'B'],
                    modelValue: 'A',
                    readonly: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.findAll('.vs-select-button-item')[1].trigger('click');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.findAll('.vs-select-button-item')[1].attributes('disabled')).toBeUndefined();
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
            await wrapper.findAll('.vs-select-button-item')[1].trigger('click');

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
            expect(wrapper.html()).toContain('required');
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
            expect(wrapper.html()).toContain('min number of items');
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
            await wrapper.findAll('.vs-select-button-item')[1].trigger('click');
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
            expect(document.activeElement).toBe(wrapper.findAll('.vs-select-button-item')[1].element);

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
            expect(document.activeElement).toBe(wrapper.findAll('.vs-select-button-item')[0].element);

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

            // when
            await wrapper.findAll('.vs-select-button-item')[1].trigger('click');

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

            // when
            await wrapper.findAll('.vs-select-button-item')[1].trigger('click');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });

        it('beforeChange가 거부해도 탭 순서는 실제 선택값을 따른다', async () => {
            // given
            const wrapper = mount(VsSelectButton, {
                props: {
                    modelValue: 'A',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                    options: ['A', 'B', 'C'],
                    beforeChange: () => Promise.resolve(false),
                },
                attachTo: document.body,
            });

            // when
            await wrapper.findAll('.vs-select-button-item')[0].trigger('keydown', { key: 'ArrowRight' });
            await nextTick();

            // then
            const buttons = wrapper.findAll('.vs-select-button-item');
            expect(wrapper.props('modelValue')).toBe('A');
            expect(buttons[0].attributes('tabindex')).toBe('0');
            expect(buttons[1].attributes('tabindex')).toBe('-1');

            wrapper.unmount();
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
            const buttons = wrapper.findAll('.vs-select-button-item');
            expect(buttons).toHaveLength(2);
            expect(buttons[0].text()).toBe('Apple');
            expect(buttons[0].attributes('aria-checked')).toBe('true');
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
            expect(wrapper.find('.vs-select-button-item').attributes('aria-label')).toBe('Align left');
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
            const buttons = wrapper.findAllComponents({ name: 'VsButton' });
            expect(buttons[0].props('styleSet')).toEqual({ borderRadius: '0.375rem', backgroundColor: '#ffffff' });
            expect(buttons[1].props('styleSet')).toEqual({ borderRadius: '0.375rem' });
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
});
