import { describe, it, expect, vi } from 'vitest';
import { createApp, defineComponent, h } from 'vue';
import { createVlossom, useVlossom } from './../vlossom-plugin';
import { Vlossom } from './../vlossom-class';

describe('createVlossom', () => {
    it('install하면 전달한 컴포넌트를 전역 등록하고 $vs를 제공한다', () => {
        // given
        const app = createApp({ render: () => null });
        const MyComponent = defineComponent({ render: () => h('div') });

        // when
        app.use(createVlossom({ components: { MyComponent } }));

        // then
        expect(app.component('MyComponent')).toBe(MyComponent);
        expect(app.config.globalProperties.$vs).toBeInstanceOf(Vlossom);
        expect(useVlossom()).toBe(app.config.globalProperties.$vs);
    });

    it('components 옵션이 없어도 install이 실패하지 않고 경고만 남긴다', () => {
        // given
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const app = createApp({ render: () => null });

        // when, then
        expect(() => app.use(createVlossom({} as any))).not.toThrow();
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('components option is missing'));
        warnSpy.mockRestore();
    });
});
