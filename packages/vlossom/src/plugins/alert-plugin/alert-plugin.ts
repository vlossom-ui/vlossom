import { h, ref, type Component, type Ref } from 'vue';
import { ALERT_OK, DIALOG_MODAL_SIZE, OVERLAY_CLOSE, VsComponent } from '@/declaration';
import { useOverlayCallbackStore, useOptionsStore } from '@/stores';
import { useMessages, useStyleSet } from '@/composables';
import { VsRender } from '@/components';
import { vnodeUtils } from './../utils/vnode-utils';
import type { ModalPlugin } from './../modal-plugin';
import type { AlertModalOptions, AlertPlugin, VsAlertStyleSet } from './types';

export function createAlertPlugin(modalPlugin: ModalPlugin): AlertPlugin {
    const overlayCallback = useOverlayCallbackStore();

    function handleOk(modalId: string) {
        overlayCallback.run<void>(modalId, ALERT_OK);
    }

    return {
        open(content: string | Component, options: AlertModalOptions = {}): Promise<void> {
            let modalId = '';
            const optionsStore = useOptionsStore();
            const { formatMessage } = useMessages();
            const {
                componentProps,
                okText = formatMessage(optionsStore.messages.value.VS_ALERT_OK),
                ...modalOptions
            } = options;
            const { colorScheme, styleSet, escClose = true } = modalOptions;

            const baseStyleSet: Ref<Partial<VsAlertStyleSet>> = ref({
                $okButton: { minWidth: '8rem' },
            });
            const { componentStyleSet } = useStyleSet<VsAlertStyleSet>(
                VsComponent.VsAlert,
                ref(styleSet),
                baseStyleSet,
            );

            const buttonsClass = ['flex', 'w-full', 'items-center', 'justify-center', 'gap-2'];
            const contentClass = ['flex', 'h-full', 'flex-col', 'items-center', 'justify-center', 'gap-12', 'pt-6'];

            const okButton = vnodeUtils.createVsButton({
                props: { colorScheme, styleSet: componentStyleSet.value.$okButton, primary: true },
                content: okText,
                onClickEvent: () => handleOk(modalId),
                autofocus: true,
            });

            const contents = h(VsRender, { content, componentProps });
            const buttons = h('div', { class: buttonsClass, style: componentStyleSet.value.$buttons }, [okButton]);
            const alert = h('div', { class: contentClass }, [contents, buttons]);

            return new Promise((resolve) => {
                modalId = modalPlugin.open(alert, {
                    ...modalOptions,
                    escClose: false,
                    callbacks: {
                        ...modalOptions.callbacks,
                        [ALERT_OK]: () => {
                            resolve();
                            modalPlugin.closeWithId(modalId);
                        },
                        ...(escClose && {
                            'key-Escape': () => {
                                resolve();
                                modalPlugin.closeWithId(modalId);
                            },
                        }),
                        [OVERLAY_CLOSE]: () => {
                            resolve();
                        },
                    },
                    size: modalOptions.size ?? DIALOG_MODAL_SIZE,
                });
                if (!modalId) {
                    resolve();
                }
            });
        },
    };
}
