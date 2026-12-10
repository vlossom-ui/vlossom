import type { ComponentPublicInstance, CSSProperties } from 'vue';
import type { FocusableRef, FormChildRef } from '@/declaration';
import type { VsInputWrapperStyleSet } from '@/components/vs-input-wrapper/types';
import type { VsSkeletonStyleSet } from '@/components/vs-skeleton/types';
import type VsSelectButton from './VsSelectButton.vue';

declare module 'vue' {
    interface GlobalComponents {
        VsSelectButton: typeof VsSelectButton;
    }
}

export type { VsSelectButton };

export interface VsSelectButtonRef extends ComponentPublicInstance<typeof VsSelectButton>, FocusableRef, FormChildRef {}

export interface VsSelectButtonStyleSet extends CSSProperties {
    $item?: CSSProperties & {
        $selected?: CSSProperties;
    };
    $skeleton?: VsSkeletonStyleSet;
    $wrapper?: VsInputWrapperStyleSet;
}
