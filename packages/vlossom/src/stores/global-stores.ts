import type { ToastInfo, ModalInfo } from '@/plugins';
import { ContainerStore } from './container-store';
import { ModalHistoryStore } from './modal-history-store';
import { OptionsStore } from './options-store';
import { OverlayCallbackStore } from './overlay-callback-store';
import { OverlayContainerStore } from './overlay-container-store';
import { ScrollLockStore } from './scroll-lock-store';

let optionsStore: OptionsStore | undefined;
let overlayCallbackStore: OverlayCallbackStore | undefined;
let overlayContainerStore: OverlayContainerStore | undefined;
let scrollLockStore: ScrollLockStore | undefined;
let modalHistoryStore: ModalHistoryStore | undefined;
let modalContainerStore: ContainerStore<ModalInfo> | undefined;
let toastContainerStore: ContainerStore<ToastInfo> | undefined;

// 모듈 top-level에서 생성하면 사용처 번들에서 tree shaking되지 않으므로 첫 사용 시점에 생성한다
export function useModalContainerStore() {
    if (!modalContainerStore) {
        modalContainerStore = new ContainerStore<ModalInfo>();
    }
    return modalContainerStore;
}

export function useModalHistoryStore() {
    if (!modalHistoryStore) {
        modalHistoryStore = new ModalHistoryStore(useOverlayCallbackStore());
    }
    return modalHistoryStore;
}

export function useOptionsStore() {
    if (!optionsStore) {
        optionsStore = new OptionsStore();
    }
    return optionsStore;
}

export function useOverlayCallbackStore() {
    if (!overlayCallbackStore) {
        overlayCallbackStore = new OverlayCallbackStore();
    }
    return overlayCallbackStore;
}

export function useOverlayContainerStore() {
    if (!overlayContainerStore) {
        overlayContainerStore = new OverlayContainerStore();
    }
    return overlayContainerStore;
}

export function useScrollLockStore() {
    if (!scrollLockStore) {
        scrollLockStore = new ScrollLockStore();
    }
    return scrollLockStore;
}

export function useToastContainerStore() {
    if (!toastContainerStore) {
        toastContainerStore = new ContainerStore<ToastInfo>();
    }
    return toastContainerStore;
}
