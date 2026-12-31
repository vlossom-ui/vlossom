import { describe, it, expect } from 'vitest';
import type { GlobalColorSchemes, GlobalStyleSets } from '@/declaration';

declare module '@/declaration' {
    interface VlossomExternalStyleSets {
        TestExternal: { $headerColor?: string };
    }
}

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

    it('VlossomExternalStyleSets에 등록한 외부 컴포넌트를 전역 옵션에서 쓸 수 있다', () => {
        const colorScheme: GlobalColorSchemes = { TestExternal: 'green' };
        const styleSet: GlobalStyleSets = {
            compact: { TestExternal: { $headerColor: 'red' } },
            wrong: {
                // @ts-expect-error 등록한 StyleSet에 없는 속성
                TestExternal: { notAStyleSetKey: true },
            },
        };

        expect(colorScheme.TestExternal).toBe('green');
        expect(styleSet.compact.TestExternal).toEqual({ $headerColor: 'red' });
    });
});
