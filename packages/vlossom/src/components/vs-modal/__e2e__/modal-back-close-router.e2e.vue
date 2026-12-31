<template>
    <main>
        <p data-testid="guard-count">{{ guardCount }}</p>
        <router-view />
        <vs-button v-for="(run, name) in scenarios" :key="name" :data-testid="name" @click="run">{{ name }}</vs-button>
        <vs-modal v-model="isOpen" :back-close>
            <div data-testid="modal">
                <vs-button data-testid="close-and-push" @click="closeAndPush('/next')">close and push</vs-button>
                <vs-button data-testid="close-and-push-lazy" @click="closeAndPush('/lazy')">
                    close and push lazy
                </vs-button>
                <vs-button data-testid="toggle-back-close" @click="backClose = !backClose">toggle</vs-button>
            </div>
        </vs-modal>
    </main>
</template>

<script lang="ts">
import { defineComponent, getCurrentInstance, h, ref, type Ref } from 'vue';
import { createRouter, createWebHashHistory } from 'vue-router';
import { useVlossom } from '@/framework';

const createPage = (name: string) => ({ render: () => h('h1', { 'data-testid': 'page' }, name) });

export default defineComponent({
    name: 'ModalBackCloseRouterE2E',
    setup() {
        const $vs = useVlossom();
        const guardCount: Ref<number> = ref(0);
        const isOpen: Ref<boolean> = ref(false);
        const backClose: Ref<boolean> = ref(true);

        const router = createRouter({
            history: createWebHashHistory(),
            routes: [
                { path: '/', component: createPage('home') },
                { path: '/form', component: createPage('form') },
                { path: '/next', component: createPage('next') },
                {
                    path: '/lazy',
                    component: () =>
                        new Promise<ReturnType<typeof createPage>>((resolve) => {
                            setTimeout(() => resolve(createPage('lazy')), 200);
                        }),
                },
                {
                    path: '/guarded',
                    component: createPage('guarded'),
                    beforeEnter: () => $vs.confirm.open('Enter?', { backClose: true }),
                },
            ],
        });
        router.beforeEach(() => {
            guardCount.value++;
        });
        getCurrentInstance()?.appContext.app.use(router);

        async function confirmThen(move: () => unknown): Promise<void> {
            if (await $vs.confirm.open('Move?', { backClose: true })) {
                move();
            }
        }

        function closeAndPush(path: string): void {
            isOpen.value = false;
            router.push(path);
        }

        const scenarios: Record<string, () => unknown> = {
            'go-form': () => router.push('/form'),
            'confirm-push': () => confirmThen(() => router.push('/next')),
            'confirm-replace': () => confirmThen(() => router.replace('/next')),
            'confirm-lazy': () => confirmThen(() => router.push('/lazy')),
            'enter-guarded': () => router.push('/guarded'),
            'open-alert': () => $vs.alert.open('Alert', { backClose: true }),
            'open-modal': () => {
                backClose.value = true;
                isOpen.value = true;
            },
            'open-modal-without-back': () => {
                backClose.value = false;
                isOpen.value = true;
            },
        };

        return { backClose, closeAndPush, guardCount, isOpen, scenarios };
    },
});
</script>
