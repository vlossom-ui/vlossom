import { ref, type Ref } from 'vue';
import { describe, expect, it } from 'vitest';
import { DEFAULT_MESSAGES } from '@/declaration';
import { useTextRules } from './../text-rules-composable';

describe('useTextRules', () => {
    const NO_MAX = ref(Number.MAX_SAFE_INTEGER);
    const NO_MIN = ref(0);
    const isEmpty = (v: string | null) => v === null || v === '';

    describe('requiredCheck', () => {
        it('required가 true이고 값이 비어 있으면 required 메시지를 반환한다', () => {
            // given
            const { requiredCheck } = useTextRules(ref(true), NO_MAX, NO_MIN, isEmpty);

            // when, then
            expect(requiredCheck('')).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
            expect(requiredCheck(null)).toBe(DEFAULT_MESSAGES.VS_VALIDATION_REQUIRED);
            expect(requiredCheck('a')).toBe('');
        });

        it('required가 false이면 빈 문자열을 반환한다', () => {
            // given
            const { requiredCheck } = useTextRules(ref(false), NO_MAX, NO_MIN, isEmpty);

            // when, then
            expect(requiredCheck('')).toBe('');
        });
    });

    describe('maxCheck', () => {
        it('글자 수가 max보다 크면 max 메시지를 반환한다', () => {
            // given
            const { maxCheck } = useTextRules(ref(false), ref('3'), NO_MIN, isEmpty);

            // when, then
            expect(maxCheck('abc')).toBe('');
            expect(maxCheck('abcd')).toBe(DEFAULT_MESSAGES.VS_VALIDATION_MAX_LENGTH({ value: '3' }));
        });
    });

    describe('minCheck', () => {
        it('글자 수가 min보다 작으면 min 메시지를 반환한다', () => {
            // given
            const { minCheck } = useTextRules(ref(false), NO_MAX, ref(2), isEmpty);

            // when, then
            expect(minCheck('ab')).toBe('');
            expect(minCheck('a')).toBe(DEFAULT_MESSAGES.VS_VALIDATION_MIN_LENGTH({ value: 2 }));
        });

        it('isEmpty로 판단한 빈 값은 min/max 검사를 하지 않는다', () => {
            // given
            const isEmptyOrDash = (v: string | null) => isEmpty(v) || v === '-';
            const { maxCheck, minCheck } = useTextRules(ref(false), ref(0), ref(3), isEmptyOrDash);

            // when, then
            expect(minCheck(null)).toBe('');
            expect(minCheck('')).toBe('');
            expect(minCheck('-')).toBe('');
            expect(maxCheck('-')).toBe('');
        });
    });

    describe('defaultRules', () => {
        it('설정된 조건의 rule만 required, max, min 순서로 담는다', () => {
            // given
            const required = ref(false);
            const max: Ref<number | string> = ref(Number.MAX_SAFE_INTEGER);
            const min: Ref<number | string> = ref(0);
            const { requiredCheck, maxCheck, minCheck, defaultRules } = useTextRules(required, max, min, isEmpty);

            // then
            expect(defaultRules.value).toEqual([]);

            // when
            required.value = true;
            max.value = 10;
            min.value = 1;

            // then
            expect(defaultRules.value).toEqual([requiredCheck, maxCheck, minCheck]);
        });
    });
});
