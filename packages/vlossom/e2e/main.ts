import { createApp } from 'vue';
import { createVlossom } from '@/framework';
import { VlossomComponents } from '@/components/component-map';
import '@/styles/index.css';
import '@/styles/index.scss';
import { loadE2eFixture } from './fixture-loader';

createApp(await loadE2eFixture())
    .use(
        createVlossom({
            components: VlossomComponents,
        }),
    )
    .mount('#app');
