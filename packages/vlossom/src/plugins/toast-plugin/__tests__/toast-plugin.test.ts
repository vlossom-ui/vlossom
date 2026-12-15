import { describe, it, expect, vi, afterEach } from 'vitest';
import { useOverlayContainerStore, useToastContainerStore } from '@/stores';
import { createToastPlugin } from './../toast-plugin';

describe('toast-plugin', () => {
    afterEach(() => {
        useOverlayContainerStore().clear();
        useToastContainerStore().clear();
        vi.restoreAllMocks();
    });

    it('container를 찾지 못하면 ToastView와 toast를 등록하지 않는다', () => {
        // given
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const toast = createToastPlugin();

        // when
        toast.show('hello', { container: '#missing-container' });

        // then
        expect(useOverlayContainerStore().overlayViewMap.value.size).toBe(0);
        expect(useToastContainerStore().get('#missing-container')).toEqual([]);
    });

    it('container가 있으면 ToastView와 toast를 등록한다', () => {
        // given
        const toast = createToastPlugin();

        // when
        toast.show('hello');

        // then
        expect(useOverlayContainerStore().overlayViewMap.value.size).toBe(1);
        expect(useToastContainerStore().get('body')).toHaveLength(1);
    });
});
