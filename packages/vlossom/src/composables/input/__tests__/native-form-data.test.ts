import { defineComponent, ref, type Component, type Ref } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { settle } from '@/test/input-test-util';
import VsCheckboxSet from '@/components/vs-checkbox/VsCheckboxSet.vue';
import VsDatePicker from '@/components/vs-date-picker/VsDatePicker.vue';
import VsInput from '@/components/vs-input/VsInput.vue';
import VsRadioSet from '@/components/vs-radio/VsRadioSet.vue';
import VsSelect from '@/components/vs-select/VsSelect.vue';
import VsSelectButton from '@/components/vs-select-button/VsSelectButton.vue';
import VsTextarea from '@/components/vs-textarea/VsTextarea.vue';

describe('change 시점의 FormData', () => {
    let wrapper: VueWrapper<any>;

    afterEach(() => {
        wrapper.unmount();
    });

    async function mountInForm(component: Component, initial: unknown, props: Record<string, unknown> = {}) {
        const value: Ref<any> = ref(initial);
        const seen: FormDataEntryValue[][] = [];
        wrapper = mount(
            defineComponent({
                components: { Target: component },
                setup() {
                    const onChange = () => seen.push(new FormData(document.querySelector('form')!).getAll('f'));
                    return { value, props, onChange };
                },
                template: `
                    <form>
                        <Target v-model="value" v-bind="props" name="f" @change="onChange" />
                    </form>
                `,
            }),
            { attachTo: document.body },
        );
        await settle();
        seen.length = 0;
        return { value, seen };
    }

    const options = ['a', 'b'];

    it.each([
        ['VsInput', VsInput, {}, '', 'x', ['x']],
        ['VsInput(number)', VsInput, { type: 'number' }, null, 3, ['3']],
        ['VsTextarea', VsTextarea, {}, '', 'x', ['x']],
        ['VsDatePicker', VsDatePicker, {}, '', '2026-01-02', ['2026-01-02']],
        ['VsSelectButton', VsSelectButton, { options }, null, 'b', ['b']],
        ['VsSelectButton(multiple)', VsSelectButton, { options, multiple: true }, ['a'], ['a', 'b'], ['a', 'b']],
        ['VsSelect', VsSelect, { options }, null, 'b', ['b']],
        ['VsSelect(multiple)', VsSelect, { options, multiple: true }, ['a'], ['a', 'b'], ['a', 'b']],
    ])(
        '%s: 외부에서 바꾼 값이 change 핸들러의 FormData에 담겨 있다',
        async (_, component, props, from, to, expected) => {
            // given
            const { value, seen } = await mountInForm(component, from, props);

            // when
            value.value = to;
            await settle();

            // then
            expect(seen).toEqual([expected]);
        },
    );

    it.each([
        ['VsSelectButton', VsSelectButton, null, {}],
        ['VsCheckboxSet(async beforeChange)', VsCheckboxSet, [], { beforeChange: () => Promise.resolve(true) }],
        ['VsRadioSet(async beforeChange)', VsRadioSet, null, { beforeChange: () => Promise.resolve(true) }],
    ])('%s: 클릭한 선택이 change 핸들러의 FormData에 담겨 있다', async (_, component, initial, props) => {
        // given
        const { seen } = await mountInForm(component, initial, { options, ...props });

        // when
        await wrapper.findAll('input')[1]!.trigger('click');
        await settle();

        // then
        expect(seen).toEqual([['b']]);
    });
});
