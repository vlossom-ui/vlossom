import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { deviceUtil } from '@/utils';
import { ScrollLockStore } from './../scroll-lock-store';

describe('scroll-lock-store', () => {
    let store: ScrollLockStore;
    let element: HTMLElement;

    beforeEach(() => {
        store = new ScrollLockStore();
        element = document.createElement('div');
        document.body.appendChild(element);
    });

    afterEach(() => {
        element.remove();
        vi.restoreAllMocks();
    });

    it('lock 시 element의 스크롤을 잠그고, 마지막 unlock 시 원래 상태로 복원해야 한다', () => {
        // given
        element.style.overflow = 'auto';

        // when
        store.lock('owner-1', element);

        // then
        expect(element.style.overflow).toBe('hidden');

        // when
        store.unlock('owner-1', element);

        // then
        expect(element.style.overflow).toBe('auto');
    });

    it('같은 element를 여러 owner가 잠그면, 모든 owner가 unlock 할 때까지 잠금이 유지되어야 한다', () => {
        // given
        store.lock('owner-1', element);
        store.lock('owner-2', element);
        expect(element.style.overflow).toBe('hidden');

        // when - 먼저 잠근 owner가 먼저 unlock
        store.unlock('owner-1', element);

        // then - 아직 owner-2가 잠그고 있으므로 유지
        expect(element.style.overflow).toBe('hidden');

        // when - 마지막 owner unlock
        store.unlock('owner-2', element);

        // then
        expect(element.style.overflow).toBe('');
    });

    it('원본 상태는 첫 lock 시점에만 캡처되어 stacking 시에도 오염되지 않아야 한다', () => {
        // given
        element.style.overflow = 'scroll';

        // when
        store.lock('owner-1', element);
        store.lock('owner-2', element);
        store.unlock('owner-2', element);
        store.unlock('owner-1', element);

        // then
        expect(element.style.overflow).toBe('scroll');
    });

    it('같은 element를 잠그는 모달을 연속 전환해도 마지막 unlock 시 원래 상태로 복원되어야 한다', () => {
        // given
        element.style.overflow = 'auto';

        // when - 첫 모달이 잠그고
        store.lock('owner-1', element);
        expect(element.style.overflow).toBe('hidden');

        // when - 첫 모달을 닫은 직후 곧바로 다음 모달을 여는 전환
        store.unlock('owner-1', element);
        store.lock('owner-2', element);

        // then - 다음 모달이 캡처한 원본이 'hidden'으로 오염되지 않아야 한다
        expect(element.style.overflow).toBe('hidden');

        // when - 다음 모달 닫기
        store.unlock('owner-2', element);

        // then
        expect(element.style.overflow).toBe('auto');
    });

    it('동일 owner가 중복 lock/unlock 해도 일관되게 동작해야 한다', () => {
        // given
        store.lock('owner-1', element);
        store.lock('owner-1', element);

        // when
        store.unlock('owner-1', element);

        // then
        expect(element.style.overflow).toBe('');
    });

    it('서로 다른 element는 독립적으로 잠금/복원되어야 한다', () => {
        // given
        const other = document.createElement('div');
        document.body.appendChild(other);

        // when
        store.lock('owner-1', element);

        // then
        expect(element.style.overflow).toBe('hidden');
        expect(other.style.overflow).toBe('');

        other.remove();
    });

    it('clear 시 잠긴 모든 element를 원래 상태로 복원해야 한다', () => {
        // given
        element.style.overflow = 'auto';
        store.lock('owner-1', element);
        store.lock('owner-2', element);

        // when
        store.clear();

        // then
        expect(element.style.overflow).toBe('auto');
    });

    it('기존 padding을 유지한 채 실제 스크롤바 폭만큼 더하고, unlock 시 원래 padding으로 복원해야 한다', () => {
        // given
        vi.spyOn(deviceUtil, 'isTouchDevice').mockReturnValue(false);
        element.style.paddingRight = '24px';
        vi.spyOn(element, 'offsetWidth', 'get').mockReturnValue(117);
        vi.spyOn(element, 'clientWidth', 'get').mockReturnValue(100);

        // when
        store.lock('owner-1', element);

        // then
        expect(element.style.paddingRight).toBe('41px');
        expect(element.style.paddingBottom).toBe('');

        // when
        store.unlock('owner-1', element);

        // then
        expect(element.style.paddingRight).toBe('24px');
    });
});
