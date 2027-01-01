import { describe, expect, it } from 'vitest';
import { getLink } from '../link-util';

describe('getLink', () => {
    it.each([
        ['https://vlossom.io/a?b=1', 'https://vlossom.io/a?b=1'],
        ['ftp://example.com', 'ftp://example.com'],
        ['mailto:lee@example.com', 'mailto:lee@example.com'],
        ['www.example.com', 'https://www.example.com'],
    ])('주소인 문자열은 링크로 만든다: %s', (value, expected) => {
        expect(getLink(value)).toBe(expected);
    });

    it.each(['User 1', 'see https://vlossom.io', 'https://a.com and more', '/users/1', 'http://', 1, true, {}])(
        '주소가 아닌 값은 링크로 만들지 않는다: %s',
        (value) => {
            expect(getLink(value)).toBeUndefined();
        },
    );

    it('url을 지정하면 값 대신 사용하고, 상대 경로도 허용한다', () => {
        expect(getLink('https://a.com', 'https://b.com')).toBe('https://b.com');
        expect(getLink(1, '/users/1')).toBe('/users/1');
    });

    it.each([
        'javascript:alert(1)',
        ' JavaScript:alert(1)',
        'java\nscript:alert(1)',
        '\u0001javascript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'vbscript:msgbox(1)',
        'blob:https://a.com/1',
    ])('위험한 주소는 링크로 만들지 않는다: %j', (url) => {
        expect(getLink(url)).toBeUndefined();
        expect(getLink('text', url)).toBeUndefined();
    });
});
