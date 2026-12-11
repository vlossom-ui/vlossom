import { computed, ref, type Ref } from 'vue';
import { stringUtil } from '@/utils';

export type ResizeEdge = 'top' | 'right' | 'bottom' | 'left';

export interface ResizableOptions {
    edge: Readonly<Ref<ResizeEdge>>;
    minSize?: Readonly<Ref<string | number | undefined>>;
    maxSize?: Readonly<Ref<string | number | undefined>>;
    boundaryRef?: Readonly<Ref<HTMLElement | null>>;
    onResize?: (size: number) => void;
}

export function useResizable(targetRef: Readonly<Ref<HTMLElement | null>>, options: ResizableOptions) {
    const { edge, minSize, maxSize, boundaryRef, onResize } = options;

    const resizedSize: Ref<number | null> = ref(null);
    const isResizing = ref(false);
    const sizeProperty = computed(() => (edge.value === 'left' || edge.value === 'right' ? 'width' : 'height'));
    let resizeStart = { pointer: 0, size: 0, min: 0, max: Infinity };

    function getPointer(event: PointerEvent) {
        return sizeProperty.value === 'width' ? event.clientX : event.clientY;
    }

    function measureSize(element: HTMLElement, value: string | number) {
        const property = sizeProperty.value;
        const previous = element.style[property];
        element.style[property] = stringUtil.toStringSize(value);
        const measured = element.getBoundingClientRect()[property];
        element.style[property] = previous;
        return measured;
    }

    function captureStart(target: HTMLElement, pointer: number) {
        const property = sizeProperty.value;
        resizeStart = {
            pointer,
            size: target.getBoundingClientRect()[property],
            min: minSize?.value ? measureSize(target, minSize.value) : 0,
            max: maxSize?.value
                ? measureSize(target, maxSize.value)
                : (boundaryRef?.value?.getBoundingClientRect()[property] ?? Infinity),
        };
    }

    function applySize(pointerDelta: number) {
        const direction = edge.value === 'right' || edge.value === 'bottom' ? 1 : -1;
        const nextSize = resizeStart.size + pointerDelta * direction;
        const clampedSize = Math.round(Math.min(Math.max(nextSize, resizeStart.min), resizeStart.max));

        if (clampedSize === resizedSize.value) {
            return;
        }
        resizedSize.value = clampedSize;
        onResize?.(clampedSize);
    }

    function onResizeStart(event: PointerEvent) {
        const target = targetRef.value;
        if (event.button !== 0 || !target) {
            return;
        }

        event.preventDefault();
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);

        captureStart(target, getPointer(event));
        isResizing.value = true;
    }

    function onResizeMove(event: PointerEvent) {
        if (!isResizing.value) {
            return;
        }
        applySize(getPointer(event) - resizeStart.pointer);
    }

    // 포인터를 쓸 수 없는 사용자도 크기를 바꿀 수 있도록, 화살표 키를 포인터 이동과 같은 방향으로 해석한다
    function onResizeKeydown(event: KeyboardEvent, step = 16) {
        const target = targetRef.value;
        const isWidth = sizeProperty.value === 'width';
        const deltas: Record<string, number> = isWidth
            ? { ArrowLeft: -step, ArrowRight: step }
            : { ArrowUp: -step, ArrowDown: step };
        const delta = deltas[event.key];
        if (!target || delta === undefined) {
            return;
        }

        event.preventDefault();
        captureStart(target, 0);
        applySize(delta);
    }

    function onResizeEnd() {
        isResizing.value = false;
    }

    function resetSize() {
        resizedSize.value = null;
    }

    return { resizedSize, isResizing, onResizeStart, onResizeMove, onResizeEnd, onResizeKeydown, resetSize };
}
