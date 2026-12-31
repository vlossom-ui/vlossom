import { computed, type ComputedRef, type Ref, type TemplateRef } from 'vue';
import type { SearchOptions } from '@/declaration';
import { objectUtil, stringUtil } from '@/utils';
import type { VsSearchInputRef } from '@/components/vs-search-input/types';
import type { VsTableColumnDef, VsTableItem } from './../types';
import { TABLE_SEARCH_OPTIONS } from './../constants';
import { getCellValue } from './table-column-composable';

export function useTableSearchComposable(
    searchInputRef: TemplateRef<VsSearchInputRef>,
    rawSearch: Ref<boolean | SearchOptions>,
    columns: ComputedRef<VsTableColumnDef[]>,
    items: Ref<VsTableItem[]>,
) {
    const search: ComputedRef<SearchOptions> = computed(() => {
        if (!rawSearch.value) {
            return {};
        }
        if (typeof rawSearch.value === 'boolean') {
            return TABLE_SEARCH_OPTIONS;
        }
        return { ...TABLE_SEARCH_OPTIONS, ...rawSearch.value };
    });

    const searchOptions: ComputedRef<Omit<SearchOptions, 'extraKeys'>> = computed(() =>
        objectUtil.omit(search.value, ['extraKeys']),
    );

    // 같은 키가 skipSearch 컬럼이면서 extraKeys에도 있으면, 노출 사고를 막기 위해 제외를 우선한다.
    // 부모 컬럼을 제외했는데 하위 경로가 extraKeys로 되살아나지 않도록 prefix까지 본다.
    const extraKeys: ComputedRef<string[]> = computed(() => {
        const skipKeys = columns.value.filter((column) => column.skipSearch).map((column) => column.key);
        return (search.value.extraKeys ?? []).filter(
            (key) => !skipKeys.some((skipKey) => key === skipKey || key.startsWith(`${skipKey}.`)),
        );
    });

    function getItemSearchTexts(item: VsTableItem): string[] {
        const cellTexts = columns.value
            .filter((column) => !column.skipSearch)
            .map((column) => stringUtil.toSearchText(getCellValue(item, column)));
        const extraTexts = extraKeys.value.map((key) => stringUtil.toSearchText(objectUtil.get(item, key)));
        return [...cellTexts, ...extraTexts].filter(Boolean);
    }

    const searchedItems: ComputedRef<VsTableItem[]> = computed(() => {
        const searchInput = searchInputRef.value;
        if (!searchInput?.debouncedText) {
            return items.value;
        }
        return items.value.filter((item) => searchInput.match(getItemSearchTexts(item)));
    });

    return { searchOptions, searchedItems };
}
