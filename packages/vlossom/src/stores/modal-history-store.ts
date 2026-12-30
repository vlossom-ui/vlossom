import { MODAL_BACK, MODAL_HISTORY_STATE_KEY } from '@/declaration';
import { logUtil } from '@/utils';
import type { OverlayCallbackStore } from './overlay-callback-store';

// vue-router의 공개 옵션. false인 동안 라우터가 popstate를 무시한다
interface HistoryListeningRouter {
    listening: boolean;
}

interface Traversal {
    delta: 1 | -1;
    returning: boolean;
    timer: ReturnType<typeof setTimeout>;
}

// popstate가 오지 않는 환경에서도 닫기 Promise가 영원히 대기하지 않게 하는 상한
const TRAVERSAL_TIMEOUT = 1000;

/**
 * popstate는 취소할 수 없으므로, backClose 모달이 하나라도 열려 있는 동안 같은 URL의 history entry를 하나만 얹어 둔다.
 * 뒤로가기는 그 entry만 소비하고, reconcile()이 "열린 모달이 있으면 entry 위, 없으면 entry 아래"로 위치를 맞춘다.
 */
export class ModalHistoryStore {
    private openIds = new Set<string>();
    private closingIds = new Set<string>();
    private pageUrl = '';
    // 뒤로가기로 entry 바로 아래에 내려와 있는 상태
    private popped = false;
    private traversal: Traversal | null = null;
    private router: HistoryListeningRouter | undefined;
    private mutedRouter: HistoryListeningRouter | undefined;
    private reconcileTimer: ReturnType<typeof setTimeout> | null = null;
    private settleResolvers: (() => void)[] = [];

    constructor(private overlayCallbackStore: OverlayCallbackStore) {}

    // 라우터가 replace하면서 state를 물려받을 수 있으므로, entry를 만든 URL과 같을 때만 우리 entry로 본다
    private isOnEntry(): boolean {
        return window.history.state?.[MODAL_HISTORY_STATE_KEY] === window.location.href;
    }

    private pushEntry(): void {
        this.pageUrl = window.location.href;
        // 새로고침 등으로 남아 있던 entry 위라면 그대로 재사용한다
        if (!this.isOnEntry()) {
            window.history.pushState({ ...window.history.state, [MODAL_HISTORY_STATE_KEY]: this.pageUrl }, '');
        }
        window.addEventListener('popstate', this.onPopstate);
    }

    // URL이 그대로인 내부 이동 때문에 라우터가 가드를 다시 실행하거나 진행 중인 이동을 취소하지 않게 한다
    private muteRouter(): void {
        if (this.router?.listening) {
            this.router.listening = false;
            this.mutedRouter = this.router;
        }
        // 라우터가 popstate를 무시한 뒤에 다시 켜야 하므로 항상 마지막 리스너가 되게 한다
        window.removeEventListener('popstate', this.onPopstate);
        window.addEventListener('popstate', this.onPopstate);
    }

    private finishTraversal(): void {
        this.traversal = null;
        this.popped = false;
        if (this.mutedRouter) {
            this.mutedRouter.listening = true;
            this.mutedRouter = undefined;
        }
    }

    private traverse(delta: 1 | -1, returning = false): void {
        this.muteRouter();
        const timer = setTimeout(() => {
            this.finishTraversal();
            // 되감기가 동작하지 않는 환경에서 무한히 재시도하지 않는다
            if (this.openIds.size) {
                this.reconcile();
            } else {
                this.settle();
            }
        }, TRAVERSAL_TIMEOUT);
        this.traversal = { delta, returning, timer };
        window.history.go(delta);
    }

    private reconcile(): void {
        if (this.traversal) {
            return;
        }

        if (!this.openIds.size) {
            this.popped = false;
            // 라우트가 이미 바뀌었다면 되감지 않는다. 되감으면 그 이동이 취소된다
            if (this.isOnEntry()) {
                this.traverse(-1);
                return;
            }
        } else if (this.popped && window.location.href === this.pageUrl) {
            this.traverse(1);
            return;
        } else {
            this.popped = false;
            this.pushEntry();
        }

        this.settle();
    }

    // 닫은 직후의 라우트 이동이나 다시 열기를 먼저 반영하도록 다음 태스크에서 맞춘다
    private scheduleReconcile(): void {
        if (this.reconcileTimer !== null) {
            return;
        }
        this.reconcileTimer = setTimeout(() => {
            this.reconcileTimer = null;
            this.reconcile();
        });
    }

    private settle(): void {
        if (!this.openIds.size) {
            window.removeEventListener('popstate', this.onPopstate);
        }
        this.settleResolvers.splice(0).forEach((resolve) => resolve());
    }

    private onPopstate = (): void => {
        const isSamePage = window.location.href === this.pageUrl;

        if (this.traversal) {
            const { delta, returning, timer } = this.traversal;
            clearTimeout(timer);
            // 되감기가 실행되기 직전에 앱이 다른 페이지를 push한 경우이므로 그 페이지로 돌려놓는다
            if (delta === -1 && this.isOnEntry()) {
                this.traverse(1, true);
                return;
            }
            const muted = Boolean(this.mutedRouter);
            this.finishTraversal();
            if (muted && !isSamePage && !returning) {
                // 예상과 달리 URL이 바뀌었다면 라우터가 놓친 이동을 다시 알린다
                window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state }));
            }
            this.reconcile();
            return;
        }

        this.popped = isSamePage && !this.isOnEntry() && this.openIds.size > 0;
        if (this.popped) {
            this.closeTopModal();
            this.scheduleReconcile();
        }
    };

    private async closeTopModal(): Promise<void> {
        const topModal = [...this.overlayCallbackStore.overlays.value]
            .reverse()
            .find(([, callbacks]) => callbacks.value[MODAL_BACK]);
        const id = topModal?.[0];
        if (!id || !this.openIds.has(id) || this.closingIds.has(id)) {
            return;
        }

        this.closingIds.add(id);
        try {
            await this.overlayCallbackStore.run(id, MODAL_BACK);
        } catch {
            logUtil.error('ModalHistoryStore', 'Modal back-close callback failed.');
        } finally {
            this.closingIds.delete(id);
        }
    }

    public push(id: string, router?: HistoryListeningRouter): void {
        if (typeof window === 'undefined' || !window.history?.pushState || !window.history?.go) {
            return;
        }
        this.router = router;
        this.openIds.add(id);
        // 뒤로가기 처리 중이면 예약된 reconcile이 기존 entry로 되돌아간다
        if (!this.popped) {
            this.reconcile();
        }
    }

    public release(id: string): void {
        if (this.openIds.delete(id)) {
            this.scheduleReconcile();
        }
    }

    // 진행 중인 history 정리가 끝나면 resolve한다. 이후의 라우트 이동은 되감기와 충돌하지 않는다
    public whenSettled(): Promise<void> {
        if (this.reconcileTimer === null && !this.traversal) {
            return Promise.resolve();
        }
        return new Promise((resolve) => {
            this.settleResolvers.push(resolve);
        });
    }
}
