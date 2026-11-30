import { h, type Component, type VNode } from 'vue';
import { DIALOG_MODAL_SIZE, OVERLAY_CLOSE, type OverlayCallbacks } from '@/declaration';
import { useOverlayCallbackStore } from '@/stores';
import type { ModalOptions, ModalPlugin } from './../modal-plugin';

export const DIALOG_KEEP_OPEN = Symbol('vs-dialog-keep-open');

type DialogResult<T> = T | typeof DIALOG_KEEP_OPEN;
type DialogAction<T> = () => DialogResult<T> | Promise<DialogResult<T>>;

interface DialogOpenOptions<T> {
    actions: Record<string, DialogAction<T>>;
    escapeAction: DialogAction<T>;
    dismissValue: T;
    escClose: boolean;
}

const BUTTONS_CLASS = ['flex', 'w-full', 'items-center', 'justify-center', 'gap-2'];

export const dialogUtils = {
    createButtons(buttons: VNode[], options: { swap?: boolean; style?: unknown } = {}): VNode {
        return h(
            'div',
            { class: [...BUTTONS_CLASS, options.swap && 'flex-row-reverse'], style: options.style },
            buttons,
        );
    },

    createDialog<T>(modalPlugin: ModalPlugin) {
        const overlayCallback = useOverlayCallbackStore();
        let modalId = '';

        function trigger(eventName: string) {
            overlayCallback.run(modalId, eventName);
        }

        function open(
            content: Component,
            modalOptions: ModalOptions,
            { actions, escapeAction, dismissValue, escClose }: DialogOpenOptions<T>,
        ): Promise<T> {
            return new Promise((resolve) => {
                async function finish(action: DialogAction<T>) {
                    const result = await action();
                    if (result === DIALOG_KEEP_OPEN) {
                        return;
                    }
                    resolve(result);
                    modalPlugin.closeWithId(modalId);
                }

                const callbacks: OverlayCallbacks = { ...modalOptions.callbacks };
                Object.entries(actions).forEach(([eventName, action]) => {
                    callbacks[eventName] = () => finish(action);
                });
                if (escClose) {
                    callbacks['key-Escape'] = () => finish(escapeAction);
                }
                callbacks[OVERLAY_CLOSE] = () => resolve(dismissValue);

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
