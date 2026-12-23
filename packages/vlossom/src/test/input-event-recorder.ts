import { nextTick } from 'vue';
import { flushPromises } from '@vue/test-utils';

export type RecordedEvent = [string, ...unknown[]];

const EVENTS = ['update:modelValue', 'change', 'update:valid', 'update:changed', 'clear'] as const;

function toListenerName(event: string) {
    return `on${event[0].toUpperCase()}${event.slice(1)}`;
}

// wrapper.emitted()는 이벤트별로 따로 모아 이벤트 간 순서를 잃는다
// onModelValue를 주면 v-model처럼 emit된 값을 다시 modelValue로 내려보낼 수 있다
export function createEventRecorder(onModelValue?: (value: unknown) => unknown) {
    const events: RecordedEvent[] = [];
    const listeners: Record<string, (...args: unknown[]) => void> = {};
    EVENTS.forEach((event) => {
        listeners[toListenerName(event)] = (...args) => {
            // 같은 배열 참조가 나중에 바뀌어도 emit 시점의 값을 남긴다
            events.push([event, ...args.map((arg) => (Array.isArray(arg) ? [...arg] : arg))]);
            if (event === 'update:modelValue' && onModelValue) {
                onModelValue(args[0]);
            }
        };
    });

    function take(): RecordedEvent[] {
        return events.splice(0);
    }

    // mount 시 update:valid와 init 이벤트의 상대 순서는 #981에서 정하지 않았다
    function takeWithoutValid(): RecordedEvent[] {
        return take().filter(([name]) => name !== 'update:valid');
    }

    return { events, listeners, take, takeWithoutValid };
}

// legacy useInput은 watcher, onMounted 안의 nextTick, async rule이 섞여 있어 한 번의 nextTick으로는 끝나지 않는다
export async function settle() {
    await flushPromises();
    await nextTick();
    await flushPromises();
}

export function getFormEntries(form: HTMLFormElement) {
    return [...new FormData(form).entries()];
}
