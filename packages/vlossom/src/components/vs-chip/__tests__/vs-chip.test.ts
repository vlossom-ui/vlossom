import { describe, it, expect, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { useOptionsStore } from '@/stores';
import VsChip from './../VsChip.vue';

describe('VsChip', () => {
    describe('messages', () => {
        afterEach(() => {
            useOptionsStore().resetMessages();
        });

        it('문자열 기본 메시지를 함수로 오버라이드해도 닫기 버튼 라벨이 문자열로 렌더링된다', () => {
            // given
            useOptionsStore().setMessages({ VS_ARIA_CHIP_CLOSE: () => 'remove chip' });

            // when
            const wrapper = mount(VsChip, { props: { closable: true } });

            // then
            expect(wrapper.find('.vs-chip-close-button').attributes('aria-label')).toBe('remove chip');
        });
    });

    describe('events', () => {
        it('close 버튼을 클릭하면 close 이벤트가 발생한다', async () => {
            // given
            const wrapper = mount(VsChip, {
                props: {
                    closable: true,
                },
            });

            // when
            const closeButton = wrapper.find('.vs-chip-close-button');
            await closeButton.trigger('click');

            // then
            expect(wrapper.emitted('close')).toBeTruthy();
            expect(wrapper.emitted('close')).toHaveLength(1);
        });
    });
});
