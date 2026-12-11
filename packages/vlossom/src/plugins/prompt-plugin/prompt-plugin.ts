import { h, type Component, ref, type Ref } from 'vue';
import { PROMPT_CANCEL, PROMPT_OK, VsComponent } from '@/declaration';
import { useStyleSet, useMessages } from '@/composables';
import { VsInput, VsRender, type VsInputRef, type VsInputValueType } from '@/components';
import type { ModalPlugin } from './../modal-plugin';
import type { PromptModalOptions, PromptPlugin, VsPromptStyleSet } from './types';
import { vnodeUtils } from './../utils/vnode-utils';
import { DIALOG_KEEP_OPEN, dialogUtils } from './../utils/dialog-utils';

export function createPromptPlugin(modalPlugin: ModalPlugin): PromptPlugin {
    const { getMessage } = useMessages();

    return {
        open(content: string | Component, options: PromptModalOptions = {}): Promise<string | number | null> {
            const dialog = dialogUtils.createDialog<VsInputValueType>(modalPlugin);
            const {
                componentProps,
                okText = getMessage('VS_PROMPT_OK'),
                cancelText = getMessage('VS_PROMPT_CANCEL'),
                swapButtons,
                input: inputOptions,
                ...modalOptions
            } = options;
            const { colorScheme, styleSet, escClose = true, backClose = false } = modalOptions;

            const inputRef = ref<VsInputRef | null>(null);
            const inputValue = ref<VsInputValueType>(inputOptions?.initialValue ?? null);

            const baseStyleSet: Ref<Partial<VsPromptStyleSet>> = ref({
                $okButton: { minWidth: '8rem', flex: '1' },
                $cancelButton: { minWidth: '8rem', flex: '1' },
            });
            const { componentStyleSet } = useStyleSet<VsPromptStyleSet>(
                VsComponent.VsPrompt,
                ref(styleSet),
                baseStyleSet,
            );

            const interactsClass = ['flex', 'h-full', 'w-full', 'flex-col', 'items-center', 'justify-center', 'gap-8'];
            const wrapperClass = [
                'flex',
                'h-full',
                'flex-col',
                'items-center',
                'justify-center',
                'gap-4',
                'pt-8',
                'break-keep',
            ];

            const okButton = vnodeUtils.createVsButton({
                props: { colorScheme, styleSet: componentStyleSet.value.$okButton, primary: true, size: 'lg' },
                content: okText,
                onClickEvent: () => dialog.trigger(PROMPT_OK),
            });
            const cancelButton = vnodeUtils.createVsButton({
                props: { colorScheme, styleSet: componentStyleSet.value.$cancelButton, size: 'lg' },
                content: cancelText,
                onClickEvent: () => dialog.trigger(PROMPT_CANCEL),
            });
            const buttons = dialogUtils.createButtons([okButton, cancelButton], {
                swap: swapButtons,
                style: componentStyleSet.value.$buttons,
            });
            const contents = h(VsRender, { content, componentProps });

            function onInputKeydown(event: KeyboardEvent) {
                if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) {
                    return;
                }
                // NOTE. 모달이 닫히며 포커스가 트리거 버튼으로 돌아가므로, 기본 동작을 막지 않으면 트리거 버튼이 다시 눌린다
                event.preventDefault();
                dialog.trigger(PROMPT_OK);
            }

            // NOTE. 함수형 VNode를 사용하여 컴포넌트 인스턴스(`inputRef`)를 가져올 수 있도록 하기 위함
            const prompt = () => {
                const input = h(VsInput, {
                    ...inputOptions,
                    colorScheme,
                    styleSet: componentStyleSet.value.$input,

                    ref: inputRef,
                    modelValue: inputValue.value,
                    'onUpdate:modelValue': (value: VsInputValueType) => {
                        inputValue.value = value;
                    },
                    onKeydown: onInputKeydown,
                    autofocus: true,
                });

                const interactions = h('div', { class: interactsClass }, [input, buttons]);
                return h('div', { class: wrapperClass }, [contents, interactions]);
            };

            async function submit() {
                const valid = await inputRef.value?.validate();
                return valid ? inputValue.value : DIALOG_KEEP_OPEN;
            }

            function cancel() {
                inputRef.value?.clear();
                return null;
            }

            return dialog.open(prompt, { ...modalOptions, backClose }, {
                actions: {
                    [PROMPT_OK]: submit,
                    [PROMPT_CANCEL]: cancel,
                    ...(escClose && { 'key-Escape': cancel }),
                },
                dismissValue: null,
            });
        },
    };
}
