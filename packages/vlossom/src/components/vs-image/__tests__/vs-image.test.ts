import { describe, it, expect, afterEach } from 'vitest';
import { nextTick } from 'vue';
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
        it.each([
            ['빈 문자열', ''],
            ['null', null],
            ['undefined', undefined],
        ])('src가 %s이면 error 없이 스켈레톤 대신 no-image UI를 즉시 보여줘야 한다', (_, src) => {
            // given
            const wrapper = mount(VsImage, {
                props: { src: src as string },
            });

            // then
            expect(wrapper.vm.isLoading).toBe(false);
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);
            expect(wrapper.find('img').exists()).toBe(false);
            expect(wrapper.emitted('error')).toBeUndefined();
        });

        it('src가 비어 있고 fallback이 있으면 error 없이 fallback 이미지를 보여줘야 한다', async () => {
            // given
            const fallbackPath = '/images/fallback.png';
            const wrapper = mount(VsImage, {
                props: { src: '', fallback: fallbackPath },
            });

            expect(wrapper.vm.isLoading).toBe(true);
            expect(wrapper.find('img').attributes('src')).toBe(fallbackPath);

            // when
            await wrapper.find('img').trigger('load');

            // then
            expect(wrapper.vm.isLoading).toBe(false);
            expect(wrapper.vm.isNoImage).toBe(false);
            expect(wrapper.find('.vs-image-tag').classes()).not.toContain('vs-hidden');
            expect(wrapper.emitted('error')).toBeUndefined();
        });

        it('src가 비어 있고 fallback 이미지 로드에 실패하면 no-image UI를 보여줘야 한다', async () => {
            // given
            const wrapper = mount(VsImage, {
                props: { src: '', fallback: '/images/fallback.png' },
            });

            // when
            await wrapper.find('img').trigger('error');

            // then
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);
            expect(wrapper.emitted('error')).toHaveLength(1);
        });

        it('src가 빈 문자열로 변경되고 fallback이 있으면 fallback 이미지를 보여줘야 한다', async () => {
            // given
            const fallbackPath = '/images/fallback.png';
            const wrapper = mount(VsImage, {
                props: { src: '/images/test.png', fallback: fallbackPath },
            });
            await wrapper.find('img').trigger('load');

            // when
            await wrapper.setProps({ src: '' });

            // then
            expect(wrapper.vm.isNoImage).toBe(false);
            expect(wrapper.find('img').attributes('src')).toBe(fallbackPath);
        });

        it('lazy=true이고 src가 빈 문자열이면 뷰포트 진입 여부와 관계없이 no-image UI를 즉시 보여줘야 한다', () => {
            // given
            const mockIntersectionObserver = class IntersectionObserver {
                constructor() {}
                observe = () => null;
                disconnect = () => null;
                unobserve = () => null;
            };
            const originalIntersectionObserver = window.IntersectionObserver;
            window.IntersectionObserver = mockIntersectionObserver as any;

            const wrapper = mount(VsImage, {
                props: { src: '', lazy: true },
            });

            // then
            expect(wrapper.vm.isLoading).toBe(false);
            expect(wrapper.vm.isNoImage).toBe(true);
            expect(wrapper.find('.vs-image-fallback').exists()).toBe(true);

            if (originalIntersectionObserver) {
                window.IntersectionObserver = originalIntersectionObserver;
            } else {
                delete (window as any).IntersectionObserver;
            }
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
            expect(wrapper.find('img').exists()).toBe(false);
        });
    });

    describe('lazy', () => {
        let observerCallback: IntersectionObserverCallback | null = null;
        const mockIntersectionObserver = class IntersectionObserver {
            constructor(callback: IntersectionObserverCallback) {
                observerCallback = callback;
            }
            observe = () => null;
            disconnect = () => null;
            unobserve = () => null;
        };
        const originalIntersectionObserver = window.IntersectionObserver;

        it('IntersectionObserver가 존재하면 image를 lazy loading 해야 한다', () => {
            // given
            window.IntersectionObserver = mockIntersectionObserver as any;

            const imagePath = '/images/test.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                    lazy: true,
                },
            });

            // then
            expect(wrapper.html()).not.toContain(imagePath);
        });

        it('IntersectionObserver를 사용할 수 없는 경우 image를 eager loading 해야 한다', async () => {
            // given
            delete (window as any).IntersectionObserver;

            const imagePath = '/images/test.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                    lazy: true,
                },
            });
            await nextTick();

            // then
            expect(wrapper.html()).toContain(imagePath);
        });

        it('교차 변화가 batch로 묶여 전달되어도, intersecting entry가 있으면 lazy 이미지를 로드해야 한다', async () => {
            // given
            window.IntersectionObserver = mockIntersectionObserver as any;

            const imagePath = '/images/test.png';
            const wrapper = mount(VsImage, {
                props: {
                    src: imagePath,
                    lazy: true,
                },
            });
            await nextTick();

            expect(wrapper.html()).not.toContain(imagePath);

            // when: 첫 entry가 stale(false)이고 최신 entry가 true인 batch 전달
            observerCallback?.(
                [{ isIntersecting: false }, { isIntersecting: true }] as IntersectionObserverEntry[],
                {} as IntersectionObserver,
            );
            await nextTick();

            // then
            expect(wrapper.vm.computedSrc).toBe(imagePath);
        });

        afterEach(() => {
            if (originalIntersectionObserver) {
                window.IntersectionObserver = originalIntersectionObserver;
            } else {
                delete (window as any).IntersectionObserver;
            }
            observerCallback = null;
        });
    });
});
