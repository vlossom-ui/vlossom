import { describe, expect, it, vi } from 'vitest';
import { defineComponent, type Component } from 'vue';
import { DIALOG_MODAL_SIZE } from '@/declaration';
import { useVlossom } from '@/framework';
import {
    findCurrentModal,
    findModalButton,
    flushOverlay,
    getOpenedModals,
    pressEnter,
    pressEscape,
    useVlossomApp,
} from '@/test/overlay-test-util';
import type { AlertModalOptions } from './../types';

describe('alertPlugin', () => {
    useVlossomApp();

    async function open(content: string | Component, options?: AlertModalOptions) {
        const onSettled = vi.fn();
        const promise = useVlossom().alert.open(content as Component, options);
        promise.then(onSettled);
        await flushOverlay();
        return { promise, onSettled };
    }

    describe('버튼', () => {
        it('열리면 OK 버튼에 포커스가 가고, Enter를 누르면 닫히고 resolve한다', async () => {
            // given
            const { promise } = await open('알림입니다.');
            const okButton = findModalButton('OK');
            expect(document.activeElement).toBe(okButton);

            // when
            await pressEnter(okButton);

            // then
            await expect(promise).resolves.toBeUndefined();
            await flushOverlay();
            expect(getOpenedModals()).toHaveLength(0);
        });
    });

    describe('escClose', () => {
        it('기본값이면 Escape 키로 닫히고 undefined로 resolve한다', async () => {
            // given
            const { promise } = await open('알림입니다.');

            // when
            pressEscape();

            // then
            await expect(promise).resolves.toBe(undefined);
            await flushOverlay();
            expect(getOpenedModals()).toHaveLength(0);
        });

        it('false이면 Escape 키를 눌러도 닫히지 않는다', async () => {
            // given
            const { onSettled } = await open('알림입니다.', { escClose: false });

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
            await open('알림입니다.');

            // then
            expect(getOpenedModals()[0].size).toBe(DIALOG_MODAL_SIZE);
        });

        it('size를 지정하면 지정한 size로 연다', async () => {
            // given, when
            await open('알림입니다.', { size: 'md' });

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
                colorScheme: 'red',
            });

            // then
            const [modal] = getOpenedModals();
            expect(modal.colorScheme).toBe('red');
            expect(modal).not.toHaveProperty('componentProps');
            expect(modal).not.toHaveProperty('okText');
            expect(findCurrentModal().querySelector('.content')?.textContent).toBe('bar');
            expect(findModalButton('확인')).toBeDefined();
        });

        it('container를 찾지 못해 열리지 않으면 바로 undefined로 resolve한다', async () => {
            // given
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

            // when
            const { promise } = await open('알림입니다.', { container: '#missing' });

            // then
            await expect(promise).resolves.toBe(undefined);
            expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('#missing'));
        });
    });
});
