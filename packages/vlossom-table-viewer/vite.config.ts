import { writeFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import vueDevTools from 'vite-plugin-vue-devtools';
import dts from 'unplugin-dts/vite';

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        vue(),
        tailwindcss(),
        vueDevTools(),
        dts({ tsconfigPath: './tsconfig.app.json', entryRoot: 'src' }),
        {
            // TypeScript가 'vlossom-table-viewer/styles' import를 해석하려면 타입 파일이 필요하다
            name: 'generate-styles-dts',
            apply: 'build',
            closeBundle() {
                writeFileSync(new URL('./dist/vlossom-table-viewer-styles.d.ts', import.meta.url), 'export {};\n');
            },
        },
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    build: {
        lib: {
            entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
            name: 'VlossomTableViewer',
            formats: ['es', 'umd'],
            fileName: (format) => `vlossom-table-viewer.${format === 'umd' ? 'umd.cjs' : 'es.js'}`,
            cssFileName: 'vlossom-table-viewer',
        },
        rolldownOptions: {
            external: ['vue'],
            output: {
                globals: { vue: 'Vue' },
            },
        },
    },
});
