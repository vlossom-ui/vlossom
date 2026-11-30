import { type Ref } from 'vue';
import { type StringModifiers } from '@/declaration';

export function useStringModifier(modifiers: Ref<StringModifiers>) {
    function modifyStringValue(value: string): string {
        if (Object.keys(modifiers.value).length === 0) {
            return value;
        }

        let modified = value;

        if (modifiers.value.lower) {
            modified = modified.toLowerCase();
        }
        if (modifiers.value.upper) {
            modified = modified.toUpperCase();
        }
        if (modifiers.value.capitalize) {
            modified = modified.charAt(0).toUpperCase() + modified.slice(1);
        }

        return modified;
    }

    return { modifyStringValue };
}
