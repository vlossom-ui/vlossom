import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createApp, defineComponent, h, nextTick, type App } from 'vue';
import { createVlossom, useVlossom } from '@/framework';
import * as components from '@/components';
import { ALERT_OK, DIALOG_MODAL_SIZE } from '@/declaration';
import { createAlertPlugin } from './../alert-plugin';
import type { ModalPlugin } from '@/plugins/modal-plugin';

describe('alert-plugin', () => {
    let registeredCallbacks: Record<string, (...args: any[]) => void>;
    let closeWithId: ReturnType<typeof vi.fn<(id: string) => Promise<boolean>>>;
    let modalPlugin: ModalPlugin;

    beforeEach(() => {
        registeredCallbacks = {};
        closeWithId = vi.fn<(id: string) => Promise<boolean>>(async () => true);
        modalPlugin = {
            open: vi.fn((_content: any, options) => {
                registeredCallbacks = options?.callbacks ?? {};
                return 'modal-id';
            }),
            closeWithId,
            close: vi.fn(),
            emit: vi.fn(),
            emitWithId: vi.fn(),
            clear: vi.fn(),
        };
    });

    it('확인 콜백이 호출되면 Promise가 resolve되고 모달이 닫힌다', async () => {
        const alertPlugin = createAlertPlugin(modalPlugin);
        const promise = alertPlugin.open('알림입니다.');

        registeredCallbacks[ALERT_OK]?.();

        await expect(promise).resolves.toBeUndefined();
        expect(closeWithId).toHaveBeenCalledWith('modal-id');
    });

    it('기본적으로 Escape 키 콜백이 등록되며, 호출되면 resolve하고 모달을 닫는다', async () => {
        const alertPlugin = createAlertPlugin(modalPlugin);
        const promise = alertPlugin.open('알림입니다.');

        expect(registeredCallbacks['key-Escape']).toBeTypeOf('function');

        registeredCallbacks['key-Escape']?.();

        await expect(promise).resolves.toBeUndefined();
        expect(closeWithId).toHaveBeenCalledWith('modal-id');
    });

    it('모달 컨테이너를 찾지 못해 모달이 열리지 않으면 즉시 resolve되어 pending으로 남지 않는다', async () => {
        modalPlugin.open = vi.fn(() => '');
        const plugin = createAlertPlugin(modalPlugin);

        await expect(plugin.open('content', { container: '#missing' })).resolves.toBeUndefined();
    });

    it('escClose가 false면 Escape 키 콜백이 등록되지 않는다', () => {
        const alertPlugin = createAlertPlugin(modalPlugin);
        alertPlugin.open('알림입니다.', { escClose: false });

        expect(registeredCallbacks['key-Escape']).toBeUndefined();
    });

    it('모달 노드의 자체 Escape 닫기를 비활성화하기 위해 escClose: false로 모달을 연다', () => {
        const alertPlugin = createAlertPlugin(modalPlugin);
        alertPlugin.open('알림입니다.');

        const passedOptions = (modalPlugin.open as any).mock.calls[0][1];
        expect(passedOptions.escClose).toBe(false);
    });

    it('backClose는 기본으로 꺼져 있고, 켜면 모달 옵션으로 전달한다', () => {
        const plugin = createAlertPlugin(modalPlugin);
        plugin.open('message');
        expect(vi.mocked(modalPlugin.open).mock.lastCall?.[1]?.backClose).toBeFalsy();
        plugin.open('message', { backClose: true });
        expect(vi.mocked(modalPlugin.open).mock.lastCall?.[1]?.backClose).toBe(true);
    });

    it('size를 지정하지 않으면 기본 다이얼로그 너비로 모달을 연다', () => {
        const alertPlugin = createAlertPlugin(modalPlugin);
        alertPlugin.open('알림입니다.');

        const passedOptions = (modalPlugin.open as any).mock.calls[0][1];
        expect(passedOptions.size).toBe(DIALOG_MODAL_SIZE);
    });

    it('size를 지정하면 지정한 size로 모달을 연다', () => {
        const alertPlugin = createAlertPlugin(modalPlugin);
        alertPlugin.open('알림입니다.', { size: 'md' });

        const passedOptions = (modalPlugin.open as any).mock.calls[0][1];
        expect(passedOptions.size).toBe('md');
    });

    it('componentProps와 플러그인 전용 옵션은 modalPlugin.open에 전달되지 않고, ModalOptions는 전달된다', () => {
        const alertPlugin = createAlertPlugin(modalPlugin);
        const SomeComp = defineComponent({ template: '<div />' });

        alertPlugin.open(SomeComp, { componentProps: { foo: 'bar' }, okText: '확인', colorScheme: 'red' });

        const passedOptions = (modalPlugin.open as any).mock.calls[0][1];
        expect(passedOptions.componentProps).toBeUndefined();
        expect(passedOptions.okText).toBeUndefined();
        expect(passedOptions.colorScheme).toBe('red');
    });
});

describe('alert-plugin (실제 오버레이)', () => {
    let app: App;

    async function flush() {
        for (let i = 0; i < 5; i++) {
            await nextTick();
            await new Promise((r) => setTimeout(r, 0));
        }
    }

    // 이전 테스트에서 닫힌 모달이 leave transition 중에 DOM에 남아 있을 수 있어 가장 최근 모달에서 찾는다
    function currentModal() {
        const nodes = document.querySelectorAll<HTMLElement>('.vs-modal-node');
        return nodes[nodes.length - 1]!;
    }

    function findButton(text: string) {
        return Array.from(currentModal().querySelectorAll<HTMLButtonElement>('button')).find((b) =>
            b.textContent?.includes(text),
        )!;
    }

    // 브라우저는 포커스된 button에서 Enter keydown이 버블링된 뒤 기본 동작으로 click을 발생시킨다
    function pressEnter(target: HTMLElement) {
        const keydown = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true });
        target.dispatchEvent(keydown);
        if (target instanceof HTMLButtonElement && !keydown.defaultPrevented) {
            target.click();
        }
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

    it('열리면 OK 버튼에 포커스가 가고, Enter를 누르면 resolve한다', async () => {
        const promise = useVlossom().alert.open('알림입니다.');
        await flush();

        const ok = findButton('OK');
        expect(document.activeElement).toBe(ok);

        pressEnter(ok);

        await expect(promise).resolves.toBeUndefined();
    });
});
