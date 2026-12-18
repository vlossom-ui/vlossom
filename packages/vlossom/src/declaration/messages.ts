import type { VlossomMessage } from './types';

type ValueParams = { value: string | number };

// 기본 메시지는 문장형(첫 글자만 대문자)으로 통일하고, 개수가 들어가는 문구는 1개일 때 단수형을 쓴다
function plural(count: string | number | undefined, word: string) {
    return Number(count) === 1 ? word : `${word}s`;
}

export const DEFAULT_MESSAGES = {
    VS_VALIDATION_REQUIRED: 'Required',
    VS_VALIDATION_MAX_VALUE: ({ value }: ValueParams) => `Max value: ${value}`,
    VS_VALIDATION_MIN_VALUE: ({ value }: ValueParams) => `Min value: ${value}`,
    VS_VALIDATION_MAX_LENGTH: ({ value }: ValueParams) => `Max length: ${value}`,
    VS_VALIDATION_MIN_LENGTH: ({ value }: ValueParams) => `Min length: ${value}`,
    VS_VALIDATION_MAX_ITEMS: ({ value }: ValueParams) => `Max number of items: ${value}`,
    VS_VALIDATION_MIN_ITEMS: ({ value }: ValueParams) => `Min number of items: ${value}`,
    VS_VALIDATION_DATE_MIN: ({ value }: ValueParams) => `Must be on or after ${value}`,
    VS_VALIDATION_DATE_MAX: ({ value }: ValueParams) => `Must be on or before ${value}`,
    VS_VALIDATION_FILE_MAX: ({ value }: ValueParams) => `You can only upload up to ${value} ${plural(value, 'file')}`,
    VS_VALIDATION_FILE_MIN: ({ value }: ValueParams) => `You must upload at least ${value} ${plural(value, 'file')}`,
    VS_VALIDATION_FILE_TYPE: ({ value }: ValueParams) => `Allowed: ${value}`,
    VS_VALIDATION_FORMAT: 'Incomplete input',
    VS_TABLE_NO_DATA: 'No data',
    VS_TABLE_ITEMS_SUMMARY: ({ start, end, total }: { start: number; end: number; total: number }) =>
        `${start}-${end} / ${total} ${plural(total, 'item')}`,
    VS_TABLE_PAGE_SIZE_ALL: 'All',
    VS_TABLE_PAGE_SIZE_ITEMS: ({ size }: { size: number }) => `${size} ${plural(size, 'item')}`,
    VS_SELECT_NO_OPTIONS: 'No options',
    VS_SELECT_ALL: 'Select all',
    VS_FILE_DROP_FILES_SELECTED: ({ count }: { count: number }) => `${count} ${plural(count, 'file')} selected`,
    VS_GROUPED_LIST_UNGROUPED: 'Ungrouped',
    VS_SEARCH_INPUT_PLACEHOLDER: 'Search',
    VS_ARIA_INPUT_CLEAR: 'Clear',
    VS_ARIA_SELECT_CLEAR: 'Clear',
    VS_ARIA_FILE_DROP_CLEAR: 'Clear',
    VS_ARIA_FILE_INPUT_CLEAR: 'Clear',
    VS_ARIA_CHIP_CLOSE: 'Close',
    VS_ARIA_TOAST_CLOSE: 'Close',
    VS_ARIA_LOADING: 'Loading',
    VS_ARIA_TABLE_EXPAND_ROW: 'Expand row',
    VS_ARIA_TABLE_SORT: ({ label }: { label: string }) => `Sort by ${label}`,
    VS_ARIA_DRAWER_RESIZE: 'Resize drawer',
    VS_ARIA_TEXT_WRAP_COPY: 'Copy',
    VS_ARIA_TEXT_WRAP_LINK: 'Link',
    VS_ARIA_BREADCRUMB_LABEL: 'Breadcrumb',
    VS_ARIA_PAGINATION_FIRST: 'Go to first page',
    VS_ARIA_PAGINATION_PREVIOUS: 'Go to previous page',
    VS_ARIA_PAGINATION_PAGE: ({ page }: { page: number }) => `Go to page ${page}`,
    VS_ARIA_PAGINATION_NEXT: 'Go to next page',
    VS_ARIA_PAGINATION_LAST: 'Go to last page',
    VS_ARIA_TABS_PREVIOUS_HORIZONTAL: 'Previous tab (left)',
    VS_ARIA_TABS_PREVIOUS_VERTICAL: 'Previous tab (up)',
    VS_ARIA_TABS_NEXT_HORIZONTAL: 'Next tab (right)',
    VS_ARIA_TABS_NEXT_VERTICAL: 'Next tab (down)',
    VS_ARIA_SEARCH_INPUT_CASE_SENSITIVE: 'Case sensitive',
    VS_ARIA_SEARCH_INPUT_CASE_INSENSITIVE: 'Case insensitive',
    VS_ARIA_SEARCH_INPUT_REGEX: 'Regex',
    VS_ARIA_SEARCH_INPUT_NO_REGEX: 'No regex',
    VS_ARIA_THEME_BUTTON_LIGHT: 'Switch to light mode',
    VS_ARIA_THEME_BUTTON_DARK: 'Switch to dark mode',
    VS_ARIA_MODAL_LABEL: 'Modal',
    VS_ALERT_OK: 'OK',
    VS_CONFIRM_OK: 'OK',
    VS_CONFIRM_CANCEL: 'Cancel',
    VS_PROMPT_OK: 'OK',
    VS_PROMPT_CANCEL: 'Cancel',
};

type DefaultMessages = typeof DEFAULT_MESSAGES;

export type VlossomMessageKey = keyof DefaultMessages;

export type VlossomMessageParams<K extends VlossomMessageKey> = DefaultMessages[K] extends (params: infer P) => string
    ? P
    : never;

// 기본값이 문자열인 키에도 함수를, 함수인 키에도 문자열을 넣어 오버라이드할 수 있게 한다
export type VlossomMessages = { [K in VlossomMessageKey]: VlossomMessage<VlossomMessageParams<K>> };
