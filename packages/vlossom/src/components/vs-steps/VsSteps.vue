<template>
    <vs-responsive
        :class="['vs-steps', colorSchemeClass, { 'vs-vertical': vertical }]"
        :style="{ ...styleSetVariables, ...componentInlineStyle }"
        :width
        :grid
    >
        <div class="vs-step-line" :style="trackStyleSet">
            <div class="vs-step-progress" :style="progressStyleSet" />
        </div>
        <ul
            :class="['vs-steps-list', { 'vs-steps-no-label': noLabel }]"
            :style="componentStyleSet.$steps"
        >
            <li
                v-for="(step, index) in steps"
                :key="step"
                ref="stepRefs"
                class="vs-step-item"
                :class="[
                    {
                        'vs-previous': isPrevious(index),
                        'vs-step-disabled': isDisabled(index),
                        'vs-selected': isSelected(index),
                    },
                ]"
                :aria-current="isSelected(index) ? 'step' : undefined"
                :aria-disabled="isDisabled(index) || undefined"
                :tabindex="isSelected(index) ? 0 : -1"
                @click.stop="selectStep(index)"
                @keydown="(e) => handleKeydown(e, vertical)"
            >
                <div class="vs-step-num" :style="getStepStyleSet(index)">
                    <slot
                        name="step"
                        :step
                        :index
                        :is-selected="isSelected(index)"
                        :is-previous="isPrevious(index)"
                        :is-disabled="isDisabled(index)"
                    >
                        {{ index + 1 }}
                    </slot>
                </div>
                <div v-if="!noLabel" class="vs-step-label" :style="getLabelStyleSet(index)">
                    <slot
                        name="label"
                        :step
                        :index
                        :is-selected="isSelected(index)"
                        :is-previous="isPrevious(index)"
                        :is-disabled="isDisabled(index)"
                    >
                        {{ step }}
                    </slot>
                </div>
            </li>
        </ul>
    </vs-responsive>
</template>

<script lang="ts">
import { computed, defineComponent, toRefs, useTemplateRef, watch } from 'vue';
import type { ComputedRef, CSSProperties, PropType, TemplateRef } from 'vue';
import { useColorScheme, useStyleSet, useIndexSelector } from '@/composables';
import { useIndexModelSync } from '@/composables/list-index-selector/index-model-sync-composable';
import { getResponsiveProps, getColorSchemeProps, getStyleSetProps } from '@/props';
import { VsComponent } from '@/declaration';
import { objectUtil, stringUtil } from '@/utils';
import type { VsStepsStyleSet } from './types';

import VsResponsive from '@/components/vs-responsive/VsResponsive.vue';

const componentName = VsComponent.VsSteps;
export default defineComponent({
    name: componentName,
    components: { VsResponsive },
    props: {
        ...getResponsiveProps(),
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsStepsStyleSet>(),
        disabled: {
            type: [Boolean, Function] as PropType<boolean | ((step: string, index: number) => boolean)>,
            default: false,
        },
        height: { type: [String, Number] },
        noLabel: { type: Boolean, default: false },
        steps: {
            type: Array as PropType<string[]>,
            default: () => [],
        },
        vertical: { type: Boolean, default: false },

        // v-model
        modelValue: { type: Number, default: 0 },
    },
    emits: ['update:modelValue', 'change'],
    setup(props, { emit }) {
        const { colorScheme, styleSet, height, disabled, steps, modelValue, vertical } = toRefs(props);
        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const stepRefs: TemplateRef<HTMLElement[]> = useTemplateRef('stepRefs');

        const baseStyleSet: ComputedRef<VsStepsStyleSet> = computed(() => ({}));

        const additionalStyleSet: ComputedRef<Partial<VsStepsStyleSet>> = computed(() => {
            return objectUtil.shake({
                height: height.value === undefined ? undefined : stringUtil.toStringSize(height.value),
            });
        });

        const { componentStyleSet, styleSetVariables, componentInlineStyle } = useStyleSet<VsStepsStyleSet>(
            componentName,
            styleSet,
            baseStyleSet,
            additionalStyleSet,
        );

        const gapCount = computed(() => steps.value.length - 1);

        const {
            selectedIndex,
            isSelected,
            isDisabled,
            isPrevious,
            selectIndex: selectStep,
            syncIndex,
            handleKeydown,
        } = useIndexSelector(steps, disabled);

        const trackStyleSet: ComputedRef<CSSProperties> = computed(() => {
            const { $active, ...base } = componentStyleSet.value.$progress ?? {};
            return base;
        });

        const progressStyleSet: ComputedRef<CSSProperties> = computed(() => {
            const dimensionKey = vertical.value ? 'height' : 'width';
            if (gapCount.value <= 0) {
                return { [dimensionKey]: '0%' };
            }

            const percentage = Math.min(Math.max((selectedIndex.value / gapCount.value) * 100, 0), 100);
            return {
                ...componentStyleSet.value.$progress?.$active,
                [dimensionKey]: `${percentage}%`,
            };
        });

        function getStepStyleSet(index: number): CSSProperties {
            const { $completed = {}, $active = {}, ...base } = componentStyleSet.value.$step ?? {};
            if (isPrevious(index)) {
                return objectUtil.assign(base, $completed);
            }
            if (isSelected(index)) {
                return objectUtil.assign(base, $active);
            }
            return base;
        }

        function getLabelStyleSet(index: number): CSSProperties {
            const { $completed = {}, $active = {}, ...base } = componentStyleSet.value.$label ?? {};
            if (isPrevious(index)) {
                return objectUtil.assign(base, $completed);
            }
            if (isSelected(index)) {
                return objectUtil.assign(base, $active);
            }
            return base;
        }

        watch(selectedIndex, (index: number) => {
            stepRefs.value?.[index]?.focus();
        });

        useIndexModelSync(modelValue, selectedIndex, syncIndex, (index: number) => {
            emit('update:modelValue', index);
            emit('change', index);
        });

        return {
            // Style
            colorSchemeClass,
            componentStyleSet,
            styleSetVariables,
            componentInlineStyle,
            trackStyleSet,
            progressStyleSet,
            getStepStyleSet,
            getLabelStyleSet,

            // Selection State
            selectedIndex,
            isPrevious,
            isSelected,
            isDisabled,

            // Actions
            selectStep,
            handleKeydown,

            // Refs
            stepRefs,
        };
    },
});
</script>

<style src="./VsSteps.css" />
