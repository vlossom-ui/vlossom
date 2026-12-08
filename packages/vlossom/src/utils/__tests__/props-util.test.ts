import { describe, it, expect, vi, afterEach } from 'vitest';
import { propsUtil } from './../props-util';

describe('props-util', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('checkValidNumber()', () => {
        it.each([0, 10, '42', -3.5, Number.MAX_SAFE_INTEGER])('안전한 숫자(%j)면 true를 반환한다', (value) => {
            expect(propsUtil.checkValidNumber('VsTest', 'size', value)).toBe(true);
        });

        it.each(['abc', Number.MAX_SAFE_INTEGER + 2, NaN])(
            '숫자가 아니거나 안전 범위를 벗어나면(%j) false를 반환하고 prop 에러를 기록한다',
            (value) => {
                // given
                const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

                // when
                const result = propsUtil.checkValidNumber('VsTest', 'size', value);

                // then
                expect(result).toBe(false);
                expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('VsTest'));
            },
        );
    });
});
