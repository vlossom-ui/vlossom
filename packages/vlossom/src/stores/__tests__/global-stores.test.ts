import { describe, it, expect } from 'vitest';
import * as stores from '@/stores';
import { Vlossom } from '@/framework/vlossom-class';

describe('global stores', () => {
    it('use*Store는 호출할 때마다 같은 인스턴스를 반환한다', () => {
        expect(stores.useOptionsStore()).toBe(stores.useOptionsStore());
        expect(stores.useOverlayCallbackStore()).toBe(stores.useOverlayCallbackStore());
        expect(stores.useModalContainerStore()).toBe(stores.useModalContainerStore());
    });

    it('Vlossom 인스턴스가 여러 개여도 같은 옵션 store를 공유한다', () => {
        // given
        const first = new Vlossom({ components: {}, colorScheme: { default: 'red' } });

        // when
        const second = new Vlossom({ components: {}, colorScheme: { default: 'blue' } });

        // then
        expect(first.colorScheme).toEqual({ default: 'blue' });
        expect(second.colorScheme).toBe(first.colorScheme);
    });
});
