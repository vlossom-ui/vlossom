import type { App, Plugin } from 'vue';
import VsTableViewer from './components/vs-table-viewer/VsTableViewer.vue';
import './styles/index.css';

export * from './composables';
export * from './utils';

export type * from './components/vs-table-viewer/types';
export * from './components/vs-table-viewer/constants';
export { VsTableViewer };
export { default as VsTableViewerCopyButton } from './components/vs-table-viewer/VsTableViewerCopyButton.vue';
export { default as VsTableViewerNode } from './components/vs-table-viewer/VsTableViewerNode.vue';
export { default as VsTableViewerOpenStep } from './components/vs-table-viewer/VsTableViewerOpenStep.vue';

export function createVsTableViewer(): Plugin {
    return {
        install(app: App) {
            app.component('VsTableViewer', VsTableViewer);
        },
    };
}
