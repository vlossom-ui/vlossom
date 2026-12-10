import type { ComponentPublicInstance } from 'vue';
import type VsForm from './VsForm.vue';

declare module 'vue' {
    interface GlobalComponents {
        VsForm: typeof VsForm;
    }
}

export type { VsForm };

export interface VsFormRef extends ComponentPublicInstance<typeof VsForm> {
    valid: boolean;
    changed: boolean;
    clear: () => void;
    reset: () => void;
    validate: () => Promise<boolean>;
}
