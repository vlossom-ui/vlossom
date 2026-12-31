import { effectScope, ref, nextTick, type Ref } from 'vue';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useOverlayCallbackStore } from '@/stores';
import { ANIMATION_DURATION, type OverlayCallbacks } from '@/declaration';
import { useOverlayCallback } from './../overlay-callback-composable';

describe('useOverlayCallback', () => {
    const overlayCallbackStore = useOverlayCallbackStore();

    function getOverlayIds() {
        return overlayCallbackStore.overlays.value.map(([id]) => id);
    }

    afterEach(() => {
        overlayCallbackStore.clear();
        vi.useRealTimers();
    });

    describe('초기 상태', () => {
        it('isActivated, isUnmounting이 false로 초기화된다', () => {
            // given
            const id = ref('test-id');
            const callbacks: Ref<OverlayCallbacks> = ref({});

            // when
            const { isActivated, isUnmounting } = useOverlayCallback(id, callbacks);

            // then
            expect(isActivated.value).toBe(false);
            expect(isUnmounting.value).toBe(false);
        });

        it('id가 주어지면 overlayId가 해당 값이다', () => {
            // given
            const testId = 'custom-overlay-id';
            const id = ref(testId);
            const callbacks: Ref<OverlayCallbacks> = ref({});

            // when
            const { overlayId } = useOverlayCallback(id, callbacks);

            // then
            expect(overlayId.value).toBe(testId);
        });

        it('id가 빈 문자열이면 자동 생성된 innerId를 사용한다', () => {
            // given
            const id = ref('');
            const callbacks: Ref<OverlayCallbacks> = ref({});

            // when
            const { overlayId } = useOverlayCallback(id, callbacks);

            // then
            expect(overlayId.value).toBeTruthy();
            expect(overlayId.value).not.toBe('');
        });
    });

    describe('activate 함수', () => {
        it('activate를 호출하면 isActivated가 true가 된다', () => {
            // given
            const id = ref('test-id');
            const callbacks: Ref<OverlayCallbacks> = ref({});
            const { isActivated, activate } = useOverlayCallback(id, callbacks);

            // when
            activate();

            // then
            expect(isActivated.value).toBe(true);
        });

        it('activate를 호출하면 store에 등록된다', async () => {
            // given
            const id = ref('test-id');
            const callbacks: Ref<OverlayCallbacks> = ref({});
            const { activate } = useOverlayCallback(id, callbacks);

            // when
            activate();
            await nextTick();

            // then
            expect(getOverlayIds()).toEqual(['test-id']);
        });
    });

    describe('deactivate 함수', () => {
        it('deactivate를 호출하면 isActivated가 false가 된다', () => {
            // given
            const id = ref('test-id');
            const callbacks: Ref<OverlayCallbacks> = ref({});
            const { isActivated, activate, deactivate } = useOverlayCallback(id, callbacks);
            activate();

            // when
            deactivate();

            // then
            expect(isActivated.value).toBe(false);
        });

        it('deactivate를 호출하면 isUnmounting이 true가 되었다가 애니메이션 duration 후 false가 된다', async () => {
            // given
            vi.useFakeTimers();
            const id = ref('test-id');
            const callbacks: Ref<OverlayCallbacks> = ref({});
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
        });

        it('deactivate를 호출하면 store에서 제거된다', async () => {
            // given
            const id = ref('test-id');
            const callbacks: Ref<OverlayCallbacks> = ref({});
            const { activate, deactivate } = useOverlayCallback(id, callbacks);

            activate();
            await nextTick();

            // when
            deactivate();
            await nextTick();

            // then
            expect(getOverlayIds()).toEqual([]);
        });
    });

    describe('watch isActivated', () => {
        it('isActivated가 true로 바뀌면 store에 등록된다', async () => {
            // given
            const id = ref('test-id');
            const callbacks: Ref<OverlayCallbacks> = ref({});
            const { isActivated } = useOverlayCallback(id, callbacks);

            // when
            isActivated.value = true;
            await nextTick();

            // then
            expect(getOverlayIds()).toEqual(['test-id']);
        });

        it('isActivated가 false로 바뀌면 store에서 제거된다', async () => {
            // given
            const id = ref('test-id');
            const callbacks: Ref<OverlayCallbacks> = ref({});
            const { isActivated } = useOverlayCallback(id, callbacks);

            // 먼저 마운트하고
            isActivated.value = true;
            await nextTick();

            // when
            isActivated.value = false;
            await nextTick();

            // then
            expect(getOverlayIds()).toEqual([]);
        });
    });

    describe('라이프사이클', () => {
        it('활성화, 비활성화, 애니메이션 종료 순으로 상태가 바뀐다', async () => {
            // given
            vi.useFakeTimers();
            const id = ref('lifecycle-test');
            const callbacks: Ref<OverlayCallbacks> = ref({});

            const { isActivated, isUnmounting, activate, deactivate, overlayId } = useOverlayCallback(id, callbacks);

            // 초기 상태 확인
            expect(isActivated.value).toBe(false);
            expect(isUnmounting.value).toBe(false);
            expect(overlayId.value).toBe('lifecycle-test');

            // when
            activate();
            await nextTick();

            // then
            expect(isActivated.value).toBe(true);
            expect(isUnmounting.value).toBe(false);
            expect(getOverlayIds()).toEqual(['lifecycle-test']);

            // when
            deactivate();
            await nextTick();

            // then: 애니메이션이 끝날 때까지 언마운트 중이다
            expect(isActivated.value).toBe(false);
            expect(isUnmounting.value).toBe(true);
            expect(getOverlayIds()).toEqual([]);

            // when
            vi.advanceTimersByTime(ANIMATION_DURATION);

            // then
            expect(isUnmounting.value).toBe(false);
        });
    });

    describe('id 변경', () => {
        it('활성화된 상태에서 id가 바뀐 뒤 비활성화해도 등록했던 id로 제거되어 스택이 비어 있다', async () => {
            // given
            const id = ref('old-id');
            const { activate, deactivate } = useOverlayCallback(id);
            activate();
            await nextTick();
            expect(getOverlayIds()).toEqual(['old-id']);

            // when
            id.value = 'new-id';
            deactivate();
            await nextTick();

            // then
            expect(overlayCallbackStore.overlays.value).toHaveLength(0);
        });

        it('활성화된 상태에서 id가 바뀐 뒤 scope가 정리되어도 스택이 비어 있다', async () => {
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

        it('활성화한 적 없이 비활성화하면 같은 id로 등록된 다른 overlay를 지우지 않는다', async () => {
            // given
            const { isActivated, deactivate } = useOverlayCallback(ref('test-id'));
            overlayCallbackStore.push('test-id', ref({}));

            // when
            deactivate();
            await nextTick();

            // then
            expect(isActivated.value).toBe(false);
            expect(getOverlayIds()).toEqual(['test-id']);
        });
    });

    describe('scope dispose', () => {
        it('활성 상태로 scope가 정리되면 store에서 콜백이 제거된다', async () => {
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
