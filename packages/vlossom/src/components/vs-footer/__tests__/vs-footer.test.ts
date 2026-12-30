import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { mountInLayout } from '@/test/layout-test-util';
import VsFooter from './../VsFooter.vue';

describe('VsFooter', () => {
    describe('기본 렌더링', () => {
        it('기본 상태에서 footer 태그로 렌더링된다', () => {
            // given, when
            const wrapper = mount(VsFooter);

            // then
            expect(wrapper.find('footer').exists()).toBe(true);
            expect(wrapper.find('footer').classes()).toContain('vs-footer');
        });

        it('vs-bar 컴포넌트가 렌더링된다', () => {
            // given, when
            const wrapper = mount(VsFooter);

            // then
            expect(wrapper.findComponent({ name: 'VsBar' }).exists()).toBe(true);
        });

        it('colorScheme을 vs-bar에 전달해 color scheme 클래스가 하나만 적용된다', () => {
            // given, when
            const wrapper = mount(VsFooter, { props: { colorScheme: 'red' } });

            // then
            expect(wrapper.findComponent({ name: 'VsBar' }).props('colorScheme')).toBe('red');
            expect(wrapper.classes().filter((c) => c.startsWith('vs-cs-'))).toEqual(['vs-cs-red']);
        });

        it('colorScheme이 none이면 vs-bar에 none을 전달하고 vs-cs-default 클래스가 적용된다', () => {
            // given, when
            const wrapper = mount(VsFooter, { props: { colorScheme: 'none' } });

            // then
            expect(wrapper.findComponent({ name: 'VsBar' }).props('colorScheme')).toBe('none');
            expect(wrapper.classes().filter((c) => c.startsWith('vs-cs-'))).toEqual(['vs-cs-default']);
        });
    });

    describe('props', () => {
        it('primary prop이 true이면 vs-primary 클래스가 적용된다', () => {
            // given, when
            const wrapper = mount(VsFooter, {
                props: {
                    primary: true,
                },
            });

            // then
            expect(wrapper.classes()).toContain('vs-primary');
        });

        it('tag prop이 주어지면 vs-bar에 전달된다', () => {
            // given, when
            const wrapper = mount(VsFooter, {
                props: {
                    tag: 'div',
                },
            });

            // then
            const vsBar = wrapper.findComponent({ name: 'VsBar' });
            expect(vsBar.props('tag')).toBe('div');
        });

        it('height prop이 주어지면 componentStyleSet에 height가 적용된다', () => {
            // given, when
            const wrapper = mount(VsFooter, {
                props: {
                    height: '4rem',
                },
            });

            // then
            expect(wrapper.vm.componentStyleSet.height).toBe('4rem');
        });

        it('position prop이 absolute로 설정되면 positioned 상태가 된다', () => {
            // given, when
            const wrapper = mount(VsFooter, {
                props: {
                    position: 'absolute',
                },
            });

            // then
            expect(wrapper.props('position')).toBe('absolute');
            expect(wrapper.vm.componentStyleSet.position).toBe('absolute');
            expect(wrapper.vm.componentStyleSet.bottom).toBe(0);
            expect(wrapper.vm.componentStyleSet.left).toBe(0);
        });

        it('position prop이 fixed로 설정되면 positioned 상태가 된다', () => {
            // given, when
            const wrapper = mount(VsFooter, {
                props: {
                    position: 'fixed',
                },
            });

            // then
            expect(wrapper.props('position')).toBe('fixed');
            expect(wrapper.vm.componentStyleSet.position).toBe('fixed');
            expect(wrapper.vm.componentStyleSet.bottom).toBe(0);
            expect(wrapper.vm.componentStyleSet.left).toBe(0);
        });

        it('position prop이 sticky로 설정되면 positioned 상태가 된다', () => {
            // given, when
            const wrapper = mount(VsFooter, {
                props: {
                    position: 'sticky',
                },
            });

            // then
            expect(wrapper.props('position')).toBe('sticky');
            expect(wrapper.vm.componentStyleSet.position).toBe('sticky');
            expect(wrapper.vm.componentStyleSet.bottom).toBe(0);
            expect(wrapper.vm.componentStyleSet.left).toBe(0);
        });

        it('position과 height가 모두 주어지면 positioned 상태에서 height가 적용된다', () => {
            // given, when
            const wrapper = mount(VsFooter, {
                props: {
                    position: 'absolute',
                    height: '5rem',
                },
            });

            // then
            expect(wrapper.props('position')).toBe('absolute');
            expect(wrapper.vm.componentStyleSet.height).toBe('5rem');
            expect(wrapper.vm.componentStyleSet.bottom).toBe(0);
            expect(wrapper.vm.componentStyleSet.left).toBe(0);
        });

        it('position이 relative일 때도 height가 적용된다', () => {
            // given, when
            const wrapper = mount(VsFooter, {
                props: {
                    position: 'relative',
                    height: '6rem',
                },
            });

            // then
            expect(wrapper.props('position')).toBe('relative');
            expect(wrapper.vm.componentStyleSet.height).toBe('6rem');
        });

        it('position이 없어도 height가 적용된다', () => {
            // given, when
            const wrapper = mount(VsFooter, {
                props: {
                    height: '7rem',
                },
            });

            // then
            expect(wrapper.props('position')).toBeUndefined();
            expect(wrapper.vm.componentStyleSet.height).toBe('7rem');
        });
    });

    describe('VsLayout 안에 있을 때', () => {
        it('layout prop이 없으면 layoutStore에 등록되지 않는다', () => {
            // given, when
            const { layoutStore } = mountInLayout(() => h(VsFooter, { position: 'fixed', height: '4rem' }));

            // then
            expect(layoutStore.footer.value).toEqual({ position: 'relative', height: '' });
        });

        it('position이 absolute일 때 footer 정보가 올바르게 설정된다', () => {
            // given, when
            const { layoutStore } = mountInLayout(() =>
                h(VsFooter, { layout: true, position: 'absolute', height: '4rem' }),
            );

            // then
            expect(layoutStore.footer.value).toEqual({
                position: 'absolute',
                height: '4rem',
            });
        });

        it('position이 fixed일 때 footer 정보가 올바르게 설정된다', () => {
            // given, when
            const { layoutStore } = mountInLayout(() =>
                h(VsFooter, { layout: true, position: 'fixed', height: '5rem' }),
            );

            // then
            expect(layoutStore.footer.value).toEqual({
                position: 'fixed',
                height: '5rem',
            });
        });

        it('position이 sticky일 때 footer 정보가 올바르게 설정된다', () => {
            // given, when
            const { layoutStore } = mountInLayout(() =>
                h(VsFooter, { layout: true, position: 'sticky', height: '4rem' }),
            );

            // then
            expect(layoutStore.footer.value).toEqual({
                position: 'sticky',
                height: '4rem',
            });
        });

        it('position이 relative일 때 footer 정보가 올바르게 설정된다', () => {
            // given, when
            const { layoutStore } = mountInLayout(() =>
                h(VsFooter, { layout: true, position: 'relative', height: '6rem' }),
            );

            // then
            expect(layoutStore.footer.value).toEqual({
                position: 'relative',
                height: '6rem',
            });
        });
    });

    describe('VsLayout 밖에 있을 때', () => {
        it('layout prop이 true여도 오류 없이 렌더링한다', () => {
            // given, when
            const wrapper = mount(VsFooter, { props: { layout: true } });

            // then
            expect(wrapper.find('.vs-footer').exists()).toBe(true);
        });
    });
});
