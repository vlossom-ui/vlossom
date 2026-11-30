/// <reference types="vitest/config" />
import { defineConfig, type PluginOption } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { visualizer } from 'rollup-plugin-visualizer';
import dts from 'unplugin-dts/vite';
import { commonConfig } from './vite.config.common.ts';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const esExternals: string[] = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)];

const esPlugins: PluginOption[] = [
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
];

const esRolldownOptions = {
    // 사용처가 의존성을 dedupe하고 보안 패치를 받을 수 있도록 external로 둔다
    external: (id: string) => esExternals.some((dep) => id === dep || id.startsWith(`${dep}/`)),
    output: {
        // 사용처 번들러가 sideEffects 기반으로 모듈 단위 tree shaking을 하려면 파일 단위 출력이 필요함
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: (chunk: { name: string }) => (chunk.name === 'main' ? 'vlossom.es.js' : 'es/[name].js'),
    },
};

// UMD는 CDN에서 단독으로 쓰이므로 vue 외 의존성을 모두 포함한다
const umdRolldownOptions = {
    external: ['vue'],
    output: {
        globals: {
            vue: 'Vue',
        },
    },
};

export default defineConfig(({ mode }) => {
    const isUmd = mode === 'umd';

    return {
        ...commonConfig,
        plugins: [...commonConfig.plugins, ...(isUmd ? [] : esPlugins)],
        build: {
            emptyOutDir: !isUmd,
            lib: {
                entry: fileURLToPath(new URL('./src/main.ts', import.meta.url)),
                name: 'Vlossom',
                formats: isUmd ? ['umd'] : ['es'],
                fileName: (format) => `vlossom.${format}.js`,
            },
            rolldownOptions: isUmd ? umdRolldownOptions : esRolldownOptions,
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
                // 패키지 진입점(UMD)은 Node require로 sortablejs를 불러 위 mock을 우회하므로, 테스트에서는 ESM 소스를 쓴다
                vuedraggable: 'vuedraggable/src/vuedraggable.js',
            },
        },
    };
});
