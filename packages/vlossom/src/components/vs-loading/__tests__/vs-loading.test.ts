import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import VsLoading from './../VsLoading.vue';

describe('VsLoading', () => {
    describe('width, height props', () => {
        it('width와 height props가 숫자로 주어지면 픽셀 단위로 변환된다', () => {
            // given
            const width = 300;
            const height = 250;

            // when
            const wrapper = mount(VsLoading, {
                props: {
                    width,
                    height,
                },
            });

            // then
            expect(wrapper.vm.componentInlineStyle).toMatchObject({
                width: '300px',
                height: '250px',
            });
        });
    });

    it('보조기술에 로딩 상태를 알리는 status role과 라벨을 가진다', () => {
        // given, when
        const wrapper = mount(VsLoading);

        // then
        expect(wrapper.attributes('role')).toBe('status');
        expect(wrapper.attributes('aria-label')).toBe('Loading');
    });
});
