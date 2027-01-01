import { nextTick } from 'vue';
import { afterEach, describe, it, expect } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import VsIndexView from './../VsIndexView.vue';

describe('VsIndexView', () => {
    enableAutoUnmount(afterEach);

    describe('modelValue prop', () => {
        it('modelValue가 1이면 두 번째 슬롯 콘텐츠가 표시된다 (keepAlive: true)', () => {
            // given, when
            const wrapper = mount(VsIndexView, {
                props: {
                    modelValue: 1,
                    keepAlive: true,
                },
                attachTo: document.body,
                slots: {
                    default: ['<div class="item-0">첫 번째</div>', '<div class="item-1">두 번째</div>'],
                },
            });

            // then - keepAlive일 때는 모든 요소가 존재하지만 display로 제어
            expect(wrapper.find('.item-0').exists()).toBe(true);
            expect(wrapper.find('.item-0').isVisible()).toBe(false);

            expect(wrapper.find('.item-1').exists()).toBe(true);
            expect(wrapper.find('.item-1').isVisible()).toBe(true);
            expect(wrapper.find('.item-1').text()).toBe('두 번째');
        });

        it('modelValue가 1이면 두 번째 슬롯 콘텐츠만 렌더링된다 (keepAlive: false)', () => {
            // given, when
            const wrapper = mount(VsIndexView, {
                props: {
                    modelValue: 1,
                    keepAlive: false,
                },
                slots: {
                    default: ['<div class="item-0">첫 번째</div>', '<div class="item-1">두 번째</div>'],
                },
            });

            // then - keepAlive가 false일 때는 현재 인덱스만 DOM에 존재
            expect(wrapper.find('.item-0').exists()).toBe(false);
            expect(wrapper.find('.item-1').exists()).toBe(true);
            expect(wrapper.find('.item-1').text()).toBe('두 번째');
        });

        it('modelValue가 슬롯 개수를 초과하면 아무것도 표시되지 않는다', () => {
            // given, when
            const wrapper = mount(VsIndexView, {
                props: {
                    modelValue: 5,
                    keepAlive: false,
                },
                slots: {
                    default: ['<div class="item-0">첫 번째</div>', '<div class="item-1">두 번째</div>'],
                },
            });

            // then
            expect(wrapper.find('.item-0').exists()).toBe(false);
            expect(wrapper.find('.item-1').exists()).toBe(false);
        });
    });

    describe('updateIndex 메서드', () => {
        it('updateIndex 호출 시 update:modelValue 이벤트가 발생한다', async () => {
            // given, when
            const wrapper = mount(VsIndexView, {
                slots: {
                    default: ['<div>첫 번째</div>', '<div>두 번째</div>'],
                },
            });

            (wrapper.vm as any).updateIndex(1);
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
            expect(wrapper.emitted('update:modelValue')![0]).toEqual([1]);
        });
    });

    describe('Fragment 노드 처리', () => {
        it('v-for로 생성된 여러 요소들이 각각의 인덱스로 인식된다 (keepAlive: false)', () => {
            // given
            const TestComponent = {
                template: `
                    <vs-index-view v-model="currentIndex" :keep-alive="false">
                        <div v-for="i in 3" :key="i" class="item">{{ i }}</div>
                    </vs-index-view>
                `,
                components: { VsIndexView },
                data() {
                    return { currentIndex: 1 };
                },
            };

            // when
            const wrapper = mount(TestComponent);

            // then - keepAlive가 false일 때는 현재 인덱스만 DOM에 존재
            const items = wrapper.findAll('.item');
            expect(items).toHaveLength(1);
            expect(items[0].text()).toBe('2');
        });

        it('v-for로 생성된 여러 요소들이 모두 렌더링되지만 하나만 표시된다 (keepAlive: true)', () => {
            // given
            const TestComponent = {
                template: `
                    <vs-index-view v-model="currentIndex" :keep-alive="true">
                        <div v-for="i in 3" :key="i" class="item">{{ i }}</div>
                    </vs-index-view>
                `,
                components: { VsIndexView },
                data() {
                    return { currentIndex: 1 };
                },
            };

            // when
            const wrapper = mount(TestComponent, { attachTo: document.body });

            // then - keepAlive가 true일 때는 모든 요소가 DOM에 존재
            const items = wrapper.findAll('.item');
            expect(items).toHaveLength(3);

            expect(items[0].isVisible()).toBe(false);
            expect(items[1].isVisible()).toBe(true);
            expect(items[2].isVisible()).toBe(false);

            expect(items[1].text()).toBe('2');
        });

        it('template 태그로 그룹화된 요소들이 각각의 인덱스로 인식된다', () => {
            // given
            const TestComponent = {
                template: `
                    <vs-index-view v-model="currentIndex" :keep-alive="false">
                        <template v-for="i in 3" :key="i">
                            <div class="item">{{ i }}</div>
                        </template>
                    </vs-index-view>
                `,
                components: { VsIndexView },
                data() {
                    return { currentIndex: 2 };
                },
            };

            // when
            const wrapper = mount(TestComponent);

            // then
            const items = wrapper.findAll('.item');
            expect(items).toHaveLength(1);
            expect(items[0].text()).toBe('3');
        });

        it('조건부 렌더링과 v-for가 혼합된 경우에도 정확히 처리된다', () => {
            // given
            const TestComponent = {
                template: `
                    <vs-index-view v-model="currentIndex" :keep-alive="false">
                        <div v-if="showFirst" class="conditional">조건부 첫 번째</div>
                        <div v-for="i in 2" :key="i" class="item">{{ i }}</div>
                    </vs-index-view>
                `,
                components: { VsIndexView },
                data() {
                    return {
                        currentIndex: 1,
                        showFirst: true,
                    };
                },
            };

            // when
            const wrapper = mount(TestComponent);

            // then
            const conditionalItems = wrapper.findAll('.conditional');
            const forItems = wrapper.findAll('.item');

            expect(conditionalItems).toHaveLength(0);

            expect(forItems).toHaveLength(1);
            expect(forItems[0].text()).toBe('1');
        });

        it('중첩된 Fragment (template + v-for)가 올바르게 평면화된다', () => {
            // given
            const TestComponent = {
                template: `
                    <vs-index-view v-model="currentIndex" :keep-alive="false">
                        <template v-for="group in groups" :key="group.id">
                            <div v-for="item in group.items" :key="item.id" class="nested-item">
                                {{ group.name }}-{{ item.name }}
                            </div>
                        </template>
                    </vs-index-view>
                `,
                components: { VsIndexView },
                data() {
                    return {
                        currentIndex: 2,
                        groups: [
                            {
                                id: 1,
                                name: 'A',
                                items: [
                                    { id: 1, name: '1' },
                                    { id: 2, name: '2' },
                                ],
                            },
                            {
                                id: 2,
                                name: 'B',
                                items: [{ id: 3, name: '1' }],
                            },
                        ],
                    };
                },
            };

            // when
            const wrapper = mount(TestComponent);

            // then - 중첩된 Fragment가 평면화되어 개별 인덱스로 처리됨
            const items = wrapper.findAll('.nested-item');
            expect(items).toHaveLength(1);
            expect(items[0].text()).toBe('B-1');
        });
    });

    describe('빈 슬롯 처리', () => {
        it('슬롯이 비어있으면 아무것도 렌더링되지 않는다', () => {
            // given, when
            const wrapper = mount(VsIndexView);

            // then
            expect(wrapper.html()).toBe('');
        });

        it('빈 슬롯 배열이 주어지면 아무것도 렌더링되지 않는다', () => {
            // given, when
            const wrapper = mount(VsIndexView, {
                slots: {
                    default: [],
                },
            });

            // then
            expect(wrapper.html()).toBe('');
        });
    });

    describe('조건부 렌더링 (v-if)', () => {
        it('v-if가 false인 요소는 index 대상에서 제외된다', () => {
            // given
            const TestComponent = {
                template: `
                    <vs-index-view v-model="currentIndex" :keep-alive="false">
                        <div v-if="showFirst" class="first-item">첫 번째</div>
                        <div v-if="false" class="second-item">두 번째 (숨겨짐)</div>
                        <div v-if="showThird" class="third-item">세 번째</div>
                    </vs-index-view>
                `,
                components: { VsIndexView },
                data() {
                    return {
                        currentIndex: 1,
                        showFirst: true,
                        showThird: true,
                    };
                },
            };

            // when
            const wrapper = mount(TestComponent);

            // then - v-if="false"인 두 번째 요소는 제외되고, 실제로는 "세 번째" 요소가 인덱스 1에 해당
            const items = wrapper.findAll('div[class*="item"]');
            expect(items).toHaveLength(1);

            expect(wrapper.find('.second-item').exists()).toBe(false);

            expect(items[0].classes()).toContain('third-item');
            expect(items[0].text()).toBe('세 번째');
        });

        it('v-if가 false인 요소가 있을 때 keepAlive: true에서도 올바르게 동작한다', () => {
            // given
            const TestComponent = {
                template: `
                    <vs-index-view v-model="currentIndex" :keep-alive="true">
                        <div v-if="true" class="item-0">A</div>
                        <div v-if="false" class="item-hidden">숨겨진 요소</div>
                        <div v-if="true" class="item-1">B</div>
                        <div v-if="true" class="item-2">C</div>
                    </vs-index-view>
                `,
                components: { VsIndexView },
                data() {
                    return { currentIndex: 2 };
                },
            };

            // when
            const wrapper = mount(TestComponent, { attachTo: document.body });

            // then - keepAlive가 true이므로 모든 실제 요소(v-if="true")가 DOM에 존재
            const allItems = wrapper.findAll('div[class*="item"]');
            expect(allItems).toHaveLength(3);

            expect(wrapper.find('.item-hidden').exists()).toBe(false);

            expect(allItems[0].isVisible()).toBe(false);
            expect(allItems[1].isVisible()).toBe(false);
            expect(allItems[2].isVisible()).toBe(true);

            expect(allItems[2].classes()).toContain('item-2');
            expect(allItems[2].text()).toBe('C');
        });

        it('모든 v-if가 false인 경우 아무것도 렌더링되지 않는다', () => {
            // given
            const TestComponent = {
                template: `
                    <vs-index-view v-model="currentIndex" :keep-alive="false">
                        <div v-if="false" class="item-1">첫 번째</div>
                        <div v-if="false" class="item-2">두 번째</div>
                    </vs-index-view>
                `,
                components: { VsIndexView },
                data() {
                    return { currentIndex: 0 };
                },
            };

            // when
            const wrapper = mount(TestComponent);

            // then - 모든 요소가 v-if="false"이므로 아무것도 렌더링되지 않음
            const vsIndexView = wrapper.findComponent({ name: 'VsIndexView' });
            expect(vsIndexView.exists()).toBe(true);

            const items = wrapper.findAll('div[class*="item"]');
            expect(items).toHaveLength(0);
        });
    });
});
