import { describe, it, expect, afterEach } from 'vitest';
import { useOptionsStore } from '@/stores';
import type { MessageParams } from '@/declaration';
import { useMessages } from './../messages-composable';

describe('useMessages', () => {
    afterEach(() => {
        useOptionsStore().resetMessages();
    });

    describe('getMessage', () => {
        it('문자열 메시지는 키로 조회한 값을 그대로 반환한다', () => {
            // given
            const { getMessage } = useMessages();

            // when
            const message = getMessage('VS_TABLE_NO_DATA');

            // then
            expect(message).toBe('No data');
        });

        it('함수 메시지는 params로 호출한 결과를 반환한다', () => {
            // given
            const { getMessage } = useMessages();

            // when
            const message = getMessage('VS_VALIDATION_MAX_LENGTH', { value: 10 });

            // then
            expect(message).toBe('Max length: 10');
        });

        it('오버라이드한 메시지를 호출 시점에 반영한다', () => {
            // given
            const { getMessage } = useMessages();

            // when
            useOptionsStore().setMessages({
                VS_TABLE_NO_DATA: () => '데이터 없음',
                VS_VALIDATION_MAX_LENGTH: ({ value }) => `최대 ${value}자`,
            });

            // then
            expect(getMessage('VS_TABLE_NO_DATA')).toBe('데이터 없음');
            expect(getMessage('VS_VALIDATION_MAX_LENGTH', { value: 10 })).toBe('최대 10자');
        });

        it('MessageParams를 받는 기존 오버라이드 함수도 그대로 동작한다', () => {
            // given
            const { getMessage } = useMessages();

            // when
            useOptionsStore().setMessages({
                VS_TABLE_ITEMS_SUMMARY: (params: MessageParams) => `총 ${params.total}개`,
            });

            // then
            expect(getMessage('VS_TABLE_ITEMS_SUMMARY', { start: 1, end: 10, total: 20 })).toBe('총 20개');
        });
    });
});
