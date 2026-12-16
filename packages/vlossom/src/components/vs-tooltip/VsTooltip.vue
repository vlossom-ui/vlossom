<template>
    <component
        :is="tag"
        v-if="!target"
        :class="['vs-tooltip-trigger', triggerClass]"
        :style="componentStyleSet.$trigger"
    >
        <slot />
    </component>
    <vs-floating
        v-model="computedShow"
        :target="effectiveTarget"
        :placement
        :align
        :margin
        :no-animation
        :disabled
        :enter-delay
        :leave-delay
    >
        <template #default="{ placement: computedPlacement }">
            <div
                :id="tooltipId"
                role="tooltip"
                :class="['vs-tooltip', colorSchemeClass, `vs-placement-${computedPlacement}`, `vs-align-${align}`]"
                :style="styleSetVariables"
                @mouseenter.stop="onTooltipEnter"
                @mouseleave.stop="onTooltipLeave"
            >
                <div class="vs-tooltip-contents" :style="componentStyleSet.$tooltip">
                    <slot name="tooltip" />
                </div>
            </div>
        </template>
    </vs-floating>
</template>

<script lang="ts">
import {
    defineComponent,
    toRefs,
    ref,
    computed,
    watch,
    onMounted,
    onBeforeUnmount,
    useId,
    type ComputedRef,
    type WritableComputedRef,
} from 'vue';
import { useColorScheme, useStyleSet, useOverlayCallback } from '@/composables';
import { VsComponent, type OverlayCallbacks } from '@/declaration';
import { getColorSchemeProps, getStyleSetProps, getFloatingProps } from '@/props';
import type { VsTooltipStyleSet } from './types';

import VsFloating from '@/components/vs-floating/VsFloating.vue';

const componentName = VsComponent.VsTooltip;
export default defineComponent({
    name: componentName,
    components: { VsFloating },
    props: {
        ...getColorSchemeProps(),
        ...getStyleSetProps<VsTooltipStyleSet>(),
        ...getFloatingProps({ placement: 'top', align: 'center', margin: 10 }),
        target: { type: String, default: '' },
        tag: { type: String, default: 'span' },
        clickable: { type: Boolean, default: false },
        contentsHover: { type: Boolean, default: false },
        escClose: { type: Boolean, default: true },
    },
    setup(props) {
        const { colorScheme, styleSet, target, clickable, contentsHover, escClose } = toRefs(props);

        const id = ref(useId());
        const triggerClass = computed(() => `vs-tooltip-trigger-${id.value}`);
        const effectiveTarget = computed(() => target.value || `.${triggerClass.value}`);
        const tooltipId = computed(() => `${id.value}-tooltip`);
        const triggerOver = ref(false);
        const tooltipOver = ref(false);
        const isMovingOut = ref(false);
        const isClickOpened = ref(false);

        const { colorSchemeClass } = useColorScheme(componentName, colorScheme);

        const { componentStyleSet, styleSetVariables } = useStyleSet<VsTooltipStyleSet>(componentName, styleSet);

        const computedShow: WritableComputedRef<boolean> = computed({
            get() {
                // 1. basic tooltip
                if (!clickable.value && !contentsHover.value) {
                    return triggerOver.value;
                }

                // 2. clickable only
                if (clickable.value && !contentsHover.value) {
                    return triggerOver.value && isClickOpened.value;
                }

                // 3. contentsHover only
                if (!clickable.value && contentsHover.value) {
                    return triggerOver.value || tooltipOver.value || isMovingOut.value;
                }

                // 4. clickable and contentsHover
                if (clickable.value && contentsHover.value) {
                    return (triggerOver.value || tooltipOver.value || isMovingOut.value) && isClickOpened.value;
                }

                return false;
            },
            set(value: boolean) {
                if (value) {
                    activate();
                } else {
                    deactivate();
                    tooltipOver.value = false;
                }
            },
        });

        const computedCallbacks: ComputedRef<OverlayCallbacks> = computed(() => {
            if (!escClose.value) {
                return {} as OverlayCallbacks;
            }
            return {
                'key-Escape': (event: KeyboardEvent) => {
                    event.preventDefault();
                    event.stopPropagation();

                    if (clickable.value) {
                        isClickOpened.value = false;
                    } else {
                        tooltipOver.value = false;
                        triggerOver.value = false;
                    }

                    deactivate();
                },
            };
        });

        const { activate, deactivate } = useOverlayCallback(id, computedCallbacks);

        // 툴팁이 보일 때만 존재하므로 그동안만 target이 툴팁을 설명하도록 연결한다
        function syncDescribedBy(show: boolean) {
            const targetElement = document.querySelector(effectiveTarget.value);
            if (show) {
                targetElement?.setAttribute('aria-describedby', tooltipId.value);
            } else if (targetElement?.getAttribute('aria-describedby') === tooltipId.value) {
                targetElement.removeAttribute('aria-describedby');
            }
        }

        watch(computedShow, (show) => {
            syncDescribedBy(show);
            if (show) {
                activate();
            } else {
                deactivate();
                tooltipOver.value = false;
            }
        });

        watch(isMovingOut, () => {
            if (isMovingOut.value) {
                setTimeout(() => {
                    isMovingOut.value = false;
                }, 100);
            }
        });

        watch([triggerOver, tooltipOver, isMovingOut], () => {
            if (!triggerOver.value && !tooltipOver.value && !isMovingOut.value) {
                isClickOpened.value = false;
            }
        });

        function onTriggerEnter() {
            triggerOver.value = true;
        }

        function onTriggerLeave() {
            if (contentsHover.value) {
                isMovingOut.value = true;
            }
            triggerOver.value = false;
        }

        function onTriggerClick() {
            if (!clickable.value) {
                return;
            }

            isClickOpened.value = !isClickOpened.value;
        }

        function onTooltipEnter() {
            tooltipOver.value = true;
        }

        function onTooltipLeave() {
            if (contentsHover.value) {
                isMovingOut.value = true;
            }
            tooltipOver.value = false;
        }

        function addTargetEventListeners() {
            const targetElement = document.querySelector(effectiveTarget.value);
            if (!targetElement) {
                return;
            }

            targetElement.addEventListener('mouseenter', onTriggerEnter);
            targetElement.addEventListener('mouseleave', onTriggerLeave);
            targetElement.addEventListener('click', onTriggerClick);
            targetElement.addEventListener('focusin', onTriggerEnter);
            targetElement.addEventListener('focusout', onTriggerLeave);
        }

        function removeTargetEventListeners() {
            const targetElement = document.querySelector(effectiveTarget.value);
            if (!targetElement) {
                return;
            }

            targetElement.removeEventListener('mouseenter', onTriggerEnter);
            targetElement.removeEventListener('mouseleave', onTriggerLeave);
            targetElement.removeEventListener('click', onTriggerClick);
            targetElement.removeEventListener('focusin', onTriggerEnter);
            targetElement.removeEventListener('focusout', onTriggerLeave);
        }

        onMounted(() => {
            addTargetEventListeners();
        });

        onBeforeUnmount(() => {
            removeTargetEventListeners();
        });

        return {
            tooltipId,
            colorSchemeClass,
            styleSetVariables,
            componentStyleSet,
            computedShow,
            triggerClass,
            effectiveTarget,
            onTooltipEnter,
            onTooltipLeave,
        };
    },
});
</script>

<style src="./VsTooltip.css" />
