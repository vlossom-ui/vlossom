import { describe, expect, it } from 'vitest';
import { ref } from 'vue';
import { DEFAULT_MESSAGES } from '@/declaration';
import { useVsSelectButtonRules } from './../vs-select-button-rules';

describe('useVsSelectButtonRules', () => {
    const isAnyValue = () => true;

    describe('single selection', () => {
        it('required가 true이고 값이 null이면 required를 반환한다', () => {
            // given
            const { requiredCheck } = useVsSelectButtonRules(
                ref(false),
                ref(true),
                ref(Number.MAX_SAFE_INTEGER),
                ref(0),
                isAnyValue,
            );

            // when
            const result = requiredCheck(null);

            // then
            expect(result).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
        });

        it('required가 true이고 값이 있으면 빈 문자열을 반환한다', () => {
            // given
            const { requiredCheck } = useVsSelectButtonRules(
                ref(false),
                ref(true),
                ref(Number.MAX_SAFE_INTEGER),
                ref(0),
                isAnyValue,
            );

            // when
            const result = requiredCheck('A');

            // then
            expect(result).toBe('');
        });

        it('options에 없는 값은 선택되지 않은 것으로 센다', () => {
            // given
            const isOptionValue = (value: string) => value === 'A';
            const { requiredCheck } = useVsSelectButtonRules(
                ref(false),
                ref(true),
                ref(Number.MAX_SAFE_INTEGER),
                ref(0),
                isOptionValue,
            );

            // when
            const result = requiredCheck('Z');

            // then
            expect(result).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
        });
    });

    describe('multiple selection', () => {
        it('min/max는 multiple일 때만 의미 있는 배열 길이를 센다', () => {
            // given
            const { minCheck, maxCheck } = useVsSelectButtonRules(ref(true), ref(false), ref(2), ref(1), isAnyValue);

            // then
            expect(minCheck(['A'])).toBe('');
            expect(maxCheck(['A', 'B', 'C'])).toBe(DEFAULT_MESSAGES.VS_VALIDATION_MAX_ITEMS({ value: 2 }));
        });

        it('required가 true이고 배열이 비어있으면 required를 반환한다', () => {
            // given
            const { requiredCheck } = useVsSelectButtonRules(
                ref(true),
                ref(true),
                ref(Number.MAX_SAFE_INTEGER),
                ref(0),
                isAnyValue,
            );

            // when
            const result = requiredCheck([]);

            // then
            expect(result).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
        });

        it('options에 있는 값만 세어 required, min, max를 판단한다', () => {
            // given
            const isOptionValue = (value: string) => value === 'A';
            const { requiredCheck, minCheck, maxCheck } = useVsSelectButtonRules(
                ref(true),
                ref(true),
                ref(1),
                ref(1),
                isOptionValue,
            );

            // then
            expect(requiredCheck(['B', 'C'])).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
            expect(minCheck(['B', 'C'])).not.toBe('');
            expect(maxCheck(['A', 'B', 'C'])).toBe('');
        });

        it('배열이 아니면 선택된 개수를 0으로 센다', () => {
            // given
            const { requiredCheck } = useVsSelectButtonRules(
                ref(true),
                ref(true),
                ref(Number.MAX_SAFE_INTEGER),
                ref(0),
                isAnyValue,
            );

            // when
            const result = requiredCheck(null as any);

            // then
            expect(result).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
        });
    });
});
