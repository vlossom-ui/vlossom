import { describe, it, expect } from 'vitest';
import { DEFAULT_MESSAGES } from './../messages';

describe('DEFAULT_MESSAGES', () => {
    it('개수가 1이면 단수형, 그 외에는 복수형을 쓴다', () => {
        expect(DEFAULT_MESSAGES.VS_VALIDATION_FILE_MAX({ value: 1 })).toBe('You can only upload up to 1 file');
        expect(DEFAULT_MESSAGES.VS_VALIDATION_FILE_MIN({ value: 2 })).toBe('You must upload at least 2 files');
        expect(DEFAULT_MESSAGES.VS_TABLE_ITEMS_SUMMARY({ start: 1, end: 1, total: 1 })).toBe('1-1 / 1 item');
        expect(DEFAULT_MESSAGES.VS_TABLE_PAGE_SIZE_ITEMS({ size: 50 })).toBe('50 items');
    });

    it('문자열 메시지는 첫 글자가 대문자인 문장형이다', () => {
        const textMessages = Object.values(DEFAULT_MESSAGES).filter(
            (message): message is string => typeof message === 'string',
        );

        expect(textMessages.filter((message) => message[0] !== message[0].toUpperCase())).toEqual([]);
    });
});
