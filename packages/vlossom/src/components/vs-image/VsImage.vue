<template>
    <div class="vs-image" :style="{ ...styleSetVariables, ...componentInlineStyle }">
        <vs-skeleton v-if="isLoading && !noSkeleton" :style-set="componentStyleSet.$skeleton">
            <slot name="skeleton" />
        </vs-skeleton>
        <img
            :class="['vs-image-tag', { 'vs-hidden': isLoading || isNoImage }]"
            :src="computedSrc"
            :loading="lazy ? 'lazy' : 'eager'"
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
import { type ComputedRef, computed, defineComponent, ref, toRefs, watch } from 'vue';
import { useStyleSet } from '@/composables';
import { VsComponent } from '@/declaration';
import { getStyleSetProps } from '@/props';
import { objectUtil, stringUtil } from '@/utils';

import { ImageOffIcon } from '@lucide/vue';
import VsSkeleton from '@/components/vs-skeleton/VsSkeleton.vue';

import type { VsImageStyleSet } from './types';

const componentName = VsComponent.VsImage;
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
        const { styleSet, src, fallback, width, height } = toRefs(props);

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

        const isLoading = ref(src.value !== '');
        const isFallback = ref(false);
        const isNoImage = ref(src.value === '');

        const computedSrc: ComputedRef<string> = computed(() => {
            if (isFallback.value) {
                return fallback.value;
            }

            return src.value;
        });

        watch([src, fallback], () => {
            isFallback.value = false;
            if (!src.value) {
                isLoading.value = false;
                isNoImage.value = true;
            } else {
                isNoImage.value = false;
            }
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

        return {
            componentStyleSet,
            styleSetVariables,
            componentInlineStyle,
            computedSrc,
            isLoading,
            isNoImage,
            onImageLoad,
            onImageError,
        };
    },
});
</script>

<style src="./VsImage.css" />
