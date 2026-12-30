import type { ComponentPublicInstance, CSSProperties } from 'vue';
import type VsTableViewer from './VsTableViewer.vue';

declare module 'vue' {
    interface GlobalComponents {
        VsTableViewer: typeof VsTableViewer;
    }
}

export interface VsTableViewerRef extends ComponentPublicInstance<typeof VsTableViewer> {}

export interface VsTableViewerStyleSet extends CSSProperties {}
