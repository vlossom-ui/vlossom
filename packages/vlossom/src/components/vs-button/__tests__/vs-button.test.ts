import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import VsButton from './../VsButton.vue';

describe('VsButton', () => {
    describe('props', () => {
        it('disabled이면 native button이 비활성화된다', () => {
            // given, when
            const wrapper = mount(VsButton, {
                props: {
                    disabled: true,
                },
            });

            // then
            const button = wrapper.find('button');
            expect(button.attributes('disabled')).toBeDefined();
        });
    });

    describe('tabindex', () => {
        it('정상 상태일 때 tabindex가 0이다', () => {
            // given, when
            const wrapper = mount(VsButton);

            // then
            const button = wrapper.find('button');
            expect(button.attributes('tabindex')).toBe('0');
        });

        it('disabled 상태일 때 tabindex가 -1이다', () => {
            // given, when
            const wrapper = mount(VsButton, {
                props: {
                    disabled: true,
                },
            });

            // then
            const button = wrapper.find('button');
            expect(button.attributes('tabindex')).toBe('-1');
        });

        it('loading 상태일 때 tabindex가 -1이다', () => {
            // given, when
            const wrapper = mount(VsButton, {
                props: {
                    loading: true,
                },
            });

            // then
            const button = wrapper.find('button');
            expect(button.attributes('tabindex')).toBe('-1');
        });
    });
});
