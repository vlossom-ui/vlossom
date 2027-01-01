import { toRaw } from 'vue';
import { formatValue } from './format-value-util';
import { getLink } from './link-util';
import type { OptionResolver } from './option-util';
import { createTableModel, isTableType, resolveType, type TableRow } from './table-model-util';

/**
 * 행에서 검색할 텍스트를 모은다. 접혀 있거나 더 보기에 가려진 중첩 표의 내용도 포함한다.
 * ancestors는 행이 속한 표까지의 조상이다.
 */
export function getSearchTexts(row: TableRow, ancestors: unknown[], resolveOption: OptionResolver): string[] {
    const texts: string[] = [];
    // 순환 참조를 끊고, 같은 객체를 여러 번 읽지 않는다
    const seen = new Set(ancestors);

    function collect({ label, cells }: TableRow, depth: number) {
        if (label !== undefined) {
            texts.push(label);
        }
        cells.forEach(({ value, path }) => {
            if (value === undefined) {
                return;
            }
            const option = resolveOption({ path, value, depth });
            const type = resolveType(value, option.type);
            if (isTableType(type)) {
                const raw = toRaw(value);
                if (!seen.has(raw)) {
                    seen.add(raw);
                    createTableModel(value, type, path, Infinity, option.keys).rows.forEach((child) =>
                        collect(child, depth + 1),
                    );
                }
                return;
            }
            texts.push(formatValue(value, type, option));
            // 1,234로 표시한 숫자를 1234로도 찾을 수 있게 한다
            if (value !== null && value !== '' && !['function', 'object'].includes(typeof value)) {
                texts.push(String(value));
                if (option.linkText && getLink(value, option.url)) {
                    texts.push(option.linkText);
                }
            }
        });
    }

    collect(row, ancestors.length);
    return texts;
}
