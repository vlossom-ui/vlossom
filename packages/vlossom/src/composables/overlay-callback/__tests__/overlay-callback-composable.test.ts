import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { effectScope, ref, nextTick } from 'vue';
import * as stores from '@/stores';
import { OverlayCallbackStore } from '@/stores';
import { ANIMATION_DURATION, type OverlayCallbacks } from '@/declaration';
import { useOverlayCallback } from './../overlay-callback-composable';

describe('useOverlayCallback', () => {
    let overlayCallbackStore: OverlayCallbackStore;

    beforeEach(() => {
        overlayCallbackStore = new OverlayCallbackStore();
        vi.spyOn(stores, 'useOverlayCallbackStore').mockReturnValue(overlayCallbackStore);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    describe('초기 상태', () => {
        it('isActivated, isUnmounting이 false로 초기화되어야 한다', () => {
            // given
            const id = ref('test-id');
            const callbacks = ref<OverlayCallbacks>({});

            // when
            const { isActivated, isUnmounting } = useOverlayCallback(id, callbacks);

            // then
            expect(isActivated.value).toBe(false);
            expect(isUnmounting.value).toBe(false);
        });

        it('id가 주어지면 overlayId가 해당 값이어야 한다', () => {
            // given
            const testId = 'custom-overlay-id';
            const id = ref(testId);
            const callbacks = ref<OverlayCallbacks>({});

            // when
            const { overlayId } = useOverlayCallback(id, callbacks);

            // then
            expect(overlayId.value).toBe(testId);
        });

        it('id가 빈 문자열이면 자동 생성된 innerId를 사용해야 한다', () => {
            // given
            const id = ref('');
            const callbacks = ref<OverlayCallbacks>({});

            // when
            const { overlayId } = useOverlayCallback(id, callbacks);

            // then
            expect(overlayId.value).toBeTruthy();
            expect(overlayId.value).not.toBe('');
        });
    });

    describe('activate 함수', () => {
        it('mountOverlay를 호출하면 isMounted가 true가 되어야 한다', () => {
            // given
            const id = ref('test-id');
            const callbacks = ref<OverlayCallbacks>({});
            const { isActivated, activate } = useOverlayCallback(id, callbacks);

            // when
            activate();

            // then
            expect(isActivated.value).toBe(true);
        });

        it('mountOverlay를 호출하면 store에 콜백이 push되어야 한다', async () => {
            // given
            const id = ref('test-id');
            const callbacks = ref<OverlayCallbacks>({});
            const { activate, overlayId } = useOverlayCallback(id, callbacks);
            const pushSpy = vi.spyOn(overlayCallbackStore, 'push');

            // when
            activate();
            await nextTick();

            // then
            expect(pushSpy).toHaveBeenCalledWith(overlayId.value, callbacks);
        });
    });

    describe('deactivate 함수', () => {
        it('unmountOverlay를 호출하면 isMounted가 false가 되어야 한다', () => {
            // given
            const id = ref('test-id');
            const callbacks = ref<OverlayCallbacks>({});
            const { isActivated, activate, deactivate } = useOverlayCallback(id, callbacks);
            activate();

            // when
            deactivate();

            // then
            expect(isActivated.value).toBe(false);
        });

        it('unmountOverlay를 호출하면 isUnmounting이 true가 되었다가 애니메이션 duration 후 false가 되어야 한다', async () => {
            // given
            vi.useFakeTimers();
            const id = ref('test-id');
            const callbacks = ref<OverlayCallbacks>({});
            const { isUnmounting, activate, deactivate } = useOverlayCallback(id, callbacks);
            activate();
            await nextTick();

            // when
            deactivate();
            await nextTick();

            // then
            expect(isUnmounting.value).toBe(true);

            // 애니메이션 시간이 지나면
            vi.advanceTimersByTime(ANIMATION_DURATION);
            expect(isUnmounting.value).toBe(false);

            vi.useRealTimers();
        });

        it('unmountOverlay를 호출하면 store에서 콜백이 remove되어야 한다', async () => {
            // given
            const id = ref('test-id');
            const callbacks = ref<OverlayCallbacks>({});
            const { activate, deactivate, overlayId } = useOverlayCallback(id, callbacks);
            const removeSpy = vi.spyOn(overlayCallbackStore, 'remove');

            activate();
            await nextTick();

            // when
            deactivate();
            await nextTick();

            // then
            expect(removeSpy).toHaveBeenCalledWith(overlayId.value);
        });
    });

    describe('watch isActivated', () => {
        it('isMounted가 true로 변경되면 store에 push되어야 한다', async () => {
            // given
            const id = ref('test-id');
            const callbacks = ref<OverlayCallbacks>({});
            const { isActivated, overlayId } = useOverlayCallback(id, callbacks);
            const pushSpy = vi.spyOn(overlayCallbackStore, 'push');

            // when
            isActivated.value = true;
            await nextTick();

            // then
            expect(pushSpy).toHaveBeenCalledWith(overlayId.value, callbacks);
        });

        it('isMounted가 false로 변경되면 store에서 remove되어야 한다', async () => {
            // given
            const id = ref('test-id');
            const callbacks = ref<OverlayCallbacks>({});
            const { isActivated, overlayId } = useOverlayCallback(id, callbacks);
            const removeSpy = vi.spyOn(overlayCallbackStore, 'remove');

            // 먼저 마운트하고
            isActivated.value = true;
            await nextTick();

            // when
            isActivated.value = false;
            await nextTick();

            // then
            expect(removeSpy).toHaveBeenCalledWith(overlayId.value);
        });
    });

    describe('통합 테스트', () => {
        it('전체적인 라이프사이클이 올바르게 동작해야 한다', async () => {
            // given
            vi.useFakeTimers();
            const id = ref('lifecycle-test');
            const callbacks = ref<OverlayCallbacks>({});

            const { isActivated, isUnmounting, activate, deactivate, overlayId } = useOverlayCallback(id, callbacks);
            const pushSpy = vi.spyOn(overlayCallbackStore, 'push');
            const removeSpy = vi.spyOn(overlayCallbackStore, 'remove');

            // 초기 상태 확인
            expect(isActivated.value).toBe(false);
            expect(isUnmounting.value).toBe(false);
            expect(overlayId.value).toBe('lifecycle-test');

            // when - mount
            activate();
            await nextTick();

            // then - 마운트된 상태
            expect(isActivated.value).toBe(true);
            expect(isUnmounting.value).toBe(false);
            expect(pushSpy).toHaveBeenCalledWith('lifecycle-test', callbacks);

            // when - unmount
            deactivate();
            await nextTick();

            // then - 언마운트 중 상태
            expect(isActivated.value).toBe(false);
            expect(isUnmounting.value).toBe(true);
            expect(removeSpy).toHaveBeenCalledWith('lifecycle-test');

            // when - 애니메이션 완료
            vi.advanceTimersByTime(ANIMATION_DURATION);

            // then - 언마운트 완료
            expect(isUnmounting.value).toBe(false);

            vi.useRealTimers();
        });
    });

    describe('id 변경', () => {
        it('활성화된 상태에서 id가 바뀐 뒤 비활성화해도 push했던 id로 remove되어 스택이 비어야 한다', async () => {
            // given
            const id = ref('old-id');
            const { activate, deactivate } = useOverlayCallback(id);
            activate();
            await nextTick();
            expect(overlayCallbackStore.overlays.value.map(([stackId]) => stackId)).toEqual(['old-id']);

            // when
            id.value = 'new-id';
            deactivate();
            await nextTick();

            // then
            expect(overlayCallbackStore.overlays.value).toHaveLength(0);
        });

        it('활성화된 상태에서 id가 바뀐 뒤 scope가 정리되어도 스택이 비어야 한다', async () => {
            // given
            const scope = effectScope();
            const id = ref('old-id');
            const { activate } = scope.run(() => useOverlayCallback(id))!;
            activate();
            await nextTick();

            // when
            id.value = 'new-id';
            scope.stop();

            // then
            expect(overlayCallbackStore.overlays.value).toHaveLength(0);
        });

        it('활성화한 적 없이 비활성화해도 remove를 호출하지 않아야 한다', async () => {
            // given
            const id = ref('test-id');
            const { isActivated, deactivate } = useOverlayCallback(id);
            const removeSpy = vi.spyOn(overlayCallbackStore, 'remove');

            // when
            deactivate();
            await nextTick();

            // then
            expect(isActivated.value).toBe(false);
            expect(removeSpy).not.toHaveBeenCalled();
        });
    });

    describe('scope dispose', () => {
        it('활성 상태로 scope가 정리되면 store에서 콜백이 제거되어야 한다', async () => {
            // given
            const scope = effectScope();
            const id = ref('test-id');
            const { activate } = scope.run(() => useOverlayCallback(id))!;
            activate();
            await nextTick();
            expect(overlayCallbackStore.overlays.value).toHaveLength(1);

            // when
            scope.stop();

            // then
            expect(overlayCallbackStore.overlays.value).toHaveLength(0);
        });
    });
});
