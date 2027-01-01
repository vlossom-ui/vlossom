import { computed, type ComputedRef, type Ref } from 'vue';
import type { SearchProps } from '@/declaration';

export function useSelectSearch(search: Ref<SearchProps>) {
    const isUsingSearch = computed(() => {
        if (typeof search.value === 'boolean') {
            return search.value;
        }

        return (
            search.value.useRegex !== undefined ||
            search.value.useCaseSensitive !== undefined ||
            search.value.placeholder !== undefined ||
            search.value.extraKeys !== undefined
        );
    });

    const searchProps = computed(() => {
        if (typeof search.value === 'boolean') {
            return {
                useRegex: true,
                useCaseSensitive: true,
            };
        }
        return {
            useRegex: search.value.useRegex ?? true,
            useCaseSensitive: search.value.useCaseSensitive ?? true,
            placeholder: search.value.placeholder,
        };
    });

    const extraKeys: ComputedRef<string[]> = computed(() => {
        if (typeof search.value === 'boolean') {
            return [];
        }
        return search.value.extraKeys ?? [];
    });

    return {
        isUsingSearch,
        searchProps,
        extraKeys,
    };
}
