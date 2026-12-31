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
import type { PromptModalOptions } from './../types';

describe('promptPlugin', () => {
    useVlossomApp();

    async function open(content: string | Component, options?: PromptModalOptions) {
        const onSettled = vi.fn();
        const promise = useVlossom().prompt.open(content as Component, options);
        promise.then(onSettled);
        await flushOverlay();
        return { promise, onSettled };
    }

    describe('버튼', () => {
        it('Cancel 버튼에 포커스를 두고 Enter를 누르면 닫히고 null로 resolve한다', async () => {
            // given
            const { promise } = await open('이름을 입력하세요.', { input: { initialValue: 'abc' } });
            const cancelButton = findModalButton('Cancel');
            cancelButton.focus();

            // when
            await pressEnter(cancelButton);

            // then
            await expect(promise).resolves.toBeNull();
            await flushOverlay();
            expect(getOpenedModals()).toHaveLength(0);
        });
    });

    describe('escClose', () => {
        it('기본값이면 Escape 키로 닫히고 null로 resolve한다', async () => {
            // given
            const { promise } = await open('이름을 입력하세요.');

            // when
            pressEscape();

            // then
            await expect(promise).resolves.toBe(null);
            await flushOverlay();
            expect(getOpenedModals()).toHaveLength(0);
        });

        it('false이면 Escape 키를 눌러도 닫히지 않는다', async () => {
            // given
            const { onSettled } = await open('이름을 입력하세요.', { escClose: false });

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
            await open('이름을 입력하세요.');

            // then
            expect(getOpenedModals()[0].size).toBe(DIALOG_MODAL_SIZE);
        });

        it('size를 지정하면 지정한 size로 연다', async () => {
            // given, when
            await open('이름을 입력하세요.', { size: 'md' });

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
                input: { placeholder: 'name' },
                colorScheme: 'red',
            });

            // then
            const [modal] = getOpenedModals();
            expect(modal.colorScheme).toBe('red');
            expect(modal).not.toHaveProperty('componentProps');
            expect(modal).not.toHaveProperty('okText');
            expect(modal).not.toHaveProperty('cancelText');
            expect(modal).not.toHaveProperty('swapButtons');
            expect(modal).not.toHaveProperty('input');
            expect(findCurrentModal().querySelector('.content')?.textContent).toBe('bar');
            expect(findModalButton('확인')).toBeDefined();
        });

        it('container를 찾지 못해 열리지 않으면 바로 null로 resolve한다', async () => {
            // given
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

            // when
            const { promise } = await open('이름을 입력하세요.', { container: '#missing' });

            // then
            await expect(promise).resolves.toBe(null);
            expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('#missing'));
        });
    });

    describe('입력창', () => {
        it('열리면 입력창에 포커스가 가고, Enter를 누르면 입력값으로 resolve한다', async () => {
            // given
            const { promise } = await open('이름을 입력하세요.', { input: { initialValue: 'abc' } });
            const input = findCurrentModal().querySelector('input')!;
            expect(document.activeElement).toBe(input);

            // when
            await pressEnter(input);

            // then
            await expect(promise).resolves.toBe('abc');
        });

        it('Enter로 닫힌 뒤 포커스가 돌아간 트리거 버튼이 다시 눌리지 않는다', async () => {
            // given
            const onTrigger = vi.fn();
            const trigger = document.createElement('button');
            trigger.addEventListener('click', onTrigger);
            document.body.appendChild(trigger);
            trigger.focus();
            const { promise } = await open('이름을 입력하세요.', { input: { initialValue: 'abc' } });

            // when
            await pressEnter(findCurrentModal().querySelector('input')!);

            // then
            await expect(promise).resolves.toBe('abc');
            expect(document.activeElement).toBe(trigger);
            expect(onTrigger).not.toHaveBeenCalled();
            trigger.remove();
        });
    });
});
