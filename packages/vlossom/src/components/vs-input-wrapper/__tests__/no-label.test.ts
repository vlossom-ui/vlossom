import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import VsSwitch from '@/components/vs-switch/VsSwitch.vue';
import VsRadio from '@/components/vs-radio/VsRadio.vue';
import VsRadioSet from '@/components/vs-radio/VsRadioSet.vue';
import VsCheckbox from '@/components/vs-checkbox/VsCheckbox.vue';
import VsCheckboxSet from '@/components/vs-checkbox/VsCheckboxSet.vue';

describe('noLabel', () => {
    it.each([
        ['VsSwitch', VsSwitch, {}],
        ['VsRadio', VsRadio, { radioValue: 'a' }],
        ['VsRadioSet', VsRadioSet, { options: ['a'] }],
        ['VsCheckbox', VsCheckbox, {}],
        ['VsCheckboxSet', VsCheckboxSet, { options: ['a'] }],
    ])('%s에 noLabel을 주면 label을 렌더링하지 않는다', (_, component: any, props) => {
        // given, when
        const withLabel = mount(component, { props: { ...props, label: 'Label' } });
        const withoutLabel = mount(component, { props: { ...props, label: 'Label', noLabel: true } });

        // then
        expect(withLabel.find('.vs-label').exists()).toBe(true);
        expect(withoutLabel.find('.vs-label').exists()).toBe(false);
    });
});
