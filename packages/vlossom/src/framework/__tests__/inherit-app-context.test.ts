import { describe, it, expect, vi } from 'vitest';
import { createApp, defineComponent, h, inject } from 'vue';
import { inheritAppContext } from './../overlay-helper';

describe('inheritAppContext', () => {
    function createApps() {
        const parent = createApp({ render: () => null });
        const overlay = createApp({ render: () => null });
        return { parent, overlay };
    }

    it('overlay 앱에서 부모 앱의 전역 컴포넌트와 provide 값을 찾을 수 있다', () => {
        // given
        const { parent, overlay } = createApps();
        const Probe = defineComponent({ setup: () => () => h('span', inject('app-name')) });
        parent.component('ParentProbe', Probe);
        parent.provide('app-name', 'parent');

        // when
        inheritAppContext(parent, overlay);

        // then
        expect(overlay.component('ParentProbe')).toBe(Probe);
        expect((overlay as any)._context.provides['app-name']).toBe('parent');
    });

    it('부모의 globalProperties는 나중에 추가된 것까지 overlay에서 보이고, overlay 자체 값이 우선한다', () => {
        // given
        const { parent, overlay } = createApps();
        overlay.config.globalProperties.$own = 'overlay';
        inheritAppContext(parent, overlay);

        // when
        parent.config.globalProperties.$later = 'added-later';
        parent.config.globalProperties.$own = 'parent';

        // then
        const properties = overlay.config.globalProperties;
        expect(properties.$later).toBe('added-later');
        expect(properties.$own).toBe('overlay');
        expect('$later' in properties).toBe(true);
        expect(Object.getOwnPropertyDescriptor(properties, '$later')?.value).toBe('added-later');
    });

    it('errorHandler/warnHandler는 부모 앱 설정을 따라가고, overlay에서 바꿔도 무시된다', () => {
        // given
        const { parent, overlay } = createApps();
        inheritAppContext(parent, overlay);
        const parentHandler = vi.fn();

        // when
        parent.config.errorHandler = parentHandler;
        overlay.config.errorHandler = vi.fn();

        // then
        expect(overlay.config.errorHandler).toBe(parentHandler);
        expect(overlay.config.warnHandler).toBe(parent.config.warnHandler);
    });
});
