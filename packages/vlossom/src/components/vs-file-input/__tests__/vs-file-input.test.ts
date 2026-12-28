import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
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

    describe('정규화', () => {
        it('부모가 배열에 파일을 추가해 정규화 결과가 그대로여도 부모의 값을 맞춘다', async () => {
            // given
            const file = createFile('a.png');
            const model = ref<File[]>([file]);
            const onChange = vi.fn();
            mount(
                defineComponent({
                    setup: () => () =>
                        h(VsFileInput, {
                            modelValue: model.value,
                            'onUpdate:modelValue': (value: File[]) => (model.value = value),
                            onChange,
                        }),
                }),
            );
            await settle();

            // when
            model.value.push(createFile('b.png'));
            await settle();

            // then
            expect(model.value.map(({ name }) => name)).toEqual(['a.png']);
            expect(onChange).not.toHaveBeenCalled();
        });

        it('multiple이 아니면 외부 값도 첫 파일만 남긴다', async () => {
            // given, when
            const wrapper = mount(VsFileInput, { props: { modelValue: [createFile('a.png'), createFile('b.png')] } });
            await flushPromises();

            // then
            expect(wrapper.vm.inputValue.map((file: File) => file.name)).toEqual(['a.png']);
            expect(wrapper.emitted('update:modelValue')).toHaveLength(1);
        });

        it('directory이면 모든 파일을 유지한다', () => {
            // given, when
            const wrapper = mount(VsFileInput, {
                props: { directory: true, modelValue: [createFile('a.png'), createFile('b.png')] },
            });

            // then
            expect(wrapper.vm.inputValue).toHaveLength(2);
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const maxOne = (v: File[]) => (v.length > 1 ? 'max one' : '');

        function mountRecorded(modelValue: unknown) {
            // mount 중에 emit되는 시점에는 wrapper가 아직 없어서 한 tick 미룬다
            const recorder = createEventRecorder((value) =>
                nextTick(() => wrapper.setProps({ modelValue: value as File[] })),
            );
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

        it('null 초기값으로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded(null);
            await settle();

            // then
            expect(takeWithFileNames(recorder).filter(([name]) => name !== 'update:valid')).toEqual([
                ['update:modelValue', []],
                ['change', []],
            ]);
        });

        it('사용자가 파일을 선택하면 update:modelValue, update:changed, change 순으로 emit한다', async () => {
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
                ['update:changed', true],
                ['change', ['a.png']],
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
                ['update:changed', true],
                ['change', ['b.png']],
            ]);
        });

        it('외부에서 null modelValue가 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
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
                expect(takeWithFileNames(recorder)).toEqual([
                    ['update:modelValue', []],
                    ['update:changed', true],
                    ['change', []],
                ]);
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
                ['update:valid', true],
                ['update:changed', true],
                ['change', []],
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
                ['update:valid', true],
                ['update:changed', true],
                ['change', []],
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
                ['update:valid', true],
                ['update:changed', true],
                ['change', ['b.png']],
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
                ['update:valid', true],
                ['update:changed', false],
                ['change', ['a.png']],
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

            it('부모가 push하면 rules가 다시 돌아 validate()가 false를 반환한다', async () => {
                // given
                const { wrapper, files } = mountWithParent();
                await settle();

                // when
                files.value.push(createFile('a.png'), createFile('b.png'));
                await settle();

                // then
                expect(await wrapper.findComponent(VsFileInput).vm.validate()).toBe(false);
            });

            it('부모가 push하면 change를 emit한다', async () => {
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

        // jsdom은 DataTransfer가 없고 input.files 대입도 막아서, FormData 대신 input.files에 넣는 값을 확인한다
        it('선택과 삭제가 change 이벤트 전에 native input.files에 반영된다', async () => {
            // given
            vi.stubGlobal(
                'DataTransfer',
                class {
                    files: File[] = [];
                    items = { add: (file: File) => this.files.push(file) };
                },
            );
            const namesOnChange: string[][] = [];
            const wrapper = mount(VsFileInput, {
                props: {
                    name: 'files',
                    multiple: true,
                    onChange: () => namesOnChange.push(getNativeFileNames()),
                },
            });
            const input = wrapper.find('input').element;
            Object.defineProperty(input, 'files', { value: [], writable: true });
            const getNativeFileNames = () => Array.from(input.files!).map((file) => file.name);

            try {
                // when
                wrapper.vm.handleFileChange({
                    target: { files: [createFile('a.png'), createFile('b.png')] },
                } as unknown as Event);
                await settle();

                // then
                expect(getNativeFileNames()).toEqual(['a.png', 'b.png']);

                // when
                await wrapper.find('.vs-chip-close-button').trigger('click');
                await settle();

                // then
                expect(getNativeFileNames()).toEqual(['b.png']);
                expect(namesOnChange).toEqual([['a.png', 'b.png'], ['b.png']]);
            } finally {
                vi.unstubAllGlobals();
            }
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
