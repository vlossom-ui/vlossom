import type { Ref } from 'vue';
import { isPathMatched } from '@/utils/option-util';

export function useValuePath(path: Ref<string[]>) {
    function getNextPath(additionalPaths: string[]): string[] {
        return [...path.value, ...additionalPaths];
    }

    function isPathInvolved(optionPath: string[]): boolean {
        return isPathMatched(optionPath, path.value);
    }

    return { getNextPath, isPathInvolved };
}
