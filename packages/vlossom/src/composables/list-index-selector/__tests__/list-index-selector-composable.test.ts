import { describe, it, expect, beforeEach, vi } from 'vitest';
import { nextTick, ref } from 'vue';
import { useIndexSelector } from './../list-index-selector-composable';

describe('list-index-selector-composable', () => {
    describe('isSelected', () => {
        it('선택된 인덱스는 true를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { isSelected, selectedIndex } = useIndexSelector(list);

            // when
            selectedIndex.value = 1;

            // then
            expect(isSelected(0)).toBe(false);
            expect(isSelected(1)).toBe(true);
            expect(isSelected(2)).toBe(false);
        });
    });

    describe('isDisabled', () => {
        it('disabled가 true이면 모든 인덱스에서 true를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref(true);

            // when
            const { isDisabled } = useIndexSelector(list, disabled);

            // then
            expect(isDisabled(0)).toBe(true);
            expect(isDisabled(1)).toBe(true);
            expect(isDisabled(2)).toBe(true);
        });

        it('disabled가 false이면 모든 인덱스에서 false를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref(false);

            // when
            const { isDisabled } = useIndexSelector(list, disabled);

            // then
            expect(isDisabled(0)).toBe(false);
            expect(isDisabled(1)).toBe(false);
            expect(isDisabled(2)).toBe(false);
        });

        it('disabled가 함수이면 비활성화된 인덱스는 true를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3', 'item4']);
            const disabled = ref((item: string, index: number) => [1, 3].includes(index));

            // when
            const { isDisabled } = useIndexSelector(list, disabled);

            // then
            expect(isDisabled(0)).toBe(false);
            expect(isDisabled(1)).toBe(true);
            expect(isDisabled(2)).toBe(false);
            expect(isDisabled(3)).toBe(true);
        });
    });

    describe('isPrevious', () => {
        it('주어진 인덱스가 선택된 인덱스보다 작으면 true를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { isPrevious, selectedIndex } = useIndexSelector(list);

            // when
            selectedIndex.value = 2;

            // then
            expect(isPrevious(0)).toBe(true);
            expect(isPrevious(1)).toBe(true);
        });

        it('주어진 인덱스가 선택된 인덱스와 같으면 false를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { isPrevious, selectedIndex } = useIndexSelector(list);

            // when
            selectedIndex.value = 1;

            // then
            expect(isPrevious(1)).toBe(false);
        });

        it('주어진 인덱스가 선택된 인덱스보다 크면 false를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { isPrevious, selectedIndex } = useIndexSelector(list);

            // when
            selectedIndex.value = 0;

            // then
            expect(isPrevious(1)).toBe(false);
            expect(isPrevious(2)).toBe(false);
        });
    });

    describe('findActiveIndexForwardFrom', () => {
        it('지정된 인덱스부터 앞으로 활성화된 인덱스를 찾아야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3', 'item4']);
            const disabled = ref((item: string, index: number) => index === 1);
            const { findActiveIndexForwardFrom } = useIndexSelector(list, disabled);

            // when, then
            expect(findActiveIndexForwardFrom(0)).toBe(0);
            expect(findActiveIndexForwardFrom(1)).toBe(2);
            expect(findActiveIndexForwardFrom(2)).toBe(2);
        });

        it('범위를 벗어난 인덱스는 NOT_SELECTED를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { findActiveIndexForwardFrom } = useIndexSelector(list);

            // when, then
            expect(findActiveIndexForwardFrom(-1)).toBe(-1);
            expect(findActiveIndexForwardFrom(3)).toBe(-1);
        });

        it('비활성화된 항목만 남은 경우 NOT_SELECTED를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref((item: string, index: number) => index >= 1);
            const { findActiveIndexForwardFrom } = useIndexSelector(list, disabled);

            // when, then
            expect(findActiveIndexForwardFrom(1)).toBe(-1);
            expect(findActiveIndexForwardFrom(2)).toBe(-1);
        });
    });

    describe('findActiveIndexBackwardFrom', () => {
        it('지정된 인덱스부터 뒤로 활성화된 인덱스를 찾아야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3', 'item4']);
            const disabled = ref((item: string, index: number) => index === 1);
            const { findActiveIndexBackwardFrom } = useIndexSelector(list, disabled);

            // when, then
            expect(findActiveIndexBackwardFrom(3)).toBe(3);
            expect(findActiveIndexBackwardFrom(2)).toBe(2);
            expect(findActiveIndexBackwardFrom(1)).toBe(0);
        });

        it('범위를 벗어난 인덱스는 NOT_SELECTED를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { findActiveIndexBackwardFrom } = useIndexSelector(list);

            // when, then
            expect(findActiveIndexBackwardFrom(-1)).toBe(-1);
            expect(findActiveIndexBackwardFrom(3)).toBe(-1);
        });

        it('비활성화된 항목만 남은 경우 NOT_SELECTED를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref((item: string, index: number) => index <= 1);
            const { findActiveIndexBackwardFrom } = useIndexSelector(list, disabled);

            // when, then
            expect(findActiveIndexBackwardFrom(1)).toBe(-1);
            expect(findActiveIndexBackwardFrom(0)).toBe(-1);
        });
    });

    describe('selectIndex', () => {
        it('활성화된 인덱스를 선택하면 selectedIndex가 변경되어야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { selectIndex, selectedIndex } = useIndexSelector(list);

            // when
            selectIndex(1);

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('비활성화된 인덱스를 선택하면 현재 선택이 유지되어야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref((item: string, index: number) => index === 1);
            const { selectIndex, selectedIndex } = useIndexSelector(list, disabled);
            selectedIndex.value = 0;

            // when
            selectIndex(1);

            // then
            expect(selectedIndex.value).toBe(0);
        });

        it('범위를 벗어난 인덱스를 선택하면 NOT_SELECTED가 설정되어야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { selectIndex, selectedIndex } = useIndexSelector(list);
            selectedIndex.value = 0;

            // when
            selectIndex(-1);

            // then
            expect(selectedIndex.value).toBe(-1);

            // when
            selectedIndex.value = 0;
            selectIndex(5);

            // then
            expect(selectedIndex.value).toBe(-1);
        });

        it('모든 항목이 비활성화된 경우 현재 선택이 유지되어야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref(true);
            const { selectIndex, selectedIndex } = useIndexSelector(list, disabled);
            selectedIndex.value = 0;

            // when
            selectIndex(1);

            // then
            expect(selectedIndex.value).toBe(0);
        });
    });

    describe('syncIndex', () => {
        it('범위 안의 고를 수 있는 인덱스는 그대로 설정해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { syncIndex, selectedIndex } = useIndexSelector(list);

            // when
            syncIndex(2);

            // then
            expect(selectedIndex.value).toBe(2);
        });

        it('범위를 벗어난 인덱스는 가장 가까운 인덱스로 맞춰야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { syncIndex, selectedIndex } = useIndexSelector(list);

            // when
            syncIndex(5);

            // then
            expect(selectedIndex.value).toBe(2);
        });

        it('NOT_SELECTED는 그대로 두어야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { syncIndex, selectedIndex } = useIndexSelector(list);

            // when
            syncIndex(-1);

            // then
            expect(selectedIndex.value).toBe(-1);
        });

        it('NOT_SELECTED가 아닌 음수는 첫 번째 활성 인덱스로 맞춰야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { syncIndex, selectedIndex } = useIndexSelector(list);

            // when
            syncIndex(-3);

            // then
            expect(selectedIndex.value).toBe(0);
        });

        it('비활성화된 인덱스는 가장 가까운 활성 인덱스로 맞추고, 거리가 같으면 앞쪽을 골라야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3', 'item4', 'item5']);
            const disabled = ref((item: string, index: number) => index === 2);
            const { syncIndex, selectedIndex } = useIndexSelector(list, disabled);

            // when
            syncIndex(2);

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('비활성화된 항목을 건너뛰고 가장 가까운 활성 인덱스로 맞춰야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3', 'item4', 'item5']);
            const disabled = ref((item: string, index: number) => index >= 3);
            const { syncIndex, selectedIndex } = useIndexSelector(list, disabled);

            // when
            syncIndex(4);

            // then
            expect(selectedIndex.value).toBe(2);
        });

        it('list가 비어 있으면 인덱스를 유지해야 한다', () => {
            // given
            const list = ref<string[]>([]);
            const { syncIndex, selectedIndex } = useIndexSelector(list);

            // when
            syncIndex(1);

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('모든 항목이 비활성화되어 있으면 범위를 벗어나도 인덱스를 유지해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref(true);
            const { syncIndex, selectedIndex } = useIndexSelector(list, disabled);

            // when
            syncIndex(5);

            // then
            expect(selectedIndex.value).toBe(5);
        });

        it('disabled 함수가 모든 항목을 비활성화해도 인덱스를 유지해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref(() => true);
            const { syncIndex, selectedIndex } = useIndexSelector(list, disabled);

            // when
            syncIndex(4);

            // then
            expect(selectedIndex.value).toBe(4);
        });
    });

    describe('list·disabled 변경', () => {
        it('list가 줄어 선택 인덱스가 범위를 벗어나면 가장 가까운 인덱스로 맞춰야 한다', async () => {
            // given
            const list = ref(['item1', 'item2', 'item3', 'item4', 'item5']);
            const { selectedIndex } = useIndexSelector(list);
            selectedIndex.value = 4;

            // when
            list.value = ['item1', 'item2'];
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('list가 늘어나면 선택 인덱스를 유지해야 한다', async () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { selectedIndex } = useIndexSelector(list);
            selectedIndex.value = 1;

            // when
            list.value = ['item1', 'item2', 'item3', 'item4', 'item5'];
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('list 배열에서 항목을 직접 제거해도 선택 인덱스를 맞춰야 한다', async () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { selectedIndex } = useIndexSelector(list);
            selectedIndex.value = 2;

            // when
            list.value.pop();
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('list가 비면 인덱스를 유지하고, 다시 채워지면 가장 가까운 인덱스로 맞춰야 한다', async () => {
            // given
            const list = ref(['item1', 'item2', 'item3', 'item4']);
            const { selectedIndex } = useIndexSelector(list);
            selectedIndex.value = 3;

            // when
            list.value = [];
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(3);

            // when
            list.value = ['item1', 'item2'];
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('빈 list에서 받은 인덱스는 list가 채워진 뒤에도 그 자리를 선택해야 한다', async () => {
            // given
            const list = ref<string[]>([]);
            const { syncIndex, selectedIndex } = useIndexSelector(list);
            syncIndex(1);

            // when
            list.value = ['item1', 'item2', 'item3'];
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('list가 줄 때 비활성화된 항목을 건너뛰어야 한다', async () => {
            // given
            const list = ref(['a', 'b', 'c', 'd', 'e']);
            const disabled = ref((item: string) => item === 'd');
            const { selectedIndex } = useIndexSelector(list, disabled);
            selectedIndex.value = 4;

            // when
            list.value = ['a', 'b', 'c', 'd'];
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(2);
        });

        it('선택된 항목이 비활성화되면 가장 가까운 활성 인덱스로 옮겨야 한다', async () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref<boolean | ((item: string, index: number) => boolean)>(false);
            const { selectedIndex } = useIndexSelector(list, disabled);
            selectedIndex.value = 1;

            // when
            disabled.value = (item: string, index: number) => index === 1;
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(0);
        });

        it('길이가 같은 채로 항목이 바뀌어 선택된 항목이 비활성화되면 옮겨야 한다', async () => {
            // given
            const list = ref(['a', 'b', 'c']);
            const disabled = ref((item: string) => item === 'x');
            const { selectedIndex } = useIndexSelector(list, disabled);
            selectedIndex.value = 2;

            // when
            list.value[2] = 'x';
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('disabled 함수가 읽는 값이 바뀌어 선택된 항목이 비활성화되어도 옮겨야 한다', async () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const blockedIndex = ref(-1);
            const disabled = ref((item: string, index: number) => index === blockedIndex.value);
            const { selectedIndex } = useIndexSelector(list, disabled);
            selectedIndex.value = 2;

            // when
            blockedIndex.value = 2;
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('전체 비활성화 중에는 인덱스를 유지하고, 비활성화가 풀리면 가장 가까운 인덱스로 맞춰야 한다', async () => {
            // given
            const list = ref(['item1', 'item2', 'item3', 'item4', 'item5']);
            const disabled = ref(false);
            const { selectedIndex } = useIndexSelector(list, disabled);
            selectedIndex.value = 4;

            // when
            disabled.value = true;
            list.value = ['item1', 'item2'];
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(4);

            // when
            disabled.value = false;
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(1);
        });

        it('NOT_SELECTED는 list가 바뀌어도 유지해야 한다', async () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { selectedIndex } = useIndexSelector(list);
            selectedIndex.value = -1;

            // when
            list.value = ['item1'];
            await nextTick();

            // then
            expect(selectedIndex.value).toBe(-1);
        });
    });

    describe('handleKeydown', () => {
        let preventDefaultSpy: ReturnType<typeof vi.fn>;

        beforeEach(() => {
            preventDefaultSpy = vi.fn();
        });

        function createMockEvent(key: string): KeyboardEvent {
            return {
                key,
                preventDefault: preventDefaultSpy,
                stopPropagation: vi.fn(),
            } as unknown as KeyboardEvent;
        }

        describe('수평 모드', () => {
            it('ArrowRight 키를 누르면 다음 인덱스로 이동해야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 0;
                const event = createMockEvent('ArrowRight');

                // when
                handleKeydown(event, false);

                // then
                expect(selectedIndex.value).toBe(1);
                expect(preventDefaultSpy).toHaveBeenCalled();
            });

            it('ArrowLeft 키를 누르면 이전 인덱스로 이동해야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 2;
                const event = createMockEvent('ArrowLeft');

                // when
                handleKeydown(event, false);

                // then
                expect(selectedIndex.value).toBe(1);
                expect(preventDefaultSpy).toHaveBeenCalled();
            });

            it('첫 번째 항목에서 ArrowLeft 키를 누르면 이동하지 않아야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 0;
                const event = createMockEvent('ArrowLeft');

                // when
                handleKeydown(event, false);

                // then
                expect(selectedIndex.value).toBe(0);
                expect(preventDefaultSpy).not.toHaveBeenCalled();
            });

            it('마지막 항목에서 ArrowRight 키를 누르면 이동하지 않아야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 2;
                const event = createMockEvent('ArrowRight');

                // when
                handleKeydown(event, false);

                // then
                expect(selectedIndex.value).toBe(2);
                expect(preventDefaultSpy).not.toHaveBeenCalled();
            });

            it('ArrowUp/ArrowDown 키는 동작하지 않아야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 1;

                // when
                const eventUp = createMockEvent('ArrowUp');
                handleKeydown(eventUp, false);

                // then
                expect(selectedIndex.value).toBe(1);

                // when
                const eventDown = createMockEvent('ArrowDown');
                handleKeydown(eventDown, false);

                // then
                expect(selectedIndex.value).toBe(1);
            });

            it('비활성화된 인덱스를 건너뛰고 이동해야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3', 'item4']);
                const disabled = ref((item: string, index: number) => [1, 2].includes(index));
                const { handleKeydown, selectedIndex } = useIndexSelector(list, disabled);
                selectedIndex.value = 0;
                const event = createMockEvent('ArrowRight');

                // when
                handleKeydown(event, false);

                // then
                expect(selectedIndex.value).toBe(3);
            });
        });

        describe('수직 모드', () => {
            it('ArrowDown 키를 누르면 다음 인덱스로 이동해야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 0;
                const event = createMockEvent('ArrowDown');

                // when
                handleKeydown(event, true);

                // then
                expect(selectedIndex.value).toBe(1);
                expect(preventDefaultSpy).toHaveBeenCalled();
            });

            it('ArrowUp 키를 누르면 이전 인덱스로 이동해야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 2;
                const event = createMockEvent('ArrowUp');

                // when
                handleKeydown(event, true);

                // then
                expect(selectedIndex.value).toBe(1);
                expect(preventDefaultSpy).toHaveBeenCalled();
            });

            it('첫 번째 항목에서 ArrowUp 키를 누르면 이동하지 않아야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 0;
                const event = createMockEvent('ArrowUp');

                // when
                handleKeydown(event, true);

                // then
                expect(selectedIndex.value).toBe(0);
                expect(preventDefaultSpy).not.toHaveBeenCalled();
            });

            it('마지막 항목에서 ArrowDown 키를 누르면 이동하지 않아야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 2;
                const event = createMockEvent('ArrowDown');

                // when
                handleKeydown(event, true);

                // then
                expect(selectedIndex.value).toBe(2);
                expect(preventDefaultSpy).not.toHaveBeenCalled();
            });

            it('ArrowLeft/ArrowRight 키는 동작하지 않아야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 1;

                // when
                const eventLeft = createMockEvent('ArrowLeft');
                handleKeydown(eventLeft, true);

                // then
                expect(selectedIndex.value).toBe(1);

                // when
                const eventRight = createMockEvent('ArrowRight');
                handleKeydown(eventRight, true);

                // then
                expect(selectedIndex.value).toBe(1);
            });

            it('비활성화된 인덱스를 건너뛰고 이동해야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3', 'item4']);
                const disabled = ref((item: string, index: number) => [1, 2].includes(index));
                const { handleKeydown, selectedIndex } = useIndexSelector(list, disabled);
                selectedIndex.value = 0;
                const event = createMockEvent('ArrowDown');

                // when
                handleKeydown(event, true);

                // then
                expect(selectedIndex.value).toBe(3);
            });
        });

        describe('공통 키', () => {
            beforeEach(() => {
                preventDefaultSpy = vi.fn();
            });

            it('Home 키를 누르면 첫 번째 활성화된 인덱스로 이동해야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 2;
                const event = createMockEvent('Home');

                // when
                handleKeydown(event, false);

                // then
                expect(selectedIndex.value).toBe(0);
                expect(preventDefaultSpy).toHaveBeenCalled();
            });

            it('End 키를 누르면 마지막 활성화된 인덱스로 이동해야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 0;
                const event = createMockEvent('End');

                // when
                handleKeydown(event, false);

                // then
                expect(selectedIndex.value).toBe(2);
                expect(preventDefaultSpy).toHaveBeenCalled();
            });

            it('비활성화된 항목이 있을 때 Home/End 키는 활성화된 인덱스만 고려해야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3', 'item4', 'item5']);
                const disabled = ref((item: string, index: number) => [0, 4].includes(index));
                const { handleKeydown, selectedIndex } = useIndexSelector(list, disabled);
                selectedIndex.value = 2;

                // when - Home
                const eventHome = createMockEvent('Home');
                handleKeydown(eventHome, false);

                // then
                expect(selectedIndex.value).toBe(1);

                // when - End
                const eventEnd = createMockEvent('End');
                handleKeydown(eventEnd, false);

                // then
                expect(selectedIndex.value).toBe(3);
            });

            it('이미 첫 번째 항목에서 Home을 눌러도 preventDefault는 호출되어야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 0;
                const event = createMockEvent('Home');

                // when
                handleKeydown(event, false);

                // then
                expect(selectedIndex.value).toBe(0);
                expect(preventDefaultSpy).toHaveBeenCalled();
            });

            it('이미 마지막 항목에서 End를 눌러도 preventDefault는 호출되어야 한다', () => {
                // given
                const list = ref(['item1', 'item2', 'item3']);
                const { handleKeydown, selectedIndex } = useIndexSelector(list);
                selectedIndex.value = 2;
                const event = createMockEvent('End');

                // when
                handleKeydown(event, false);

                // then
                expect(selectedIndex.value).toBe(2);
                expect(preventDefaultSpy).toHaveBeenCalled();
            });
        });
    });

    describe('isFirstEdge', () => {
        it('첫 번째 활성화된 인덱스가 선택되면 true를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { isFirstEdge, selectedIndex } = useIndexSelector(list);

            // when
            selectedIndex.value = 0;

            // then
            expect(isFirstEdge.value).toBe(true);
        });

        it('첫 번째 항목이 비활성화된 경우 다음 활성화된 인덱스에서 true를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref((item: string, index: number) => index === 0);
            const { isFirstEdge, selectedIndex } = useIndexSelector(list, disabled);

            // when
            selectedIndex.value = 1;

            // then
            expect(isFirstEdge.value).toBe(true);
        });

        it('첫 번째 활성화된 인덱스가 아니면 false를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { isFirstEdge, selectedIndex } = useIndexSelector(list);

            // when
            selectedIndex.value = 1;

            // then
            expect(isFirstEdge.value).toBe(false);
        });
    });

    describe('isLastEdge', () => {
        it('마지막 활성화된 인덱스가 선택되면 true를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { isLastEdge, selectedIndex } = useIndexSelector(list);

            // when
            selectedIndex.value = 2;

            // then
            expect(isLastEdge.value).toBe(true);
        });

        it('마지막 항목이 비활성화된 경우 이전 활성화된 인덱스에서 true를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const disabled = ref((item: string, index: number) => index === 2);
            const { isLastEdge, selectedIndex } = useIndexSelector(list, disabled);

            // when
            selectedIndex.value = 1;

            // then
            expect(isLastEdge.value).toBe(true);
        });

        it('마지막 활성화된 인덱스가 아니면 false를 반환해야 한다', () => {
            // given
            const list = ref(['item1', 'item2', 'item3']);
            const { isLastEdge, selectedIndex } = useIndexSelector(list);

            // when
            selectedIndex.value = 1;

            // then
            expect(isLastEdge.value).toBe(false);
        });
    });
});
