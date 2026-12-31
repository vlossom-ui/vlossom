import type { ComponentPublicInstance } from 'vue';
import type { VsToggleStyleSet } from '@/components/vs-toggle/types';
import type VsThemeButton from './VsThemeButton.vue';

declare module 'vue' {
    interface GlobalComponents {
        VsThemeButton: typeof VsThemeButton;
    }
}

export type { VsThemeButton };

export interface VsThemeButtonRef extends ComponentPublicInstance<typeof VsThemeButton> {}

export interface VsThemeButtonStyleSet extends VsToggleStyleSet {
    $iconSize?: string;
    $iconColor?: string;
}
