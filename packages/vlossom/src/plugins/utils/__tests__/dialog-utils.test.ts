import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import { useVlossom } from '@/framework';
import { flushOverlay, getOpenedModals, pressEscape, useVlossomApp } from '@/test/overlay-test-util';
import { DIALOG_KEEP_OPEN, dialogUtils } from './../dialog-utils';

describe('dialogUtils.createDialog', () => {
    useVlossomApp();

    const content = () => h('div', 'dialog');

    function track<T>(promise: Promise<T>) {
        const state = { settled: false };
        promise.then(() => {
            state.settled = true;
        });
        return state;
    }

    it('action이 DIALOG_KEEP_OPEN을 돌려주면 resolve하지도 닫지도 않는다', async () => {
        // given
        let allow = false;
        const dialog = dialogUtils.createDialog<string>(useVlossom().modal);
        const promise = dialog.open(
            content,
            {},
            {
                actions: { ok: () => (allow ? 'done' : DIALOG_KEEP_OPEN) },
                dismissValue: 'dismissed',
            },
        );
        const state = track(promise);
        await flushOverlay();

        // when
        dialog.trigger('ok');
        await flushOverlay();

        // then
        expect(state.settled).toBe(false);
        expect(getOpenedModals()).toHaveLength(1);

        // when
        allow = true;
        dialog.trigger('ok');

        // then
        await expect(promise).resolves.toBe('done');
        await flushOverlay();
        expect(getOpenedModals()).toHaveLength(0);
    });

    it('모달이 바깥에서 닫히면 dismissValue로 resolve한다', async () => {
        // given
        const dialog = dialogUtils.createDialog<string>(useVlossom().modal);
        const promise = dialog.open(content, {}, { actions: {}, dismissValue: 'dismissed' });
        await flushOverlay();

        // when
        await useVlossom().modal.close();

        // then
        await expect(promise).resolves.toBe('dismissed');
    });

    it('key-Escape action이 있으면 Escape 키로 그 결과를 resolve하고 모달을 닫는다', async () => {
        // given
        const dialog = dialogUtils.createDialog<string>(useVlossom().modal);
        const promise = dialog.open(
            content,
            {},
            {
                actions: { 'key-Escape': () => 'escaped' },
                dismissValue: 'dismissed',
            },
        );
        await flushOverlay();

        // when
        pressEscape();

        // then
        await expect(promise).resolves.toBe('escaped');
        await flushOverlay();
        expect(getOpenedModals()).toHaveLength(0);
    });

    it('key-Escape action이 없으면 모달 자체의 escClose와 무관하게 Escape 키로 닫히지 않는다', async () => {
        // given
        const dialog = dialogUtils.createDialog<string>(useVlossom().modal);
        const promise = dialog.open(content, { escClose: true }, { actions: {}, dismissValue: 'dismissed' });
        const state = track(promise);
        await flushOverlay();

        // when
        pressEscape();
        await flushOverlay();

        // then
        expect(state.settled).toBe(false);
        expect(getOpenedModals()).toHaveLength(1);
    });
});
