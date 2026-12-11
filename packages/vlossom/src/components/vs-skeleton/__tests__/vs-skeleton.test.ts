import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import VsSkeleton from './../VsSkeleton.vue';

describe('VsSkeleton', () => {
    it('장식용 플레이스홀더이므로 보조 기술에서 숨겨져야 한다', () => {
        // given, when
        const wrapper = mount(VsSkeleton);

        // then
        expect(wrapper.attributes('aria-hidden')).toBe('true');
    });
});
