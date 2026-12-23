import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import VsCheckboxSet from '@/components/vs-checkbox/VsCheckboxSet.vue';
import VsRadioSet from '@/components/vs-radio/VsRadioSet.vue';
import VsSelect from '@/components/vs-select/VsSelect.vue';
import VsSelectButton from '@/components/vs-select-button/VsSelectButton.vue';

const REQUIRED_TEXT = 'required';

describe.each<[string, any, Record<string, any>]>([
    ['VsCheckboxSet', VsCheckboxSet, { modelValue: ['A'] }],
    ['VsRadioSet', VsRadioSet, { modelValue: 'A' }],
    ['VsSelect', VsSelect, { modelValue: 'A' }],
    ['VsSelect multiple', VsSelect, { modelValue: ['A'], multiple: true }],
    ['VsSelectButton', VsSelectButton, { modelValue: 'A' }],
    ['VsSelectButton multiple', VsSelectButton, { modelValue: ['A'], multiple: true }],
])('%s: options가 바뀔 때의 검증', (_name, component, props) => {
    async function mountRequired(options: string[]) {
        const wrapper = mount(component, { props: { ...props, options, required: true } });
        await nextTick();
        return wrapper as any;
    }

    it('값이 options보다 먼저 있어도 options가 들어오면 값 변경 없이 valid가 된다', async () => {
        // given
        const wrapper = await mountRequired([]);
        expect(await wrapper.vm.validate()).toBe(false);
        expect(wrapper.text().toLowerCase()).toContain(REQUIRED_TEXT);

        // when
        await wrapper.setProps({ options: ['A', 'B'] });

        // then
        expect(wrapper.emitted('update:valid')).toEqual([[false], [true]]);
        expect(wrapper.text().toLowerCase()).not.toContain(REQUIRED_TEXT);
        expect(wrapper.emitted('change')).toBeUndefined();
        expect(await wrapper.vm.validate()).toBe(true);
    });

    it('options가 다시 비워지면 값은 유지하고 메시지 표시 없이 invalid가 된다', async () => {
        // given
        const wrapper = await mountRequired(['A', 'B']);

        // when
        await wrapper.setProps({ options: [] });

        // then
        expect(wrapper.emitted('update:valid')).toEqual([[true], [false]]);
        expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        expect(wrapper.text().toLowerCase()).not.toContain(REQUIRED_TEXT);
        expect(await wrapper.vm.validate()).toBe(false);
    });

    it('들어온 options에 값이 없으면 값을 비우고 invalid로 남는다', async () => {
        // given
        const wrapper = await mountRequired([]);

        // when
        await wrapper.setProps({ options: ['B'] });

        // then
        expect(wrapper.emitted('change')).toHaveLength(1);
        expect(await wrapper.vm.validate()).toBe(false);
    });
});
