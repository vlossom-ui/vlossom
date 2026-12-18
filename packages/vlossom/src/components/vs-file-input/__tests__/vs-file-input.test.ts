import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';
import VsFileInput from './../VsFileInput.vue';

function createFile(name = 'test.png', type = 'image/png') {
    return new File(['dummy'], name, { type });
}

describe('vs-file-input', () => {
    describe('v-model', () => {
        it('초기 modelValue가 없을 때 파일 목록이 비어있다', () => {
            // given, when
            const wrapper = mount(VsFileInput, { props: { modelValue: [] } });

            // then
            expect(wrapper.props('modelValue')).toEqual([]);
        });

        it('modelValue에 파일이 있을 때 chip으로 표시된다', async () => {
            // given
            const file = createFile('report.pdf', 'application/pdf');

            // when
            const wrapper = mount(VsFileInput, { props: { modelValue: [file] } });
            await flushPromises();

            // then
            const chip = wrapper.find('.vs-chip');
            expect(chip.exists()).toBe(true);
            expect(chip.text()).toContain('report.pdf');
        });

        it('파일을 모두 제거하면 update:modelValue가 빈 배열로 emit된다', async () => {
            // given
            const file = createFile();
            const wrapper = mount(VsFileInput, { props: { modelValue: [file] } });
            await flushPromises();

            // when
            const clearButton = wrapper.find('.vs-file-input-clear');
            await clearButton.trigger('click');

            // then
            const emitted = wrapper.emitted('update:modelValue');
            expect(emitted).toBeTruthy();
            expect(emitted?.[emitted.length - 1][0]).toEqual([]);
        });
    });

    describe('props', () => {
        it('disabled 상태일 때 vs-disabled 클래스가 적용된다', () => {
            // given, when
            const wrapper = mount(VsFileInput, { props: { modelValue: [], disabled: true } });

            // then
            expect(wrapper.find('.vs-file-input').classes()).toContain('vs-disabled');
        });

        it('readonly 상태일 때 vs-readonly 클래스가 적용된다', () => {
            // given, when
            const wrapper = mount(VsFileInput, { props: { modelValue: [], readonly: true } });

            // then
            expect(wrapper.find('.vs-file-input').classes()).toContain('vs-readonly');
        });

        it('파일이 있을 때 clear 버튼이 표시된다', async () => {
            // given
            const file = createFile();
            const wrapper = mount(VsFileInput, { props: { modelValue: [file] } });
            await flushPromises();

            // then
            expect(wrapper.find('.vs-file-input-clear').exists()).toBe(true);
        });

        it('noClear가 true일 때 clear 버튼이 표시되지 않는다', async () => {
            // given
            const file = createFile();
            const wrapper = mount(VsFileInput, { props: { modelValue: [file], noClear: true } });
            await flushPromises();

            // then
            expect(wrapper.find('.vs-file-input-clear').exists()).toBe(false);
        });

        it('disabled 상태일 때 clear 버튼이 표시되지 않는다', async () => {
            // given
            const file = createFile();
            const wrapper = mount(VsFileInput, { props: { modelValue: [file], disabled: true } });
            await flushPromises();

            // then
            expect(wrapper.find('.vs-file-input-clear').exists()).toBe(false);
        });

        it('readonly 상태일 때 clear 버튼이 표시되지 않는다', async () => {
            // given
            const file = createFile();
            const wrapper = mount(VsFileInput, { props: { modelValue: [file], readonly: true } });
            await flushPromises();

            // then
            expect(wrapper.find('.vs-file-input-clear').exists()).toBe(false);
        });

        it('size prop이 적용되면 사이즈 클래스가 추가된다', () => {
            // given, when
            const wrapper = mount(VsFileInput, { props: { modelValue: [], size: 'lg' } });

            // then
            expect(wrapper.find('.vs-file-input').classes()).toContain('vs-lg');
        });

        it('directory prop이 true일 때 native input에 webkitdirectory가 적용된다', () => {
            // given, when
            const wrapper = mount(VsFileInput, { props: { modelValue: [], directory: true } });

            // then
            const nativeInput = wrapper.find('input[type="file"]');
            expect(nativeInput.attributes('webkitdirectory')).toBeDefined();
        });

        it('multiple prop이 true일 때 native input에 multiple이 적용된다', () => {
            // given, when
            const wrapper = mount(VsFileInput, { props: { modelValue: [], multiple: true } });

            // then
            const nativeInput = wrapper.find('input[type="file"]');
            expect(nativeInput.attributes('multiple')).toBeDefined();
        });

        it('directory prop이 true일 때 native input에 multiple이 암묵적으로 적용된다', () => {
            // given, when
            const wrapper = mount(VsFileInput, { props: { modelValue: [], directory: true, multiple: false } });

            // then
            const nativeInput = wrapper.find('input[type="file"]');
            expect(nativeInput.attributes('multiple')).toBeDefined();
        });

        it('파일이 없을 때 placeholder가 표시된다', () => {
            // given, when
            const wrapper = mount(VsFileInput, {
                props: { modelValue: [], placeholder: '파일을 선택하세요' },
            });

            // then
            expect(wrapper.find('.vs-file-input-placeholder').text()).toBe('파일을 선택하세요');
        });
    });

    describe('chip 파일 제거', () => {
        it('chip의 close 버튼을 클릭하면 해당 파일이 제거된다', async () => {
            // given
            const file1 = createFile('a.png');
            const file2 = createFile('b.png');
            const wrapper = mount(VsFileInput, { props: { modelValue: [file1, file2], multiple: true } });
            await flushPromises();

            // when
            const chips = wrapper.findAll('.vs-chip');
            expect(chips).toHaveLength(2);

            // chip 내부 close 버튼 클릭
            const closeButton = chips[0].find('.vs-chip-close-button');
            await closeButton.trigger('click');

            // then
            const emitted = wrapper.emitted('update:modelValue');
            expect(emitted).toBeTruthy();
            const lastValue = emitted?.[emitted.length - 1][0] as File[];
            expect(lastValue).toHaveLength(1);
            expect(lastValue[0].name).toBe('b.png');
        });
    });

    describe('collapseChips', () => {
        it('collapseChips가 true이고 파일이 2개 이상일 때 첫 번째 chip만 표시되고 나머지는 +N으로 표시된다', async () => {
            // given
            const file1 = createFile('a.png');
            const file2 = createFile('b.png');
            const file3 = createFile('c.png');
            const wrapper = mount(VsFileInput, {
                props: { modelValue: [file1, file2, file3], multiple: true, collapseChips: true },
            });
            await flushPromises();

            // then
            const chips = wrapper.findAll('.vs-chip');
            expect(chips).toHaveLength(1);
            expect(chips[0].text()).toContain('a.png');
            expect(wrapper.find('.vs-file-input-collapsed-count').text()).toBe('+2');
        });

        it('collapseChips가 true이어도 파일이 1개일 때는 chip 하나만 표시된다', async () => {
            // given
            const file = createFile('a.png');
            const wrapper = mount(VsFileInput, {
                props: { modelValue: [file], collapseChips: true },
            });
            await flushPromises();

            // then
            expect(wrapper.findAll('.vs-chip')).toHaveLength(1);
            expect(wrapper.find('.vs-file-input-collapsed-count').exists()).toBe(false);
        });
    });

    describe('validation', () => {
        it('required이고 파일이 없을 때 validate()가 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsFileInput, { props: { modelValue: [], required: true } });
            await flushPromises();

            // when
            const result = await (wrapper.vm as any).validate();

            // then
            expect(result).toBe(false);
        });

        it('required이고 파일이 있을 때 validate()가 true를 반환한다', async () => {
            // given
            const file = createFile();
            const wrapper = mount(VsFileInput, { props: { modelValue: [file], required: true } });
            await flushPromises();

            // when
            const result = await (wrapper.vm as any).validate();

            // then
            expect(result).toBe(true);
        });
    });

    describe('focus', () => {
        it('disabled 상태에서 focus를 호출해도 포커스되지 않는다', () => {
            // given
            const wrapper = mount(VsFileInput, {
                props: { disabled: true },
                attachTo: document.body,
            });

            // when
            wrapper.vm.focus();

            // then
            expect(document.activeElement).toBe(document.body);

            wrapper.unmount();
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const maxOne = (v: File[]) => (v.length > 1 ? 'max one' : '');

        function mountRecorded(modelValue: unknown) {
            const recorder = createEventRecorder((value) => wrapper.setProps({ modelValue: value as File[] }));
            const wrapper = mount(VsFileInput, {
                props: { modelValue: modelValue as File[], multiple: true, rules: [maxOne], ...recorder.listeners },
            });
            return { wrapper, recorder };
        }

        // File은 own key가 없어 toEqual이 서로 다른 파일도 같다고 판정하므로 이름으로 바꿔 비교한다
        function takeWithFileNames(recorder: ReturnType<typeof createEventRecorder>) {
            return recorder
                .take()
                .map(([name, ...args]) => [
                    name,
                    ...args.map((arg) => (Array.isArray(arg) ? arg.map((file: File) => file.name) : arg)),
                ]);
        }

        it('정규화가 필요 없는 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded([createFile('a.png')]);
            await settle();

            // then
            expect(takeWithFileNames(recorder)).toEqual([['update:valid', true]]);
        });

        it('정규화가 필요한 초기값(null)으로 mount하면 내부 값만 []로 바꾸고 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded(null);
            await settle();

            // then
            expect(takeWithFileNames(recorder)).toEqual([['update:valid', true]]);
        });

        it.fails('정규화가 필요한 초기값(null)으로 mount하면 change를 한 번 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded(null);
            await settle();

            // then
            expect(takeWithFileNames(recorder).filter(([name]) => name === 'change')).toEqual([['change', []]]);
        });

        it('사용자가 파일을 선택하면 update:modelValue, change, update:changed 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded([]);
            await settle();
            recorder.take();

            // when
            wrapper.vm.handleFileChange({ target: { files: [createFile('a.png')] } } as unknown as Event);
            await settle();

            // then
            expect(takeWithFileNames(recorder)).toEqual([
                ['update:modelValue', ['a.png']],
                ['change', ['a.png']],
                ['update:changed', true],
            ]);
        });

        it('외부에서 정규화가 필요 없는 modelValue가 들어오면 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded([createFile('a.png')]);
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: [createFile('b.png')] });
            await settle();

            // then
            expect(takeWithFileNames(recorder)).toEqual([
                ['change', ['b.png']],
                ['update:changed', true],
            ]);
        });

        it('외부에서 null modelValue가 들어오면 정규화하지 않고 null로 change를 한 번 emit하며 렌더가 실패한다', async () => {
            // given
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
            const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
            const { wrapper, recorder } = mountRecorded([createFile('a.png')]);
            await settle();
            recorder.take();

            // when
            const setProps = wrapper.setProps({ modelValue: null as unknown as File[] });

            // then
            await expect(setProps).rejects.toThrow(TypeError);
            await settle();
            expect(takeWithFileNames(recorder)).toEqual([
                ['change', null],
                ['update:changed', true],
                ['update:valid', false],
            ]);
            warn.mockRestore();
            error.mockRestore();
        });

        it.fails('외부에서 정규화가 필요한 modelValue가 들어오면 change를 한 번만 emit한다', async () => {
            // given
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
            const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
            const { wrapper, recorder } = mountRecorded([createFile('a.png')]);
            await settle();
            recorder.take();

            try {
                // when
                await wrapper.setProps({ modelValue: null as unknown as File[] });
                await settle();

                // then
                expect(takeWithFileNames(recorder).filter(([name]) => name === 'change')).toEqual([['change', []]]);
            } finally {
                warn.mockRestore();
                error.mockRestore();
            }
        });

        it('clear()는 clear를 먼저 emit한 뒤 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded([createFile('a.png'), createFile('b.png')]);
            await settle();
            recorder.take();

            // when
            wrapper.vm.clear();
            await settle();

            // then
            expect(takeWithFileNames(recorder)).toEqual([
                ['clear', ['a.png', 'b.png']],
                ['update:modelValue', []],
                ['change', []],
                ['update:changed', true],
                ['update:valid', true],
            ]);
        });

        it('clear 버튼은 clear()와 같은 순서로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded([createFile('a.png'), createFile('b.png')]);
            await settle();
            recorder.take();

            // when
            await wrapper.find('.vs-file-input-clear').trigger('click');
            await settle();

            // then
            expect(takeWithFileNames(recorder)).toEqual([
                ['clear', ['a.png', 'b.png']],
                ['update:modelValue', []],
                ['change', []],
                ['update:changed', true],
                ['update:valid', true],
            ]);
        });

        it('chip의 close 버튼은 clear 없이 남은 파일로 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded([createFile('a.png'), createFile('b.png')]);
            await settle();
            recorder.take();

            // when
            await wrapper.findAll('.vs-chip')[0].find('.vs-chip-close-button').trigger('click');
            await settle();

            // then
            expect(takeWithFileNames(recorder)).toEqual([
                ['update:modelValue', ['b.png']],
                ['change', ['b.png']],
                ['update:changed', true],
                ['update:valid', true],
            ]);
        });

        it('reset()은 초기값으로 되돌리며 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded([createFile('a.png')]);
            await settle();
            wrapper.vm.handleFileChange({
                target: { files: [createFile('b.png'), createFile('c.png')] },
            } as unknown as Event);
            await settle();
            recorder.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(takeWithFileNames(recorder)).toEqual([
                ['update:modelValue', ['a.png']],
                ['change', ['a.png']],
                ['update:changed', false],
                ['update:valid', true],
            ]);
        });

        it('validate()는 이벤트를 emit하지 않는다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded([createFile('a.png'), createFile('b.png')]);
            await settle();
            recorder.take();

            // when
            const result = await wrapper.vm.validate();
            await settle();

            // then
            expect(result).toBe(false);
            expect(takeWithFileNames(recorder)).toEqual([]);
        });

        describe('v-model 배열 in-place 변경', () => {
            function mountWithParent() {
                const files = ref<File[]>([]);
                const recorder = createEventRecorder((value) => {
                    files.value = value as File[];
                });
                const wrapper = mount(
                    defineComponent({
                        setup: () => () =>
                            h(VsFileInput, {
                                modelValue: files.value,
                                multiple: true,
                                rules: [maxOne],
                                ...recorder.listeners,
                            }),
                    }),
                );
                return { wrapper, files, recorder };
            }

            it('부모가 push하면 화면에 추가된 파일이 보인다', async () => {
                // given
                const { wrapper, files } = mountWithParent();
                await settle();

                // when
                files.value.push(createFile('a.png'), createFile('b.png'));
                await settle();

                // then
                expect(wrapper.findAll('.vs-chip').map((chip) => chip.text())).toEqual([
                    expect.stringContaining('a.png'),
                    expect.stringContaining('b.png'),
                ]);
            });

            it('부모가 push해도 rules가 다시 돌지 않아 validate()가 true를 반환한다', async () => {
                // given
                const { wrapper, files } = mountWithParent();
                await settle();

                // when
                files.value.push(createFile('a.png'), createFile('b.png'));
                await settle();

                // then
                expect(await wrapper.findComponent(VsFileInput).vm.validate()).toBe(true);
            });

            it('부모가 push하면 update:changed만 emit하고 change는 emit하지 않는다', async () => {
                // given
                const { files, recorder } = mountWithParent();
                await settle();
                recorder.take();

                // when
                files.value.push(createFile('a.png'), createFile('b.png'));
                await settle();

                // then
                expect(recorder.take()).toEqual([['update:changed', true]]);
            });

            it.fails('부모가 push하면 rules가 다시 돌아 validate()가 false를 반환한다', async () => {
                // given
                const { wrapper, files } = mountWithParent();
                await settle();

                // when
                files.value.push(createFile('a.png'), createFile('b.png'));
                await settle();

                // then
                expect(await wrapper.findComponent(VsFileInput).vm.validate()).toBe(false);
            });

            it.fails('부모가 push하면 change를 emit한다', async () => {
                // given
                const { files, recorder } = mountWithParent();
                await settle();
                recorder.take();

                // when
                files.value.push(createFile('a.png'));
                await settle();

                // then
                expect(takeWithFileNames(recorder).filter(([name]) => name === 'change')).toEqual([
                    ['change', ['a.png']],
                ]);
            });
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

        it('name이 있으면 파일을 선택해도 FormData에는 빈 파일이 들어간다', async () => {
            // given
            const wrapper = mount(VsFileInput, { props: { name: 'files', modelValue: [] }, attachTo: form });

            // when
            wrapper.vm.handleFileChange({ target: { files: [createFile('a.png')] } } as unknown as Event);
            await settle();

            // then
            // 선택한 파일은 native input.files에 남지 않는다 (#979). jsdom에서는 input.files를 채울 수도 없다
            expect(
                getFormEntries(form).map(([name, value]) => [name, (value as File).name, (value as File).size]),
            ).toEqual([['files', '', 0]]);
            wrapper.unmount();
        });

        it('disabled이면 FormData에서 빠진다', () => {
            // given, when
            const wrapper = mount(VsFileInput, {
                props: { name: 'files', modelValue: [createFile('a.png')], disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });
    });
});
