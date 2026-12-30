import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import VsProgress from './../VsProgress.vue';

describe('VsProgress', () => {
    describe('기본 렌더링', () => {
        it('기본 value와 max 값이 설정된다', () => {
            // given, when
            const wrapper = mount(VsProgress);

            // then
            expect(wrapper.vm.computedValue).toBe(0);
            expect(wrapper.vm.computedMax).toBe(1);
        });
    });

    describe('value props', () => {
        it('문자열 타입의 value가 주어지면 숫자로 변환되어 설정된다', () => {
            // given, when
            const wrapper = mount(VsProgress, {
                props: {
                    value: '0.75',
                },
            });

            // then
            expect(wrapper.vm.computedValue).toBe(0.75);
        });

        it('value가 max보다 큰 값이면 max 값으로 제한된다', () => {
            // given, when
            const wrapper = mount(VsProgress, {
                props: {
                    value: 150,
                    max: 100,
                },
            });

            // then
            expect(wrapper.vm.computedValue).toBe(100);
        });

        it('음수 value가 주어지면 0으로 설정된다', () => {
            // given, when
            const wrapper = mount(VsProgress, {
                props: {
                    value: -10,
                },
            });

            // then
            expect(wrapper.vm.computedValue).toBe(0);
        });

        it('유효하지 않은 문자열 value가 주어지면 0으로 설정된다', () => {
            // given, when
            const wrapper = mount(VsProgress, {
                props: {
                    value: 'invalid',
                },
            });

            // then
            expect(wrapper.vm.computedValue).toBe(0);
        });
    });

    describe('max props', () => {
        it('문자열 타입의 max가 주어지면 숫자로 변환되어 설정된다', () => {
            // given, when
            const wrapper = mount(VsProgress, {
                props: {
                    max: '150',
                },
            });

            // then
            expect(wrapper.vm.computedMax).toBe(150);
        });

        it('음수 max가 주어지면 1로 설정된다', () => {
            // given, when
            const wrapper = mount(VsProgress, {
                props: {
                    max: -50,
                },
            });

            // then
            expect(wrapper.vm.computedMax).toBe(1);
        });

        it('유효하지 않은 문자열 max가 주어지면 1로 설정된다', () => {
            // given, when
            const wrapper = mount(VsProgress, {
                props: {
                    max: 'invalid',
                },
            });

            // then
            expect(wrapper.vm.computedMax).toBe(1);
        });
    });

    describe('label props', () => {
        it('label이 주어지면 aria-valuetext로 노출된다', () => {
            // given, when
            const wrapper = mount(VsProgress, {
                props: {
                    label: '3 / 10',
                },
            });

            // then
            expect(wrapper.find('progress').attributes('aria-valuetext')).toBe('3 / 10');
        });

        it('label이 없으면 aria-valuetext 속성이 설정되지 않는다', () => {
            // given, when
            const wrapper = mount(VsProgress);

            // then
            expect(wrapper.find('progress').attributes('aria-valuetext')).toBeUndefined();
        });
    });
});
