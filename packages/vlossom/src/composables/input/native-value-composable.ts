import { watch } from 'vue';
import type { Ref } from 'vue';

type TextElement = HTMLInputElement | HTMLTextAreaElement;

export function useNativeValue(elementRef: Readonly<Ref<TextElement | null | undefined>>, text: Readonly<Ref<string>>) {
    // 렌더는 change emit보다 늦어서, change 안에서 읽는 FormData가 맞도록 값이 바뀌는 즉시 쓴다.
    // 입력 중인 요소는 조합 중인 글자나 "1." 같은 표기를 덮어쓰지 않게 건드리지 않는다
    watch(
        text,
        (nextText) => {
            const element = elementRef.value;
            if (element && !element.matches(':focus') && element.value !== nextText) {
                element.value = nextText;
            }
        },
        { flush: 'sync' },
    );

    // 정규화 결과가 기존 값과 같으면 렌더가 돌지 않아 입력한 텍스트가 DOM에 남는다
    function syncNativeValue(event: Event) {
        const element = elementRef.value;
        if (!element || (event as InputEvent).isComposing || element.value === text.value) {
            return;
        }
        const caret = element.selectionStart;
        element.value = text.value;
        // email처럼 selection을 지원하지 않는 타입은 selectionStart가 null이다
        if (caret !== null) {
            element.setSelectionRange(caret, caret);
        }
    }

    // badInput 텍스트는 value가 이미 ''로 읽혀서 렌더로는 지워지지 않는다
    function clearNativeValue() {
        const element = elementRef.value;
        if (element) {
            element.value = '';
        }
    }

    return { syncNativeValue, clearNativeValue };
}
