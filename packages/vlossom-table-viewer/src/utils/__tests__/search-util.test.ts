import { describe, expect, it } from 'vitest';
import type { VsTableViewerOption } from '@/index';
import { createOptionResolver } from '../option-util';
import { getSearchTexts } from '../search-util';
import { createTableModel } from '../table-model-util';

function getTexts(value: Record<string, unknown>, options: VsTableViewerOption[] = []) {
    const { rows } = createTableModel(value, 'object', [''], Infinity);
    return rows.map((row) => getSearchTexts(row, [value], createOptionResolver(options)));
}

describe('getSearchTexts', () => {
    it('표시한 텍스트, 원래 값, 행 이름, 링크 텍스트를 모은다', () => {
        const options = [
            { path: 'price', locales: 'en-US' },
            { path: 'site', linkText: 'Open' },
        ];

        expect(getTexts({ price: 1234, site: 'www.a.com', none: undefined }, options)).toEqual([
            ['price', '1,234', '1234'],
            ['site', 'www.a.com', 'www.a.com', 'Open'],
            ['none'],
        ]);
    });

    it('중첩된 값에도 경로에 맞는 옵션을 적용한다', () => {
        const [texts] = getTexts({ users: [{ at: new Date(2021, 8, 1) }] }, [{ path: 'users.[].at', format: 'YYYY' }]);

        expect(texts).toEqual(['users', '2021']);
    });

    it('순환 참조가 있어도 끝난다', () => {
        const value: Record<string, unknown> = { name: 'Tom' };
        value.child = { name: 'Mary', parent: value };

        expect(getTexts(value)[1]).toEqual(['child', 'name', 'Mary', 'Mary', 'parent']);
    });
});
