<template>
    <div class="vs-image" ref="vsImageRef" :style="{ ...styleSetVariables, ...componentInlineStyle }">
        <vs-skeleton v-if="isLoading && !noSkeleton" :style-set="componentStyleSet.$skeleton">
            <slot name="skeleton" />
        </vs-skeleton>
        <img
            v-if="computedSrc"
            :class="['vs-image-tag', { 'vs-hidden': isLoading || isNoImage }]"
            :src="computedSrc"
            :alt
            :style="componentStyleSet.$image"
            @load.stop="onImageLoad"
            @error.stop="onImageError"
        />
        <div v-if="isNoImage" class="vs-image-fallback">
            <slot name="fallback">
                <ImageOffIcon class="vs-image-fallback-icon" />
            </slot>
        </div>
    </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref, toRefs, useTemplateRef, watch } from 'vue';
import type { ComputedRef, TemplateRef } from 'vue';
import { useIntersectionObserver } from '@vueuse/core';
import { useStyleSet } from '@/composables';
import { VsComponent } from '@/declaration';
import { getStyleSetProps } from '@/props';
import { objectUtil, stringUtil } from '@/utils';
import type { VsImageStyleSet } from './types';

import { ImageOffIcon } from '@lucide/vue';
import VsSkeleton from '@/components/vs-skeleton/VsSkeleton.vue';

const componentName = VsComponent.VsImage;
const LAZY_ROOT_MARGIN = '200px';
export default defineComponent({
    name: componentName,
    components: { VsSkeleton, ImageOffIcon },
    props: {
        ...getStyleSetProps<VsImageStyleSet>(),
        alt: { type: String, default: '' },
        fallback: { type: String, default: '' },
        height: { type: [String, Number] },
        lazy: { type: Boolean, default: false },
        noSkeleton: { type: Boolean, default: false },
        src: { type: String, required: true, default: '' },
        width: { type: [String, Number] },
    },
    emits: ['error'],
    setup(props, { emit }) {
        const { styleSet, src, fallback, lazy, width, height } = toRefs(props);

        const vsImageRef: TemplateRef<HTMLElement> = useTemplateRef('vsImageRef');

        // an empty src (including null/undefined) is treated as "no image", not as a load failure
        const isFallback = ref(!src.value && !!fallback.value);
        const isNoImage = ref(!src.value && !fallback.value);
        const isLoading = ref(!isNoImage.value);
        const isLoaded = ref(!lazy.value);

        const baseStyleSet: ComputedRef<VsImageStyleSet> = computed(() => ({}));
        const additionalStyleSet: ComputedRef<Partial<VsImageStyleSet>> = computed(() => {
            return objectUtil.shake({
                width: width.value === undefined ? undefined : stringUtil.toStringSize(width.value),
                height: height.value === undefined ? undefined : stringUtil.toStringSize(height.value),
            });
        });

        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsImageStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
            additionalStyleSet,
        );

        const computedSrc: ComputedRef<string> = computed(() => {
            if (!isLoaded.value) {
                return '';
            }
            if (isFallback.value) {
                return fallback.value;
            }

            return src.value || '';
        });

        function onImageLoad() {
            isLoading.value = false;
        }

        function onImageError() {
            emit('error');
            isLoading.value = false;

            if (fallback.value && !isFallback.value) {
                isFallback.value = true;
                return;
            }

            isNoImage.value = true;
        }

        watch([src, fallback], () => {
            isFallback.value = !src.value && !!fallback.value;
            isNoImage.value = !src.value && !fallback.value;
            if (isNoImage.value) {
                isLoading.value = false;
            }
        });

        if (lazy.value) {
            // Use Intersection Observer for Lazy Load
            const { pause } = useIntersectionObserver(
                vsImageRef,
                (entries) => {
                    if (entries.some((entry) => entry.isIntersecting)) {
                        isLoaded.value = true;
                        pause();
                    }
                },
                { rootMargin: LAZY_ROOT_MARGIN },
            );

            // window is only available after mount (SSR)
            onMounted(() => {
                if (!('IntersectionObserver' in window)) {
                    isLoaded.value = true;
                }
            });
        }

        return {
            componentStyleSet,
            styleSetVariables,
            componentInlineStyle,
            computedSrc,
            vsImageRef,
            isLoading,
            isNoImage,
            onImageLoad,
            onImageError,
        };
    },
});
</script>

<style src="./VsImage.css" />
