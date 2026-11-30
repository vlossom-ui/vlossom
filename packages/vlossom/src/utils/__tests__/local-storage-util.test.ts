import { describe, expect, it, vi } from 'vitest';
import { localStorageUtil } from './../local-storage-util';

describe('local-storage-util', () => {
    it('localStorage 값을 읽고 저장한다', () => {
        // given
        localStorage.getItem = vi.fn().mockReturnValue('value');
        localStorage.setItem = vi.fn();

        // when
        const value = localStorageUtil.getItem('key');
        const saved = localStorageUtil.setItem('key', 'next');

        // then
        expect(value).toBe('value');
        expect(saved).toBe(true);
        expect(localStorage.setItem).toHaveBeenCalledWith('key', 'next');
    });

    it('storage 접근이 차단되면 예외 없이 null/false를 반환한다', () => {
        // given
        const throwing = () => {
            throw new Error('SecurityError');
        };
        localStorage.getItem = vi.fn().mockImplementation(throwing);
        localStorage.setItem = vi.fn().mockImplementation(throwing);

        // when & then
        expect(localStorageUtil.getItem('key')).toBeNull();
        expect(localStorageUtil.setItem('key', 'value')).toBe(false);
    });
});
