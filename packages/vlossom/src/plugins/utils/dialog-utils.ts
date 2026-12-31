import { h, type Component, type StyleValue, type VNode } from 'vue';
import { DIALOG_MODAL_SIZE, OVERLAY_CLOSE, type OverlayCallbacks } from '@/declaration';
import { useModalHistoryStore, useOverlayCallbackStore } from '@/stores';
import type { ModalOptions, ModalPlugin } from './../modal-plugin';

export const DIALOG_KEEP_OPEN = Symbol('vs-dialog-keep-open');

type DialogResult<T> = T | typeof DIALOG_KEEP_OPEN;
type DialogAction<T> = () => DialogResult<T> | Promise<DialogResult<T>>;

interface DialogOpenOptions<T> {
    actions: Record<string, DialogAction<T>>;
    dismissValue: T;
}

const BUTTONS_CLASS = ['flex', 'w-full', 'items-center', 'justify-center', 'gap-2'];

export const dialogUtils = {
    createButtons(buttons: VNode[], options: { swap?: boolean; style?: StyleValue } = {}): VNode {
        return h(
            'div',
            { class: [...BUTTONS_CLASS, options.swap && 'flex-row-reverse'], style: options.style },
            buttons,
        );
    },

    createDialog<T>(modalPlugin: ModalPlugin) {
        const overlayCallback = useOverlayCallbackStore();
        const modalHistory = useModalHistoryStore();
        let modalId = '';

        function trigger(eventName: string) {
            overlayCallback.run(modalId, eventName);
        }

        function open(
            content: Component,
            modalOptions: ModalOptions,
            { actions, dismissValue }: DialogOpenOptions<T>,
        ): Promise<T> {
            return new Promise((resolve) => {
                let closeValue = dismissValue;

                async function finish(action: DialogAction<T>) {
                    const result = await action();
                    if (result === DIALOG_KEEP_OPEN) {
                        return;
                    }
                    closeValue = result;
                    await modalPlugin.closeWithId(modalId);
                    resolve(result);
                }

                const callbacks: OverlayCallbacks = { ...modalOptions.callbacks };
                Object.entries(actions).forEach(([eventName, action]) => {
                    callbacks[eventName] = () => finish(action);
                });
                // resolve 직후의 라우트 이동이 history 되감기로 취소되지 않도록 정리가 끝난 뒤 resolve한다
                callbacks[OVERLAY_CLOSE] = async () => {
                    await modalHistory.whenSettled();
                    resolve(closeValue);
                };

                modalId = modalPlugin.open(content, {
                    ...modalOptions,
                    escClose: false,
                    callbacks,
                    size: modalOptions.size ?? DIALOG_MODAL_SIZE,
                });
                if (!modalId) {
                    resolve(dismissValue);
                }
            });
        }

        return { trigger, open };
    },
};
