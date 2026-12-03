import { describe, it, expect, vi, beforeEach } from 'vitest';
import { h } from 'vue';
import { OVERLAY_CLOSE } from '@/declaration';
import type { ModalPlugin } from '@/plugins/modal-plugin';
import { DIALOG_KEEP_OPEN, dialogUtils } from './../dialog-utils';

describe('dialogUtils.createDialog', () => {
    let callbacks: Record<string, (...args: any[]) => unknown>;
    let modalPlugin: ModalPlugin;

    beforeEach(() => {
        callbacks = {};
        modalPlugin = {
            open: vi.fn((_content: any, options) => {
                callbacks = options?.callbacks ?? {};
                return 'modal-id';
            }),
            closeWithId: vi.fn(async () => true),
            close: vi.fn(),
            emit: vi.fn(),
            emitWithId: vi.fn(),
            clear: vi.fn(),
        };
    });

    it('action이 DIALOG_KEEP_OPEN을 돌려주면 resolve하지도 닫지도 않는다', async () => {
        // given
        let allow = false;
        const dialog = dialogUtils.createDialog<string>(modalPlugin);
        const promise = dialog.open(
            h('div'),
            {},
            {
                actions: { ok: () => (allow ? 'done' : DIALOG_KEEP_OPEN) },
                escapeAction: () => 'escaped',
                dismissValue: 'dismissed',
                escClose: true,
            },
        );

        // when
        await callbacks.ok();
        const closedBeforeAllow = vi.mocked(modalPlugin.closeWithId).mock.calls.length;
        allow = true;
        await callbacks.ok();

        // then
        expect(closedBeforeAllow).toBe(0);
        await expect(promise).resolves.toBe('done');
        expect(modalPlugin.closeWithId).toHaveBeenCalledWith('modal-id');
    });

    it('모달이 바깥에서 닫히면 dismissValue로 resolve하고, escClose가 아니면 Escape 콜백을 등록하지 않는다', async () => {
        // given
        const dialog = dialogUtils.createDialog<string>(modalPlugin);
        const promise = dialog.open(
            h('div'),
            {},
            {
                actions: {},
                escapeAction: () => 'escaped',
                dismissValue: 'dismissed',
                escClose: false,
            },
        );

        // when
        callbacks[OVERLAY_CLOSE]();

        // then
        expect(callbacks['key-Escape']).toBeUndefined();
        await expect(promise).resolves.toBe('dismissed');
    });
});
