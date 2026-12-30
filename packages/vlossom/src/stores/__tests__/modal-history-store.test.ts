import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { MODAL_BACK, MODAL_HISTORY_STATE_KEY } from '@/declaration';
import { ModalHistoryStore } from './../modal-history-store';
import { OverlayCallbackStore } from './../overlay-callback-store';

// history를 mock하지 않고 jsdom의 실제 이동과 popstate로 검증한다
describe('ModalHistoryStore', () => {
    const wait = (ms = 40) => new Promise((resolve) => setTimeout(resolve, ms));
    const isOnEntry = () => window.history.state?.[MODAL_HISTORY_STATE_KEY] === window.location.href;
    const routerListener = vi.fn();
    // vue-router처럼 listening이 false이면 popstate를 무시한다
    const router = { listening: true };
    const onRouterPopstate = () => router.listening && routerListener();
    let overlays: OverlayCallbackStore;
    let store: ModalHistoryStore;
    let page = 0;

    function open(id: string, onBack: () => boolean | Promise<boolean> = () => close(id)) {
        overlays.push(id, ref({ [MODAL_BACK]: onBack }));
        store.push(id, router);
    }

    function close(id: string) {
        overlays.remove(id);
        store.release(id);
        return true;
    }

    async function pressBack() {
        window.history.back();
        await wait();
    }

    beforeEach(() => {
        overlays = new OverlayCallbackStore();
        store = new ModalHistoryStore(overlays);
        page++;
        window.history.pushState({ page: 'previous' }, '', `/previous-${page}`);
        window.history.pushState({ page: 'base' }, '', `/base-${page}`);
        routerListener.mockClear();
        window.addEventListener('popstate', onRouterPopstate);
    });

    afterEach(async () => {
        ['modal', 'bottom', 'top', 'next'].forEach((id) => store.release(id));
        await store.whenSettled();
        window.removeEventListener('popstate', onRouterPopstate);
        vi.restoreAllMocks();
    });

    it('뒤로가기로 모달을 닫으면 원래 entry에 머문다', async () => {
        open('modal');
        expect(isOnEntry()).toBe(true);

        await pressBack();

        expect(overlays.overlays.value).toHaveLength(0);
        expect(window.history.state).toEqual({ page: 'base' });
    });

    it('모달이 여러 개여도 entry는 하나이고, 뒤로가기마다 최상단부터 하나씩 닫는다', async () => {
        const pushState = vi.spyOn(window.history, 'pushState');
        open('bottom');
        open('top');
        expect(pushState).toHaveBeenCalledTimes(1);

        await pressBack();
        expect(overlays.overlays.value.map(([id]) => id)).toEqual(['bottom']);
        expect(isOnEntry()).toBe(true);

        await pressBack();
        expect(overlays.overlays.value).toHaveLength(0);
        expect(window.history.state).toEqual({ page: 'base' });
    });

    it('닫기를 거부하면 모달과 entry를 유지한다', async () => {
        open('modal', () => false);

        await pressBack();
        await pressBack();

        expect(overlays.overlays.value).toHaveLength(1);
        expect(isOnEntry()).toBe(true);
    });

    it('back 콜백이 예외를 던져도 entry를 유지한다', async () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        open('modal', async () => {
            throw new Error('beforeClose failed');
        });

        await pressBack();

        expect(errorSpy).toHaveBeenCalledWith('[Vlossom] ModalHistoryStore: Modal back-close callback failed.');
        expect(isOnEntry()).toBe(true);
    });

    it('beforeClose 대기 중 뒤로가기를 반복해도 페이지를 떠나거나 콜백을 중복 실행하지 않는다', async () => {
        let resolveClose!: (result: boolean) => void;
        const onBack = vi.fn(() => new Promise<boolean>((resolve) => (resolveClose = resolve)));
        open('modal', onBack);

        await pressBack();
        await pressBack();

        expect(onBack).toHaveBeenCalledTimes(1);
        expect(isOnEntry()).toBe(true);
        resolveClose(false);
    });

    it('beforeClose 대기 중에 연 확인 모달도 뒤로가기로 닫는다', async () => {
        open('bottom', () => {
            open('top');
            return new Promise<boolean>(() => undefined);
        });

        await pressBack();
        expect(overlays.overlays.value.map(([id]) => id)).toEqual(['bottom', 'top']);
        await pressBack();

        expect(overlays.overlays.value.map(([id]) => id)).toEqual(['bottom']);
        expect(isOnEntry()).toBe(true);
    });

    it('backClose가 꺼진 모달이 위에 있으면 아무 모달도 닫지 않는다', async () => {
        const onTopBack = vi.fn(() => true);
        open('bottom');
        overlays.push('top', ref({ [MODAL_BACK]: onTopBack }));

        await pressBack();

        expect(onTopBack).not.toHaveBeenCalled();
        expect(overlays.overlays.value).toHaveLength(2);
        expect(isOnEntry()).toBe(true);
    });

    it('모달이 아닌 overlay가 위에 있어도 모달을 닫는다', async () => {
        open('modal');
        overlays.push('select-dropdown', ref({}));

        await pressBack();

        expect(overlays.overlays.value.map(([id]) => id)).toEqual(['select-dropdown']);
    });

    it('다른 방법으로 닫으면 라우터에 알리지 않고 entry를 되감는다', async () => {
        open('modal');
        close('modal');
        await store.whenSettled();

        expect(window.history.state).toEqual({ page: 'base' });
        expect(routerListener).not.toHaveBeenCalled();
        expect(router.listening).toBe(true);
    });

    it('whenSettled 이후의 라우트 이동은 취소되지 않는다', async () => {
        open('modal');
        close('modal');
        await store.whenSettled();
        window.history.pushState({ page: 'next' }, '', `/next-${page}`);
        await wait();

        expect(window.location.pathname).toBe(`/next-${page}`);
    });

    it.each(['pushState', 'replaceState'] as const)('닫은 직후의 %s 이동을 되감지 않는다', async (method) => {
        open('modal');
        close('modal');
        // 라우터는 replace할 때 기존 state를 물려받는다
        window.history[method]({ ...window.history.state, page: 'next' }, '', `/next-${page}`);
        await wait();

        expect(window.location.pathname).toBe(`/next-${page}`);
    });

    it('되감기가 실행되기 직전에 push된 페이지로 돌려놓는다', async () => {
        open('modal');
        const go = window.history.go.bind(window.history);
        vi.spyOn(window.history, 'go').mockImplementationOnce((delta) => {
            go(delta);
            window.history.pushState({ page: 'next' }, '', `/next-${page}`);
        });
        close('modal');
        await wait();

        expect(window.location.pathname).toBe(`/next-${page}`);
        expect(routerListener).not.toHaveBeenCalled();
    });

    it('닫자마자 다시 열면 entry를 재사용한다', async () => {
        const go = vi.spyOn(window.history, 'go');
        open('modal');
        close('modal');
        open('next');
        await wait();

        expect(go).not.toHaveBeenCalled();
        expect(isOnEntry()).toBe(true);
    });

    it('되감는 도중 열린 모달도 뒤로가기로 닫힌다', async () => {
        open('modal');
        const go = window.history.go.bind(window.history);
        vi.spyOn(window.history, 'go').mockImplementationOnce((delta) => {
            go(delta);
            open('next');
        });
        close('modal');
        await wait();
        expect(isOnEntry()).toBe(true);

        await pressBack();
        expect(overlays.overlays.value).toHaveLength(0);
    });

    it('새로고침 뒤 남은 entry 위에서 연 모달도 한 번의 뒤로가기로 닫힌다', async () => {
        window.history.pushState({ [MODAL_HISTORY_STATE_KEY]: window.location.href }, '');
        open('modal');

        await pressBack();

        expect(overlays.overlays.value).toHaveLength(0);
        expect(window.history.state).toEqual({ page: 'base' });
    });

    it('popstate가 오지 않아도 whenSettled는 완료되고 되감기를 반복하지 않는다', async () => {
        open('modal');
        const go = vi.spyOn(window.history, 'go').mockImplementation(() => undefined);
        close('modal');
        await store.whenSettled();
        await wait();

        expect(go).toHaveBeenCalledTimes(1);
        expect(router.listening).toBe(true);
    });
});
