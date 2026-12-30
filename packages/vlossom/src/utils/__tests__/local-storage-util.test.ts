import { describe, expect, it, vi } from 'vitest';
import { localStorageUtil } from './../local-storage-util';

describe('localStorageUtil', () => {
    it('localStorage에 값을 저장하고 읽는다', () => {
        // given, when
        const saved = localStorageUtil.setItem('key', 'value');

        // then
        expect(saved).toBe(true);
        expect(localStorage.getItem('key')).toBe('value');
        expect(localStorageUtil.getItem('key')).toBe('value');
    });

    it('storage 접근이 차단되면 예외 없이 null/false를 반환한다', () => {
        // given
        const throwing = () => {
            throw new Error('SecurityError');
        };
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(throwing);
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(throwing);

        // when, then
        expect(localStorageUtil.getItem('key')).toBeNull();
        expect(localStorageUtil.setItem('key', 'value')).toBe(false);
    });
});
