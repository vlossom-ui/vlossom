import { h, type Component, ref, type Ref } from 'vue';
import { DIALOG_MODAL_SIZE, OVERLAY_CLOSE, PROMPT_CANCEL, PROMPT_OK, VsComponent } from '@/declaration';
import { useOverlayCallbackStore } from '@/stores';
import { useStyleSet, useMessages } from '@/composables';
import { VsInput, VsRender, type VsInputRef, type VsInputValueType } from '@/components';
import type { ModalPlugin } from './../modal-plugin';
import type { PromptModalOptions, PromptPlugin, VsPromptStyleSet } from './types';
import { vnodeUtils } from './../utils/vnode-utils';

export function createPromptPlugin(modalPlugin: ModalPlugin): PromptPlugin {
    const overlayCallback = useOverlayCallbackStore();
    const { optionMessages } = useMessages();

    function handleButton(modalId: string, eventName: typeof PROMPT_OK | typeof PROMPT_CANCEL) {
        overlayCallback.run<VsInputValueType>(modalId, eventName);
    }

    return {
        open(content: string | Component, options: PromptModalOptions = {}): Promise<string | number | null> {
            let modalId = '';
            const {
                componentProps,
                okText = optionMessages.value.VS_PROMPT_OK,
                cancelText = optionMessages.value.VS_PROMPT_CANCEL,
                swapButtons,
                input: inputOptions,
                ...modalOptions
            } = options;
            const { colorScheme, styleSet, escClose = true, backClose = false } = modalOptions;

            const inputRef = ref<VsInputRef | null>(null);
            const inputValue = ref<VsInputValueType>(inputOptions?.initialValue ?? null);

            const baseStyleSet: Ref<Partial<VsPromptStyleSet>> = ref({
                $okButton: { minWidth: '8rem' },
                $cancelButton: { minWidth: '8rem' },
            });
            const { componentStyleSet } = useStyleSet<VsPromptStyleSet>(
                VsComponent.VsPrompt,
                ref(styleSet),
                baseStyleSet,
            );

            const buttonsClass = ['flex', 'w-full', 'items-center', 'justify-center', 'gap-2'];
            const interactsClass = ['flex', 'h-full', 'flex-col', 'items-center', 'justify-center', 'gap-8'];
            const wrapperClass = ['flex', 'h-full', 'flex-col', 'items-center', 'justify-center', 'gap-4', 'pt-8'];

            const okButton = vnodeUtils.createVsButton({
                props: { colorScheme, styleSet: componentStyleSet.value.$okButton, primary: true },
                content: okText,
                onClickEvent: () => handleButton(modalId, PROMPT_OK),
            });
            const cancelButton = vnodeUtils.createVsButton({
                props: { colorScheme, styleSet: componentStyleSet.value.$cancelButton },
                content: cancelText,
                onClickEvent: () => handleButton(modalId, PROMPT_CANCEL),
            });
            const buttons = h(
                'div',
                {
                    class: [...buttonsClass, swapButtons && 'flex-row-reverse'],
                    style: componentStyleSet.value.$buttons,
                },
                [okButton, cancelButton],
            );
            const contents = h(VsRender, { content, componentProps });

            function onInputKeydown(event: KeyboardEvent) {
                if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) {
                    return;
                }
                // NOTE. 모달이 닫히며 포커스가 트리거 버튼으로 돌아가므로, 기본 동작을 막지 않으면 트리거 버튼이 다시 눌린다
                event.preventDefault();
                handleButton(modalId, PROMPT_OK);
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

            return new Promise((resolve) => {
                modalId = modalPlugin.open(prompt, {
                    ...modalOptions,
                    backClose,
                    escClose: false,
                    callbacks: {
                        ...modalOptions.callbacks,
                        [PROMPT_OK]: async () => {
                            if (!(await inputRef.value?.validate())) {
                                return;
                            }
                            resolve(inputValue.value);
                            modalPlugin.closeWithId(modalId);
                        },
                        [PROMPT_CANCEL]: () => {
                            inputRef.value?.clear();
                            resolve(null);
                            modalPlugin.closeWithId(modalId);
                        },
                        ...(escClose && {
                            'key-Escape': () => {
                                inputRef.value?.clear();
                                resolve(null);
                                modalPlugin.closeWithId(modalId);
                            },
                        }),
                        [OVERLAY_CLOSE]: () => {
                            resolve(null);
                        },
                    },
                    size: modalOptions.size ?? DIALOG_MODAL_SIZE,
                });
                if (!modalId) {
                    resolve(null);
                }
            });
        },
    };
}
