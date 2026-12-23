import { defineComponent, h, nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useNativeFiles } from '../native-files-composable';

class FakeDataTransfer {
    files: File[] = [];
    items = { add: (file: File) => this.files.push(file) };
}

describe('useNativeFiles', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    function mountWithFiles(initial: File[]) {
        const files = ref<File[]>(initial);
        const input = { files: [] as File[] } as unknown as HTMLInputElement;
        let sync = () => {};
        mount(
            defineComponent({
                setup() {
                    ({ syncNativeFiles: sync } = useNativeFiles(
                        () => input,
                        () => files.value as File[],
                    ));
                    return () => h('div');
                },
            }),
        );
        return { files, input, sync: () => sync() };
    }

    it('mount와 값 변경 시 input.files를 값과 맞춘다', async () => {
        vi.stubGlobal('DataTransfer', FakeDataTransfer);
        const [a, b] = [new File([], 'a'), new File([], 'b')];
        const { files, input } = mountWithFiles([a]);
        expect(Array.from(input.files!)).toEqual([a]);

        files.value = [b, a];
        await nextTick();
        expect(Array.from(input.files!).map((file) => file.name)).toEqual(['b', 'a']);

        files.value = [];
        await nextTick();
        expect(input.files).toHaveLength(0);
    });

    it('값이 그대로여도 syncNativeFiles로 되돌린다', () => {
        vi.stubGlobal('DataTransfer', FakeDataTransfer);
        const { input, sync } = mountWithFiles([new File([], 'a')]);
        input.files = [] as unknown as FileList;

        sync();

        expect(input.files).toHaveLength(1);
    });

    it('DataTransfer가 없으면 건너뛴다', () => {
        vi.stubGlobal('DataTransfer', undefined);
        const { input } = mountWithFiles([new File([], 'a')]);
        expect(input.files).toHaveLength(0);
    });
});
