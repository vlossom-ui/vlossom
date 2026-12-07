import { describe, it, expect } from 'vitest';
import type { GlobalColorSchemes, GlobalStyleSets } from '@/declaration';

describe('전역 옵션 타입', () => {
    it('컴포넌트 이름 오타와 잘못된 styleSet 값을 타입 에러로 잡는다', () => {
        const colorScheme: GlobalColorSchemes = {
            default: 'blue',
            VsButton: 'red',
            // @ts-expect-error 존재하지 않는 컴포넌트 이름
            VsButon: 'red',
        };
        const styleSet: GlobalStyleSets = {
            compact: {
                VsButton: { padding: '0.5rem', $content: { gap: '0.25rem' } },
                // @ts-expect-error VsChipStyleSet에 없는 속성
                VsChip: { notAStyleSetKey: true },
            },
        };

        expect(colorScheme.VsButton).toBe('red');
        expect(styleSet.compact.VsButton).toBeDefined();
    });
});
