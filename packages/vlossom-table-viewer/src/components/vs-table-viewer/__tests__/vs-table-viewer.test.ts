import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { useOptionsStore, type GlobalColorSchemes, type GlobalStyleSets } from 'vlossom';
import { VsTableViewer } from '@/index';

describe('VsTableViewer', () => {
    afterEach(() => {
        useOptionsStore().setColorScheme({});
        useOptionsStore().setStyleSet({});
    });

    it('value로 받은 데이터를 보여준다', () => {
        const wrapper = mount(VsTableViewer, { props: { value: { key: 'US' } } });

        expect(wrapper.classes()).toContain('vs-table-viewer');
        expect(wrapper.text()).toContain('US');
    });

    it('colorScheme prop을 적용한다', () => {
        const wrapper = mount(VsTableViewer, { props: { value: 1, colorScheme: 'blue' } });

        expect(wrapper.classes()).toContain('vs-cs-blue');
    });

    it('styleSet prop을 적용한다', () => {
        const wrapper = mount(VsTableViewer, { props: { value: 1, styleSet: { width: '10rem' } } });

        expect(wrapper.attributes('style')).toContain('width: 10rem');
    });

    it('VsTableViewer 이름으로 등록한 전역 colorScheme과 styleSet을 적용한다', () => {
        // vlossom 타입이 아직 외부 컴포넌트 이름을 받지 않아 단언이 필요하다
        useOptionsStore().setColorScheme({ VsTableViewer: 'green' } as GlobalColorSchemes);
        useOptionsStore().setStyleSet({ narrow: { VsTableViewer: { width: '5rem' } } } as GlobalStyleSets);

        const wrapper = mount(VsTableViewer, { props: { value: 1, styleSet: 'narrow' } });

        expect(wrapper.classes()).toContain('vs-cs-green');
        expect(wrapper.attributes('style')).toContain('width: 5rem');
    });
});
