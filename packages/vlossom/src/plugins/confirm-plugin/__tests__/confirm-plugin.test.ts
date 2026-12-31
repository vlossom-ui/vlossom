import { defineComponent, ref, type Component } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import { DIALOG_MODAL_SIZE } from '@/declaration';
import { useVlossom } from '@/framework';
import { useOverlayCallbackStore } from '@/stores';
import {
    findCurrentModal,
    findModalButton,
    flushOverlay,
    getOpenedModals,
    pressEnter,
    pressEscape,
    useVlossomApp,
} from '@/test/overlay-test-util';
import type { ConfirmModalOptions } from './../types';

describe('confirmPlugin', () => {
    useVlossomApp();

    async function open(content: string | Component, options?: ConfirmModalOptions) {
        const onSettled = vi.fn();
        const promise = useVlossom().confirm.open(content as Component, options);
        promise.then(onSettled);
        await flushOverlay();
        return { promise, onSettled };
    }

    describe('버튼', () => {
        it('열리면 OK 버튼에 포커스가 가고, Enter를 누르면 닫히고 true로 resolve한다', async () => {
            // given
            const { promise } = await open('정말 삭제할까요?');
            const okButton = findModalButton('OK');
            expect(document.activeElement).toBe(okButton);

            // when
            await pressEnter(okButton);

            // then
            await expect(promise).resolves.toBe(true);
            await flushOverlay();
            expect(getOpenedModals()).toHaveLength(0);
        });

        it('Cancel 버튼에 포커스를 두고 Enter를 누르면 닫히고 false로 resolve한다', async () => {
            // given
            const { promise } = await open('정말 삭제할까요?');
            const cancelButton = findModalButton('Cancel');
            cancelButton.focus();

            // when
            await pressEnter(cancelButton);

            // then
            await expect(promise).resolves.toBe(false);
            await flushOverlay();
            expect(getOpenedModals()).toHaveLength(0);
        });

        it('다른 overlay가 최상단에 있어도 OK 버튼을 누르면 자신의 confirm이 true로 resolve한다', async () => {
            // given
            const { promise } = await open('정말 삭제할까요?');
            const overlayCallbackStore = useOverlayCallbackStore();
            await overlayCallbackStore.push('other-overlay', ref({}));

            // when
            findModalButton('OK').click();

            // then
            await expect(promise).resolves.toBe(true);
            overlayCallbackStore.remove('other-overlay');
        });
    });

    describe('escClose', () => {
        it('기본값이면 Escape 키로 닫히고 false로 resolve한다', async () => {
            // given
            const { promise } = await open('정말 삭제할까요?');

            // when
            pressEscape();

            // then
            await expect(promise).resolves.toBe(false);
            await flushOverlay();
            expect(getOpenedModals()).toHaveLength(0);
        });

        it('false이면 Escape 키를 눌러도 닫히지 않는다', async () => {
            // given
            const { onSettled } = await open('정말 삭제할까요?', { escClose: false });

            // when
            pressEscape();
            await flushOverlay();

            // then
            expect(getOpenedModals()).toHaveLength(1);
            expect(onSettled).not.toHaveBeenCalled();
        });
    });

    describe('modal 옵션', () => {
        it('size를 지정하지 않으면 기본 다이얼로그 너비로 연다', async () => {
            // given, when
            await open('정말 삭제할까요?');

            // then
            expect(getOpenedModals()[0].size).toBe(DIALOG_MODAL_SIZE);
        });

        it('size를 지정하면 지정한 size로 연다', async () => {
            // given, when
            await open('정말 삭제할까요?', { size: 'md' });

            // then
            expect(getOpenedModals()[0].size).toBe('md');
        });

        it('componentProps는 content에, 플러그인 전용 옵션은 다이얼로그에만 쓰고 나머지는 modal에 넘긴다', async () => {
            // given
            const Content = defineComponent({ props: ['foo'], template: '<p class="content">{{ foo }}</p>' });

            // when
            await open(Content, {
                componentProps: { foo: 'bar' },
                okText: '확인',
                cancelText: '취소',
                swapButtons: true,
                colorScheme: 'red',
            });

            // then
            const [modal] = getOpenedModals();
            expect(modal.colorScheme).toBe('red');
            expect(modal).not.toHaveProperty('componentProps');
            expect(modal).not.toHaveProperty('okText');
            expect(modal).not.toHaveProperty('cancelText');
            expect(modal).not.toHaveProperty('swapButtons');
            expect(findCurrentModal().querySelector('.content')?.textContent).toBe('bar');
            expect(findModalButton('확인')).toBeDefined();
        });

        it('container를 찾지 못해 열리지 않으면 바로 false로 resolve한다', async () => {
            // given
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

            // when
            const { promise } = await open('정말 삭제할까요?', { container: '#missing' });

            // then
            await expect(promise).resolves.toBe(false);
            expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('#missing'));
        });
    });
});
