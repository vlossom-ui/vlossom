import { h, ref, type Component, type Ref } from 'vue';
import { ALERT_OK, VsComponent } from '@/declaration';
import { useMessages, useStyleSet } from '@/composables';
import { VsRender } from '@/components';
import { vnodeUtils } from './../utils/vnode-utils';
import { dialogUtils } from './../utils/dialog-utils';
import type { ModalPlugin } from './../modal-plugin';
import type { AlertModalOptions, AlertPlugin, VsAlertStyleSet } from './types';

export function createAlertPlugin(modalPlugin: ModalPlugin): AlertPlugin {
    return {
        open(content: string | Component, options: AlertModalOptions = {}): Promise<void> {
            const dialog = dialogUtils.createDialog<void>(modalPlugin);
            const { getMessage } = useMessages();
            const { componentProps, okText = getMessage('VS_ALERT_OK'), ...modalOptions } = options;
            const { colorScheme, styleSet, escClose = true, backClose = false } = modalOptions;

            const baseStyleSet: Ref<Partial<VsAlertStyleSet>> = ref({
                $okButton: { minWidth: '8rem', flex: '1' },
            });
            const { componentStyleSet } = useStyleSet<VsAlertStyleSet>(
                VsComponent.VsAlert,
                ref(styleSet),
                baseStyleSet,
            );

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

            const okButton = vnodeUtils.createVsButton({
                props: { colorScheme, styleSet: componentStyleSet.value.$okButton, primary: true, size: 'lg' },
                content: okText,
                onClickEvent: () => dialog.trigger(ALERT_OK),
                autofocus: true,
            });

            const contents = h(VsRender, { content, componentProps });
            const buttons = dialogUtils.createButtons([okButton], { style: componentStyleSet.value.$buttons });
            const alert = h('div', { class: contentClass }, [contents, buttons]);

            return dialog.open(alert, { ...modalOptions, backClose }, {
                actions: {
                    [ALERT_OK]: () => undefined,
                    ...(escClose && { 'key-Escape': () => undefined }),
                },
                dismissValue: undefined,
            });
        },
    };
}
