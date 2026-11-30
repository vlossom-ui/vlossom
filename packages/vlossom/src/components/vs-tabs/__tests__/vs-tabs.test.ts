import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import VsTabs from './../VsTabs.vue';

describe('VsTabs', () => {
    beforeEach(() => {
        // Mock scrollIntoView and focus
        Element.prototype.scrollIntoView = () => {};
        HTMLElement.prototype.focus = () => {};
    });

    describe('responsive wrapper', () => {
        it('vs-responsive 컴포넌트로 감싸져 있어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                },
            });

            // then
            expect(wrapper.findComponent({ name: 'VsResponsive' }).exists()).toBe(true);
        });

        it('width prop이 전달되어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    width: '500px',
                },
            });

            // then
            const responsive = wrapper.findComponent({ name: 'VsResponsive' });
            expect(responsive.props('width')).toBe('500px');
        });

        it('grid prop이 전달되어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    grid: 6,
                },
            });

            // then
            const responsive = wrapper.findComponent({ name: 'VsResponsive' });
            expect(responsive.props('grid')).toBe(6);
        });

        it('반응형 width 객체가 전달되어야 한다', () => {
            // given
            const responsiveWidth = { xs: '100%', md: '600px' };

            // when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    width: responsiveWidth,
                },
            });

            // then
            const responsive = wrapper.findComponent({ name: 'VsResponsive' });
            expect(responsive.props('width')).toEqual(responsiveWidth);
        });
    });

    describe('props', () => {
        it('tabs prop이 주어지지 않으면 빈 배열이 기본값으로 적용되어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {},
            });

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems).toHaveLength(0);
        });

        it('tabs prop이 주어지면 해당 개수만큼 탭 아이템이 렌더링되어야 한다', () => {
            // given
            const tabs = ['Tab 1', 'Tab 2', 'Tab 3'];

            // when
            const wrapper = mount(VsTabs, {
                props: { tabs },
            });

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems).toHaveLength(3);
            expect(tabItems[0].text()).toBe('Tab 1');
            expect(tabItems[1].text()).toBe('Tab 2');
            expect(tabItems[2].text()).toBe('Tab 3');
        });

        it('modelValue prop이 주어지면 해당 인덱스의 탭이 선택되어야 한다', async () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    modelValue: 1,
                },
            });

            await nextTick();

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems[1].classes()).toContain('vs-selected');
        });

        it('vertical prop이 true이면 vs-vertical 클래스가 적용되어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    vertical: true,
                },
            });

            // then
            expect(wrapper.find('.vs-tabs').classes()).toContain('vs-vertical');
        });

        it('size prop의 기본값은 "md"이며 vs-md 클래스가 적용된다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: { tabs: ['Tab 1', 'Tab 2', 'Tab 3'] },
            });

            // then
            expect(wrapper.find('.vs-tabs').classes()).toContain('vs-md');
        });

        it.each(['xs', 'sm', 'md', 'lg', 'xl'] as const)('size="%s"이면 vs-%s 클래스가 적용된다', (size) => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: { tabs: ['Tab 1', 'Tab 2', 'Tab 3'], size },
            });

            // then
            expect(wrapper.find('.vs-tabs').classes()).toContain(`vs-${size}`);
        });

        it('primary prop이 true이면 vs-primary 클래스가 적용되어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    primary: true,
                },
            });

            // then
            expect(wrapper.find('.vs-tabs').classes()).toContain('vs-primary');
        });

        it('disabled prop에 true가 주어지면 모든 탭에 vs-disabled 클래스가 적용되어야 한다', async () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    disabled: true,
                },
            });

            await nextTick();

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems[0].classes()).toContain('vs-disabled');
            expect(tabItems[1].classes()).toContain('vs-disabled');
            expect(tabItems[2].classes()).toContain('vs-disabled');
        });

        it('disabled prop에 false가 주어지면 모든 탭에 vs-disabled 클래스가 적용되지 않아야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    disabled: false,
                },
            });

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems[0].classes()).not.toContain('vs-disabled');
            expect(tabItems[1].classes()).not.toContain('vs-disabled');
            expect(tabItems[2].classes()).not.toContain('vs-disabled');
        });

        it('disabled prop에 함수가 주어지면 해당 인덱스의 탭에 vs-disabled 클래스가 적용되어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3', 'Tab 4'],
                    disabled: (tab: string, index: number) => [1, 3].includes(index),
                },
            });

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems[0].classes()).not.toContain('vs-disabled');
            expect(tabItems[1].classes()).toContain('vs-disabled');
            expect(tabItems[2].classes()).not.toContain('vs-disabled');
            expect(tabItems[3].classes()).toContain('vs-disabled');
        });

        it('controls prop이 show이면 컨트롤 버튼이 렌더링되어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    controls: 'show',
                },
            });

            // then
            const controls = wrapper.findAll('.vs-tab-control');
            expect(controls).toHaveLength(2);
        });

        it('controls prop이 hide이면 컨트롤 버튼이 렌더링되지 않아야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    controls: 'hide',
                },
            });

            // then
            const controls = wrapper.findAll('.vs-tab-control');
            expect(controls).toHaveLength(0);
        });

        it('controls prop이 auto이면 필요시에만 컨트롤 버튼이 렌더링되어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    controls: 'auto',
                },
            });

            // then
            const controls = wrapper.findAll('.vs-tab-control');
            expect([0, 2]).toContain(controls.length);
        });
    });

    describe('keydown propagation', () => {
        it('처리하지 않는 키(Escape)는 상위로 전파되어야 한다', async () => {
            // given
            const wrapper = mount(VsTabs, { props: { tabs: ['Tab 1', 'Tab 2', 'Tab 3'] }, attachTo: document.body });
            const parentKeys: string[] = [];
            const onKeydown = (e: KeyboardEvent) => parentKeys.push(e.key);
            document.addEventListener('keydown', onKeydown);

            // when
            await wrapper.find('.vs-tab-item').trigger('keydown', { key: 'Escape' });
            await wrapper.find('.vs-tab-item').trigger('keydown', { key: 'ArrowRight' });

            // then
            expect(parentKeys).toEqual(['Escape']);
            document.removeEventListener('keydown', onKeydown);
            wrapper.unmount();
        });
    });

    describe('events', () => {
        it('탭을 클릭하면 update:modelValue 이벤트가 발생해야 한다', async () => {
            // given
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                },
            });

            // when
            const tabItems = wrapper.findAll('.vs-tab-item');
            await tabItems[1].trigger('click');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([1]);
        });

        it('탭을 클릭하면 change 이벤트가 발생해야 한다', async () => {
            // given
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                },
            });

            // when
            const tabItems = wrapper.findAll('.vs-tab-item');
            await tabItems[2].trigger('click');

            // then
            expect(wrapper.emitted('change')).toBeTruthy();
            expect(wrapper.emitted('change')?.[0]).toEqual([2]);
        });

        it('함수를 통해 비활성화된 탭을 클릭하면 이벤트가 발생하지 않고 현재 선택이 유지되어야 한다', async () => {
            // given
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    disabled: (tab: string, index: number) => index === 1,
                },
            });

            // when
            const tabItems = wrapper.findAll('.vs-tab-item');
            await tabItems[1].trigger('click');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeFalsy();
            expect(wrapper.emitted('change')).toBeFalsy();
        });

        it('전체 비활성화된 상태로 마운트되어도 modelValue가 유지된다', async () => {
            // given
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    modelValue: 1,
                    disabled: true,
                },
            });
            await nextTick();

            // then
            expect(wrapper.vm.selectedIndex).toBe(1);
            expect(wrapper.vm.selectedIndex).not.toBe(-1);
        });
    });

    describe('aria attributes', () => {
        it('선택된 탭은 aria-selected가 true여야 한다', async () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    modelValue: 1,
                },
            });

            await nextTick();

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems[0].attributes('aria-selected')).toBe('false');
            expect(tabItems[1].attributes('aria-selected')).toBe('true');
            expect(tabItems[2].attributes('aria-selected')).toBe('false');
        });

        it('비활성화된 탭(함수)은 aria-disabled가 true여야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    disabled: (tab: string, index: number) => index === 1,
                },
            });

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems[0].attributes('aria-disabled')).toBe('false');
            expect(tabItems[1].attributes('aria-disabled')).toBe('true');
            expect(tabItems[2].attributes('aria-disabled')).toBe('false');
        });

        it('전체 비활성화(true)된 탭은 모두 aria-disabled가 true여야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    disabled: true,
                },
            });

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems[0].attributes('aria-disabled')).toBe('true');
            expect(tabItems[1].attributes('aria-disabled')).toBe('true');
            expect(tabItems[2].attributes('aria-disabled')).toBe('true');
        });

        it('선택된 탭은 tabindex가 0이고 나머지는 -1이어야 한다', async () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    modelValue: 1,
                },
            });

            await nextTick();

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems[0].attributes('tabindex')).toBe('-1');
            expect(tabItems[1].attributes('tabindex')).toBe('0');
            expect(tabItems[2].attributes('tabindex')).toBe('-1');
        });
    });

    describe('slot', () => {
        it('tab slot이 주어지면 커스텀 콘텐츠가 렌더링되어야 한다', () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                },
                slots: {
                    tab: '<span class="custom-tab">{{ tab }} - {{ index }}</span>',
                },
            });

            // then
            const customTabs = wrapper.findAll('.custom-tab');
            expect(customTabs).toHaveLength(3);
        });
    });

    describe('reactivity', () => {
        it('tabs 길이가 줄어서 현재 선택이 범위를 벗어나면 가장 가까운 탭을 선택해야 한다', async () => {
            // given
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    modelValue: 2,
                },
            });

            await nextTick();

            // when
            await wrapper.setProps({ tabs: ['New Tab 1', 'New Tab 2'] });
            await nextTick();

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems).toHaveLength(2);
            expect(tabItems[1].classes()).toContain('vs-selected');
            expect(wrapper.emitted('update:modelValue')).toEqual([[1]]);
            expect(wrapper.emitted('change')).toEqual([[1]]);
        });

        it('tabs가 나중에 채워져도 v-model을 -1로 덮어쓰면 안 된다', async () => {
            // given
            const wrapper = mount(VsTabs, { props: { tabs: [], modelValue: 1 } });
            await nextTick();

            // when
            await wrapper.setProps({ tabs: ['A', 'B', 'C'] });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')?.flat() ?? []).not.toContain(-1);
            expect(wrapper.findAll('.vs-tab-item')[1].classes()).toContain('vs-selected');
        });

        it('tabs가 비어도 선택을 유지하고, 다시 채워지면 그 탭을 선택해야 한다', async () => {
            // given
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    modelValue: 2,
                },
            });
            await nextTick();

            // when
            await wrapper.setProps({ tabs: [] });
            await nextTick();

            // then
            expect(wrapper.vm.selectedIndex).toBe(2);
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();

            // when
            await wrapper.setProps({ tabs: ['A', 'B', 'C'] });
            await nextTick();

            // then
            expect(wrapper.findAll('.vs-tab-item')[2].classes()).toContain('vs-selected');
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });

        it('마운트 때 modelValue가 범위를 벗어나면 가장 가까운 탭을 emit해야 한다', async () => {
            // given, when
            const wrapper = mount(VsTabs, { props: { tabs: ['Tab 1'], modelValue: 3 } });
            await nextTick();

            // then
            expect(wrapper.findAll('.vs-tab-item')[0].classes()).toContain('vs-selected');
            expect(wrapper.emitted('update:modelValue')).toEqual([[0]]);
        });

        it('선택된 탭이 비활성화되면 가장 가까운 탭으로 옮기고 거리가 같으면 앞쪽 탭을 골라야 한다', async () => {
            // given
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    modelValue: 1,
                },
            });
            await nextTick();

            // when
            await wrapper.setProps({ disabled: (tab: string, index: number) => index === 1 });
            await nextTick();

            // then
            expect(wrapper.findAll('.vs-tab-item')[0].classes()).toContain('vs-selected');
            expect(wrapper.emitted('update:modelValue')).toEqual([[0]]);
        });

        it('전체 비활성화 상태에서는 범위를 벗어난 modelValue도 유지해야 한다', async () => {
            // given, when
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    modelValue: 5,
                    disabled: true,
                },
            });
            await nextTick();

            // then
            expect(wrapper.vm.selectedIndex).toBe(5);
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });

        it('tabs 길이가 변해도 현재 선택이 여전히 유효 범위에 있으면 유지되어야 한다', async () => {
            // given
            const wrapper = mount(VsTabs, {
                props: {
                    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
                    modelValue: 1,
                },
            });

            await nextTick();

            // when
            await wrapper.setProps({ tabs: ['New Tab 1', 'New Tab 2', 'New Tab 3', 'New Tab 4'] });
            await nextTick();

            // then
            const tabItems = wrapper.findAll('.vs-tab-item');
            expect(tabItems).toHaveLength(4);
            expect(tabItems[1].classes()).toContain('vs-selected');
        });
    });
});
