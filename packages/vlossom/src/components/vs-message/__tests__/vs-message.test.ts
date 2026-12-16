import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import VsMessage from './../VsMessage.vue';

describe('VsMessage', () => {
    describe('state color', () => {
        it('state가 idle이면 기본 color scheme을 사용하고 state 클래스가 없어야 한다', () => {
            // given, when
            const wrapper = mount(VsMessage, { props: { state: 'idle' } });

            // then
            expect(wrapper.classes()).toContain('vs-cs-default');
            expect(wrapper.classes()).not.toContain('vs-stated');
        });

        it.each(['info', 'success', 'warning', 'error'] as const)(
            '%s state일 때 state color 클래스가 적용되어야 한다',
            (state) => {
                // given, when
                const wrapper = mount(VsMessage, { props: { state } });

                // then
                expect(wrapper.classes()).toEqual(expect.arrayContaining(['vs-stated', `vs-state-${state}`]));
            },
        );
    });

    describe('icon', () => {
        it('각 state별로 다른 아이콘이 반환되어야 한다', () => {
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
        it('error state일 때 role="alert"이 설정되어야 한다', () => {
            // given, when
            const wrapper = mount(VsMessage, { props: { state: 'error' } });

            // then
            expect(wrapper.attributes('role')).toBe('alert');
        });

        it('warning state일 때 role="alert"이 설정되어야 한다', () => {
            // given, when
            const wrapper = mount(VsMessage, { props: { state: 'warning' } });

            // then
            expect(wrapper.attributes('role')).toBe('alert');
        });

        it('info, success, idle state일 때 role="status"가 설정되어야 한다', () => {
            // given, when
            const wrappers = (['info', 'success', 'idle'] as const).map((state) =>
                mount(VsMessage, { props: { state } }),
            );

            // then
            wrappers.forEach((wrapper) => {
                expect(wrapper.attributes('role')).toBe('status');
            });
        });

        it('아이콘은 장식용이므로 aria-hidden 처리되어야 한다', () => {
            // given, when
            const wrapper = mount(VsMessage, { props: { state: 'info' } });

            // then
            expect(wrapper.find('.vs-message-icon').attributes('aria-hidden')).toBe('true');
        });
    });
});
