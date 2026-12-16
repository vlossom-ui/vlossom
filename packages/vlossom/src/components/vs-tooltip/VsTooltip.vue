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

        let boundTarget: Element | null = null;
        let targetObserver: MutationObserver | null = null;

        function bindTarget(element: Element) {
            boundTarget = element;
            element.addEventListener('mouseenter', onTriggerEnter);
            element.addEventListener('mouseleave', onTriggerLeave);
            element.addEventListener('click', onTriggerClick);
            element.addEventListener('focusin', onTriggerEnter);
            element.addEventListener('focusout', onTriggerLeave);
        }

        function unbindTarget() {
            targetObserver?.disconnect();
            targetObserver = null;
            if (!boundTarget) {
                return;
            }
            boundTarget.removeEventListener('mouseenter', onTriggerEnter);
            boundTarget.removeEventListener('mouseleave', onTriggerLeave);
            boundTarget.removeEventListener('click', onTriggerClick);
            boundTarget.removeEventListener('focusin', onTriggerEnter);
            boundTarget.removeEventListener('focusout', onTriggerLeave);
            boundTarget = null;
        }

        // target 선택자가 바뀌거나 target이 툴팁보다 늦게 렌더되어도 리스너가 실제 요소에 붙도록 다시 찾는다
        function syncTarget() {
            unbindTarget();
            const element = document.querySelector(effectiveTarget.value);
            if (element) {
                bindTarget(element);
                return;
            }
            targetObserver = new MutationObserver(() => {
                const found = document.querySelector(effectiveTarget.value);
                if (found) {
                    unbindTarget();
                    bindTarget(found);
                }
            });
            targetObserver.observe(document.body, { childList: true, subtree: true });
        }

        onMounted(syncTarget);
        watch(effectiveTarget, syncTarget, { flush: 'post' });
        onBeforeUnmount(unbindTarget);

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
