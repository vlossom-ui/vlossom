import type { ComponentPublicInstance } from 'vue';
import type VsForm from './VsForm.vue';

declare module 'vue' {
    interface GlobalComponents {
        VsForm: typeof VsForm;
    }
}

export type { VsForm };

export interface VsFormRef extends ComponentPublicInstance<typeof VsForm> {
    clear: () => void;
    reset: () => Promise<void>;
    validate: () => Promise<boolean>;
}
