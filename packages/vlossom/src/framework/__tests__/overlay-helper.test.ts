import { describe, it, expect, vi, afterEach } from 'vitest';
import { createApp, defineComponent, h, inject, nextTick, type App } from 'vue';
import * as components from '@/components';
import { createVlossom } from './../vlossom-plugin';

function mountApp(provideValue: string) {
    const root = document.createElement('div');
    document.body.appendChild(root);
    const app = createApp({ render: () => h('div') });
    app.provide('app-name', provideValue);
    app.use(createVlossom({ components: components as any }));
    app.mount(root);
    return app;
}

function overlayContainers() {
    return document.querySelectorAll('#vs-overlay-container');
}

describe('overlay app', () => {
    const apps: App[] = [];

    afterEach(() => {
        apps.splice(0).forEach((app) => app.unmount());
        vi.restoreAllMocks();
    });

    it('설치한 앱을 unmount하면 overlay 앱과 container도 함께 제거된다', () => {
        // given
        const app = mountApp('first');
        expect(overlayContainers()).toHaveLength(1);

        // when
        app.unmount();

        // then
        expect(overlayContainers()).toHaveLength(0);
    });

    it('이전 앱이 unmount된 뒤 새 앱에 설치하면 새 앱의 context로 overlay가 다시 마운트된다', async () => {
        // given
        mountApp('first').unmount();

        // when
        const second = mountApp('second');
        apps.push(second);
        const Probe = defineComponent({ setup: () => () => h('span', { class: 'probe' }, inject('app-name')) });
        second.config.globalProperties.$vs.modal.open(Probe);
        for (let i = 0; i < 5; i++) {
            await nextTick();
            await new Promise((resolve) => setTimeout(resolve, 0));
        }

        // then
        expect(overlayContainers()).toHaveLength(1);
        expect(document.querySelector('.probe')?.textContent).toBe('second');
    });

    it('이미 다른 앱에 overlay가 마운트되어 있으면 경고하고 overlay를 하나만 유지한다', () => {
        // given
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        apps.push(mountApp('first'));

        // when
        apps.push(mountApp('second'));

        // then
        expect(overlayContainers()).toHaveLength(1);
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('installed on multiple apps'));
    });
});
