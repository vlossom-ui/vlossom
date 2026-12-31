import { describe, it, expect } from 'vitest';
import { computed, ref } from 'vue';
import { useInputOption } from '@/composables';
import type { OptionItem } from '@/declaration';
import { useSelectValue } from './../select-value-composable';

function createOption(id: string, disabled = false): OptionItem {
    const value = `value${id}`;
    const label = `Option ${id}`;
    return { id, label, value, disabled, index: Number(id) - 1, item: { label, value } };
}

function setup(initialValue: any, { multiple = false, filteredIds = ['1', '2', '3', '4'] } = {}) {
    const inputValue = ref(initialValue);
    const options = ref([createOption('1'), createOption('2'), createOption('3', true), createOption('4')]);
    const { isOptionValue, toggleOptionValue } = useInputOption(options, ref('label'), ref('value'), ref(multiple));
    const select = useSelectValue({
        inputValue,
        computedOptions: options,
        filteredOptions: computed(() => options.value.filter(({ id }) => filteredIds.includes(id))),
        multiple: ref(multiple),
        isOptionValue,
        toggleOptionValue,
    });
    return { inputValue, options, select };
}

describe('useSelectValue', () => {
    describe('선택 상태', () => {
        it.each([null, undefined, []])('값이 %s이면 선택된 옵션이 없다', (value) => {
            // given, when
            const { select } = setup(value, { multiple: true });

            // then
            expect(select.isEmpty.value).toBe(true);
            expect(select.isSelectedAll.value).toBe(false);
            expect(select.selectedOptions.value).toEqual([]);
        });

        it('단일 선택에서 값이 바뀌면 선택된 옵션이 따라 바뀐다', () => {
            // given
            const { inputValue, select } = setup('value1');
            expect(select.isSelected('1')).toBe(true);

            // when
            inputValue.value = 'value2';

            // then
            expect(select.isEmpty.value).toBe(false);
            expect(select.isSelected('1')).toBe(false);
            expect(select.isSelected('2')).toBe(true);
        });

        it('다중 선택에서 선택 순서는 값 배열의 순서다', () => {
            // given, when
            const { select } = setup(['value4', 'value1'], { multiple: true });

            // then
            expect(select.selectedOptions.value.map(({ id }) => id)).toEqual(['4', '1']);
            expect(select.selectedOptions.value.map((option) => option.value)).toEqual(['value4', 'value1']);
        });

        it('options가 나중에 들어오면 그때 선택된 옵션이 나타난다', () => {
            // given
            const { options, select } = setup('value1');
            const loaded = options.value;
            options.value = [];
            expect(select.isEmpty.value).toBe(true);

            // when
            options.value = loaded;

            // then
            expect(select.isSelected('1')).toBe(true);
        });

        it('isSelectedAll은 다중 선택에서 활성화된 옵션이 모두 선택되었을 때만 true다', () => {
            expect(setup(['value1', 'value2', 'value4'], { multiple: true }).select.isSelectedAll.value).toBe(true);
            expect(setup(['value1', 'value2'], { multiple: true }).select.isSelectedAll.value).toBe(false);
            expect(setup('value1', { filteredIds: ['1'] }).select.isSelectedAll.value).toBe(false);
        });
    });

    describe('getSelectedValue', () => {
        it('단일 선택에서는 옵션의 값으로 대체한다', () => {
            expect(setup('value1').select.getSelectedValue('value1', '2')).toBe('value2');
        });

        it('다중 선택에서는 인자로 받은 값의 뒤에 추가하고, 이미 있으면 중복하지 않는다', () => {
            // given
            const { select } = setup([], { multiple: true });

            // then
            expect(select.getSelectedValue(['value2'], '1')).toEqual(['value2', 'value1']);
            expect(select.getSelectedValue(['value2', 'value1'], '2')).toEqual(['value2', 'value1']);
        });

        it('비활성화되거나 검색으로 걸러진 옵션은 선택하지 않는다', () => {
            // given
            const { select } = setup('value1', { filteredIds: ['1', '3'] });

            // then
            expect(select.getSelectedValue('value1', '3')).toBe('value1');
            expect(select.getSelectedValue('value1', '2')).toBe('value1');
        });

        it('options에 없는 emptyValue는 다음 값에 섞이지 않는다', () => {
            // given
            const { select } = setup('none', { multiple: true });

            // then
            expect(select.getSelectedValue('none', '1')).toEqual(['value1']);
            expect(select.getSelectedValue(['none'], '1')).toEqual(['value1']);
        });
    });

    describe('getDeselectedValue', () => {
        it('다중 선택에서는 해당 값만 제거한다', () => {
            // given
            const { select } = setup([], { multiple: true });

            // then
            expect(select.getDeselectedValue(['value1', 'value2'], '1')).toEqual(['value2']);
            expect(select.getDeselectedValue(['value1'], '2')).toEqual(['value1']);
        });

        it('단일 선택에서는 선택된 옵션일 때만 비운다', () => {
            // given
            const { select } = setup('value1');

            // then
            expect(select.getDeselectedValue('value1', '1')).toBeNull();
            expect(select.getDeselectedValue('value1', '2')).toBe('value1');
        });
    });

    describe('전체 선택', () => {
        it('기존 선택을 유지한 채 보이는 활성화된 옵션을 중복 없이 추가한다', () => {
            expect(setup([], { multiple: true }).select.getAllSelectedValue(['value2'])).toEqual([
                'value2',
                'value1',
                'value4',
            ]);
        });

        it('전체 해제는 보이는 활성화된 옵션만 제거한다', () => {
            // given
            const { select } = setup([], { multiple: true, filteredIds: ['1', '3'] });

            // then
            expect(select.getAllDeselectedValue(['value1', 'value2', 'value3'])).toEqual(['value2', 'value3']);
        });
    });
});
