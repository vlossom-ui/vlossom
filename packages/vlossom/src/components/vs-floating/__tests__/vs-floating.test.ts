import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import VsFloating from './../VsFloating.vue';

describe('VsFloating', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        const target = document.createElement('button');
        target.id = 'floating-target';
        document.body.appendChild(target);
    });

    afterEach(() => {
        document.body.innerHTML = '';
        vi.useRealTimers();
    });

    it('열린 상태로 언마운트되면 지연 타이머 없이 바로 정리된다', async () => {
        // given
        const wrapper = mount(VsFloating, {
            props: { target: '#floating-target', modelValue: true },
            slots: { default: 'content' },
            attachTo: document.body,
        });
        await vi.advanceTimersByTimeAsync(0);

        // when
        wrapper.unmount();

        // then
        expect(vi.getTimerCount()).toBe(0);
    });
});
