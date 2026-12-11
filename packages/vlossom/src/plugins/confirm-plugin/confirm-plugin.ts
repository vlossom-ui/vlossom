import { h, ref, type Component, type Ref } from 'vue';
import { VsRender } from '@/components';
import { useStyleSet, useMessages } from '@/composables';
import { CONFIRM_CANCEL, CONFIRM_OK, VsComponent } from '@/declaration';
import type { ModalPlugin } from '@/plugins';

import { vnodeUtils } from './../utils/vnode-utils';
import { dialogUtils } from './../utils/dialog-utils';
import type { ConfirmModalOptions, ConfirmPlugin, VsConfirmStyleSet } from './types';

export function createConfirmPlugin(modalPlugin: ModalPlugin): ConfirmPlugin {
    const { getMessage } = useMessages();

    return {
        open(content: string | Component, options: ConfirmModalOptions = {}): Promise<boolean> {
            const dialog = dialogUtils.createDialog<boolean>(modalPlugin);
            const {
                componentProps,
                okText = getMessage('VS_CONFIRM_OK'),
                cancelText = getMessage('VS_CONFIRM_CANCEL'),
                swapButtons,
                ...modalOptions
            } = options;
            const { colorScheme, styleSet, escClose = true, backClose = false } = modalOptions;

            const baseStyleSet: Ref<Partial<VsConfirmStyleSet>> = ref({
                $okButton: { minWidth: '8rem', flex: '1' },
                $cancelButton: { minWidth: '8rem', flex: '1' },
            });
            const { componentStyleSet } = useStyleSet<VsConfirmStyleSet>(
                VsComponent.VsConfirm,
                ref(styleSet),
                baseStyleSet,
            );

            const okButton = vnodeUtils.createVsButton({
                props: { colorScheme, styleSet: componentStyleSet.value.$okButton, primary: true, size: 'lg' },
                content: okText,
                onClickEvent: () => dialog.trigger(CONFIRM_OK),
                autofocus: true,
            });

            const cancelButton = vnodeUtils.createVsButton({
                props: { colorScheme, styleSet: componentStyleSet.value.$cancelButton, size: 'lg' },
                content: cancelText,
                onClickEvent: () => dialog.trigger(CONFIRM_CANCEL),
            });

            const contentClass = [
                'flex',
                'h-full',
                'flex-col',
                'items-center',
                'justify-center',
                'gap-10',
                'pt-8',
                'break-keep',
            ];

            const contents = h(VsRender, { content, componentProps });
            const buttons = dialogUtils.createButtons([okButton, cancelButton], {
                swap: swapButtons,
                style: componentStyleSet.value.$buttons,
            });
            const confirm = h('div', { class: contentClass }, [contents, buttons]);

            return dialog.open(confirm, { ...modalOptions, backClose }, {
                actions: {
                    [CONFIRM_OK]: () => true,
                    [CONFIRM_CANCEL]: () => false,
                    ...(escClose && { 'key-Escape': () => false }),
                },
                dismissValue: false,
            });
        },
    };
}
