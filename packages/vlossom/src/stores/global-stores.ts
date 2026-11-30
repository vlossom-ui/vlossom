import type { ToastInfo, ModalInfo } from '@/plugins';
import { ContainerStore } from './container-store';
import { OptionsStore } from './options-store';
import { OverlayCallbackStore } from './overlay-callback-store';
import { OverlayContainerStore } from './overlay-container-store';
import { ScrollLockStore } from './scroll-lock-store';

let optionsStore: OptionsStore | undefined;
let overlayCallbackStore: OverlayCallbackStore | undefined;
let overlayContainerStore: OverlayContainerStore | undefined;
let scrollLockStore: ScrollLockStore | undefined;
let modalContainerStore: ContainerStore<ModalInfo> | undefined;
let toastContainerStore: ContainerStore<ToastInfo> | undefined;

// 모듈 top-level에서 생성하면 사용처 번들에서 tree shaking되지 않으므로 첫 사용 시점에 생성한다
export function useModalContainerStore() {
    return (modalContainerStore ??= new ContainerStore<ModalInfo>());
}

export function useOptionsStore() {
    return (optionsStore ??= new OptionsStore());
}

export function useOverlayCallbackStore() {
    return (overlayCallbackStore ??= new OverlayCallbackStore());
}

export function useOverlayContainerStore() {
    return (overlayContainerStore ??= new OverlayContainerStore());
}

export function useScrollLockStore() {
    return (scrollLockStore ??= new ScrollLockStore());
}

export function useToastContainerStore() {
    return (toastContainerStore ??= new ContainerStore<ToastInfo>());
}
