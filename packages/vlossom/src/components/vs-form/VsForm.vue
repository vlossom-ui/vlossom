<template>
    <vs-grid class="vs-form" tag="form" :grid-size :column-gap :row-gap @submit="onSubmit" @reset="onReset">
        <slot />
    </vs-grid>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, provide, shallowReactive, toRefs } from 'vue';
import { useStatusEmit } from '@/composables/input/input-status-emit-composable';
import { FORM_CONTEXT_KEY, type FormField, VsComponent } from '@/declaration';
import { getGridProps } from '@/props';

import VsGrid from '@/components/vs-grid/VsGrid.vue';

const componentName = VsComponent.VsForm;
export default defineComponent({
    name: componentName,
    components: { VsGrid },
    props: {
        ...getGridProps(),
        disabled: { type: Boolean, default: false },
        nativeSubmit: { type: Boolean, default: false },
        readonly: { type: Boolean, default: false },

        // v-model
        changed: { type: Boolean, default: false },
        valid: { type: Boolean, default: false },
    },
    emits: ['update:changed', 'update:valid', 'error', 'submit'],
    // expose: ['validate', 'clear', 'reset'],
    setup(props, { emit }) {
        const { disabled, nativeSubmit, readonly } = toRefs(props);

        // 필드의 ref가 unwrap되지 않도록 shallow로 둔다
        const fields = shallowReactive(new Set<FormField>());

        function register(field: FormField) {
            fields.add(field);
            return () => {
                fields.delete(field);
            };
        }
        provide(FORM_CONTEXT_KEY, { disabled, readonly, register });

        const valid = computed(() => [...fields].every((field) => field.valid.value));
        const changed = computed(() => [...fields].some((field) => field.changed.value));

        const emitStatus = useStatusEmit(emit, valid, changed);
        onMounted(emitStatus);

        async function validate() {
            const targets = [...fields];
            const results = await Promise.all(targets.map((field) => field.validate()));
            const invalidIds = targets.filter((_, index) => !results[index]).map((field) => field.id.value);
            if (invalidIds.length > 0) {
                // on error callback with invalid ids
                emit('error', invalidIds);
            }

            return invalidIds.length === 0;
        }

        function clear() {
            [...fields].forEach((field) => field.clear());
        }

        function reset() {
            [...fields].forEach((field) => field.reset());
        }

        let isValidating = false;
        let isResubmitting = false;

        async function onSubmit(event: SubmitEvent) {
            if (isResubmitting) {
                emit('submit', event);
                return;
            }

            // async rule 결과를 동기로 알 수 없어서 일단 막고, 통과하면 다시 제출한다
            event.preventDefault();
            if (isValidating) {
                return;
            }

            const form = event.currentTarget as HTMLFormElement;
            const isNative = nativeSubmit.value;
            isValidating = true;
            try {
                if (!(await validate())) {
                    return;
                }
                if (!isNative) {
                    emit('submit', event);
                    return;
                }
                // 브라우저는 submit 이벤트를 처리하는 동안(이어지는 microtask 포함)의 requestSubmit을 무시한다
                await new Promise((resolve) => setTimeout(resolve));
            } finally {
                isValidating = false;
            }

            isResubmitting = true;
            try {
                // form.submit()과 달리 submitter의 name/value/formaction이 유지된다
                form.requestSubmit(event.submitter);
            } finally {
                isResubmitting = false;
            }
        }

        function onReset(event: Event) {
            // native reset은 DOM 기본값으로 되돌려서 input의 값과 어긋난다
            event.preventDefault();
            reset();
        }

        return {
            validate,
            clear,
            reset,
            onSubmit,
            onReset,
        };
    },
});
</script>

<style src="./VsForm.css" />
