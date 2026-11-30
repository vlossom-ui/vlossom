/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { visualizer } from 'rollup-plugin-visualizer';
import dts from 'unplugin-dts/vite';
import { commonConfig } from './vite.config.common.ts';

export default defineConfig({
    ...commonConfig,
    plugins: [
        ...commonConfig.plugins,
        dts({
            tsconfigPath: './tsconfig.app.json',
            insertTypesEntry: true,
        }),
        visualizer({
            filename: 'visualizer-vlossom.html',
        }),
        {
            name: 'generate-styles-dts',
            closeBundle() {
                writeFileSync('dist/vlossom-styles.d.ts', 'export {};\n');
            },
        },
    ],
    build: {
        lib: {
            entry: fileURLToPath(new URL('./src/main.ts', import.meta.url)),
            name: 'Vlossom',
            fileName: (format) => `vlossom.${format}.js`,
        },
        rollupOptions: {
            external: ['vue'],
            output: [
                {
                    format: 'es',
                    // 사용처 번들러가 sideEffects 기반으로 모듈 단위 tree shaking을 하려면 파일 단위 출력이 필요함
                    preserveModules: true,
                    preserveModulesRoot: 'src',
                    entryFileNames: (chunk) => (chunk.name === 'main' ? 'vlossom.es.js' : 'es/[name].js'),
                },
                {
                    format: 'umd',
                    name: 'Vlossom',
                    entryFileNames: 'vlossom.umd.js',
                    globals: {
                        vue: 'Vue',
                    },
                },
            ],
        },
    },
    test: {
        environment: 'jsdom',
        pool: 'vmThreads',
        root: fileURLToPath(new URL('./', import.meta.url)),
        setupFiles: ['src/test/test-setup.ts'],
        include: ['src/**/*.test.ts'],
        alias: {
            /**
             * [NOTE]
             * sortablejs = legacy / iife / commonjs / umd
             * so, we need to replace sortablejs with a mock "globally"
             *
             * → Import from @/declaration or @/components
             * → src/components/index.ts
             * → export { default as VsTable } from './vs-table/VsTable.vue'
             * → In constants.ts, import type { Options } from 'sortablejs'
             * → Loads sortablejs module
             * → sortablejs immediately runs navigator.userAgent.match() 💥
             *
             */
            sortablejs: fileURLToPath(new URL('./src/test/__mocks__/sortablejs.ts', import.meta.url)),
        },
    },
});
