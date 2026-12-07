import { type Ref } from 'vue';
import { type StringModifiers } from '@/declaration';

const transforms: Record<keyof StringModifiers, (value: string) => string> = {
    capitalize: (value) => value.charAt(0).toUpperCase() + value.slice(1),
    lower: (value) => value.toLowerCase(),
    upper: (value) => value.toUpperCase(),
};

export function useStringModifier(modifiers: Ref<StringModifiers>) {
    function modifyStringValue(value: string): string {
        // v-model.a.b compiles to { a: true, b: true }, so key order is the declared modifier order
        return (Object.keys(modifiers.value) as (keyof StringModifiers)[])
            .filter((key) => modifiers.value[key] && key in transforms)
            .reduce((modified, key) => transforms[key](modified), value);
    }

    return { modifyStringValue };
}
