import { h, nextTick, ref, type Component, type Ref } from 'vue';
import { afterEach, beforeEach } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';

export type RecordedEvent = [string, ...unknown[]];

const EVENTS = ['update:modelValue', 'change', 'update:valid', 'update:changed', 'clear'] as const;

function toListenerName(event: string) {
    return `on${event[0].toUpperCase()}${event.slice(1)}`;
}

// wrapper.emitted()는 이벤트별로 따로 모아 이벤트 간 순서를 잃는다
export function createEventRecorder(onModelValue: (value: unknown) => unknown) {
    const events: RecordedEvent[] = [];
    const listeners: Record<string, (...args: unknown[]) => void> = {};
    EVENTS.forEach((event) => {
        listeners[toListenerName(event)] = (...args) => {
            // 같은 배열 참조가 나중에 바뀌어도 emit 시점의 값을 남긴다
            events.push([event, ...args.map((arg) => (Array.isArray(arg) ? [...arg] : arg))]);
            if (event === 'update:modelValue') {
                onModelValue(args[0]);
            }
        };
    });

    function take(): RecordedEvent[] {
        return events.splice(0);
    }

    // mount 시 update:valid와 정규화 이벤트의 상대 순서는 보장하지 않는다
    function takeWithoutValid(): RecordedEvent[] {
        return take().filter(([name]) => name !== 'update:valid');
    }

    return { listeners, take, takeWithoutValid };
}

export type EventRecorder = ReturnType<typeof createEventRecorder>;

// File은 own key가 없어 toEqual이 서로 다른 파일도 같다고 판정하므로 이름으로 바꿔 비교한다
export function takeWithFileNames(recorder: EventRecorder) {
    return recorder
        .take()
        .map(([name, ...args]) => [
            name,
            ...args.map((arg) => (Array.isArray(arg) ? arg.map((file: File) => file.name) : arg)),
        ]);
}

export function mountWithRecorder(component: Component, props: Record<string, unknown>) {
    // mount 중에 emit되는 시점에는 wrapper가 아직 없어서 한 tick 미룬다
    const recorder = createEventRecorder((value) => nextTick(() => wrapper.setProps({ modelValue: value })));
    const wrapper: VueWrapper<any> = mount(component, { props: { ...props, ...recorder.listeners } });
    return { wrapper, recorder };
}

// setProps는 항상 새 값을 내려보내므로, 부모가 배열을 직접 변경하는 경우는 부모의 ref로만 재현된다
export function mountWithArrayModel<T>(component: Component, props: Record<string, unknown>) {
    const model = ref([]) as Ref<T[]>;
    const recorder = createEventRecorder((value) => (model.value = value as T[]));
    const parent = mount({
        setup: () => () => h(component, { ...props, modelValue: model.value, ...recorder.listeners }),
    });
    const wrapper = parent.findComponent(component) as VueWrapper<any>;
    return { wrapper, model, recorder };
}

// modelValue watcher와 async rule이 섞여 있어 한 번의 nextTick으로는 끝나지 않는다
export async function settle() {
    await flushPromises();
    await nextTick();
    await flushPromises();
}

// jsdom에는 DataTransfer가 없다
export class FakeDataTransfer {
    files: File[] = [];
    items = { add: (file: File) => this.files.push(file) };
}

export function useTestForm() {
    const form = document.createElement('form');
    beforeEach(() => {
        document.body.appendChild(form);
    });
    afterEach(() => {
        form.remove();
    });
    return form;
}

export function getFormEntries(form: HTMLFormElement) {
    return [...new FormData(form).entries()];
}
