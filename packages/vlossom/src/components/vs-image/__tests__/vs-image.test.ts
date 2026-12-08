import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import VsImage from './../VsImage.vue';

describe('vs-image', () => {
    describe('src', () => {
        it('props로 설정한 src는 error가 발생하지 않았을 때 computedSrc의 값이 되어야 한다', () => {
            // given
            const imagePath = '/images/test.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                },
            });

            // then
            expect(wrapper.vm.computedSrc).toBe(imagePath);
        });

        it('다양한 이미지 타입을 지원해야 한다 (브라우져 네이티브에 위임)', () => {
            // given
            const imageTypes = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'bmp', 'ico', 'tiff'];

            imageTypes.forEach((ext) => {
                // when
                const imagePath = `/images/test.${ext}`;
                const wrapper = mount(VsImage, {
                    props: {
                        src: imagePath,
                    },
                });
                wrapper.find('img').trigger('load');

                // then
                expect(wrapper.html()).toContain(imagePath);
                expect(wrapper.find('img').attributes('src')).toBe(imagePath);
                expect(wrapper.vm.isLoading).toBe(false);
                expect(wrapper.vm.computedSrc).toBe(imagePath);
            });
        });
    });

    describe('fallback', () => {
        it('<img /> error 발생 시, 설정되어 있는 fallback 이미지를 보여줘야 한다', async () => {
            // given
            const imagePath = '/images/test.png';
            const fallbackPath = '/images/fallback.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                    fallback: fallbackPath,
                },
            });

            // when
            await wrapper.find('img').trigger('error');

            // then
            expect(wrapper.html()).not.toContain(imagePath);
            expect(wrapper.vm.computedSrc).toBe(fallbackPath);
        });

        it('fallback prop과 fallback slot이 모두 있으면 fallback prop을 우선해야 한다', async () => {
            // given
            const imagePath = '/images/test.png';
            const fallbackPath = '/images/fallback.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                    fallback: fallbackPath,
                },
                slots: {
                    fallback: '<div class="custom-fallback">custom fallback</div>',
                },
            });

            // when
            await wrapper.find('img').trigger('error');

            // then
            expect(wrapper.vm.computedSrc).toBe(fallbackPath);
            expect(wrapper.find('.custom-fallback').exists()).toBe(false);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(false);
        });

        it('fallback prop이 없고 fallback slot이 있으면 fallback slot을 보여줘야 한다', async () => {
            // given
            const imagePath = '/images/test.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                },
                slots: {
                    fallback: '<div class="custom-fallback">custom fallback</div>',
                },
            });

            expect(wrapper.find('.custom-fallback').exists()).toBe(false);

            // when
            await wrapper.find('img').trigger('error');

            // then
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.custom-fallback').exists()).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);
            expect(wrapper.find('.vs-image-fallback-icon').exists()).toBe(false);
            expect(wrapper.find('.vs-image-tag').classes()).toContain('vs-hidden');
        });

        it('<img /> error 발생 시, fallback이 설정되어 있지 않으면 기본 fallback을 보여줘야 한다', async () => {
            // given
            const imagePath = '/images/test.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                },
            });

            // when
            await wrapper.find('img').trigger('error');

            // then
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);
            expect(wrapper.find('.vs-image-fallback-icon').exists()).toBe(true);
            expect(wrapper.find('.vs-image-tag').classes()).toContain('vs-hidden');
            expect(wrapper.emitted('error')).toHaveLength(1);
        });

        it('fallback 이미지에서도 error가 발생하면 기본 fallback을 보여줘야 한다', async () => {
            // given
            const imagePath = '/images/test.png';
            const fallbackPath = '/images/fallback.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                    fallback: fallbackPath,
                },
            });

            // when
            await wrapper.find('img').trigger('error');
            await wrapper.find('img').trigger('error');

            // then
            expect(wrapper.vm.computedSrc).toBe(fallbackPath);
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);
            expect(wrapper.find('.vs-image-tag').classes()).toContain('vs-hidden');
            expect(wrapper.emitted('error')).toHaveLength(2);
        });

        it('fallback prop과 fallback slot이 모두 있으면 fallback 이미지 실패 후 fallback slot을 보여줘야 한다', async () => {
            // given
            const imagePath = '/images/test.png';
            const fallbackPath = '/images/fallback.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                    fallback: fallbackPath,
                },
                slots: {
                    fallback: '<div class="custom-fallback">custom fallback</div>',
                },
            });

            // when
            await wrapper.find('img').trigger('error');
            await wrapper.find('img').trigger('error');

            // then
            expect(wrapper.vm.computedSrc).toBe(fallbackPath);
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);
            expect(wrapper.find('.custom-fallback').exists()).toBe(true);
            expect(wrapper.find('.vs-image-fallback-icon').exists()).toBe(false);
            expect(wrapper.find('.vs-image-tag').classes()).toContain('vs-hidden');
            expect(wrapper.emitted('error')).toHaveLength(2);
        });
    });

    describe('empty src', () => {
        it('src가 빈 문자열이면 스켈레톤 없이 no-image UI를 즉시 보여줘야 한다', () => {
            // given
            const wrapper = mount(VsImage, {
                props: { src: '' },
            });

            // then
            expect(wrapper.vm.isLoading).toBe(false);
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);
        });

        it('lazy=true이고 src가 빈 문자열이면 뷰포트 진입 여부와 관계없이 no-image UI를 즉시 보여줘야 한다', () => {
            // given
            const mockIntersectionObserver = class IntersectionObserver {
                constructor() {}
                observe = () => null;
                disconnect = () => null;
                unobserve = () => null;
            };
            window.IntersectionObserver = mockIntersectionObserver as any;
            const originalIntersectionObserver = window.IntersectionObserver;

            const wrapper = mount(VsImage, {
                props: { src: '', lazy: true },
            });

            // then
            expect(wrapper.vm.isLoading).toBe(false);
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);

            window.IntersectionObserver = originalIntersectionObserver;
        });

        it('src가 빈 문자열로 변경되면 스켈레톤 없이 no-image UI를 보여줘야 한다', async () => {
            // given
            const wrapper = mount(VsImage, {
                props: { src: '/images/test.png' },
            });
            await wrapper.find('img').trigger('load');
            expect(wrapper.vm.isNoImage).toBe(false);

            // when
            await wrapper.setProps({ src: '' });

            // then
            expect(wrapper.vm.isLoading).toBe(false);
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);
        });
    });

    describe('lazy', () => {
        it('lazy가 true면 브라우저 네이티브 lazy 로딩을 적용해야 한다', () => {
            // given
            const imagePath = '/images/test.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                    lazy: true,
                },
            });

            // then
            expect(wrapper.find('img').attributes('src')).toBe(imagePath);
            expect(wrapper.find('img').attributes('loading')).toBe('lazy');
        });

        it('lazy가 false면 브라우저 네이티브 eager 로딩을 적용해야 한다', () => {
            // given
            const wrapper = mount(VsImage, {
                props: {
                    src: '/images/test.png',
                },
            });

            // then
            expect(wrapper.find('img').attributes('loading')).toBe('eager');
        });
    });
});
