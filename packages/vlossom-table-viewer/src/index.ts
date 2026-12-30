import type { App, Plugin } from 'vue';
import VsTableViewer from './components/vs-table-viewer/VsTableViewer.vue';
import './styles/index.css';

export type * from './components/vs-table-viewer/types';

export { ValueElement } from './components/vs-table-viewer/constants';
export { VsTableViewer };

export function createVsTableViewer(): Plugin {
    return {
        install(app: App) {
            app.component('VsTableViewer', VsTableViewer);
        },
    };
}
