import { createApp } from 'vue';
import { createVlossom, VlossomComponents } from 'vlossom';
import 'vlossom/styles';
import App from './App.vue';

createApp(App)
    .use(createVlossom({ components: VlossomComponents }))
    .mount('#app');
