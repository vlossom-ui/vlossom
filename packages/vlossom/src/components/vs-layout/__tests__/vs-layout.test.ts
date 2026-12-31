import { defineComponent, h, inject, nextTick, ref, type Ref } from 'vue';
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { LAYOUT_PROVIDED_KEY } from '@/declaration';
import { LayoutStore } from '@/stores';
import { mountInLayout } from '@/test/layout-test-util';
import VsDrawer from '@/components/vs-drawer/VsDrawer.vue';
import VsFooter from '@/components/vs-footer/VsFooter.vue';
import VsHeader from '@/components/vs-header/VsHeader.vue';
import VsLayout from './../VsLayout.vue';

describe('VsLayout', () => {
    describe('provide', () => {
        it('레이아웃마다 별도의 LayoutStore를 제공한다', () => {
            // given, when
            const first = mountInLayout(() => null);
            const second = mountInLayout(() => null);

            // then
            expect(first.layoutStore).toBeInstanceOf(LayoutStore);
            expect(second.layoutStore).toBeInstanceOf(LayoutStore);
            expect(first.layoutStore).not.toBe(second.layoutStore);
        });

        it('자식에게 레이아웃 안에 있음을 알린다', () => {
            // given
            const Child = defineComponent({
                setup: () => ({ isInLayout: inject<boolean>(LAYOUT_PROVIDED_KEY, false) }),
                template: '<div />',
            });

            // when
            const wrapper = mount(VsLayout, { slots: { default: Child } });

            // then
            expect(wrapper.findComponent(Child).vm.isInLayout).toBe(true);
        });
    });

    describe('자식 변경', () => {
        it('header/footer/drawer가 언마운트되면 layoutStore의 해당 항목이 기본값으로 돌아간다', async () => {
            // given
            const shown = ref(true);
            const { layoutStore } = mountInLayout(() => {
                if (!shown.value) {
                    return null;
                }
                return [
                    h(VsHeader, { layout: true, position: 'fixed' }),
                    h(VsFooter, { layout: true, position: 'fixed' }),
                    h(VsDrawer, { layout: true, modelValue: true, placement: 'left' }),
                ];
            });
            await nextTick();
            expect(layoutStore.header.value.position).toBe('fixed');
            expect(layoutStore.footer.value.position).toBe('fixed');
            expect(layoutStore.drawers.value.left.isOpen).toBe(true);

            // when
            shown.value = false;
            await nextTick();

            // then
            expect(layoutStore.header.value).toEqual({ position: 'relative', height: '' });
            expect(layoutStore.footer.value).toEqual({ position: 'relative', height: '' });
            expect(layoutStore.drawers.value.left.isOpen).toBe(false);
        });

        it('drawer의 placement가 바뀌면 이전 placement 항목이 기본값으로 돌아간다', async () => {
            // given
            const placement: Ref<'left' | 'right'> = ref('left');
            const { layoutStore } = mountInLayout(() =>
                h(VsDrawer, { layout: true, modelValue: true, placement: placement.value }),
            );
            await nextTick();

            // when
            placement.value = 'right';
            await nextTick();

            // then
            expect(layoutStore.drawers.value.left.isOpen).toBe(false);
            expect(layoutStore.drawers.value.right.isOpen).toBe(true);
        });
    });
});
