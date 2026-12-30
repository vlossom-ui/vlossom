import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

import { defineConfig, type PluginOption } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import vueDevTools from 'vite-plugin-vue-devtools';
import dts from 'unplugin-dts/vite';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const esExternals: string[] = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)];

const esPlugins: PluginOption[] = [
    dts({ tsconfigPath: './tsconfig.app.json', entryRoot: 'src' }),
    {
        // TypeScript가 '@vlossom/table-viewer/styles' import를 해석하려면 타입 파일이 필요하다
        name: 'generate-styles-dts',
        apply: 'build',
        closeBundle() {
            writeFileSync(new URL('./dist/vlossom-table-viewer-styles.d.ts', import.meta.url), 'export {};\n');
        },
    },
];

// 사용처가 의존성을 dedupe하고 보안 패치를 받을 수 있도록 모두 external로 둔다
const esRolldownOptions = {
    external: (id: string) => esExternals.some((dep) => id === dep || id.startsWith(`${dep}/`)),
};

// UMD는 CDN에서 쓰이므로 vue와 vlossom 외 의존성을 모두 포함한다
const umdRolldownOptions = {
    external: ['vlossom', 'vue'],
    output: {
        globals: { vlossom: 'Vlossom', vue: 'Vue' },
    },
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
    const isUmd = mode === 'umd';

    return {
        plugins: [vue(), tailwindcss(), vueDevTools(), ...(isUmd ? [] : esPlugins)],
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url)),
            },
        },
        build: {
            emptyOutDir: !isUmd,
            lib: {
                entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
                name: 'VlossomTableViewer',
                formats: isUmd ? ['umd'] : ['es'],
                fileName: (format) => `vlossom-table-viewer.${format === 'umd' ? 'umd.cjs' : 'es.js'}`,
                cssFileName: 'vlossom-table-viewer',
            },
            rolldownOptions: isUmd ? umdRolldownOptions : esRolldownOptions,
        },
    };
});
