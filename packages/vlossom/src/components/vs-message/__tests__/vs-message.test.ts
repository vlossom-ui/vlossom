import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import VsMessage from './../VsMessage.vue';

describe('VsMessage', () => {
    describe('icon', () => {
        it('각 state별로 다른 아이콘이 반환된다', () => {
            // given
            const states = ['idle', 'info', 'success', 'warning', 'error'] as const;
            const wrappers = states.map((state) => mount(VsMessage, { props: { state } }));

            // when, then
            const icons = wrappers.map((wrapper) => wrapper.vm.icon);
            const uniqueIcons = new Set(icons);

            // 각 state별로 고유한 아이콘이 있어야 함
            expect(uniqueIcons.size).toBe(states.length);
        });
    });

    describe('role', () => {
        it('error state일 때 role="alert"이 설정된다', () => {
            // given, when
            const wrapper = mount(VsMessage, { props: { state: 'error' } });

            // then
            expect(wrapper.attributes('role')).toBe('alert');
        });

        it('warning state일 때 role="alert"이 설정된다', () => {
            // given, when
            const wrapper = mount(VsMessage, { props: { state: 'warning' } });

            // then
            expect(wrapper.attributes('role')).toBe('alert');
        });

        it('info, success, idle state일 때 role="status"가 설정된다', () => {
            // given, when
            const wrappers = (['info', 'success', 'idle'] as const).map((state) =>
                mount(VsMessage, { props: { state } }),
            );

            // then
            wrappers.forEach((wrapper) => {
                expect(wrapper.attributes('role')).toBe('status');
            });
        });

        it('아이콘은 장식용이므로 aria-hidden 처리된다', () => {
            // given, when
            const wrapper = mount(VsMessage, { props: { state: 'info' } });

            // then
            expect(wrapper.find('.vs-message-icon').attributes('aria-hidden')).toBe('true');
        });
    });
});
