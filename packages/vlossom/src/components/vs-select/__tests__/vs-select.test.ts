import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DOMWrapper, enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { useOverlayCallbackStore } from '@/stores';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';
import VsSelect from './../VsSelect.vue';
import VsChip from '@/components/vs-chip/VsChip.vue';
import VsForm from '@/components/vs-form/VsForm.vue';
import VsSearchInput from '@/components/vs-search-input/VsSearchInput.vue';

describe('VsSelect', () => {
    enableAutoUnmount(afterEach);

    // VsFloating은 enterDelay 타이머가 지난 뒤에 옵션 목록을 렌더링하므로 fake timer가 필요하다
    async function openAndRenderOptions(wrapper: ReturnType<typeof mount<typeof VsSelect>>) {
        wrapper.vm.openOptions();
        await nextTick();
        vi.advanceTimersByTime(0);
        await nextTick();
    }

    const basicOptions = ['Apple', 'Banana', 'Orange'];
    const objectOptions = [
        { id: 1, name: 'Apple', disabled: false },
        { id: 2, name: 'Banana', disabled: false },
        { id: 3, name: 'Orange', disabled: true },
    ];

    describe('loading', () => {
        it('loading이면 트리거에 로딩 표시를 보여 주고 clear 버튼과 닫기 가능한 칩을 숨긴다', () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    multiple: true,
                    closableChips: true,
                    modelValue: ['Apple'],
                    loading: true,
                },
            });
            const trigger = wrapper.find('.vs-select-trigger');

            // then
            expect(trigger.find('.vs-loading').exists()).toBe(true);
            expect(trigger.find('.vs-select-icon').exists()).toBe(false);
            expect(trigger.find('.vs-select-clear-button').exists()).toBe(false);
            expect(trigger.find('.vs-chip').exists()).toBe(true);
            expect(trigger.find('.vs-chip-close-button').exists()).toBe(false);
            expect(trigger.attributes('aria-busy')).toBe('true');
        });

        it('loading이면 옵션 목록을 열 수 없다', async () => {
            // given
            const wrapper = mount(VsSelect, { props: { options: basicOptions, modelValue: null, loading: true } });

            // when
            wrapper.vm.openOptions();
            await wrapper.find('.vs-select-trigger').trigger('click');
            await nextTick();

            // then
            expect(wrapper.vm.isOpen).toBe(false);
            expect(wrapper.emitted('open')).toBeUndefined();
        });

        it('옵션 목록이 열린 상태에서 loading이 되면 목록을 닫는다', async () => {
            // given
            const wrapper = mount(VsSelect, { props: { options: basicOptions, modelValue: null } });
            wrapper.vm.openOptions();
            await nextTick();
            expect(wrapper.vm.isOpen).toBe(true);

            // when
            await wrapper.setProps({ loading: true });

            // then
            expect(wrapper.vm.isOpen).toBe(false);
        });

        it('loading이 끝나면 다시 옵션 목록을 열 수 있다', async () => {
            // given
            const wrapper = mount(VsSelect, { props: { options: basicOptions, modelValue: null, loading: true } });

            // when
            await wrapper.setProps({ loading: false });
            wrapper.vm.openOptions();
            await nextTick();

            // then
            expect(wrapper.vm.isOpen).toBe(true);
            expect(wrapper.find('.vs-select-trigger').attributes('aria-busy')).toBeUndefined();
        });
    });

    describe('비동기 options', () => {
        it('options가 비어 있으면 초기값을 정리하지 않고, options가 들어오면 해당 옵션을 선택한다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper = mount(VsSelect, {
                props: {
                    options: [],
                    modelValue: 'Apple',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(warnSpy).not.toHaveBeenCalled();

            // when
            await wrapper.setProps({ options: basicOptions });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('Apple');
            expect(wrapper.vm.selectedOptions.map((o: any) => o.value)).toEqual(['Apple']);
            warnSpy.mockRestore();
        });

        it('다중 선택에서 options가 들어오면 없는 값만 경고와 함께 제거한다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper = mount(VsSelect, {
                props: {
                    options: [],
                    multiple: true,
                    modelValue: ['A', 'B'],
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            await nextTick();
            expect(warnSpy).not.toHaveBeenCalled();

            // when
            await wrapper.setProps({ options: ['A', 'C', 'D'] });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual(['A']);
            expect(wrapper.vm.selectedOptions.map((o: any) => o.value)).toEqual(['A']);
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('["B"]'));
            warnSpy.mockRestore();
        });

        it('다중 선택에서 options를 불러오는 중에는 options에 있는 값만 세어 검증한다', async () => {
            // given
            vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper = mount(VsSelect, {
                props: {
                    options: [],
                    multiple: true,
                    required: true,
                    max: 1,
                    modelValue: ['A', 'B'],
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            await nextTick();

            // then: 선택된 옵션이 없으므로 required 실패, max는 0개로 통과
            expect(await wrapper.vm.validate()).toBe(false);
            expect(wrapper.vm.computedMessages.map((m: any) => m.text)).toEqual(['Required']);

            // when
            await wrapper.setProps({ options: ['A', 'C', 'D'] });
            await nextTick();

            // then
            expect(await wrapper.vm.validate()).toBe(true);
            vi.restoreAllMocks();
        });

        it('객체 options를 다시 불러오면(빈 배열을 거쳐도) 같은 값의 선택이 유지된다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: objectOptions,
                    optionLabel: 'name',
                    optionValue: 'id',
                    modelValue: 1,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            await nextTick();

            // when
            await wrapper.setProps({ options: [] });
            await nextTick();
            await wrapper.setProps({ options: objectOptions.map((o) => ({ ...o })) });
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe(1);
            expect(wrapper.vm.selectedOptions.map((o: any) => o.value)).toEqual([1]);
        });
    });

    describe('v-model', () => {
        it('modelValue를 변경하여 선택된 값을 업데이트할 수 있다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'Apple' });

            // then
            expect(wrapper.props('modelValue')).toBe('Apple');
            expect(wrapper.vm.isEmpty).toBe(false);
        });

        it('단일 선택 모드에서 null 값을 설정할 수 있다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: null });

            // then
            expect(wrapper.props('modelValue')).toBe(null);
            expect(wrapper.vm.isEmpty).toBe(true);
        });

        it('다중 선택 모드에서 배열 값을 설정할 수 있다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: [],
                    multiple: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: ['Apple', 'Banana'] });

            // then
            expect(wrapper.props('modelValue')).toEqual(['Apple', 'Banana']);
            expect(wrapper.vm.isEmpty).toBe(false);
        });

        it('다중 선택 모드에서 빈 배열을 설정할 수 있다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: ['Apple'],
                    multiple: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: [] });

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
            expect(wrapper.vm.isEmpty).toBe(true);
        });
    });

    describe('options', () => {
        it('문자열 배열 옵션을 렌더링할 수 있다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                },
            });

            // then
            expect(wrapper.vm.filteredOptions).toHaveLength(3);
            expect(wrapper.vm.filteredOptions[0].label).toBe('Apple');
            expect(wrapper.vm.filteredOptions[0].value).toBe('Apple');
        });

        it('객체 배열 옵션을 렌더링할 수 있다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: objectOptions,
                    optionLabel: 'name',
                    optionValue: 'id',
                    modelValue: null,
                },
            });

            // then
            expect(wrapper.vm.filteredOptions).toHaveLength(3);
            expect(wrapper.vm.filteredOptions[0].label).toBe('Apple');
            expect(wrapper.vm.filteredOptions[0].value).toBe(1);
        });

        it('class instance 옵션도 optionLabel, optionValue로 렌더링하고 선택할 수 있다', async () => {
            // given
            class Product {
                constructor(
                    public id: number,
                    public name: string,
                ) {}

                get displayName() {
                    return `${this.name} #${this.id}`;
                }
            }
            const wrapper = mount(VsSelect, {
                props: {
                    options: [new Product(1, 'Apple'), new Product(2, 'Banana')],
                    optionLabel: 'displayName',
                    optionValue: 'id',
                    multiple: true,
                    modelValue: [],
                },
            });

            // when
            await wrapper.setProps({ modelValue: [2] });

            // then
            expect(wrapper.vm.filteredOptions.map((option: any) => option.label)).toEqual(['Apple #1', 'Banana #2']);
            expect(new Set(wrapper.vm.filteredOptions.map((option: any) => option.id)).size).toBe(2);
            expect(wrapper.vm.selectedOptions.map((option: any) => option.label)).toEqual(['Banana #2']);
        });

        it('빈 배열 옵션을 전달하면 표시할 옵션이 없다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: [],
                    modelValue: null,
                },
            });

            // then
            expect(wrapper.vm.filteredOptions).toHaveLength(0);
        });

        it('disabled 옵션이 있는 경우 disabled 속성이 설정되어야 한다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: objectOptions,
                    optionLabel: 'name',
                    optionValue: 'id',
                    modelValue: null,
                    optionDisabled: (option: any) => option.disabled,
                },
            });

            // then
            expect(wrapper.vm.filteredOptions[2].disabled).toBe(true);
        });
    });

    describe('empty UI', () => {
        async function mountAndOpen(options: Record<string, any>) {
            const wrapper = mount(VsSelect, { attachTo: document.body, ...options });

            wrapper.vm.openOptions();
            await nextTick();
            vi.advanceTimersByTime(100);
            await nextTick();
            await nextTick();

            return wrapper;
        }

        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('options가 비어 있으면 기본 empty UI가 렌더링된다', async () => {
            // given, when
            const wrapper = await mountAndOpen({ props: { options: [], modelValue: null } });

            // then
            const empty = document.querySelector('.vs-select-empty');
            expect(empty).not.toBeNull();
            expect(empty?.textContent).toContain('No options');

            wrapper.unmount();
        });

        it('options가 있으면 empty UI가 렌더링되지 않는다', async () => {
            // given, when
            const wrapper = await mountAndOpen({ props: { options: basicOptions, modelValue: null } });

            // then
            expect(document.querySelector('.vs-select-empty')).toBeNull();

            wrapper.unmount();
        });

        it('empty slot으로 기본 empty UI를 대체할 수 있다', async () => {
            // given, when
            const wrapper = await mountAndOpen({
                props: { options: [], modelValue: null },
                slots: { empty: '<p class="custom-empty">옵션이 없습니다</p>' },
            });

            // then
            const empty = document.querySelector('.vs-select-empty');
            expect(empty?.textContent).not.toContain('No options');
            expect(document.querySelector('.custom-empty')?.textContent).toBe('옵션이 없습니다');

            wrapper.unmount();
        });

        it('검색 결과가 없으면 empty UI가 렌더링된다', async () => {
            // given
            const wrapper = await mountAndOpen({ props: { options: basicOptions, modelValue: null, search: true } });
            expect(document.querySelector('.vs-select-empty')).toBeNull();

            // when
            (wrapper.vm.searchInputRef as any).onInputChange('Melon');
            vi.advanceTimersByTime(400);
            await nextTick();

            // then
            expect(wrapper.vm.filteredOptions).toHaveLength(0);
            expect(document.querySelector('.vs-select-empty')).not.toBeNull();

            wrapper.unmount();
        });
    });

    describe('단일/다중 선택', () => {
        it('단일 선택 모드에서는 하나의 값만 선택할 수 있다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'Apple' });

            // then
            expect(wrapper.vm.selectedOptions).toHaveLength(1);
            expect(wrapper.vm.selectedOptions[0].value).toBe('Apple');
        });

        it('다중 선택 모드에서는 여러 값을 선택할 수 있다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: [],
                    multiple: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: ['Apple', 'Banana'] });

            // then
            expect(wrapper.vm.selectedOptions).toHaveLength(2);
            expect(wrapper.vm.selectedOptions[0].value).toBe('Apple');
            expect(wrapper.vm.selectedOptions[1].value).toBe('Banana');
        });

        it('다중 선택 칩은 트리거 높이에 맞춘 기본 $height를 받는다', () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, multiple: true, modelValue: ['Apple'] },
            });

            // then
            expect(wrapper.findComponent(VsChip).props('styleSet')).toEqual({
                $height: 'var(--vs-select-chip-height)',
            });
        });

        it('styleSet.$chip.$height를 지정하면 기본 칩 높이보다 우선한다', () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    multiple: true,
                    modelValue: ['Apple'],
                    styleSet: { $chip: { $height: '2rem', color: 'red' } },
                },
            });

            // then
            expect(wrapper.findComponent(VsChip).props('styleSet')).toEqual({ $height: '2rem', color: 'red' });
        });

        it.each([['option'], ['selected-option']])(
            '%s slot이 있으면 다중 선택 칩은 내용만큼 늘어나는 높이를 받는다',
            (slotName) => {
                // given, when
                const wrapper = mount(VsSelect, {
                    props: { options: basicOptions, multiple: true, modelValue: ['Apple'] },
                    slots: { [slotName]: '<span />' },
                });

                // then
                expect(wrapper.findComponent(VsChip).props('styleSet')).toEqual({
                    $height: 'var(--vs-select-chip-height)',
                    height: 'auto',
                    lineHeight: 1.25,
                });
            },
        );

        it('slot이 있어도 styleSet.$chip으로 지정한 값이 칩 높이 기본값보다 우선한다', () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    multiple: true,
                    modelValue: ['Apple'],
                    styleSet: { $chip: { height: '2rem', lineHeight: 2 } },
                },
                slots: { option: '<span />' },
            });

            // then
            expect(wrapper.findComponent(VsChip).props('styleSet')).toEqual({
                $height: 'var(--vs-select-chip-height)',
                height: '2rem',
                lineHeight: 2,
            });
        });
    });

    describe('isEmpty', () => {
        it('선택된 값이 없으면 isEmpty가 true여야 한다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                },
            });

            // then
            expect(wrapper.vm.isEmpty).toBe(true);
        });

        it('선택된 값이 있으면 isEmpty가 false여야 한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // then
            expect(wrapper.vm.isEmpty).toBe(false);
        });

        it('다중 선택 모드에서 빈 배열이면 isEmpty가 true여야 한다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: [],
                    multiple: true,
                },
            });

            // then
            expect(wrapper.vm.isEmpty).toBe(true);
        });
    });

    describe('isSelected', () => {
        it('선택된 옵션에 대해 true를 반환해야 한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            await nextTick();

            // then
            const appleOption = wrapper.vm.filteredOptions.find((o: any) => o.value === 'Apple');
            expect(wrapper.vm.isSelected(appleOption?.id ?? '')).toBe(true);
        });

        it('선택되지 않은 옵션에 대해 false를 반환해야 한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            await nextTick();

            // then
            const bananaOption = wrapper.vm.filteredOptions.find((o: any) => o.value === 'Banana');
            expect(wrapper.vm.isSelected(bananaOption?.id ?? '')).toBe(false);
        });
    });

    describe('disabled / readonly', () => {
        it('disabled 상태에서는 선택할 수 없어야 한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    disabled: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'Apple' });

            // then
            expect(wrapper.vm.computedDisabled).toBe(true);
        });

        it('readonly 상태에서는 선택할 수 없어야 한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    readonly: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'Apple' });

            // then
            expect(wrapper.vm.computedReadonly).toBe(true);
        });
    });

    describe('search', () => {
        it('search prop이 true일 때 검색 기능을 사용할 수 있다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    search: true,
                },
            });

            // then
            expect(wrapper.vm.isUsingSearch).toBe(true);
        });

        it('search prop이 false일 때 검색 기능을 사용할 수 없다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    search: false,
                },
            });

            // then
            expect(wrapper.vm.isUsingSearch).toBe(false);
        });

        it('search prop이 객체일 때 searchProps를 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    search: {
                        useRegex: false,
                        useCaseSensitive: false,
                        placeholder: 'Search...',
                    },
                },
            });

            // then
            expect(wrapper.vm.isUsingSearch).toBe(true);
            expect(wrapper.vm.searchProps).toEqual({
                useRegex: false,
                useCaseSensitive: false,
                placeholder: 'Search...',
            });
        });

        it('search input에 colorScheme을 전달한다', async () => {
            // given
            vi.useFakeTimers();
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: { options: basicOptions, modelValue: null, search: true, colorScheme: 'none' },
            });

            // when
            wrapper.vm.openOptions();
            await nextTick();
            vi.advanceTimersByTime(100);
            await nextTick();
            await nextTick();

            // then
            expect(wrapper.findComponent({ name: 'VsSearchInput' }).props('colorScheme')).toBe('none');

            wrapper.unmount();
            vi.useRealTimers();
        });

        describe('extraKeys', () => {
            const users = [
                { id: 1, name: 'John', email: 'john@vlossom.com', profile: { team: 'Design', tags: ['ui', 'ux'] } },
                { id: 2, name: 'Jane', email: 'jane@vlossom.com', profile: { team: 'Platform', tags: ['infra'] } },
            ];

            async function searchOptions(props: Record<string, any>, keyword: string, regex = false) {
                const wrapper = mount(VsSelect, {
                    attachTo: document.body,
                    props: { modelValue: null, optionLabel: 'name', optionValue: 'id', ...props },
                });
                wrapper.vm.openOptions();
                await nextTick();
                vi.advanceTimersByTime(100);
                await nextTick();

                if (regex) {
                    (wrapper.vm.searchInputRef as any).isRegexOn = true;
                    await nextTick();
                }
                (wrapper.vm.searchInputRef as any).onInputChange(keyword);
                vi.advanceTimersByTime(400);
                await nextTick();
                return wrapper;
            }

            beforeEach(() => {
                vi.useFakeTimers();
            });

            afterEach(() => {
                vi.useRealTimers();
            });

            it('extraKeys만 지정해도 검색 기능을 사용하고 search input에는 extraKeys를 전달하지 않는다', () => {
                // given, when
                const wrapper = mount(VsSelect, {
                    props: { options: users, modelValue: null, search: { extraKeys: ['email'] } },
                });

                // then
                expect(wrapper.vm.isUsingSearch).toBe(true);
                expect(wrapper.vm.searchProps).not.toHaveProperty('extraKeys');
            });

            it('extraKeys가 없으면 label에 없는 값으로는 검색되지 않는다', async () => {
                // given, when
                const wrapper = await searchOptions({ options: users, search: true }, 'jane@');

                // then
                expect(wrapper.vm.filteredOptions).toHaveLength(0);

                wrapper.unmount();
            });

            it('VsForm의 clear()도 검색어를 지운다', async () => {
                // given
                const form = mount(VsForm, {
                    attachTo: document.body,
                    slots: { default: () => h(VsSelect, { options: users, optionLabel: 'name', search: true }) },
                });
                const select = form.findComponent(VsSelect);
                (select.vm as any).openOptions();
                await nextTick();
                vi.advanceTimersByTime(100);
                await nextTick();
                const searchInput = select.findComponent(VsSearchInput).find('input');
                await searchInput.setValue('jane');

                // when
                (form.vm as any).clear();
                await nextTick();

                // then
                expect(searchInput.element.value).toBe('');

                form.unmount();
            });

            it('extraKeys에 지정한 필드의 값으로 검색할 수 있다', async () => {
                // given, when
                const wrapper = await searchOptions({ options: users, search: { extraKeys: ['email'] } }, 'jane@');

                // then
                expect(wrapper.vm.filteredOptions.map((option: any) => option.label)).toEqual(['Jane']);

                wrapper.unmount();
            });

            it('extraKeys를 지정해도 label로 계속 검색할 수 있다', async () => {
                // given, when
                const wrapper = await searchOptions({ options: users, search: { extraKeys: ['email'] } }, 'John');

                // then
                expect(wrapper.vm.filteredOptions.map((option: any) => option.label)).toEqual(['John']);

                wrapper.unmount();
            });

            it('점 경로와 중첩된 배열 값으로 검색할 수 있다', async () => {
                // given, when
                const wrapper = await searchOptions(
                    { options: users, search: { extraKeys: ['profile.team', 'profile.tags'] } },
                    'infra',
                );

                // then
                expect(wrapper.vm.filteredOptions.map((option: any) => option.label)).toEqual(['Jane']);

                wrapper.unmount();
            });

            it('정규식 모드에서 ^, $는 label과 extraKeys 값 각각을 기준으로 동작한다', async () => {
                // given, when
                const props = { options: users, search: { extraKeys: ['email'] } };
                const startOfEmail = await searchOptions(props, '^jane@', true);
                const wholeLabel = await searchOptions(props, '^John$', true);

                // then
                expect(startOfEmail.vm.filteredOptions.map((option: any) => option.label)).toEqual(['Jane']);
                expect(wholeLabel.vm.filteredOptions.map((option: any) => option.label)).toEqual(['John']);

                startOfEmail.unmount();
                wholeLabel.unmount();
            });

            it('class instance 옵션도 getter와 중첩 값을 extraKeys로 검색할 수 있다', async () => {
                // given
                class User {
                    constructor(
                        public id: number,
                        public name: string,
                        public profile: { team: string },
                    ) {}

                    get email() {
                        return `${this.name.toLowerCase()}@vlossom.com`;
                    }
                }
                const props = {
                    options: [new User(1, 'John', { team: 'Design' }), new User(2, 'Jane', { team: 'Platform' })],
                    search: { extraKeys: ['email', 'profile.team'] },
                };

                // when
                const byGetter = await searchOptions(props, 'jane@');
                const byNested = await searchOptions(props, 'Platform');

                // then
                expect(byGetter.vm.filteredOptions.map((option: any) => option.label)).toEqual(['Jane']);
                expect(byNested.vm.filteredOptions.map((option: any) => option.label)).toEqual(['Jane']);
                byGetter.unmount();
                byNested.unmount();
            });

            it('원시값 옵션에서는 extraKeys를 무시하고 label로만 검색한다', async () => {
                // given, when
                const wrapper = await searchOptions(
                    {
                        options: ['Apple', 'Banana'],
                        optionLabel: '',
                        optionValue: '',
                        search: { extraKeys: ['length'] },
                    },
                    '5',
                );

                // then
                expect(wrapper.vm.filteredOptions).toHaveLength(0);

                wrapper.unmount();
            });
        });
    });

    describe('validation', () => {
        it('required 검증이 가능하다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    required: true,
                },
            });

            // when
            await wrapper.vm.validate();
            await nextTick();

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('Required');
        });

        it('다중 선택 모드에서 min 검증이 가능하다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: ['Apple'],
                    multiple: true,
                    min: 2,
                },
            });

            // when
            await wrapper.vm.validate();
            await nextTick();

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('Min number of items');
        });

        it('다중 선택 모드에서 max 검증이 가능하다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: ['Apple', 'Banana', 'Orange'],
                    multiple: true,
                    max: 2,
                },
            });

            // when
            await wrapper.vm.validate();
            await nextTick();

            // then
            expect(wrapper.vm.computedMessages).toHaveLength(1);
            expect(wrapper.html()).toContain('Max number of items');
        });
    });

    describe('validate', () => {
        it('valid할 때 validate 함수를 호출하면 true를 반환한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                    required: true,
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });

        it('invalid할 때 validate 함수를 호출하면 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    required: true,
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });
    });

    describe('clear', () => {
        it('단일 선택 모드에서 clear 함수를 호출하면 선택이 해제된다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe(null);
        });

        it('다중 선택 모드에서 clear 함수를 호출하면 모든 선택이 해제된다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: ['Apple', 'Banana'],
                    multiple: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
        });
    });

    describe('selectAll', () => {
        it('다중 선택 모드에서 selectAll prop이 true일 때 전체 선택 기능을 사용할 수 있다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: [],
                    multiple: true,
                    selectAll: true,
                },
            });

            // then
            expect(wrapper.props('selectAll')).toBe(true);
        });

        it('toggleSelectAll을 호출하면 모든 옵션이 선택된다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: [],
                    multiple: true,
                    selectAll: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.toggleSelectAll();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual(['Apple', 'Banana', 'Orange']);
        });

        it('모든 옵션이 선택된 상태에서 toggleSelectAll을 호출하면 모든 선택이 해제된다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: ['Apple', 'Banana', 'Orange'],
                    multiple: true,
                    selectAll: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.toggleSelectAll();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
        });
    });

    describe('Escape 전달', () => {
        it('목록이 닫힌 상태에서 포커스만 있으면 Escape를 아래 overlay(모달 등)로 넘긴다', async () => {
            // given
            const overlayCallbackStore = useOverlayCallbackStore();
            const underlyingEscape = vi.fn();
            await overlayCallbackStore.push('underlying-modal', ref({ 'key-Escape': underlyingEscape }));
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, modelValue: null },
                attachTo: document.body,
            });
            await wrapper.find(`#${wrapper.vm.triggerId}`).trigger('focus');
            await nextTick();
            expect(overlayCallbackStore.getLastOverlayId()).not.toBe('underlying-modal');

            // when
            document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));

            // then
            expect(underlyingEscape).toHaveBeenCalledTimes(1);
            wrapper.unmount();
            overlayCallbackStore.remove('underlying-modal');
        });
    });

    describe('focus / blur', () => {
        it('focus 함수를 호출하면 트리거에 포커스가 설정된다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                },
                attachTo: document.body,
            });

            const focusSpy = vi.spyOn(wrapper.vm.triggerRef as any, 'focus');

            // when
            wrapper.vm.focus();

            // then
            expect(focusSpy).toHaveBeenCalled();

            wrapper.unmount();
        });

        it('blur 함수를 호출하면 트리거에서 포커스가 해제된다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                },
                attachTo: document.body,
            });

            const blurSpy = vi.spyOn(wrapper.vm.triggerRef as any, 'blur');

            // when
            wrapper.vm.blur();

            // then
            expect(blurSpy).toHaveBeenCalled();

            wrapper.unmount();
        });

        it('disabled 상태에서 focus를 호출해도 포커스되지 않는다', () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    disabled: true,
                },
                attachTo: document.body,
            });

            // when
            wrapper.vm.focus();

            // then
            expect(document.activeElement).toBe(document.body);

            wrapper.unmount();
        });
    });

    describe('open / close', () => {
        it('openOptions 함수를 호출하면 옵션 목록이 열린다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                },
            });

            // when
            wrapper.vm.openOptions();
            await nextTick();

            // then
            expect(wrapper.vm.isOpen).toBe(true);
        });

        it('closeOptions 함수를 호출하면 옵션 목록이 닫힌다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                },
            });

            wrapper.vm.openOptions();
            await nextTick();

            // when
            wrapper.vm.closeOptions();
            await nextTick();

            // then
            expect(wrapper.vm.isOpen).toBe(false);
        });

        it('disabled 상태에서는 옵션 목록을 열 수 없다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    disabled: true,
                },
            });

            // when
            wrapper.vm.openOptions();
            await nextTick();

            // then
            expect(wrapper.vm.isOpen).toBe(false);
        });

        it('readonly 상태에서는 옵션 목록을 열 수 없다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    readonly: true,
                },
            });

            // when
            wrapper.vm.openOptions();
            await nextTick();

            // then
            expect(wrapper.vm.isOpen).toBe(false);
        });

        it('선택된 옵션이 있고 스크롤이 있을 때 openOptions 호출 시 scrollToItem에 50px offset이 전달된다', async () => {
            // given
            vi.useFakeTimers();
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                },
            });
            await nextTick();

            // when
            await openAndRenderOptions(wrapper);
            const optionsListRef = wrapper.vm.optionsListRef;
            vi.spyOn(optionsListRef as any, 'hasScroll').mockReturnValue(true);
            const scrollToItemSpy = vi.spyOn(optionsListRef as any, 'scrollToItem');
            vi.advanceTimersByTime(100);
            await nextTick();

            // then
            const appleOption = wrapper.vm.filteredOptions.find((o: any) => o.value === 'Apple');
            expect(scrollToItemSpy).toHaveBeenCalledWith(appleOption?.id, 50);

            wrapper.unmount();
            vi.useRealTimers();
        });

        it('선택된 옵션이 disabled여도 openOptions 호출 시 해당 옵션으로 스크롤한다', async () => {
            // given
            vi.useFakeTimers();
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: {
                    options: basicOptions,
                    optionDisabled: (option: string) => option === 'Banana',
                    modelValue: 'Banana',
                },
            });
            await nextTick();

            // when
            await openAndRenderOptions(wrapper);
            const optionsListRef = wrapper.vm.optionsListRef;
            vi.spyOn(optionsListRef as any, 'hasScroll').mockReturnValue(true);
            const scrollToItemSpy = vi.spyOn(optionsListRef as any, 'scrollToItem');
            vi.advanceTimersByTime(100);
            await nextTick();

            // then
            const bananaOption = wrapper.vm.filteredOptions.find((o: any) => o.value === 'Banana');
            expect(scrollToItemSpy).toHaveBeenCalledWith(bananaOption?.id, 50);

            wrapper.unmount();
            vi.useRealTimers();
        });

        it('선택된 옵션이 없을 때 openOptions 호출 시 scrollToItem이 호출되지 않는다', async () => {
            // given
            vi.useFakeTimers();
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: {
                    options: basicOptions,
                    modelValue: null,
                },
            });
            await nextTick();

            // when
            await openAndRenderOptions(wrapper);
            const optionsListRef = wrapper.vm.optionsListRef;
            vi.spyOn(optionsListRef as any, 'hasScroll').mockReturnValue(true);
            const scrollToItemSpy = vi.spyOn(optionsListRef as any, 'scrollToItem');
            vi.advanceTimersByTime(100);
            await nextTick();

            // then
            expect(scrollToItemSpy).not.toHaveBeenCalled();

            wrapper.unmount();
            vi.useRealTimers();
        });

        it('옵션 목록이 열린 상태로 unmount되면 document click 리스너를 해제한다', async () => {
            // given
            const addSpy = vi.spyOn(document, 'addEventListener');
            const removeSpy = vi.spyOn(document, 'removeEventListener');
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: { options: basicOptions, modelValue: null },
            });
            wrapper.vm.openOptions();
            await flushPromises();
            const clickAdds = addSpy.mock.calls.filter((call) => call[0] === 'click' && call[2] === true);
            expect(clickAdds).toHaveLength(1);
            const handler = clickAdds[0][1];

            // when
            wrapper.unmount();
            await flushPromises();

            // then
            expect(removeSpy.mock.calls.some((call) => call[0] === 'click' && call[1] === handler)).toBe(true);

            addSpy.mockRestore();
            removeSpy.mockRestore();
        });
    });

    describe('emits', () => {
        it('옵션을 선택하면 update:modelValue 이벤트가 발생한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            const appleOption = wrapper.vm.filteredOptions[0];
            wrapper.vm.selectOptionItem(appleOption);
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
        });

        it('옵션 목록이 열리면 open 이벤트가 발생한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                },
            });

            // when
            wrapper.vm.openOptions();
            await nextTick();

            // then
            expect(wrapper.emitted('open')).toBeTruthy();
        });

        it('옵션 목록이 닫히면 close 이벤트가 발생한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                },
            });

            wrapper.vm.openOptions();
            await nextTick();

            // when
            wrapper.vm.closeOptions();
            await nextTick();

            // then
            expect(wrapper.emitted('close')).toBeTruthy();
        });

        it('clear 함수를 호출하면 clear 이벤트가 발생한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.emitted('clear')?.[0]).toEqual(['Apple']);
        });
    });

    describe('options slot 키 이벤트', () => {
        it('options-header slot 안에서 발생한 키 이벤트는 select 키 동작에 가로채이지 않는다', async () => {
            // given
            vi.useFakeTimers();
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: { options: basicOptions, modelValue: null },
                slots: { 'options-header': '<input class="slot-input" />' },
            });

            wrapper.vm.openOptions();
            await nextTick();
            vi.advanceTimersByTime(100);
            await nextTick();
            await nextTick();

            const slotInput = document.querySelector('.slot-input');
            expect(slotInput).not.toBeNull();

            // when: slot 내부에서 키 이벤트 발생
            const slotEvent = new KeyboardEvent('keydown', { code: 'ArrowDown', bubbles: true, cancelable: true });
            slotInput?.dispatchEvent(slotEvent);

            // then: slot 영역의 키는 preventDefault 되지 않는다
            expect(slotEvent.defaultPrevented).toBe(false);

            // and: slot 밖에서 발생한 키는 기존대로 select가 처리한다
            const outsideEvent = new KeyboardEvent('keydown', { code: 'ArrowDown', bubbles: true, cancelable: true });
            document.dispatchEvent(outsideEvent);
            expect(outsideEvent.defaultPrevented).toBe(true);

            wrapper.unmount();
            vi.useRealTimers();
        });
    });

    describe('options header', () => {
        it('search를 사용하지 않으면 options-header slot이 있어도 search 영역을 렌더링하지 않는다', async () => {
            // given
            vi.useFakeTimers();
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: { options: basicOptions, modelValue: null },
                slots: { 'options-header': '<div class="custom-header" />' },
            });

            // when
            await openAndRenderOptions(wrapper);

            // then
            expect(document.querySelector('.custom-header')).not.toBeNull();
            expect(document.querySelector('.vs-select-search')).toBeNull();
            vi.useRealTimers();
        });
    });

    describe('selected-option slot', () => {
        it('option slot만 지정하면 트리거에도 같은 slot 내용으로 선택된 옵션을 표시한다', async () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: { options: objectOptions, optionLabel: 'name', optionValue: 'id', modelValue: 2 },
                slots: {
                    option: `<template #option="{ label, value, option, selected }">
                        <span class="custom-option">{{ label }}-{{ value }}-{{ option.id }}-{{ selected }}</span>
                    </template>`,
                },
            });
            await nextTick();

            // then
            expect(wrapper.find('.vs-select-value .custom-option').text()).toBe('Banana-2-2-true');
        });

        it('selected-option slot과 option slot을 모두 지정하면 트리거에는 selected-option slot을 표시한다', async () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, modelValue: 'Apple' },
                slots: {
                    option: '<span class="custom-option" />',
                    'selected-option': `<template #selected-option="{ label }">
                        <span class="custom-selected">{{ label }}</span>
                    </template>`,
                },
            });
            await nextTick();

            // then
            expect(wrapper.find('.vs-select-value .custom-selected').text()).toBe('Apple');
            expect(wrapper.find('.vs-select-value .custom-option').exists()).toBe(false);
        });

        it('다중 선택 모드에서는 각 칩 안에 slot 내용을 표시한다', async () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, modelValue: ['Apple', 'Banana'], multiple: true },
                slots: {
                    'selected-option': `<template #selected-option="{ label }">
                        <span class="custom-selected">{{ label }}</span>
                    </template>`,
                },
            });
            await nextTick();

            // then
            const chips = wrapper.findAllComponents(VsChip);
            expect(chips.map((chip) => chip.find('.custom-selected').text())).toEqual(['Apple', 'Banana']);
        });

        it('slot이 없으면 트리거에 옵션 label을 표시한다', async () => {
            // given, when
            const wrapper = mount(VsSelect, { props: { options: basicOptions, modelValue: 'Banana' } });
            await nextTick();

            // then
            expect(wrapper.find('.vs-select-value').text()).toBe('Banana');
        });
    });

    describe('selection slot', () => {
        const selectionSlot = `<template #selection="{ selectedOptions, multiple, deselect, clear }">
            <span class="custom-selection">{{ multiple }}:{{ selectedOptions.map((o) => o.label + '-' + o.selected).join(',') }}</span>
            <button class="custom-deselect" @click.stop="deselect(selectedOptions[0].id)" />
            <button class="custom-clear" @click.stop="clear()" />
        </template>`;

        it('selection slot을 지정하면 칩 없이 트리거 값 영역 전체를 slot 내용으로 대체한다', async () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, modelValue: ['Apple', 'Banana'], multiple: true },
                slots: { selection: selectionSlot, option: '<span class="custom-option" />' },
            });
            await nextTick();

            // then
            expect(wrapper.find('.vs-select-value .custom-selection').text()).toBe('true:Apple-true,Banana-true');
            expect(wrapper.findComponent(VsChip).exists()).toBe(false);
            expect(wrapper.find('.vs-select-value .custom-option').exists()).toBe(false);
        });

        it('단일 선택 모드에서도 selection slot으로 대체한다', async () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, modelValue: 'Banana' },
                slots: { selection: selectionSlot },
            });
            await nextTick();

            // then
            expect(wrapper.find('.vs-select-value .custom-selection').text()).toBe('false:Banana-true');
        });

        it('선택된 값이 없으면 selection slot 대신 placeholder를 표시한다', async () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, modelValue: null, placeholder: 'Pick one' },
                slots: { selection: selectionSlot },
            });
            await nextTick();

            // then
            expect(wrapper.find('.custom-selection').exists()).toBe(false);
            expect(wrapper.find('.vs-select-placeholder').text()).toBe('Pick one');
        });

        it('slot props의 deselect와 clear로 선택을 해제할 수 있다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: ['Apple', 'Banana'],
                    multiple: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
                slots: { selection: selectionSlot },
            });
            await nextTick();

            // when
            await wrapper.find('.custom-deselect').trigger('click');

            // then
            expect(wrapper.props('modelValue')).toEqual(['Banana']);

            // when
            await wrapper.find('.custom-clear').trigger('click');

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
        });

        it.each([['disabled'], ['readonly'], ['loading']])(
            '%s 상태에서는 slot props의 deselect와 clear가 선택을 해제하지 않는다',
            async (prop) => {
                // given
                const wrapper = mount(VsSelect, {
                    props: { options: basicOptions, modelValue: ['Apple', 'Banana'], multiple: true, [prop]: true },
                    slots: { selection: selectionSlot },
                });
                await nextTick();

                // when
                await wrapper.find('.custom-deselect').trigger('click');
                await wrapper.find('.custom-clear').trigger('click');

                // then
                expect(wrapper.emitted('update:modelValue')).toBeUndefined();
                expect(wrapper.emitted('clear')).toBeUndefined();
            },
        );
    });

    describe('deselectOption', () => {
        it('다중 선택 모드에서 선택된 옵션을 해제할 수 있다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: ['Apple', 'Banana'],
                    multiple: true,
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            await nextTick();
            const appleOption = wrapper.vm.filteredOptions.find((o: any) => o.value === 'Apple');

            // when
            wrapper.vm.deselectOption(appleOption?.id ?? '');
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toEqual(['Banana']);
        });

        it.each([['disabled'], ['readonly']])('%s 상태에서는 선택된 옵션을 해제하지 않는다', async (prop) => {
            // given
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, modelValue: ['Apple', 'Banana'], multiple: true, [prop]: true },
            });
            await nextTick();
            const appleOption = wrapper.vm.filteredOptions.find((o: any) => o.value === 'Apple');

            // when
            wrapper.vm.deselectOption(appleOption?.id ?? '');
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });

        it.each([['disabled'], ['readonly']])(
            '%s 상태에서는 closableChips여도 칩의 닫기 버튼을 표시하지 않는다',
            async (prop) => {
                // given, when
                const wrapper = mount(VsSelect, {
                    props: {
                        options: basicOptions,
                        modelValue: ['Apple'],
                        multiple: true,
                        closableChips: true,
                        [prop]: true,
                    },
                });
                await nextTick();

                // then
                expect(wrapper.findComponent(VsChip).exists()).toBe(true);
                expect(wrapper.findComponent(VsChip).props('closable')).toBe(false);
            },
        );
    });

    describe('invalid modelValue warning', () => {
        it('단일 선택 모드에서 options에 없는 초기 modelValue를 설정하면 경고가 출력된다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'invalid',
                },
            });
            await nextTick();

            // then
            expect(warnSpy).toHaveBeenCalledWith(
                expect.stringContaining('Values not in options were removed: ["invalid"]'),
            );
            warnSpy.mockRestore();
        });

        it('다중 선택 모드에서 options에 없는 초기 modelValue가 있으면 경고가 출력된다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: ['Apple', 'invalid'],
                    multiple: true,
                },
            });
            await nextTick();

            // then
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('not in options'));
            warnSpy.mockRestore();
        });

        it('options에 있는 유효한 초기 modelValue를 설정하면 경고가 출력되지 않는다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                },
            });
            await nextTick();

            // then
            expect(warnSpy).not.toHaveBeenCalled();
            warnSpy.mockRestore();
        });

        it('프로그래매틱하게 options에 없는 값으로 변경하면 경고가 출력된다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'invalid' });
            await nextTick();

            // then
            expect(warnSpy).toHaveBeenCalledWith(
                expect.stringContaining('Values not in options were removed: ["invalid"]'),
            );
            warnSpy.mockRestore();
        });
    });

    describe('emptyValue', () => {
        it('modelValue가 emptyValue와 같으면 마운트 시 값을 바꾸지 않고 경고도 출력하지 않는다', async () => {
            // given
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // when
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, modelValue: '', emptyValue: '' },
            });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.vm.isEmpty).toBe(true);
            expect(warnSpy).not.toHaveBeenCalled();
            warnSpy.mockRestore();
        });

        it('clear 시 emptyValue를 emit한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'Apple',
                    emptyValue: '',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('');
        });

        it('options에 없는 값은 emptyValue로 초기화된다', async () => {
            // given
            vi.spyOn(console, 'warn').mockImplementation(() => {});
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: 'invalid',
                    emptyValue: '',
                },
            });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['']);
            vi.restoreAllMocks();
        });

        it('emptyValue와 같은 값이 options에 있으면 해당 옵션이 선택된다', async () => {
            // given, when
            const wrapper = mount(VsSelect, {
                props: { options: ['', ...basicOptions], modelValue: '', emptyValue: '' },
            });
            await nextTick();

            // then
            expect(wrapper.vm.isEmpty).toBe(false);
        });

        describe('multiple', () => {
            it('modelValue가 emptyValue(null)면 마운트 시 []로 바꾸지 않는다', async () => {
                // given, when
                const wrapper = mount(VsSelect, {
                    props: { options: basicOptions, multiple: true, modelValue: null, emptyValue: null },
                });
                await nextTick();

                // then
                expect(wrapper.emitted('update:modelValue')).toBeUndefined();
                expect(wrapper.vm.isEmpty).toBe(true);
            });

            it('마지막 선택을 해제하거나 clear하면 emptyValue를 emit한다', async () => {
                // given
                const wrapper = mount(VsSelect, {
                    props: {
                        options: basicOptions,
                        multiple: true,
                        modelValue: ['Apple', 'Banana'],
                        emptyValue: null,
                        'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                    },
                });
                await nextTick();

                // when
                wrapper.vm.deselectOption(wrapper.vm.selectedOptions[0].id);
                await nextTick();

                // then
                expect(wrapper.props('modelValue')).toEqual(['Banana']);

                // when
                wrapper.vm.clear();
                await nextTick();

                // then
                expect(wrapper.props('modelValue')).toBe(null);
            });

            it('options에 없는 값만 있으면 emptyValue로 초기화된다', async () => {
                // given
                vi.spyOn(console, 'warn').mockImplementation(() => {});
                const wrapper = mount(VsSelect, {
                    props: { options: basicOptions, multiple: true, modelValue: ['invalid'], emptyValue: null },
                });
                await nextTick();

                // then
                expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([null]);
                vi.restoreAllMocks();
            });

            it('options 변경으로 모든 선택이 사라지면 emptyValue로 초기화된다', async () => {
                // given
                vi.spyOn(console, 'warn').mockImplementation(() => {});
                const wrapper = mount(VsSelect, {
                    props: {
                        options: basicOptions,
                        multiple: true,
                        modelValue: ['Apple'],
                        emptyValue: null,
                        'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                    },
                });
                await nextTick();

                // when
                await wrapper.setProps({ options: ['Kiwi'] });
                await nextTick();

                // then
                expect(wrapper.props('modelValue')).toBe(null);
                vi.restoreAllMocks();
            });

            it('emptyValue(null) 상태에서 required와 min 검증에 실패한다', async () => {
                // given
                const wrapper = mount(VsSelect, {
                    props: { options: basicOptions, multiple: true, modelValue: null, emptyValue: null, min: 1 },
                });
                await nextTick();

                // then
                expect(await wrapper.vm.validate()).toBe(false);
                await wrapper.setProps({ min: 0, required: true });
                expect(await wrapper.vm.validate()).toBe(false);
            });

            it('emptyValue를 지정하지 않으면 기존처럼 []를 사용한다', async () => {
                // given
                const wrapper = mount(VsSelect, {
                    props: { options: basicOptions, multiple: true, modelValue: null },
                });
                await nextTick();

                // then
                expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([[]]);
            });
        });

        it('emptyValue와 같은 값의 옵션이 있으면 clear 후 해당 옵션이 선택된 상태로 남는다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: {
                    options: ['', ...basicOptions],
                    modelValue: '',
                    emptyValue: '',
                    'onUpdate:modelValue': (e: any) => wrapper.setProps({ modelValue: e }),
                },
            });
            await nextTick();

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('');
            expect(wrapper.vm.selectedOptions.map((o: any) => o.value)).toEqual(['']);
        });

        it('required일 때 빈 문자열 옵션을 선택하면 통과한다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: { options: ['', ...basicOptions], modelValue: '', required: true },
            });
            await nextTick();

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });

        it('required일 때 emptyValue는 빈 값으로 검증된다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: { options: basicOptions, modelValue: 'NONE', emptyValue: 'NONE', required: true },
            });
            await nextTick();

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });
    });

    describe('focusPlaceholder', () => {
        it('옵션 목록이 열리면 focusPlaceholder를 보여주고 닫히면 placeholder로 되돌아간다', async () => {
            // given: placeholder와 focusPlaceholder가 모두 설정된 select (선택값 없음)
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    placeholder: 'Select a fruit',
                    focusPlaceholder: 'Pick from the list below',
                },
            });
            const placeholderText = () => wrapper.find('.vs-select-placeholder').text();

            // then: 닫힌 상태에서는 placeholder가 보인다
            expect(placeholderText()).toBe('Select a fruit');

            // when: 옵션 목록을 연다
            wrapper.vm.openOptions();
            await nextTick();

            // then: focusPlaceholder가 보인다
            expect(placeholderText()).toBe('Pick from the list below');

            // when: 옵션 목록을 닫는다
            wrapper.vm.closeOptions();
            await nextTick();

            // then: 다시 placeholder로 되돌아간다
            expect(placeholderText()).toBe('Select a fruit');
        });

        it('트리거가 포커스되면 focusPlaceholder를 보여주고 blur되면 placeholder로 되돌아간다', async () => {
            // given: placeholder와 focusPlaceholder가 모두 설정된 select (선택값 없음)
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    placeholder: 'Select a fruit',
                    focusPlaceholder: 'Pick from the list below',
                },
            });
            const trigger = wrapper.find('.vs-select-trigger');
            const placeholderText = () => wrapper.find('.vs-select-placeholder').text();

            // then: 포커스 전에는 placeholder가 보인다
            expect(placeholderText()).toBe('Select a fruit');

            // when: 트리거에 포커스를 준다
            await trigger.trigger('focus');

            // then: focusPlaceholder가 보인다
            expect(placeholderText()).toBe('Pick from the list below');

            // when: 트리거에서 포커스가 해제된다
            await trigger.trigger('blur');

            // then: 다시 placeholder로 되돌아간다
            expect(placeholderText()).toBe('Select a fruit');
        });

        it('focusPlaceholder가 비어 있으면 열려 있어도 placeholder를 유지한다', async () => {
            // given: focusPlaceholder가 설정되지 않은 select (선택값 없음)
            const wrapper = mount(VsSelect, {
                props: {
                    options: basicOptions,
                    modelValue: null,
                    placeholder: 'Select a fruit',
                },
            });

            // when: 옵션 목록을 연다
            wrapper.vm.openOptions();
            await nextTick();

            // then: focusPlaceholder가 없으므로 placeholder를 그대로 보여준다
            expect(wrapper.find('.vs-select-placeholder').text()).toBe('Select a fruit');
        });
    });

    describe('noVirtual', () => {
        it('noVirtual을 VsGroupedList에 전달하여 옵션이 많아도 모든 옵션을 렌더링한다', async () => {
            // given
            vi.useFakeTimers();
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: {
                    options: Array.from({ length: 150 }, (_, i) => `Option ${i + 1}`),
                    modelValue: null,
                    noVirtual: true,
                },
            });

            // when
            await openAndRenderOptions(wrapper);

            // then
            expect(wrapper.findComponent({ name: 'VsGroupedList' }).props('noVirtual')).toBe(true);
            expect(document.querySelectorAll('.vs-select-option')).toHaveLength(150);
            vi.useRealTimers();
        });
    });

    describe('keyboard navigation', () => {
        const manyOptions = Array.from({ length: 1000 }, (_, i) => `Option ${i + 1}`);

        const originalScrollIntoView = Element.prototype.scrollIntoView;

        // jsdom은 레이아웃을 계산하지 않으므로 옵션 목록 스크롤 영역(320px)과 행 높이(32px)를 흉내낸다
        beforeEach(() => {
            vi.useFakeTimers();
            const isScrollBody = (el: HTMLElement) => el.classList.contains('vs-inner-scroll-body');
            vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
                return isScrollBody(this) ? 320 : 32;
            });
            vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (this: HTMLElement) {
                return isScrollBody(this) ? 320 : 32;
            });
            vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(function (this: HTMLElement) {
                return isScrollBody(this) ? 100000 : 32;
            });
            Element.prototype.scrollIntoView = vi.fn();
        });

        afterEach(() => {
            vi.restoreAllMocks();
            vi.useRealTimers();
            Element.prototype.scrollIntoView = originalScrollIntoView;
        });

        async function mountOpenedSelect(props: Record<string, any>) {
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: { modelValue: null, ...props },
            });
            wrapper.vm.openOptions();
            await nextTick();
            vi.advanceTimersByTime(100);
            await nextTick();
            await nextTick();
            return wrapper;
        }

        function findInDocument(selector: string) {
            return new DOMWrapper(document.querySelector(selector));
        }

        function findAllInDocument(selector: string) {
            return Array.from(document.querySelectorAll(selector), (element) => new DOMWrapper(element));
        }

        async function pressKey(code: string) {
            document.dispatchEvent(new KeyboardEvent('keydown', { code }));
            await nextTick();
        }

        it('ArrowDown과 Enter로 포커스된 옵션을 선택할 수 있다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions });

            // when
            await pressKey('ArrowDown');
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['Option 2']);
            wrapper.unmount();
        });

        it('virtual로 렌더링되지 않은 마지막 옵션도 End 키로 포커스하고 선택할 수 있다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions });
            expect(findInDocument('[data-id]').exists()).toBe(true);
            const lastOption = wrapper.vm.filteredOptions[manyOptions.length - 1];
            expect(findInDocument(`[data-id="${lastOption?.id}"]`).exists()).toBe(false);
            const scrollToItemSpy = vi.spyOn(wrapper.vm.optionsListRef as any, 'scrollToItem');

            // when
            await pressKey('End');
            await nextTick();
            await pressKey('Enter');

            // then
            expect(scrollToItemSpy).toHaveBeenCalledWith(lastOption?.id);
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['Option 1000']);
            wrapper.unmount();
        });

        it('search에서 ArrowDown을 누르면 선택된 옵션으로 포커스가 이동한다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions, search: true, modelValue: 'Option 500' });

            // when
            await pressKey('ArrowDown');
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['Option 501']);
            wrapper.unmount();
        });

        it('search에서 ArrowDown을 누르면 선택된 옵션이 없을 때 첫 번째 옵션으로 포커스가 이동한다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions, search: true });

            // when
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['Option 1']);
            wrapper.unmount();
        });

        it('search에서 ArrowDown을 누르면 select-all로 포커스가 이동한다', async () => {
            // given
            const wrapper = await mountOpenedSelect({
                options: manyOptions,
                search: true,
                multiple: true,
                selectAll: true,
                modelValue: ['Option 30', 'Option 10'],
            });

            // when
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]?.[0]).toHaveLength(manyOptions.length);
            wrapper.unmount();
        });

        it('옵션에서 Home 키를 누르면 select-all이 아닌 첫 번째 옵션으로 포커스를 이동한다', async () => {
            // given
            const wrapper = await mountOpenedSelect({
                options: manyOptions,
                search: true,
                multiple: true,
                selectAll: true,
                modelValue: [],
            });

            // when: search → select-all → Option 1 → Option 2 → Home
            await pressKey('ArrowDown');
            await pressKey('ArrowDown');
            await pressKey('ArrowDown');
            await pressKey('Home');
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([['Option 1']]);
            wrapper.unmount();
        });

        it('search에 포커스가 있으면 Home/End는 입력창 커서 이동을 위해 포커스를 옮기지 않는다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions, search: true });
            const homeEvent = new KeyboardEvent('keydown', { code: 'Home', cancelable: true });
            const endEvent = new KeyboardEvent('keydown', { code: 'End', cancelable: true });

            // when
            document.dispatchEvent(homeEvent);
            document.dispatchEvent(endEvent);
            await nextTick();
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(homeEvent.defaultPrevented).toBe(false);
            expect(endEvent.defaultPrevented).toBe(false);
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['Option 1']);
            wrapper.unmount();
        });

        it('select-all에서 ArrowDown을 누르면 목록상 첫 번째 선택된 옵션으로 포커스가 이동한다', async () => {
            // given
            const wrapper = await mountOpenedSelect({
                options: manyOptions,
                search: true,
                multiple: true,
                selectAll: true,
                modelValue: ['Option 30', 'Option 10'],
            });

            // when
            await pressKey('ArrowDown');
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([['Option 30']]);
            wrapper.unmount();
        });

        it('마우스를 올린 옵션으로 포커스가 이동하고 Enter로 선택할 수 있다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions, search: true });
            const thirdOption = findAllInDocument('.vs-select-option')[2];

            // when
            thirdOption.element.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }));
            await nextTick();

            // then
            expect(thirdOption.classes()).toContain('vs-focusable-active');

            // when
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['Option 3']);
            wrapper.unmount();
        });

        it('마우스를 옵션에 올려도 검색창에서 누른 Enter/Space는 옵션을 선택하지 않는다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions, search: true });
            findAllInDocument('.vs-select-option')[2].element.dispatchEvent(
                new MouseEvent('mousemove', { bubbles: true }),
            );
            await nextTick();
            const searchInput = findInDocument('.vs-select-search input').element;
            const spaceEvent = new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true });

            // when
            searchInput.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true, cancelable: true }));
            searchInput.dispatchEvent(spaceEvent);
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeFalsy();
            expect(wrapper.vm.isOpen).toBe(true);
            expect(spaceEvent.defaultPrevented).toBe(false);
            wrapper.unmount();
        });

        it('single 모드에서 Enter로 옵션을 선택하면 포커스가 트리거로 돌아온다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions, search: true });
            expect(document.activeElement).toBe(findInDocument('.vs-select-search input').element);

            // when
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(wrapper.vm.isOpen).toBe(false);
            expect(document.activeElement).toBe(wrapper.find(`#${wrapper.vm.triggerId}`).element);
            wrapper.unmount();
        });

        it('single 모드에서 옵션을 클릭해 선택하면 포커스가 트리거로 돌아온다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions });

            // when
            await findAllInDocument('.vs-select-option')[2].trigger('click');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['Option 3']);
            expect(document.activeElement).toBe(wrapper.find(`#${wrapper.vm.triggerId}`).element);
            wrapper.unmount();
        });

        it('multiple 모드에서 검색창에 포커스가 있을 때 목록이 닫히면 포커스가 트리거로 돌아온다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions, search: true, multiple: true });
            expect(document.activeElement).toBe(findInDocument('.vs-select-search input').element);

            // when
            await pressKey('Escape');

            // then
            expect(wrapper.vm.isOpen).toBe(false);
            expect(document.activeElement).toBe(wrapper.find(`#${wrapper.vm.triggerId}`).element);
            wrapper.unmount();
        });

        it('바깥의 다른 요소가 포커스를 가져간 뒤 목록이 닫히면 포커스를 빼앗지 않는다', async () => {
            // given
            const wrapper = await mountOpenedSelect({ options: manyOptions, search: true });
            const otherInput = document.createElement('input');
            document.body.appendChild(otherInput);

            // when
            otherInput.focus();
            wrapper.vm.closeOptions();

            // then
            expect(wrapper.vm.isOpen).toBe(false);
            expect(document.activeElement).toBe(otherInput);
            otherInput.remove();
            wrapper.unmount();
        });

        it('옵션 영역에 들어간 뒤 select-all에서 ArrowDown을 누르면 바로 아래 옵션으로 포커스가 이동한다', async () => {
            // given
            const wrapper = await mountOpenedSelect({
                options: manyOptions,
                search: true,
                multiple: true,
                selectAll: true,
                modelValue: ['Option 30', 'Option 10'],
            });

            // when: search → select-all → Option 10(첫 진입) → Home(Option 1) → select-all → Option 1
            await pressKey('ArrowDown');
            await pressKey('ArrowDown');
            await pressKey('Home');
            await pressKey('ArrowUp');
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([
                ['Option 30', 'Option 10', 'Option 1'],
            ]);
            wrapper.unmount();
        });

        it('목록을 다시 열면 select-all에서 ArrowDown을 눌렀을 때 다시 선택된 옵션으로 포커스가 이동한다', async () => {
            // given
            const wrapper = await mountOpenedSelect({
                options: manyOptions,
                search: true,
                multiple: true,
                selectAll: true,
                modelValue: ['Option 30', 'Option 10'],
            });
            await pressKey('ArrowDown');
            await pressKey('ArrowDown');
            wrapper.vm.closeOptions();
            await nextTick();
            wrapper.vm.openOptions();
            vi.advanceTimersByTime(100);
            await nextTick();

            // when: search → select-all → Option 10
            await pressKey('ArrowDown');
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([['Option 30']]);
            wrapper.unmount();
        });

        it('groupBy가 있으면 화면에 표시되는 그룹 순서대로 포커스가 이동한다', async () => {
            // given
            const wrapper = await mountOpenedSelect({
                options: ['a1', 'b1', 'a2'],
                groupBy: (option: string) => option[0],
            });

            // when
            await pressKey('ArrowDown');
            await pressKey('ArrowDown');
            await pressKey('Enter');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['a2']);
            wrapper.unmount();
        });
    });

    describe('a11y', () => {
        afterEach(() => {
            vi.useRealTimers();
        });

        it('트리거는 combobox로 열림 상태와 목록을 노출하고, 옵션은 선택 상태를 노출한다', async () => {
            // given
            vi.useFakeTimers();
            Element.prototype.scrollIntoView = vi.fn();
            const wrapper = mount(VsSelect, {
                attachTo: document.body,
                props: { id: 'fruit', label: 'Fruit', options: basicOptions, modelValue: 'Banana' },
            });
            const trigger = wrapper.find('.vs-select-trigger');
            expect(trigger.attributes('role')).toBe('combobox');
            expect(trigger.attributes('aria-expanded')).toBe('false');
            expect(trigger.attributes('aria-labelledby')).toBe('fruit-label');

            // when
            await openAndRenderOptions(wrapper);

            // then
            expect(trigger.attributes('aria-expanded')).toBe('true');
            expect(trigger.attributes('aria-controls')).toBe('fruit-options');
            const options = Array.from(document.querySelectorAll('[role="option"]'));
            expect(options.map((option) => option.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
            document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown' }));
            await nextTick();
            const activeId = trigger.attributes('aria-activedescendant');
            expect(activeId && document.getElementById(activeId)?.getAttribute('role')).toBe('option');
            wrapper.unmount();
        });

        it('disabled이면 트리거가 탭 순서에서 빠진다', () => {
            // given, when
            const wrapper = mount(VsSelect, { props: { options: basicOptions, disabled: true } });

            // then
            expect(wrapper.find('.vs-select-trigger').attributes('tabindex')).toBe('-1');
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const options = ['A', 'B', 'C'];
        const rejectC = (v: unknown) => (v === 'C' ? 'bad' : '');
        const maxOne = (v: unknown) => (Array.isArray(v) && v.length > 1 ? 'too many' : '');

        function mountRecorded(modelValue: unknown, props: Record<string, unknown> = {}) {
            const recorder = createEventRecorder((value) => nextTick(() => wrapper.setProps({ modelValue: value })));
            const wrapper = mount(VsSelect, {
                props: {
                    options,
                    modelValue,
                    rules: [props.multiple ? maxOne : rejectC],
                    ...props,
                    ...recorder.listeners,
                },
            });
            return { wrapper, recorder };
        }

        function selectOption(wrapper: ReturnType<typeof mount<typeof VsSelect>>, index: number) {
            wrapper.vm.selectOptionItem(wrapper.vm.filteredOptions[index]);
        }

        it('정규화가 필요 없는 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded('A');
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', true]]);
        });

        it('single에서 options에 없는 초기값으로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded('X');
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', null],
                ['change', null],
            ]);
        });

        it('multiple에서 null로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded(null, { multiple: true });
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', []],
                ['change', []],
            ]);
        });

        it('multiple에서 options에 없는 값이 섞인 초기값으로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given
            // 이 경우 setup 도중에 update:modelValue가 나가 mount()가 반환되기 전이라 setProps로 되돌려줄 수 없다
            const recorder = createEventRecorder();
            const Parent = defineComponent({
                components: { VsSelect },
                setup() {
                    return { model: ref(['A', 'X']), options: ['A', 'B', 'C'], listeners: recorder.listeners };
                },
                template: '<vs-select v-model="model" v-bind="listeners" :options multiple />',
            });

            // when
            mount(Parent);
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', ['A']],
                ['change', ['A']],
            ]);
        });

        it('single에서 사용자가 선택하면 update:modelValue, update:valid, update:changed, change 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            recorder.take();

            // when
            selectOption(wrapper, 2);
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'C'],
                ['update:valid', false],
                ['update:changed', true],
                ['change', 'C'],
            ]);
        });

        it('multiple에서 사용자가 선택하면 update:modelValue, update:valid, update:changed, change 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A'], { multiple: true });
            await settle();
            recorder.take();

            // when
            selectOption(wrapper, 1);
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', ['A', 'B']],
                ['update:valid', false],
                ['update:changed', true],
                ['change', ['A', 'B']],
            ]);
        });

        it('single에서 clear 버튼을 누르면 clear를 먼저 emit한 뒤 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('C');
            await settle();
            recorder.take();

            // when
            await wrapper.find('.vs-select-clear-button').trigger('click');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', 'C'],
                ['update:modelValue', null],
                ['update:valid', true],
                ['update:changed', true],
                ['change', null],
            ]);
        });

        it('multiple에서 clear 버튼을 누르면 clear를 먼저 emit한 뒤 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A', 'B'], { multiple: true });
            await settle();
            recorder.take();

            // when
            await wrapper.find('.vs-select-clear-button').trigger('click');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', ['A', 'B']],
                ['update:modelValue', []],
                ['update:valid', true],
                ['update:changed', true],
                ['change', []],
            ]);
        });

        it('chip을 닫으면 clear 없이 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A', 'B'], { multiple: true, closableChips: true });
            await settle();
            recorder.take();

            // when
            await wrapper.find('.vs-chip-close-button').trigger('click');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', ['B']],
                ['update:valid', true],
                ['update:changed', true],
                ['change', ['B']],
            ]);
        });

        it('전체 선택은 기존 선택 뒤에 나머지를 붙여 한 번에 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['B'], { multiple: true, selectAll: true });
            await settle();
            recorder.take();

            // when
            wrapper.vm.toggleSelectAll();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', ['B', 'A', 'C']],
                ['update:valid', false],
                ['update:changed', true],
                ['change', ['B', 'A', 'C']],
            ]);
        });

        it('전체 선택 해제는 clear 없이 빈 배열로 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A', 'B', 'C'], { multiple: true, selectAll: true });
            await settle();
            recorder.take();

            // when
            wrapper.vm.toggleSelectAll();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', []],
                ['update:valid', true],
                ['update:changed', true],
                ['change', []],
            ]);
        });

        it('외부에서 정규화가 필요 없는 modelValue가 들어오면 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A'], { multiple: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: ['A', 'B'] });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:valid', false],
                ['update:changed', true],
                ['change', ['A', 'B']],
            ]);
        });

        it('single에서 외부에서 options에 없는 modelValue가 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('A');
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: 'X' });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', null],
                ['update:changed', true],
                ['change', null],
            ]);
        });

        it('multiple에서 외부에서 null이 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A'], { multiple: true });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: null });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', []],
                ['update:changed', true],
                ['change', []],
            ]);
        });

        it('clear()는 clear를 먼저 emit한 뒤 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('C');
            await settle();
            recorder.take();

            // when
            wrapper.vm.clear();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', 'C'],
                ['update:modelValue', null],
                ['update:valid', true],
                ['update:changed', true],
                ['change', null],
            ]);
        });

        it('reset()은 초기값으로 되돌리며 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(['A', 'B'], { multiple: true });
            await settle();
            wrapper.vm.clear();
            await settle();
            recorder.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', ['A', 'B']],
                ['update:valid', false],
                ['update:changed', false],
                ['change', ['A', 'B']],
            ]);
        });

        it('validate()는 이벤트를 emit하지 않는다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('C');
            await settle();
            recorder.take();

            // when
            const result = await wrapper.vm.validate();
            await settle();

            // then
            expect(result).toBe(false);
            expect(recorder.take()).toEqual([]);
        });
    });

    describe('beforeChange', () => {
        const optionValues = ['Apple', 'Banana', 'Orange'];

        function mountSelect(props: Record<string, unknown>) {
            const wrapper: VueWrapper<any> = mount(VsSelect, {
                props: {
                    options: optionValues,
                    'onUpdate:modelValue': (value: unknown) => wrapper.setProps({ modelValue: value }),
                    ...props,
                },
            });
            return wrapper;
        }

        function clickOption(wrapper: VueWrapper<any>, value: string) {
            wrapper.vm.selectOptionItem(findOption(wrapper, value));
        }

        function findOption(wrapper: VueWrapper<any>, value: string) {
            return wrapper.vm.filteredOptions.find((option: { value: string }) => option.value === value);
        }

        it('옵션 선택과 해제는 optionValue로 그 옵션의 값을 넘긴다', async () => {
            // given
            const beforeChange = vi.fn(() => true);
            const wrapper = mountSelect({ multiple: true, modelValue: ['Apple'], beforeChange });

            // when
            clickOption(wrapper, 'Banana');
            await nextTick();
            clickOption(wrapper, 'Apple');
            await nextTick();

            // then
            expect(beforeChange.mock.calls).toEqual([
                [['Apple'], ['Apple', 'Banana'], 'Banana'],
                [['Apple', 'Banana'], ['Banana'], 'Apple'],
            ]);
            expect(wrapper.props('modelValue')).toEqual(['Banana']);
        });

        it('false를 반환하면 값과 선택 표시가 바뀌지 않는다', async () => {
            // given
            const wrapper = mountSelect({ modelValue: 'Apple', beforeChange: () => Promise.resolve(false) });

            // when
            clickOption(wrapper, 'Banana');
            await flushPromises();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.vm.isSelected(findOption(wrapper, 'Apple').id)).toBe(true);
            expect(wrapper.vm.isSelected(findOption(wrapper, 'Banana').id)).toBe(false);
        });

        it('칩을 닫으면 그 옵션의 값을 넘긴다', async () => {
            // given
            const beforeChange = vi.fn(() => false);
            const wrapper = mountSelect({
                multiple: true,
                closableChips: true,
                modelValue: ['Apple', 'Banana'],
                beforeChange,
            });

            // when
            wrapper.findAllComponents({ name: 'VsChip' })[0].vm.$emit('close');
            await nextTick();

            // then
            expect(beforeChange).toHaveBeenCalledExactlyOnceWith(['Apple', 'Banana'], ['Banana'], 'Apple');
            expect(wrapper.props('modelValue')).toEqual(['Apple', 'Banana']);
        });

        it('전체 선택과 clear 버튼은 optionValue로 undefined를 넘긴다', async () => {
            // given
            const beforeChange = vi.fn(() => true);
            const wrapper = mountSelect({ multiple: true, selectAll: true, modelValue: ['Apple'], beforeChange });

            // when
            wrapper.vm.toggleSelectAll();
            await nextTick();
            await wrapper.find('.vs-select-clear-button').trigger('click');

            // then
            expect(beforeChange.mock.calls).toEqual([
                [['Apple'], optionValues, undefined],
                [optionValues, [], undefined],
            ]);
            expect(wrapper.props('modelValue')).toEqual([]);
        });

        it('clear 버튼이 거부되면 값을 유지하고 clear를 emit하지 않지만, clear() 메서드는 거치지 않는다', async () => {
            // given
            const beforeChange = vi.fn(() => false);
            const wrapper = mountSelect({ modelValue: 'Apple', beforeChange });

            // when
            await wrapper.find('.vs-select-clear-button').trigger('click');

            // then
            expect(wrapper.emitted('clear')).toBeUndefined();
            expect(wrapper.props('modelValue')).toBe('Apple');

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(beforeChange).toHaveBeenCalledTimes(1);
            expect(wrapper.props('modelValue')).toBeNull();
        });

        it('multiple에서 처리 중에 먼저 확정된 선택을 잃지 않는다', async () => {
            // given
            const resolvers: Record<string, (ok: boolean) => void> = {};
            const beforeChange = (_from: unknown, _to: unknown, optionValue: string) =>
                new Promise<boolean>((resolve) => {
                    resolvers[optionValue] = resolve;
                });
            const wrapper = mountSelect({ multiple: true, modelValue: [], beforeChange });

            // when
            clickOption(wrapper, 'Apple');
            clickOption(wrapper, 'Banana');
            resolvers.Banana(true);
            await flushPromises();
            resolvers.Apple(true);
            await flushPromises();

            // then
            expect(wrapper.props('modelValue')).toEqual(['Banana', 'Apple']);
        });
    });

    describe('명세: FormData', () => {
        let form: HTMLFormElement;

        beforeEach(() => {
            form = document.createElement('form');
            document.body.appendChild(form);
        });

        afterEach(() => {
            form.remove();
        });

        it('single에서 name을 주면 FormData에 값이 들어간다', () => {
            // given, when
            mount(VsSelect, {
                props: { name: 'fruit', options: basicOptions, modelValue: 'Apple' },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([['fruit', 'Apple']]);
        });

        it('multiple에서 name을 주면 선택값마다 FormData에 들어간다', () => {
            // given, when
            mount(VsSelect, {
                props: { name: 'fruits', options: basicOptions, modelValue: ['Apple', 'Orange'], multiple: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([
                ['fruits', 'Apple'],
                ['fruits', 'Orange'],
            ]);
        });

        it('options를 불러오는 중에도 값이 FormData에 들어가고, 빈 값은 들어가지 않는다', async () => {
            // given
            const wrapper = mount(VsSelect, {
                props: { name: 'fruit', options: [] as string[], modelValue: 'Apple', emptyValue: '' },
                attachTo: form,
            });
            expect(getFormEntries(form)).toEqual([['fruit', 'Apple']]);

            // when
            await wrapper.setProps({ modelValue: '' });

            // then
            expect(getFormEntries(form)).toEqual([]);
        });

        it('disabled이면 FormData에서 빠진다', () => {
            // given, when
            mount(VsSelect, {
                props: { name: 'fruit', options: basicOptions, modelValue: 'Apple', disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
        });
    });

    describe('명세: v-model 배열 in-place 변경', () => {
        function mountWithArrayModel() {
            const recorder = createEventRecorder();
            const model = ref<string[]>([]);
            const Parent = defineComponent({
                components: { VsSelect },
                setup() {
                    const maxOne = (v: string[]) => (v.length > 1 ? 'too many' : '');
                    return { model, options: ['A', 'B', 'C'], maxOne, listeners: recorder.listeners };
                },
                template: '<vs-select v-model="model" v-bind="listeners" :options :rules="[maxOne]" multiple />',
            });
            const wrapper = mount(Parent);
            return { wrapper, recorder, model };
        }

        it('부모가 배열에 push하면 chip이 바뀐다', async () => {
            // given
            const { wrapper, model } = mountWithArrayModel();
            await settle();

            // when
            model.value.push('B');
            await settle();

            // then
            expect(wrapper.findAll('.vs-chip').map((chip) => chip.text())).toEqual(['B']);
        });

        it('부모가 배열에 push하면 rules가 다시 돈다', async () => {
            // given
            const { wrapper, model } = mountWithArrayModel();
            await settle();
            model.value.push('A');
            await settle();

            // when
            model.value.push('B');
            await settle();

            // then
            expect(wrapper.text()).toContain('too many');
        });

        it('부모가 배열에 push하면 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { recorder, model } = mountWithArrayModel();
            await settle();
            recorder.take();

            // when
            model.value.push('A');
            await settle();
            model.value.push('B');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:changed', true],
                ['change', ['A']],
                ['update:valid', false],
                ['change', ['A', 'B']],
            ]);
        });
    });
});
