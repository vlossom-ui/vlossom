type TextElement = HTMLInputElement | HTMLTextAreaElement;

// 정규화 결과가 기존 값과 같으면 렌더가 돌지 않아 입력한 텍스트가 DOM에 남는다
export function syncNativeValue(event: Event, text: string) {
    const element = event.target as TextElement;
    if ((event as InputEvent).isComposing || element.value === text) {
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
export function clearNativeValue(element: TextElement | null) {
    if (element) {
        element.value = '';
    }
}
