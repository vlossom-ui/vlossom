import { describe, expect, it } from 'vitest';
import { ref } from 'vue';
import { useSelectRules } from './../vs-select-rules';

describe('useSelectRules (multiple: VsSelect multiple, VsCheckboxSet)', () => {
    const isAnyValue = () => true;

    describe('isOptionValue', () => {
        it('options에 있는 값만 세어 required, min, max를 판단한다', () => {
            // given
            const isOptionValue = (value: string) => value === 'A';
            const { requiredCheck, minCheck, maxCheck } = useSelectRules(
                ref(true),
                ref(true),
                ref(1),
                ref(1),
                isOptionValue,
            );

            // then
            expect(requiredCheck(['B', 'C'])).toBe('Required');
            expect(minCheck(['B', 'C'])).not.toBe('');
            expect(maxCheck(['A', 'B', 'C'])).toBe('');
        });
    });

    describe('requiredCheck', () => {
        it('required가 false이면 빈 문자열을 반환한다', () => {
            // given
            const required = ref(false);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(0);
            const { requiredCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = requiredCheck([]);

            // then
            expect(result).toBe('');
        });

        it('required가 true이고 배열이 비어있으면 required를 반환한다', () => {
            // given
            const required = ref(true);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(0);
            const { requiredCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = requiredCheck([]);

            // then
            expect(result).toBe('Required');
        });

        it('required가 true이고 배열이 비어있지 않으면 빈 문자열을 반환한다', () => {
            // given
            const required = ref(true);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(0);
            const { requiredCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = requiredCheck(['A', 'B']);

            // then
            expect(result).toBe('');
        });

        it('required가 true이고 값이 null이면 선택이 없는 것으로 보고 required 메시지를 반환한다', () => {
            // given
            const required = ref(true);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(0);
            const { requiredCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = requiredCheck(null as any);

            // then
            expect(result).toBe('Required');
        });

        it('required가 true이고 값이 undefined이면 선택이 없는 것으로 보고 required 메시지를 반환한다', () => {
            // given
            const required = ref(true);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(0);
            const { requiredCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = requiredCheck(undefined as any);

            // then
            expect(result).toBe('Required');
        });
    });

    describe('maxCheck', () => {
        it('배열 길이가 max 이하이면 빈 문자열을 반환한다', () => {
            // given
            const required = ref(false);
            const max = ref(3);
            const min = ref(0);
            const { maxCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = maxCheck(['A', 'B']);

            // then
            expect(result).toBe('');
        });

        it('배열 길이가 max와 같으면 빈 문자열을 반환한다', () => {
            // given
            const required = ref(false);
            const max = ref(2);
            const min = ref(0);
            const { maxCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = maxCheck(['A', 'B']);

            // then
            expect(result).toBe('');
        });

        it('배열 길이가 max보다 크면 에러 메시지를 반환한다', () => {
            // given
            const required = ref(false);
            const max = ref(2);
            const min = ref(0);
            const { maxCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = maxCheck(['A', 'B', 'C']);

            // then
            expect(result).toBe('Max number of items: 2');
        });

        it('max가 문자열이어도 정상적으로 처리한다', () => {
            // given
            const required = ref(false);
            const max = ref('3');
            const min = ref(0);
            const { maxCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = maxCheck(['A', 'B', 'C', 'D']);

            // then
            expect(result).toBe('Max number of items: 3');
        });

        it('배열이 null이면 빈 문자열을 반환한다', () => {
            // given
            const required = ref(false);
            const max = ref(2);
            const min = ref(0);
            const { maxCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = maxCheck(null as any);

            // then
            expect(result).toBe('');
        });
    });

    describe('minCheck', () => {
        it('배열 길이가 min 이상이면 빈 문자열을 반환한다', () => {
            // given
            const required = ref(false);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(2);
            const { minCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = minCheck(['A', 'B', 'C']);

            // then
            expect(result).toBe('');
        });

        it('배열 길이가 min과 같으면 빈 문자열을 반환한다', () => {
            // given
            const required = ref(false);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(2);
            const { minCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = minCheck(['A', 'B']);

            // then
            expect(result).toBe('');
        });

        it('배열 길이가 min보다 작으면 에러 메시지를 반환한다', () => {
            // given
            const required = ref(false);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(2);
            const { minCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = minCheck(['A']);

            // then
            expect(result).toBe('Min number of items: 2');
        });

        it('배열이 비어있고 min이 0보다 크면 에러 메시지를 반환한다', () => {
            // given
            const required = ref(false);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(1);
            const { minCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = minCheck([]);

            // then
            expect(result).toBe('Min number of items: 1');
        });

        it('min이 문자열이어도 정상적으로 처리한다', () => {
            // given
            const required = ref(false);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref('2');
            const { minCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = minCheck(['A']);

            // then
            expect(result).toBe('Min number of items: 2');
        });

        it('값이 null이면 선택이 없는 것으로 보고 min 메시지를 반환한다 (minCheck)', () => {
            // given
            const required = ref(false);
            const max = ref(Number.MAX_SAFE_INTEGER);
            const min = ref(2);
            const { minCheck } = useSelectRules(required, ref(true), min, max, isAnyValue);

            // when
            const result = minCheck(null as any);

            // then
            expect(result).toBe('Min number of items: 2');
        });
    });
});
