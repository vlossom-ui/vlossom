import { ref, type Ref } from 'vue';
import { describe, expect, it } from 'vitest';
import { DEFAULT_MESSAGES } from '@/declaration';
import { useOptionRules } from './../option-rules-composable';

describe('useOptionRules', () => {
    const isAnyValue = () => true;
    const isA = (value: any) => value === 'A';

    describe('single selection', () => {
        it('required가 true이고 options에 없는 값이면 required 메시지를 반환한다', () => {
            // given
            const { requiredCheck } = useOptionRules(ref(true), isA);

            // when, then
            expect(requiredCheck('Z')).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
            expect(requiredCheck(null)).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
        });

        it('required가 true이고 options에 있는 값이면 빈 문자열을 반환한다', () => {
            // given
            const { requiredCheck } = useOptionRules(ref(true), isA);

            // when, then
            expect(requiredCheck('A')).toBe('');
        });

        it('required가 false이면 빈 문자열을 반환한다', () => {
            // given
            const { requiredCheck } = useOptionRules(ref(false), isA);

            // when, then
            expect(requiredCheck(null)).toBe('');
        });

        it('max/min은 검사하지 않는다', () => {
            // given
            const { maxCheck, minCheck } = useOptionRules(ref(false), isAnyValue, ref(false), ref(0), ref(2));

            // when, then
            expect(maxCheck('A')).toBe('');
            expect(minCheck('A')).toBe('');
        });
    });

    describe('multiple selection', () => {
        it('required가 true이고 배열이 비어 있거나 배열이 아니면 required 메시지를 반환한다', () => {
            // given
            const { requiredCheck } = useOptionRules(ref(true), isAnyValue, ref(true));

            // when, then
            expect(requiredCheck([])).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
            expect(requiredCheck(null)).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
            expect(requiredCheck(['A'])).toBe('');
        });

        it('선택 개수가 max보다 크면 max 메시지를 반환한다', () => {
            // given
            const { maxCheck } = useOptionRules(ref(false), isAnyValue, ref(true), ref('2'));

            // when, then
            expect(maxCheck(['A', 'B'])).toBe('');
            expect(maxCheck(['A', 'B', 'C'])).toBe(DEFAULT_MESSAGES.VS_VALIDATION_MAX_ITEMS({ value: '2' }));
        });

        it('선택 개수가 min보다 작으면 min 메시지를 반환한다', () => {
            // given
            const { minCheck } = useOptionRules(ref(false), isAnyValue, ref(true), undefined, ref(2));

            // when, then
            expect(minCheck(['A', 'B'])).toBe('');
            expect(minCheck(['A'])).toBe(DEFAULT_MESSAGES.VS_VALIDATION_MIN_ITEMS({ value: 2 }));
            expect(minCheck(null)).toBe(DEFAULT_MESSAGES.VS_VALIDATION_MIN_ITEMS({ value: 2 }));
        });

        it('options에 있는 값만 세어 required, max, min을 판단한다', () => {
            // given
            const { requiredCheck, maxCheck, minCheck } = useOptionRules(ref(true), isA, ref(true), ref(1), ref(1));

            // when, then
            expect(requiredCheck(['B', 'C'])).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
            expect(minCheck(['B', 'C'])).not.toBe('');
            expect(maxCheck(['A', 'B', 'C'])).toBe('');
        });
    });

    describe('defaultRules', () => {
        it('설정된 조건의 rule만 required, max, min 순서로 담는다', () => {
            // given
            const required = ref(false);
            const multiple = ref(true);
            const max: Ref<number | string> = ref(Number.MAX_SAFE_INTEGER);
            const min: Ref<number | string> = ref(0);
            const { requiredCheck, maxCheck, minCheck, defaultRules } = useOptionRules(
                required,
                isAnyValue,
                multiple,
                max,
                min,
            );

            // then
            expect(defaultRules.value).toEqual([]);

            // when
            required.value = true;
            max.value = 3;
            min.value = 1;

            // then
            expect(defaultRules.value).toEqual([requiredCheck, maxCheck, minCheck]);
        });

        it('multiple이 false이면 max/min rule을 담지 않는다', () => {
            // given
            const { requiredCheck, defaultRules } = useOptionRules(ref(true), isAnyValue, ref(false), ref(3), ref(1));

            // then
            expect(defaultRules.value).toEqual([requiredCheck]);
        });
    });
});
