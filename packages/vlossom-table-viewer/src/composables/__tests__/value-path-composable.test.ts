import { describe, expect, it } from 'vitest';
import { ref } from 'vue';
import { useValuePath } from '../value-path-composable';

describe('useValuePath', () => {
    it('현재 경로에 다음 경로를 붙이고, 옵션 경로와 맞는지 확인한다', () => {
        const path = ref(['', '[2]', 'name']);
        const { getNextPath, isPathInvolved } = useValuePath(path);

        expect(getNextPath(['first'])).toEqual(['', '[2]', 'name', 'first']);
        expect(isPathInvolved(['', '[0, 2]', 'name'])).toBe(true);

        path.value = ['', '[1]', 'name'];
        expect(isPathInvolved(['', '[0, 2]', 'name'])).toBe(false);
    });
});
