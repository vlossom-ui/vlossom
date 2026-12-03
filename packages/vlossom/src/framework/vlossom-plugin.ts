import type { App, Plugin } from 'vue';
import { Vlossom } from './vlossom-class';
import type { VlossomOptions } from '@/declaration';
import { logUtil } from '@/utils';
import { mountOverlayApp } from './overlay-helper';

declare module 'vue' {
    interface ComponentCustomProperties {
        $vs: Vlossom;
    }
}

let vlossom: Vlossom;

export function createVlossom(options: VlossomOptions): Plugin {
    vlossom = new Vlossom(options);

    return {
        install: (app: App) => {
            app.config.globalProperties.$vs = vlossom;

            // 타입상 필수지만 JS 사용처에서 빠뜨려도 설치 자체는 실패하지 않도록 경고만 남긴다
            if (!options.components) {
                logUtil.warning('createVlossom', 'components option is missing. No component is registered globally.');
            }
            Object.entries(options.components ?? {}).forEach(([name, component]) => {
                if (component && typeof component === 'object') {
                    app.component(name, component);
                } else {
                    console.warn('[Vlossom] Invalid component:', component);
                }
            });

            // Overlay 관리를 위해 app에 별도의 app 생성 후 mount
            mountOverlayApp(app);
        },
    };
}

export function useVlossom() {
    if (!vlossom) {
        throw new Error('[Vlossom] Vlossom is not initialized. Please use createVlossom() to initialize it.');
    }

    return vlossom;
}
