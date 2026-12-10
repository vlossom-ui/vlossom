import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, inject, nextTick, ref } from 'vue';
import VsLayout from './../VsLayout.vue';
import VsHeader from '@/components/vs-header/VsHeader.vue';
import VsFooter from '@/components/vs-footer/VsFooter.vue';
import VsDrawer from '@/components/vs-drawer/VsDrawer.vue';
import { LayoutStore } from '@/stores';
import { LAYOUT_PROVIDED_KEY, LAYOUT_STORE_KEY } from '@/declaration';

describe('VsLayout', () => {
    let layoutStore: LayoutStore;

    beforeEach(() => {
        layoutStore = new LayoutStore();

        vi.spyOn(LayoutStore, 'getDefaultLayoutStore').mockImplementation(() => layoutStore);
    });

    describe('LayoutStore 제공', () => {
        it('LAYOUT_STORE_KEY로 LayoutStore 인스턴스를 제공해야 한다', () => {
            // given
            const ChildComponent = defineComponent({
                name: 'TestChild',
                setup() {
                    const injectedLayoutStore = inject(LAYOUT_STORE_KEY);
                    return { injectedLayoutStore };
                },
                template: '<div>test</div>',
            });

            // when
            const wrapper = mount(VsLayout, {
                slots: {
                    default: ChildComponent,
                },
            });

            const childWrapper = wrapper.findComponent(ChildComponent);

            // then
            expect(childWrapper.vm.injectedLayoutStore).toBeDefined();
            expect(childWrapper.vm.injectedLayoutStore).toBe(layoutStore);
            expect(childWrapper.vm.injectedLayoutStore).toBeInstanceOf(LayoutStore);
        });
    });

    describe('레이아웃 자식 언마운트', () => {
        it('header/footer/drawer가 언마운트되면 layout store의 해당 항목이 기본값으로 돌아간다', async () => {
            // given
            const shown = ref(true);
            mount(
                defineComponent({
                    components: { VsLayout, VsHeader, VsFooter, VsDrawer },
                    setup: () => ({ shown }),
                    template: `
                        <vs-layout>
                            <template v-if="shown">
                                <vs-header layout position="fixed" />
                                <vs-footer layout position="fixed" />
                                <vs-drawer layout :model-value="true" placement="left" />
                            </template>
                        </vs-layout>
                    `,
                }),
            );
            await nextTick();
            expect(layoutStore.header.value.position).toBe('fixed');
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
            const placement = ref<'left' | 'right'>('left');
            mount(
                defineComponent({
                    components: { VsLayout, VsDrawer },
                    setup: () => ({ placement }),
                    template: '<vs-layout><vs-drawer layout :model-value="true" :placement /></vs-layout>',
                }),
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

    describe('LAYOUT_PROVIDED 마커 제공', () => {
        it('LAYOUT_PROVIDED_KEY로 true를 provide해야 한다', () => {
            // given
            const ChildComponent = defineComponent({
                name: 'TestChild',
                setup() {
                    const injectedFlag = inject<boolean>(LAYOUT_PROVIDED_KEY, false);
                    return { injectedFlag };
                },
                template: '<div>test</div>',
            });

            // when
            const wrapper = mount(VsLayout, {
                slots: {
                    default: ChildComponent,
                },
            });

            const childWrapper = wrapper.findComponent(ChildComponent);

            // then
            expect(childWrapper.vm.injectedFlag).toBe(true);
        });
    });
});
