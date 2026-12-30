import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { VsTableViewer } from '@/index';

describe('VsTableViewer', () => {
    it('value로 받은 데이터를 보여준다', () => {
        const wrapper = mount(VsTableViewer, { props: { value: { key: 'US' } } });

        expect(wrapper.classes()).toContain('vs-table-viewer');
        expect(wrapper.text()).toContain('US');
    });
});
