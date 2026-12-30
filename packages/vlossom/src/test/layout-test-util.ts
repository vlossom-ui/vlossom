import { mount } from '@vue/test-utils';
import { defineComponent, h, inject, type VNodeChild } from 'vue';
import { vi } from 'vitest';
import VsLayout from '@/components/vs-layout/VsLayout.vue';
import { LAYOUT_STORE_KEY } from '@/declaration';
import type { LayoutStore } from '@/stores';

export function mountInLayout(children: () => VNodeChild) {
    let layoutStore!: LayoutStore;
    const StoreProbe = defineComponent({
        setup() {
            layoutStore = inject(LAYOUT_STORE_KEY)!;
            return () => null;
        },
    });
    const wrapper = mount(VsLayout, { slots: { default: () => [h(StoreProbe), children()] as any } });
    return { wrapper, layoutStore };
}

export const LIST_ROW_HEIGHT = 32;
export const LIST_VIEWPORT_HEIGHT = 320;

// jsdom은 레이아웃을 계산하지 않으므로 VsGroupedList의 스크롤 영역과 행 크기를 흉내낸다
export function mockListLayout() {
    const isScrollBody = (el: HTMLElement) => el.classList.contains('vs-inner-scroll-body');
    const mockHeight = (key: 'offsetHeight' | 'clientHeight' | 'scrollHeight', bodyHeight: number) => {
        vi.spyOn(HTMLElement.prototype, key, 'get').mockImplementation(function (this: HTMLElement) {
            return isScrollBody(this) ? bodyHeight : LIST_ROW_HEIGHT;
        });
    };
    mockHeight('offsetHeight', LIST_VIEWPORT_HEIGHT);
    mockHeight('clientHeight', LIST_VIEWPORT_HEIGHT);
    mockHeight('scrollHeight', 100000);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        const rows = Array.from(document.querySelectorAll('.vs-grouped-list-item'));
        const top = Math.max(rows.indexOf(this), 0) * LIST_ROW_HEIGHT;
        return new DOMRect(0, top, 0, isScrollBody(this) ? LIST_VIEWPORT_HEIGHT : LIST_ROW_HEIGHT);
    });
}
