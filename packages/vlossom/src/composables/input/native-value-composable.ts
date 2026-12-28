type TextElement = HTMLInputElement | HTMLTextAreaElement;

export function useNativeValue(getElement: () => TextElement | null | undefined, getText: () => string) {
    // 정규화 결과가 기존 값과 같으면 렌더가 돌지 않아 입력한 텍스트가 DOM에 남는다
    function syncNativeValue(event: Event) {
        const element = getElement();
        const text = getText();
        if (!element || (event as InputEvent).isComposing || element.value === text) {
            return;
        }
        const caret = element.selectionStart;
        element.value = text;
        // email처럼 selection을 지원하지 않는 타입은 selectionStart가 null이다
        if (caret !== null) {
            element.setSelectionRange(caret, caret);
        }
    }

    // badInput 텍스트는 value가 이미 ''로 읽혀서 렌더로는 지워지지 않는다
    function clearNativeValue() {
        const element = getElement();
        if (element) {
            element.value = '';
        }
    }

    return { syncNativeValue, clearNativeValue };
}
