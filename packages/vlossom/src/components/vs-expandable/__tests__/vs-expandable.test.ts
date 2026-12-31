import { nextTick } from 'vue';
import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import VsExpandable from './../VsExpandable.vue';

describe('VsExpandable', () => {
    let defaultProps: any;

    beforeEach(() => {
        defaultProps = {
            open: false,
        };
    });

    describe('open 상태 변경', () => {
        it('open이 false에서 true로 변경되면 컨텐츠가 나타난다', async () => {
            // given
            const wrapper = mount(VsExpandable, {
                props: defaultProps,
                slots: {
                    default: '<div class="test-content">Test Content</div>',
                },
            });

            // 초기 상태 확인
            expect(wrapper.find('.vs-expandable-wrapper').exists()).toBe(false);

            // when
            await wrapper.setProps({ open: true });
            await nextTick();

            // then
            expect(wrapper.find('.vs-expandable-wrapper').exists()).toBe(true);
            expect(wrapper.find('.vs-expandable-content').exists()).toBe(true);
            expect(wrapper.find('.test-content').exists()).toBe(true);
        });

        it('open이 true에서 false로 변경되면 컨텐츠가 사라진다', async () => {
            // given
            const wrapper = mount(VsExpandable, {
                props: { ...defaultProps, open: true },
                slots: {
                    default: '<div class="test-content">Test Content</div>',
                },
            });

            // 초기 상태 확인
            expect(wrapper.find('.vs-expandable-wrapper').exists()).toBe(true);

            // when
            await wrapper.setProps({ open: false });
            await nextTick();

            // then
            expect(wrapper.find('.vs-expandable-wrapper').exists()).toBe(false);
            expect(wrapper.find('.test-content').exists()).toBe(false);
        });
    });
});
