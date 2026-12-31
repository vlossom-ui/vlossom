import { computed, type ComputedRef, type Ref } from 'vue';
import type { Rule } from '@/declaration';
import { useMessages } from '@/composables/messages/messages-composable';

export function useFileRules(
    accept: Ref<string>,
    required: Ref<boolean>,
    max: Ref<number | string>,
    min: Ref<number | string>,
) {
    const { getMessage } = useMessages();

    function requiredCheck(files: File[]): string {
        if (required.value && files.length === 0) {
            return getMessage('VS_VALIDATION_REQUIRED');
        }

        return '';
    }

    function maxCheck(files: File[]): string {
        const limit = Number(max.value);
        if (files.length > limit) {
            return getMessage('VS_VALIDATION_FILE_MAX', { value: max.value });
        }

        return '';
    }

    function minCheck(files: File[]): string {
        const limit = Number(min.value);
        if (files.length < limit) {
            return getMessage('VS_VALIDATION_FILE_MIN', { value: min.value });
        }

        return '';
    }

    function acceptCheck(files: File[]): string {
        if (accept.value && files.length > 0) {
            const acceptedTypes = accept.value.split(',').map((type) => type.trim());

            const invalidFiles = files.filter((file) => {
                const fileType = file.type;
                const fileName = file.name;
                const fileExtension = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();

                return !acceptedTypes.some((acceptedType) => {
                    if (acceptedType === fileType) {
                        return true;
                    }

                    if (acceptedType.startsWith('.') && acceptedType.toLowerCase() === fileExtension) {
                        return true;
                    }

                    if (acceptedType.includes('*')) {
                        const regex = new RegExp('^' + acceptedType.replace('*', '.*') + '$');
                        return regex.test(fileType);
                    }

                    return false;
                });
            });

            if (invalidFiles.length > 0) {
                return getMessage('VS_VALIDATION_FILE_TYPE', { value: acceptedTypes.join(', ') });
            }
        }

        return '';
    }

    const defaultRules: ComputedRef<Rule<File[]>[]> = computed(() => {
        const arr: Rule<File[]>[] = [];
        if (required.value) {
            arr.push(requiredCheck);
        }
        if (accept.value) {
            arr.push(acceptCheck);
        }
        if (Number(max.value) < Number.MAX_SAFE_INTEGER) {
            arr.push(maxCheck);
        }
        if (Number(min.value) > 0) {
            arr.push(minCheck);
        }
        return arr;
    });

    return {
        requiredCheck,
        maxCheck,
        minCheck,
        acceptCheck,
        defaultRules,
    };
}
