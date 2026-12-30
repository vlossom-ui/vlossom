import { afterEach, beforeEach } from 'vitest';
import { createApp, h, nextTick, type App } from 'vue';
import * as components from '@/components';
import { createVlossom, useVlossom } from '@/framework';
import { useModalContainerStore } from '@/stores';

export async function flushOverlay() {
    for (let i = 0; i < 5; i++) {
        await nextTick();
        await new Promise((resolve) => setTimeout(resolve, 0));
    }
}

export function useVlossomApp() {
    let app: App;

    beforeEach(async () => {
        const root = document.createElement('div');
        document.body.appendChild(root);
        app = createApp({ render: () => h('div') });
        app.use(createVlossom({ components: components as any }));
        app.mount(root);
        await flushOverlay();
    });

    afterEach(() => {
        useVlossom().modal.clear();
        app.unmount();
    });
}

export function getOpenedModals() {
    return useModalContainerStore().get('body');
}

// 이전 테스트에서 닫힌 모달이 leave transition 중에 DOM에 남아 있을 수 있어 가장 최근 모달에서 찾는다
export function findCurrentModal() {
    const modals = document.querySelectorAll<HTMLElement>('.vs-modal-node');
    return modals[modals.length - 1]!;
}

export function findModalButton(text: string) {
    const buttons = Array.from(findCurrentModal().querySelectorAll('button'));
    return buttons.find((button) => button.textContent?.includes(text))!;
}

export function pressEscape() {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
}

// 브라우저는 keydown 처리(마이크로태스크 포함)가 끝난 뒤, 막히지 않았다면 그 시점에 포커스된 button을 click한다
export async function pressEnter(target: HTMLElement) {
    const keydown = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true });
    target.dispatchEvent(keydown);
    await flushOverlay();
    if (document.activeElement instanceof HTMLButtonElement && !keydown.defaultPrevented) {
        document.activeElement.click();
    }
}
