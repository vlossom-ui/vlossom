import { describe, expect, it } from 'vitest';
import { useStateClass } from '@/composables';
import { ref } from 'vue';
import type { UIState } from '@/declaration';

describe('useStateClass', () => {
    describe('stateBoxClasses', () => {
        it('state가 있으면 상태 클래스를 반환한다', () => {
            // given
            const stated: UIState[] = ['info', 'success', 'error', 'warning'];

            // when
            const classes = stated.map((state) => useStateClass(ref(state)).stateBoxClasses.value);

            // then
            expect(classes).toEqual([
                { 'vs-stated': true, 'vs-state-box': true, 'vs-state-info': true },
                { 'vs-stated': true, 'vs-state-box': true, 'vs-state-success': true },
                { 'vs-stated': true, 'vs-state-box': true, 'vs-state-error': true },
                { 'vs-stated': true, 'vs-state-box': true, 'vs-state-warning': true },
            ]);
        });

        it('state가 idle이면 상태 클래스를 반환하지 않는다', () => {
            // given
            const notStated: UIState[] = ['idle'];

            // when
            const classes = notStated.map((state) => useStateClass(ref(state)).stateBoxClasses.value);

            // then
            expect(classes).toEqual([{}]);
        });
    });
});
