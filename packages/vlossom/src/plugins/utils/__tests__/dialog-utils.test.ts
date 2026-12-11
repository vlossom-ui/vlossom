import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createApp, defineComponent, h, nextTick, type App } from 'vue';
import { createVlossom, useVlossom } from '@/framework';
import * as components from '@/components';
import { useModalContainerStore } from '@/stores';
import { DIALOG_KEEP_OPEN, dialogUtils } from './../dialog-utils';

describe('dialogUtils.createDialog', () => {
    let app: App;
    const content = () => h('div', 'dialog');

    async function flush() {
        for (let i = 0; i < 5; i++) {
            await nextTick();
            await new Promise((r) => setTimeout(r, 0));
        }
    }

    function openModalCount() {
        return useModalContainerStore().get('body').length;
    }

    function track<T>(promise: Promise<T>) {
        const state = { settled: false };
        promise.then(() => {
            state.settled = true;
        });
        return state;
    }

    function pressEscape() {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    }

    beforeEach(async () => {
        const root = document.createElement('div');
        document.body.appendChild(root);
        app = createApp(defineComponent({ render: () => h('div') }));
        app.use(createVlossom({ components: components as any }));
        app.mount(root);
        await flush();
    });

    afterEach(() => {
        useVlossom().modal.clear();
        app.unmount();
    });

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
        await flush();

        // when
        dialog.trigger('ok');
        await flush();

        // then
        expect(state.settled).toBe(false);
        expect(openModalCount()).toBe(1);

        // when
        allow = true;
        dialog.trigger('ok');

        // then
        await expect(promise).resolves.toBe('done');
        await flush();
        expect(openModalCount()).toBe(0);
    });

    it('모달이 바깥에서 닫히면 dismissValue로 resolve한다', async () => {
        // given
        const dialog = dialogUtils.createDialog<string>(useVlossom().modal);
        const promise = dialog.open(content, {}, { actions: {}, dismissValue: 'dismissed' });
        await flush();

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
        await flush();

        // when
        pressEscape();

        // then
        await expect(promise).resolves.toBe('escaped');
        await flush();
        expect(openModalCount()).toBe(0);
    });

    it('key-Escape action이 없으면 모달 자체의 escClose와 무관하게 Escape 키로 닫히지 않는다', async () => {
        // given
        const dialog = dialogUtils.createDialog<string>(useVlossom().modal);
        const promise = dialog.open(content, { escClose: true }, { actions: {}, dismissValue: 'dismissed' });
        const state = track(promise);
        await flush();

        // when
        pressEscape();
        await flush();

        // then
        expect(state.settled).toBe(false);
        expect(openModalCount()).toBe(1);
    });
});
